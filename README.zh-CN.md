<div align="center">

<a href="https://richyyyyyyyyy.github.io/PelicanZoo/?lang=zh"><img src="web/park.svg" width="100%" alt="PelicanZoo"></a>

[English](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/README.md) · 简体中文

**一座数字艺术博物馆，也是一场慢悠悠的鸟类驾照考试。**

[逛动物园](https://richyyyyyyyyy.github.io/PelicanZoo/?lang=zh) · [试一道题](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/prompts/registry.json) · [浏览数据](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/dataset/coverage.zh-CN.md) · [投稿](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/CONTRIBUTING.zh-CN.md)

[![GitHub Pages](https://github.com/Richyyyyyyyyy/PelicanZoo/actions/workflows/pages.yml/badge.svg)](https://github.com/Richyyyyyyyyy/PelicanZoo/actions/workflows/pages.yml)

</div>

给模型出一道简单的题。

> 生成一幅鹈鹕骑自行车的 SVG 图。

现在，看看脚蹬。

有些模型记得画水里的倒影，却忘了给车装链条。有些把地平线上的小帆船画得无可挑剔，鹈鹕却还在靠意念往前骑。半年后再问同一道题，说不定那双脚终于踩上脚蹬了。

**整群鸟，我们都收。** PelicanZoo 收藏数字作品、原始文件，也记录作品诞生时的条件。时间久了，我们想看看模型和工具不断演进，会给作品带来哪些变化。翻车翻得精彩，和骑得稳稳当当一样值得入藏。

## 认识几位常驻居民

| [特别快递](https://richyyyyyyyyy.github.io/PelicanZoo/?lang=zh#art/20261212-5da429f3) | [蓝色自行车](https://richyyyyyyyyy.github.io/PelicanZoo/?lang=zh#art/20261206-575c60e1) | [海湾上空](https://richyyyyyyyyy.github.io/PelicanZoo/?lang=zh#art/20260924-f1611d4b) |
| :---: | :---: | :---: |
| [![骑车送花](samples/pelican-2d-zh-v1/20261212-5da429f3/preview.png)](https://github.com/Richyyyyyyyyy/PelicanZoo/tree/main/samples/pelican-2d-zh-v1/20261212-5da429f3) | [![海滩上的蓝色自行车](samples/pelican-2d-zh-v1/20261206-575c60e1/preview.png)](https://github.com/Richyyyyyyyyy/PelicanZoo/tree/main/samples/pelican-2d-zh-v1/20261206-575c60e1) | [![鹈鹕在海岸边骑车](samples/pelican-image-zh-v1/20260924-f1611d4b/preview.png)](https://github.com/Richyyyyyyyyy/PelicanZoo/tree/main/samples/pelican-image-zh-v1/20260924-f1611d4b) |
| Codex Desktop · HTML | MiniMax Code · HTML | 图像生成 · PNG |

[打开画廊](https://richyyyyyyyyy.github.io/PelicanZoo/?lang=zh)，可以并排看两件作品、摇摇铃，或者给自己来点惊喜。每件作品都有可分享的独立链接，也可以用 GitHub 表态，并通过 [giscus](https://giscus.app/) 参与讨论。想离线逛园，克隆仓库后打开 [index.html](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/index.html)。

看看画廊卡片上的脚蹬怎么转。打开[沿海骑行](https://richyyyyyyyyy.github.io/PelicanZoo/?lang=zh#art/20261119-coast)，可以试试作者做的变速功能，也能重播或放大。馆内的 HTML、动态 SVG、动图和视频都会在卡片进入视野时自动播放。关掉自动播放，就能安静看静帧。下载源码后，先审查再运行。

点开[作品讨论帖](https://github.com/Richyyyyyyyyy/PelicanZoo/discussions/1)里的标题或预览，就能直达那件展品。中英文页面使用同一个讨论标识。

这些作品都是历史馆藏。模型标签来自当时的生成记录。**5.6 Luna · 看图判定**表示馆藏维护者看过画面后，判断它是 Luna 生成的。我们另行保留原始请求的模型 ID。这项判断没有上游回执。未经核实的路由也可能已经变了。

## 三种考试方式

| 赛道 | 想回答的问题 | 条件 |
| --- | --- | --- |
| `claude-code` | 换个模型，会有什么变化？ | 固定 Claude Code 版本、工具权限、题面和预算。记录服务商和适配器。 |
| `native` | 整套产品能做到什么？ | 使用模型开发方自家的 Agent，记录确切版本。 |
| `text-to-image` | 生图模型能把这趟骑行画得像模像样吗？ | 保存原始静帧。分别报告原生生成和受控采样的结果。欢迎扩散模型参加。 |

每种条件默认尝试五次，超时和失败也算在内。历史馆藏和社区作品各有各的展架。比较结果前，请先读[基准协议](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/docs/benchmark.zh-CN.md)、[覆盖报告](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/dataset/coverage.zh-CN.md)和[记录指南](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/docs/records.zh-CN.md)。

[题库](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/prompts/registry.json)收录了经典 SVG、2D 动画、Canvas、Three.js、4,096 字节挑战、自由创作和文生图题目，每道题都有中英文版本。两种语言各有自己的版本化 ID。欢迎帮我们补齐缺席的模型世代，也欢迎带上本地检查点和那些不走寻常路的模型。

**番外任务**纯图一乐。孙悟空一个筋斗就能腾云过天，怎么还去学开飞机？秦始皇骑上北极熊之前，有人问过熊的意见吗？

## 带一只鸟来投稿

铅笔草图、代码、AI 作品和人工润色的作品，我们都欢迎。[投稿](https://github.com/Richyyyyyyyyy/PelicanZoo/issues/new?template=submission.yml)时请附上标题、署名、许可，以及文件或链接。别人的作品如果授权不明，只需提供署名和原始链接。更习惯提 PR？请看 [CONTRIBUTING.zh-CN.md](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/CONTRIBUTING.zh-CN.md)。

## 研究这群鸟

下载 [JSONL](https://richyyyyyyyyy.github.io/PelicanZoo/dataset/results.jsonl)，或用 Python 3.10 及以上版本在本地构建 SQLite 数据库。

```sh
python -m pip install -r requirements.txt
python zoo.py check
python zoo.py db
```

`results` 表包含全部记录。`benchmark`、`image_benchmark` 和 `routing` 视图分别呈现实验和路由证据。`usage_costs` 视图列出 token 用量、标准 API 估价、其他路由的估价，以及已知的实际收费。详见[计价方法](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/docs/records.zh-CN.md#token-用量与-api-估价)。请勿把私聊和隐藏推理提交到仓库。

想亲手改造动物园？[画廊前端](https://github.com/Richyyyyyyyyy/PelicanZoo/tree/main/web/src)用 TypeScript 和浏览器原生 API 编写。详见[前端构建指南](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/CONTRIBUTING.zh-CN.md#开发画廊)。

灵感来自 [Simon Willison 的鹈鹕骑车实验](https://github.com/simonw/pelican-bicycle)。也欢迎去隔壁的 [Pelican Benchmark](https://pelicanbenchmark.com/) 和 [PelicanMap](https://pelicanmap.aveniqa.com/) 串门。

项目工具、文档和画廊代码采用 [MIT](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/LICENSE) 许可。[作品与预览](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/docs/artwork-terms.md)沿用各自记录中的条款。

*离园前，请确认你的自行车还在。*
