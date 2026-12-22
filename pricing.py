"""Standard API-equivalent estimates. Never modify reported usage or actual spend."""
from decimal import Decimal
import json
from pathlib import Path


RATES = json.loads(Path(__file__).with_name("pricing.json").read_text(encoding="utf-8"),
                   parse_float=Decimal)
KEYS = ("input_tokens", "cached_input_tokens", "output_tokens")


def check_usage(usage):
    for part, whole in (("cached_input_tokens", "input_tokens"),
                        ("peak_request_input_tokens", "input_tokens"),
                        ("reasoning_tokens", "output_tokens")):
        if usage.get(part) is not None and usage.get(whole) is not None and usage[part] > usage[whole]:
            raise ValueError(f"{part} exceeds {whole}")
    if all(usage.get(k) is not None for k in ("total_tokens", "input_tokens", "output_tokens")):
        mismatch = usage["total_tokens"] != usage["input_tokens"] + usage["output_tokens"]
        if mismatch != bool(usage.get("unreconciled")):
            raise ValueError("Check total_tokens and the unreconciled flag")
    if "off_peak" in usage:
        off = usage["off_peak"]
        if any(usage.get(k) is None or off[k] > usage[k] for k in KEYS):
            raise ValueError("Off-peak counts exceed usage")
        check_usage(off)
        check_usage({k: usage[k] - off[k] for k in KEYS})


def _price(model, usage):
    tariff = RATES["models"].get(model)
    if not tariff or any(usage.get(key) is None for key in KEYS):
        return None
    # Cumulative agent input can exceed a million even with small individual requests.
    limit = RATES["limits"].get(tariff["source"])
    peak = usage.get("peak_request_input_tokens") or usage["input_tokens"]
    if limit and peak > limit:
        return None  # Do not apply short rates to a mixed/unknown context-length batch.
    if "off_peak" in tariff and "off_peak" not in usage:
        return None

    def charge(counts, prices):
        fresh, read, out = map(Decimal, prices)
        incoming, cached, generated = counts
        return (incoming - cached) * fresh + cached * read + generated * out

    counts = [usage[k] for k in KEYS]
    subtotal = Decimal(0)
    if "off_peak" in tariff:
        off = [usage["off_peak"][k] for k in KEYS]
        subtotal += charge(off, tariff["off_peak"])
        counts = [n - o for n, o in zip(counts, off)]
    subtotal += charge(counts, tariff["standard"])
    return float(subtotal / 1_000_000)


def estimate(run):
    usage = run.get("usage", {})
    if usage.get("unreconciled") or usage.get("scope") == "image":
        return None
    agent_only = usage.get("scope") == "image-agent-only"
    model = usage.get("agent_model") if agent_only else run.get("model", {}).get("id")
    value = _price(model, usage)
    if value is None:
        return None
    source = RATES["models"][model]["source"]
    result = {"as_of": RATES["as_of"], "model": model, "usd": value, "source": RATES["sources"][source]}
    routing = run.get("routing", {})
    alternate = routing.get("effective_id")
    if alternate and alternate != model and not agent_only:
        alt_value = _price(alternate, usage)
        if alt_value is not None:
            result.update(route_model=alternate, route_usd=alt_value)
    return result
