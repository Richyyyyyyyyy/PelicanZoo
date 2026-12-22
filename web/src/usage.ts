import type { Entry, Usage } from "./catalog";
import { el } from "./dom";
import { t } from "./i18n";

export const countTokens = (n?: number | null) => n == null ? "—" : n.toLocaleString("en-US");
export const usd = (n?: number | null) => n == null ? "—" : n > 0 && n < .0001 ? "< $0.0001" : "$" + n.toFixed(4);
export function usagePanel(usage: Usage, price: Entry["api_estimate"]) {
  const panel = el("section", null, "usage");
  const stats = el("dl");
  function line(name: string, value: string) {
    stats.append(el("dt", name), el("dd", value));
  }
  panel.append(el("h3", t("Token usage", "Token 消耗")));
  line(t("Total", "总计"), countTokens(usage.total_tokens));
  line(t("Input", "输入"), countTokens(usage.input_tokens));
  line(t("↳ Cached", "↳ 其中缓存命中"), countTokens(usage.cached_input_tokens));
  line(t("Output", "输出"), countTokens(usage.output_tokens));
  line(t("↳ Reasoning", "↳ 其中推理"), countTokens(usage.reasoning_tokens));
  if (usage.requests) line(t("Requests", "请求次数"), countTokens(usage.requests));
  const imageAgent = usage.scope === "image-agent-only";
  const caption = imageAgent ? t("Agent estimate", "Agent 估价") : t("API estimate", "请求模型估价");
  line(caption, usd(price?.usd));
  if (price?.route_usd != null) line(t("If routed to ", "若路由至 ") + price.route_model, usd(price.route_usd));
  if (usage.cost_usd != null) line(t("Actual cost", "实际费用"), usd(usage.cost_usd));
  panel.append(stats);
  if (usage.unreconciled) panel.append(el("p", t("Reported totals disagree with the breakdown. No estimate.",
    "日志总数与分项不符，保留原始计数，暂不估价。")));
  if (usage.scope === "partial-agent") panel.append(el("p", t("Recorded before interruption only.", "仅统计中断前有记录的部分。")));
  if (imageAgent) panel.append(el("p", t("Agent tokens only, excluding image generation.", "仅含 Agent 用量，不含图像生成费用。")));
  if (price) {
    const source = el("a", t("API rates ↗", "API 单价 ↗"));
    source.href = price.source;
    source.target = "_blank";
    source.rel = "noopener noreferrer";
    const note = el("p", price.model + " · " + price.as_of + " · ");
    note.append(source, t(" · Estimated USD, before discounts.", " · 美元估算，不代表实际扣费。"));
    panel.append(note);
  }
  return panel;
}
