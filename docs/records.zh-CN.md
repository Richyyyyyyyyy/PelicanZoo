[English](records.md) · 简体中文

# 一件作品，一张记录卡

[记录结构](../schemas/record.schema.json)定义 v1。最短的例子见[手绘卡片](../templates/community.json)，完整基准草稿见[模板](../templates/benchmark.json)，真实的历史数据见[海风骑行](../samples/pelican-svg-zh-v1/20261212-seabreeze/record.json)。

```text
prompts/registry.json                    题目编号与不可变题面
samples/<prompt_id>/<id>/record.json     一次尝试或一件社区作品
                        /original.*      投稿原件，保留原始字节
                        /preview.png     可选的静态预览
dataset/results.jsonl                    每行一条完整记录，含相对路径
dataset/coverage.md                      每题的三轨尝试数与馆藏量
dataset/gallery.js                       离线画廊所需的数据
dataset/zoo.sqlite                       本地可重建，不进 Git
```

## 卡片怎么填

可选字段 `accession` 为馆方分配的固定展示编号，允许空号。讨论区始终绑定 `id`，与显示顺序无关。

| 字段 | 约定 |
| --- | --- |
| `schema_version`、`id` | 固定为 1，ID 在全仓库唯一。小写字母、数字和单个连字符，最长 72 字符。 |
| `title`、`credit`、`license` | 展示标题、公开署名、作品的单独许可。可附 `source_url` 指向不带登录凭据的 HTTPS 原页面。 |
| `prompt_id`、`prompt` | 题库编号与真实输入。基准必须同时填写，历史近似归类须说明差异。无对应题目用 `custom`，手绘可以省略原文。 |
| `track`、`status` | 见[协议](benchmark.zh-CN.md)。`linked` 只适用于馆藏或社区，只收原链接和 `NOASSERTION`，不存原件和截图。 |
| `reason`、`notes` | 未达规格、失败、超时、拒答都要填原因。`notes` 可补充工具环境、人工修改、来源证据类型或趣事。 |
| `artifact`、`preview` | 由 `add` 填入文件名、字节数和 SHA-256，提交草稿中不要手填。哈希能查文件有无变化，无法证明作者身份。 |

## 生成记录 run

手绘可省略整个 `run`。社区与历史尽量按实填写，未知的可选对象或字段直接省略。基准按模板填写，不能用猜测的值凑齐。

| 字段 | 约定 |
| --- | --- |
| `protocol` | 基准为 `v1`。 |
| `started_at`、`duration_ms` | 带时区的 ISO 8601 开始时间，如 `2026-11-19T11:45:56.419Z`。耗时为整轮正整数毫秒。 |
| `model.id`、`model.resolved_id` | 客户端请求的精确 ID 和服务返回的 ID，后者未知用 `null`。返回值也可能是别名。 |
| `model.developer`、`model.provider`、`model.route` | 分别记录研发方、实际提供推理服务的供应商、客户端或代理路由。直连可以同名，转发时分别填。自托管明确写 `self-hosted` 并备注权重、量化和硬件。只知路由时留空供应商，不能凭模型前缀推断。 |
| `model.reasoning_effort` | 保留实际设置的原值，如 `high` 或 `xhigh`。默认档写 `default`，明确不支持写 `unsupported`，历史未知用 `null`。 |
| `agent.name`、`publisher`、`version`、`version_source` | Agent 名、发布方、含预发布后缀的实际版本、证据来源。示例中的 `cli_version` 是会话记录里的内置 CLI 版本，与桌面客户端版本分开看。 |
| `context` | `session` 选 `fresh`、`continued` 或 `unknown`。`tools` 填允许的工具与权限，`instructions` 填附加公开指令，没有就写空串。`human_edits` 包括人工改稿或补充引导。 |
| `settings` | 温度、随机种子、输出上限和超时毫秒。前 3 个不可用时填 `null`，不把默认值猜成零。 |
| `batch` | 仅基准使用。批次号、当前序号、事先计划的总次数。不同题目、模型或轨道不共用批次号。 |
| `usage` | 可选。输入、输出、推理 token 和实付美元 `cost_usd`。不重复加总可能已计入输出的推理 token。未知用 `null`。 |

## 构建、校验与查询

`python zoo.py build` 从原始卡片重建四个公开文本文件。`python zoo.py check` 只读核对结构、题目、批次、路径、文件哈希及派生文件，没有跑模型或执行作品的步骤。原件目录不应混入日志或额外文件。

`results.jsonl` 在卡片上增加 `path`、`collection`、`task` 和归一化的 `utc`。原开始时间保留原时区。按时间倒序排列，缺时间排在最后。

`python zoo.py db` 从卡片新建或替换本地 `dataset/zoo.sqlite`。使用 SQLite 打开，下面第一条查馆藏时间线，第二条只统计基准。完整卡片可从 `record_json` 读取。

```sql
SELECT started_utc, prompt_id, model_id, provider, agent, agent_version,
       reasoning_effort, duration_ms, path
FROM results
WHERE collection = 'pelican'
ORDER BY started_utc;

SELECT batch_id, track, prompt_id, provider, model_id, agent_version,
       reasoning_effort, count(*) AS attempts,
       sum(status = 'completed') AS delivered
FROM benchmark
GROUP BY batch_id, track, prompt_id, provider, model_id, agent_version, reasoning_effort;
```

## 路由与图像记录

`run.model.id` 保留请求名，`resolved_id` 只填服务返回值。另用 `run.routing.effective_id` 保存归因，`evidence` 可为提供商日志 `provider-log`、指纹 `modeltrace` 或所有者看图判断 `owner-review`。后者属于人工判定，不能视作实测回执。存疑用 `run.routing_review_pending: true`，无证据时两项都省略。SQL 视图 `routing` 区分这几类数据。

文生图用[图像模板](../templates/image.json)，参数见[协议](benchmark.zh-CN.md)。`image_benchmark` 视图可按采样条件和架构查询。
