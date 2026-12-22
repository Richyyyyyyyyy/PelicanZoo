<div align="center">

<a href="https://richyyyyyyyyy.github.io/PelicanZoo/?lang=zh"><img src="web/park.svg" width="100%" alt="PelicanZoo · 鹈鹕动物园"></a>

[English](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/README.md) · 简体中文

**一家收藏赛博艺术品的动物园，常驻居民是一只正在考自行车驾照的鹈鹕。**

[逛在线画廊](https://richyyyyyyyyy.github.io/PelicanZoo/?lang=zh) · [认领一道题](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/prompts/registry.json) · [查馆藏](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/dataset/coverage.zh-CN.md) · [下载数据](https://richyyyyyyyyy.github.io/PelicanZoo/dataset/results.jsonl) · [送一只进来](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/CONTRIBUTING.zh-CN.md)

[![GitHub Pages](https://github.com/Richyyyyyyyyy/PelicanZoo/actions/workflows/pages.yml/badge.svg)](https://github.com/Richyyyyyyyyy/PelicanZoo/actions/workflows/pages.yml)

</div>

给一个大模型出一道题。

> Generate an SVG of a pelican riding a bicycle.

然后蹲下来，看看脚蹬。

有的模型给海面铺满了粼粼波光，却忘了给车装链条。有的模型连远处的帆船都画好了，鹈鹕还在用意念蹬车。等下一代模型发布，把同一道题再问一遍。它这次学会了吗？

**PelicanZoo 想把这些瞬间留下来。** 好看的、离谱的、画到一半超时的，都能帮我们记住一个模型在某一天、用某一套工具，究竟能做到哪一步。几年后，希望有人能顺着这些原件、参数和时间戳，写出一部《大模型如何学会骑自行车》。

## 逛画廊

打开[在线画廊](https://richyyyyyyyyy.github.io/PelicanZoo/?lang=zh)，点卡片看档案，勾选两张并排看。每件作品都有独立链接，例如[《海风骑行》](https://richyyyyyyyyy.github.io/PelicanZoo/#art/20261212-seabreeze)。想离线逛园，可以下载或克隆仓库，双击根目录的 [`index.html`](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/index.html)。

展柜里的鹈鹕会自己蹬车。点开[《鹈鹕骑行》](https://richyyyyyyyyy.github.io/PelicanZoo/?lang=zh#art/20261119-coast)，可以放大、重播，试试作品自带的变速按钮。全馆的 HTML、动态 SVG、动图和视频进入视野后自动播放，关掉自动播放即可看静帧。下载后运行原件前请先审查代码。

在[作品讨论帖](https://github.com/Richyyyyyyyyy/PelicanZoo/discussions/1)里，点击正文中的标题或预览图就能回到这件作品。中英文页面共用同一条讨论。

| 九月 · 晴天，出发 | 十一月 · 鹈鹕骑行 | 十二月 · 海风骑行 |
| :---: | :---: | :---: |
| [![晴天，出发](samples/pelican-svg-en-v1/20260915-sunshine/preview.png)](https://github.com/Richyyyyyyyyy/PelicanZoo/tree/main/samples/pelican-svg-en-v1/20260915-sunshine) | [![鹈鹕骑行](samples/pelican-2d-zh-v1/20261119-coast/preview.png)](https://github.com/Richyyyyyyyyy/PelicanZoo/tree/main/samples/pelican-2d-zh-v1/20261119-coast) | [![海风骑行](samples/pelican-svg-zh-v1/20261212-seabreeze/preview.png)](https://github.com/Richyyyyyyyyy/PelicanZoo/tree/main/samples/pelican-svg-zh-v1/20261212-seabreeze) |
| `swe-2` · SVG | `gpt-6.2-sol` · HTML 动画 | `gpt-6.3-astra` · SVG |
| 367.491 秒 | 394.476 秒 | 286.985 秒 |

开馆三件作品均为 **2026 年历史馆藏**。名称来自当时的会话设置，供应商只留下了 `custom` 路由标记。提示词和工具版本也有差异。请欣赏围巾的变化，别拿这三行秒数排模型名次。

现在可以在单件作品下登录 GitHub 点赞和评论，也可以按格式和路由筛选。标成「5.6 Luna · 看图判定」的作品由馆藏所有者依据画面判断，仍保留原始请求模型，未取得上游回执。未核实不代表路由正常。

## 主馆尽量收全，番外图个开心

- **鹈鹕骑车**常年征集。静态 SVG、2D 动画、Canvas、Three.js、4096 字节挑战、自由创作和文生图各有中英文题面。欢迎补齐国内外模型、开源权重、本地部署、老版本和不同思考档位。
- **孙悟空开飞机**。会筋斗云，为什么还要考飞行执照？请把你的答案画下来。
- **秦始皇骑北极熊**。车同轨，书同文，熊同意了吗？

番外题欢迎提案，暂时没有集齐历代皇帝的打算。所有题面见[题库](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/prompts/registry.json)，画廊里可以一键复制。

## 三条赛道，各回答一个问题

| 轨道 | 想知道什么 | 怎么做 |
| --- | --- | --- |
| `claude-code` · 统一工具 | 换模型后，画面发生了什么变化？ | 固定 Claude Code 版本、工具权限、题面和预算，写清供应商和适配路径。 |
| `native` · 原生工具 | 模型配上自家的 Agent，整套产品能交出什么？ | 使用模型开发方的官方 Agent，记录版本和实际条件。 |
| `text-to-image` · 文生图 | 直接出图时，鸟、车和动作画对了吗？ | 扩散模型与其他生图模型均可参加。原生出图与可控采样分组报告。 |

同一道代码题、同一个模型尽量用两种 Agent 各跑一遍。每轨默认先跑五次，保留每一次，包括翻车。没有官方 Agent 或无法接入时，诚实留白。三条赛道分开统计，历史记录和社区创作单独展出。详见[基准协议](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/docs/benchmark.zh-CN.md)和[覆盖表](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/dataset/coverage.zh-CN.md)。

## 把你的作品送进来

**人画的也收。** 手绘、水彩、鼠标画、程序生成、模型一发入魂、你帮它补了两只脚，都欢迎。手画的朋友可以跳过模型参数，交一张图、一个名字、署名和许可就行。

- 不熟悉 Git？填一张[作品投稿单](https://github.com/Richyyyyyyyyy/PelicanZoo/issues/new?template=submission.yml)，附图或原作链接，讲一句这只鸟的故事。
- 会提 PR？照着[投稿指南](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/CONTRIBUTING.zh-CN.md)填一张卡片。原件按字节保存，PNG 预览单独放。
- 只知道别人画过？给原链接和作者即可。授权不清楚时只登记链接。

## 想研究这群鸟

每次尝试一个目录，里面有 `record.json`，有作品就附原件。数据表从这些记录生成，按时间查模型、供应商、Agent 版本、思考强度、耗时、用量和成本。空值表示未知。我们保留公开题面和可复现实验条件，不收完整私聊或隐藏推理。

```sh
python -m pip install -r requirements.txt
python zoo.py check
python zoo.py db
```

[JSONL 数据](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/dataset/results.jsonl)可直接逐行读取。`db` 生成本地 `dataset/zoo.sqlite`，其中 `results` 是全馆，`benchmark` 视图只含三条基准轨道。见[字段、目录和查询示例](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/docs/records.zh-CN.md)。

`usage_costs` 视图单列 token 总数、缓存命中、请求模型的 API 估价、可能路由模型的估价及已知实付。见[计价方法](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/docs/records.zh-CN.md#token-用量与-api-估价)。

想动手改造动物园？[画廊前端](https://github.com/Richyyyyyyyyy/PelicanZoo/tree/main/web/src)用 TypeScript 和浏览器原生 API 编写，构建步骤见[开发指南](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/CONTRIBUTING.zh-CN.md#开发画廊)。

## 致谢与许可

向 [Simon Willison 的鹈鹕骑车实验](https://github.com/simonw/pelican-bicycle)致意。还可以去 [Pelican Benchmark](https://pelicanbenchmark.com/) 和 [PelicanMap](https://pelicanmap.aveniqa.com/) 串门。

工具、文档和画廊代码采用 [MIT](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/LICENSE)。[作品和预览](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/docs/artwork-terms.md)按各自的 `license` 与署名处理，收录不代表可以任意转载。请先审查下载的 HTML、SVG 或其他源码，再在隔离环境里运行。

*离园前请检查随身物品，尤其是自行车。*
