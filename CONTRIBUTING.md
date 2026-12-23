English · [简体中文](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/CONTRIBUTING.zh-CN.md)

# Bring a bird to PelicanZoo

A third foot is fine. If you erased it, tell us. Human edits belong in the community collection.

## Send a work without Git

[Open a submission](https://github.com/Richyyyyyyyyy/PelicanZoo/issues/new?template=submission-en.yml). Include a title, public credit, license and a file or link. A short story is welcome. Hand-drawn art needs no model metadata. For model work, share the actual prompt, provider, requested model, agent version, effort, timing and edits if known.

Only contribute material you can share. For someone else’s work with uncertain permissions, provide a public source link and credit. Remove private conversations, hidden reasoning, credentials, signed URLs, local paths and personal details from submissions.

## Submit a pull request

Use Python 3.10+ and install `python -m pip install -r requirements.txt` in a virtual environment.

1. Copy [the community card](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/templates/community.json) outside the repository or into the ignored `.local/` folder. Choose a unique lowercase ID using letters, digits and hyphens. IDs identify discussions, so keep them stable.
2. Pick a [prompt ID](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/prompts/registry.json) or use `custom`. Keep the actual input in `prompt`. Hand-drawn art can omit this field. English display titles can go in `title_en`.
3. Choose a license. `LicenseRef-ArchiveOnly` permits inclusion, display and distribution with the repository. You can also choose CC0-1.0, CC-BY-4.0, CC-BY-SA-4.0 or MIT.
4. Import the unchanged original and, optionally, a PNG screenshot.

```sh
python zoo.py add ../entry.json --file ../art.svg --preview ../preview.png
python zoo.py build
python zoo.py check
python -m unittest discover -s tests
```

Supported originals include SVG, HTML/HTM, PNG/APNG, JPG, WebP, GIF, AVIF, MP4, WebM, M4V, MOV, OGV, Blender, ZIP and text files. Use ZIP for multi-file projects. For [link-only entries](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/templates/link.json), omit both file arguments.

5. Check [the gallery](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/index.html) locally. Commit the new `samples/` folder and rebuilt `dataset/` text files. Keep local SQLite databases, private drafts and logs off GitHub.

## Benchmark submissions

Read the [protocol](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/docs/benchmark.md). Prepare a series before running it. These commands create local drafts without calling any models.

```sh
python zoo.py plan pelican-svg-en-v1 mymodel-dec
python zoo.py plan pelican-image-en-v1 myimages-dec
python zoo.py prompt pelican-svg-en-v1
```

The first command prepares five drafts per agent track. The second prepares five image attempts. Fill in the actual settings, timestamps, status and all placeholders in `.local/plans/<series>/`. Import each attempt with `add`, including failures. A batch must be complete before building. Submit one full track if the other is unavailable.

## Develop the gallery

Browsing and art submissions need no Node.js installation. To change the frontend, use Node.js 22 and edit the TypeScript modules in [web/src](https://github.com/Richyyyyyyyyy/PelicanZoo/tree/main/web/src). Start at [main.ts](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/web/src/main.ts).

```sh
npm ci --ignore-scripts
npm run build
```

`npm run typecheck` checks the frontend and the data in `dataset/gallery.js` against [the catalog types](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/web/src/catalog.ts). If you changed the data, run `python zoo.py build` first. For quick edits, `npm run dev` watches the source and rebuilds the bundle. Refresh [index.html](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/index.html) to see the result.

Run `npm run build` before committing. It runs the type checker and bundles the modules with esbuild. Commit the generated `web/dist/gallery.js` with the source so a fresh clone works offline. CI rebuilds it and checks for differences.

## Review and deployment

Check attribution, privacy, permissions, any manual edits and the actual model evidence. Review unfamiliar source and dependencies before isolated rendering. The validator checks files and metadata. It does not establish authorship or art quality.

[CI](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/.github/workflows/check.yml) rebuilds the catalog and players from records, builds SQLite and checks the gallery in desktop, tablet and mobile layouts. On `main`, [Pages](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/.github/workflows/pages.yml) publishes the tested artifact. Reproduce the package locally with `python zoo.py build` and `python zoo.py site` using a fresh directory, or specify another destination such as `.local/preview-2`.

### Automatic playback

All subjects and contributors use the same rules. Merged submissions and direct additions automatically receive players during the build. No separate permission list is needed. Include a still PNG if possible. It also appears in new GitHub discussions and links back to the work.

Self-contained HTML and animated SVG run in sandboxed frames. Bundle dependencies inline because the player blocks remote resources. Downloads of these originals retain the .bin suffix on the server. Animated images and videos use native playback, subject to browser codec support. Video starts muted and loops. ZIP and Blender projects remain available for download. To show them in motion, also submit a browser-playable render.

Visible cards play online and offline. Offscreen players unload and start over on return. The gallery respects reduced motion by default.

For new prompts, submit paired English and Chinese IDs with the same task constraints. Preserve previous versions once used.
