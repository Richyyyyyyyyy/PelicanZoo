## Submission · 本次入园

Summarize the change. For benchmark batches include the planned and recorded counts, and explain any unavailable track.

作品、题目或工具改动的简要说明。基准投稿请写批次编号、计划次数、实际次数和无法使用的轨道。

## Checklist · 自查

Check credit, permissions, privacy, track and complete sampling. Run the validator and tests. Skip irrelevant items.

- [ ] 署名、来源、许可和隐私已核对。没有上传凭据、私聊或隐藏推理。
- [ ] 作品轨道正确，人工修订已注明，未筛掉失败或超时。
- [ ] 已重建目录并运行 `python zoo.py check`。
- [ ] 代码改动通过 `python -m unittest discover -s tests`，不适用的项可删去。
- [ ] 前端改动通过 `npm run build`，并已提交更新后的 `web/dist/gallery.js`。
