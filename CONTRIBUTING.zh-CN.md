[English](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/CONTRIBUTING.md) · 简体中文

# 送一只进园

画面里有三只脚也能投稿。我们更在意你有没有偷偷把第三只擦掉。修过也欢迎，标成社区创作就好。

## 最省事的方式

开一个[「作品投稿」Issue](https://github.com/Richyyyyyyyyy/PelicanZoo/issues/new?template=submission.yml)，附上作品或公开链接、标题、希望展示的署名、许可和一句说明。手绘可以到此为止。用过模型的话，尽量补上原提示词、模型、服务商、Agent 版本、时间、耗时和思考强度。缺资料的作品仍然能进展柜。

只分享你有权提供的内容。转述别人的作品时附上原作者和出处，未确认可以收录原件时只贴链接。请勿上传完整聊天、隐藏推理、密钥、带签名的临时 URL、私人路径或未经同意的个人信息。

## 自己提交 PR

使用 Python 3.10 及以上。在仓库根目录执行一次 `python -m pip install -r requirements.txt`，建议使用虚拟环境。浏览画廊无需 Python。

1. 把 [社区卡片](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/templates/community.json) 复制到仓库外，改成你的资料。也可以把草稿放进被 Git 忽略的 `.local/`。请勿直接改模板。
2. 选一个未使用的 `id`，只用小写英文字母、数字和连字符。指定[题目编号](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/prompts/registry.json)，自由题用 `custom`。可选的 `prompt` 写你实际输入的原文。
3. 选择许可。仅允许项目收录、展示和随仓库分发，填 `LicenseRef-ArchiveOnly`。也可选 `CC0-1.0`、`CC-BY-4.0`、`CC-BY-SA-4.0` 或 `MIT`。每件作品单独选择，仓库代码的 MIT 不会替你选。
4. 导入原件和可选的 PNG 预览。示例里的路径换成你的文件。

```sh
python zoo.py add ../entry.json --file ../art.svg --preview ../preview.png
python zoo.py build
python zoo.py check
```

支持单个 `svg html htm png apng jpg webp gif avif mp4 webm m4v mov ogv blend zip txt` 文件。多文件项目请打包，保留目录结构。可省略 `--preview`，但有预览更容易被看见。PNG 请使用作品截图，去掉个人信息。只有外部链接时，按 [链接模板](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/templates/link.json) 填写，执行 `python zoo.py add ../entry.json`，不带文件参数。

5. 双击 [index.html](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/index.html) 看一眼。PR 一起提交新增的 `samples/` 目录和重建的 `dataset/` 文本文件。SQLite、本地草稿、缓存和会话日志留在本机。

### 我还想参加基准

先读[基准协议](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/docs/benchmark.zh-CN.md)，再用下面的命令准备同题两轨各 5 张草稿。

```sh
python zoo.py plan pelican-svg-en-v1 mymodel-high-dec
python zoo.py prompt pelican-svg-en-v1
```

打开 `.local/plans/mymodel-high-dec/`，实际运行后逐张如实填好。完整填写 `TODO`、时间、耗时、状态，核对工具和预算。草稿里的默认值只是起点。一次尝试一张卡，失败也要导入。

```sh
python zoo.py add .local/plans/mymodel-high-dec/mymodel-high-dec-claude-code-01.json --file ../first.svg
```

同一批可以陆续 `add`。整批录齐后再 `build` 和 `check`，缺少一次也会报错。另一轨不可用时可只提交完整的一轨。文生图用 `python zoo.py plan pelican-image-en-v1 dec-image` 生成一组独立草稿。计划命令只生成本地草稿，不启动 Agent 或消耗 API 额度。

### 合并前看什么

- 署名、出处、授权和隐私检查通过。原件未经事后修改，预览确实来自该作品。
- 轨道与实际情况一致。基准题面、版本、供应商、用量和失败说明能追溯。手绘、挑选过的结果或人工修订进社区，旧日志不完整进历史馆藏。
- 不直接运行陌生投稿。审阅可执行内容、外部资源和包内文件，留意远程请求、混淆代码与凭据。校验工具只检查记录和字节，不能替代人工审查。
- `python zoo.py check` 和 `python -m unittest discover -s tests` 通过。代码变更与作品投稿尽量分开。

题库也接受 PR。添加新编号并写明题面、题材和期望格式。已经使用过的题面需要改字时，请升版本并保留旧条目。番外题只管好玩。

## 开发画廊

浏览和投稿都无需安装 Node.js。改前端时使用 Node.js 22，源码在 [web/src](https://github.com/Richyyyyyyyyy/PelicanZoo/tree/main/web/src)，入口为 [main.ts](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/web/src/main.ts)。

```sh
npm ci --ignore-scripts
npm run build
```

`npm run typecheck` 会检查 TypeScript 源码，并按[馆藏类型定义](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/web/src/catalog.ts)检查 `dataset/gallery.js` 里的真实数据。改动馆藏后，先运行 `python zoo.py build` 更新数据。开发时可运行 `npm run dev` 监听源码变化并自动打包，刷新 [index.html](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/index.html) 即可预览。

提交前运行 `npm run build` 做类型检查并用 esbuild 打包。请把生成的 `web/dist/gallery.js` 和源码一起提交，方便大家克隆后直接离线浏览。CI 会重新构建并核对产物。

## 画廊发布

PR 会运行 [CI](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/.github/workflows/check.yml)，包括单元测试、档案校验、数据库生成和桌面与手机浏览器测试。推送到 `main` 后，[Pages 工作流](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/.github/workflows/pages.yml)先运行同一套检查，再部署测过的站点。也可以在 Actions 中手动重跑。

CI 会从原件和记录自动重建画廊和播放器。本地先运行 `python zoo.py build`，再用 `python zoo.py site` 构建到全新的 `_site/`。再次构建时可指定新目录，例如 `python zoo.py site .local/preview-2`。

### 自动播放

所有题材、所有投稿人都一样。合入 PR 或直接添加作品后，构建时按文件自动启用播放，无需另填许可清单。建议附上 PNG 静帧，方便读者从新建讨论帖点击预览图直达作品。

单文件 HTML 和动态 SVG 在沙盒里播放，远程资源受限，请内嵌依赖。它们的原件下载地址保留 `.bin` 后缀。动图和视频使用浏览器原生播放，具体编码支持取决于浏览器。视频默认静音循环。ZIP 和 Blender 工程可下载，想在网页上播放时可以另投浏览器能播放的渲染版。

在线、离线均只播放可见卡片。滚出屏幕后会卸载，再次出现时从头播放。系统开启减少动态效果时默认关闭自动播放。
