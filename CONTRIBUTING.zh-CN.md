[English](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/CONTRIBUTING.md) · 简体中文

# 带一只鸟来 PelicanZoo

多长一只脚也没关系。要是你把它擦掉了，记得告诉我们。动过手修的作品归入社区馆藏。

## 不用 Git 也能投稿

[发起作品投稿](https://github.com/Richyyyyyyyyy/PelicanZoo/issues/new?template=submission.yml)。请附上标题、公开署名、许可，以及作品文件或链接。愿意讲个小故事也欢迎。手绘作品无需填写模型信息。用过模型的话，请提供实际使用的提示词、服务商、请求的模型、Agent 版本、推理强度、运行时间和修改情况，有多少就填多少。

请只投稿你有权分享的内容。别人的作品如果授权不明，请提供公开的来源链接和署名。提交前请删去私聊、隐藏推理、凭据、带签名的 URL、本地路径和个人信息。

## 提交 Pull Request

使用 Python 3.10 或更高版本，并在虚拟环境中运行 `python -m pip install -r requirements.txt` 安装依赖。

1. 把[社区卡片](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/templates/community.json)复制到仓库外，或放进 Git 忽略的 `.local/` 目录。选一个唯一的 ID，只用小写英文字母、数字和连字符。讨论帖靠 ID 识别作品，请保持 ID 稳定。
2. 选择一个[题目 ID](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/prompts/registry.json)，也可以用 `custom`。在 `prompt` 里保留实际输入。手绘作品可以省略这项。用于展示的英文标题可以填在 `title_en`。
3. 选择一项许可。`LicenseRef-ArchiveOnly` 允许项目收录、展示作品，并随仓库分发。也可以选择 CC0-1.0、CC-BY-4.0、CC-BY-SA-4.0 或 MIT。
4. 导入未经修改的原件，也可以附一张 PNG 截图。

```sh
python zoo.py add ../entry.json --file ../art.svg --preview ../preview.png
python zoo.py build
python zoo.py check
python -m unittest discover -s tests
```

支持的原件包括 SVG、HTML/HTM、PNG/APNG、JPG、WebP、GIF、AVIF、MP4、WebM、M4V、MOV、OGV、Blender、ZIP 和文本文件。多文件项目请用 ZIP 打包。[仅提供链接的投稿](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/templates/link.json)请省略两个文件参数。

5. 在本地打开[画廊](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/index.html)检查效果。提交新增的 `samples/` 目录和重新生成的 `dataset/` 文本文件。本地 SQLite 数据库、私人草稿和日志请留在本机。

## 提交基准测试结果

先阅读[基准协议](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/docs/benchmark.zh-CN.md)。开跑前，先准备好一组测试。这些命令只生成本地草稿，无需调用模型。

```sh
python zoo.py plan pelican-svg-en-v1 mymodel-dec
python zoo.py plan pelican-image-en-v1 myimages-dec
python zoo.py prompt pelican-svg-en-v1
```

第一条命令为每条 Agent 赛道准备五份草稿。第二条命令准备五次图像生成尝试。在 `.local/plans/<series>/` 中填入实际设置、时间戳、状态，并补全所有占位项。用 `add` 逐次导入，失败也要录入。一批记录全部录齐后才能构建。另一条赛道不可用时，可以只提交一条完整赛道的结果。

## 开发画廊

浏览画廊和投稿都无需安装 Node.js。修改前端时，请使用 Node.js 22，编辑 [web/src](https://github.com/Richyyyyyyyyy/PelicanZoo/tree/main/web/src) 中的 TypeScript 模块。从 [main.ts](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/web/src/main.ts) 入手。

```sh
npm ci --ignore-scripts
npm run build
```

`npm run typecheck` 按[馆藏类型定义](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/web/src/catalog.ts)检查前端和 `dataset/gallery.js` 中的数据。如果修改了数据，先运行 `python zoo.py build`。想边改边看，可以用 `npm run dev` 监听源码变化并重新打包。刷新 [index.html](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/index.html) 就能看到效果。

提交前请运行 `npm run build`。它会执行类型检查，并用 esbuild 打包各个模块。把生成的 `web/dist/gallery.js` 和源码一起提交，方便其他人克隆后直接离线浏览。CI 会重新构建并检查产物是否有差异。

## 审核与部署

核对署名、隐私、授权、人工修改情况，以及实际使用哪个模型的证据。在隔离环境中渲染前，请先审查不熟悉的源码和依赖。校验工具检查文件和元数据。作者身份与作品质量需要另行判断。

[CI](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/.github/workflows/check.yml) 根据记录重建馆藏目录和播放器，生成 SQLite 数据库，并检查画廊在桌面、平板和手机上的布局。`main` 分支上的 [Pages](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/.github/workflows/pages.yml) 工作流会发布通过测试的产物。想在本地复现打包过程，可运行 `python zoo.py build` 和 `python zoo.py site`，将产物生成到一个新目录，也可以指定其他输出位置，比如 `.local/preview-2`。

### 自动播放

所有题材和贡献者都适用同一套规则。合入的投稿和直接添加的作品都会在构建时自动获得播放器。无需另列许可名单。条件允许的话，请附一张 PNG 静帧。这张图也会出现在新建的 GitHub 讨论帖中，点击即可回到作品。

自包含的 HTML 和动态 SVG 会在沙盒框架内运行。播放器会拦截远程资源，请将依赖内嵌。这两类原件在服务器上的下载地址保留 .bin 后缀。动图和视频使用浏览器原生播放，能否播放取决于浏览器对编码格式的支持。视频静音起播并循环播放。ZIP 和 Blender 工程仍然可以下载。想让大家看到它们动起来，可以另投一份浏览器能直接播放的渲染版本。

在线和离线浏览时，进入视野的卡片都会播放。卡片滑出视野后，播放器会卸载，再次进入视野时从头播放。画廊默认遵循系统的减少动态效果设置。

新增题目时，请配对提交中英文两个 ID，并确保两版的任务约束一致。题目一旦投入使用，就要保留旧版本。
