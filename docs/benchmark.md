English · [简体中文](benchmark.zh-CN.md)

# PelicanZoo protocol v1

An attempt covers one task given to one model or agent. Preserve every outcome. A batch collects attempts under a predeclared configuration.

## Choose a track

| Track | What is held constant |
| --- | --- |
| `claude-code` | Use one exact Anthropic Claude Code version, permission set, prompt and budget when comparing models. Record any provider adapter. |
| `native` | Use the model developer's own agent. Record its publisher, version, tools and limits. Interpret results as product-level behavior. |
| `text-to-image` | Submit the registered still-image prompt directly. Keep the original pixels and report the sampling profile. |
| `archive` | Historical artifacts and incomplete experiments. Retain actual prompts if available. Explain any assignment to a nearby task. |
| `community` | Human art, hand edits, selected runs, remixes, playground prompts and open submissions. |

Only the first three enter the benchmark. Never duplicate one run across tracks. Leave unavailable configurations empty. If an attempted run fails, retain it.

## Before running

1. Choose a versioned pelican task from the [registry](../prompts/registry.json). Match language and prompt ID exactly. English and Chinese variants are separate tasks, especially where legacy wording differs.
2. Fix the provider, route, model ID, effort, tools, settings and timeout. Agree on the attempt count first. Five to ten is useful for an initial comparison. State the sample size even for a single trial.
3. Use `python zoo.py plan pelican-svg-en-v1 dec-model-high --count 5` to prepare both agent tracks, or `python zoo.py plan pelican-image-en-v1 dec-stills --count 5` for stills. Each track has a distinct batch ID. Use a new series for each change of conditions. The draft timeout is ten minutes. Replace it with the actual budget.
4. Start each attempt in a fresh session and empty working directory. Exclude project instructions, past art, conversation memory and unrelated plugins. Record tool and network permissions and any public instructions. Do not run the agent inside this archive.

## During and after

- Send the exact `text` once. Copy it from the gallery or use `python zoo.py prompt <id>`. No additional whitespace, hints or retries.
- Measure the whole turn from submission to completion, refusal, failure or timeout. Record an ISO 8601 start with timezone and integer milliseconds, including queues and agent tool calls. Exclude later manual capture.
- An agent may inspect and revise within its budget. Keep the final bytes intact. For a fenced code response, preserve the contents verbatim and note the extraction. Put human corrections in a separate community record.
- Use `completed` for a delivery meeting the requested format. Use `invalid` for a file that fails the format, size or runtime requirements. Keep the file. Use `failed`, `timeout` or `refused` when no file is available. Give a short reason.
- Record every attempt from 1 through `planned` with no gaps or duplicates. Identical output hashes are possible. Report route changes separately. Never silently reassign the requested model.

## Image generation, including diffusion

Use `pelican-image-en-v1` or `pelican-image-zh-v1`. Default to one 1024 × 1024 still per attempt. Record actual native output dimensions and compare like sizes. Preserve PNG, JPEG or WebP before upscaling, edits or retries. No reference image or hand selection. Log visible prompt rewrites and negative prompts. Keep video and code animation in their own categories.

- **Native** lets the service choose its usual parameters. Record unavailable details as null.
- **Controlled** requires the exact checkpoint revision, sampler, steps, guidance and seed. Predeclare a seed sequence and repeat it for each model. Identical seeds across engines can still produce different images.
- Mark the architecture `diffusion` only when supported by evidence. Otherwise use `other` for a known alternative or `unknown`. A still-image endpoint alone does not identify the architecture.

## Reporting

Show delivered / attempted, failures, sample size and whether median elapsed time includes failures. Separate tracks, prompt versions, languages and sampling profiles. A passing format check says little about the pelican. Record whether the bill and pouch read clearly, whether both wheels connect to a plausible frame, whether the rider actually sits on it and whether feet follow the pedals in motion. Record renderer and observation time. Keep audience preferences separate from delivery statistics.

Retain public conditions and measured usage. Omit private instructions, hidden reasoning, request headers, credentials and complete logs. See the [record guide](records.md) for evidence labels.
