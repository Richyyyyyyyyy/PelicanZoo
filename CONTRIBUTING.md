English · [简体中文](CONTRIBUTING.zh-CN.md)

# Bring a bird to PelicanZoo

A third foot is fine. If you erased it, tell us. Human edits belong in the community collection.

## Send a work without Git

[Open a submission](https://github.com/Richyyyyyyyyy/PelicanZoo/issues/new?template=submission-en.yml). Include a title, public credit, license and a file or link. A short story is welcome. Hand-drawn art needs no model metadata. For model work, share the actual prompt, provider, requested model, agent version, effort, timing and edits if known.

Only contribute material you can share. For someone else’s work with uncertain permissions, provide a public source link and credit. Remove private conversations, hidden reasoning, credentials, signed URLs, local paths and personal details from submissions.

## Submit a pull request

Use Python 3.10+ and install `python -m pip install -r requirements.txt` in a virtual environment.

1. Copy [the community card](templates/community.json) outside the repository or into the ignored `.local/` folder. Choose a unique lowercase ID using letters, digits and hyphens. IDs identify discussions, so keep them stable.
2. Pick a [prompt ID](prompts/registry.json) or use `custom`. Keep the actual input in `prompt`. Hand-drawn art can omit this field. English display titles can go in `title_en`.
3. Choose a license. `LicenseRef-ArchiveOnly` permits inclusion, display and distribution with the repository. You can also choose CC0-1.0, CC-BY-4.0, CC-BY-SA-4.0 or MIT.
4. Import the unchanged original and, optionally, a PNG screenshot.

```sh
python zoo.py add ../entry.json --file ../art.svg --preview ../preview.png
python zoo.py build
python zoo.py check
python -m unittest discover -s tests
```

Supported originals include SVG, HTML, PNG, JPG, WebP, GIF, MP4, WebM, Blender, ZIP and text files. Use ZIP for multi-file projects. For [link-only entries](templates/link.json), omit both file arguments.

5. Check [the gallery](index.html) locally. Commit the new `samples/` folder and rebuilt `dataset/` text files. Keep local SQLite databases, private drafts and logs off GitHub.

## Benchmark submissions

Read the [protocol](docs/benchmark.md). Prepare a series before running it. These commands create local drafts without calling any models.

```sh
python zoo.py plan pelican-svg-en-v1 mymodel-dec
python zoo.py plan pelican-image-en-v1 myimages-dec
python zoo.py prompt pelican-svg-en-v1
```

The first command prepares five drafts per agent track. The second prepares five image attempts. Fill in the actual settings, timestamps, status and all placeholders in `.local/plans/<series>/`. Import each attempt with `add`, including failures. A batch must be complete before building. Submit one full track if the other is unavailable.

## Review and deployment

Check attribution, privacy, permissions, any manual edits and the actual model evidence. Review unfamiliar source and dependencies before isolated rendering. The validator checks files and metadata. It does not establish authorship or art quality.

[CI](.github/workflows/check.yml) tests records, builds SQLite and checks the gallery in desktop, tablet and mobile layouts. On `main`, [Pages](.github/workflows/pages.yml) publishes the tested artifact. Reproduce the package locally with `python zoo.py site` using a fresh directory, or specify another destination such as `.local/preview-2`. The site serves original files as inert .bin downloads with the original extension restored on save.

### HTML playback

New submissions start as stills. Maintainers review standalone HTML for external requests, navigation, storage access, obfuscation and resource usage. Test it in isolation. For a reviewed, completed work with a PNG preview, add its ID and exact original SHA-256 to [web/playback.json](web/playback.json). Run `python zoo.py build`, inspect and commit the generated player alongside the catalog. Remove approval and the old generated file if the work changes. Treat any manifest edit as a code review. Reviewers should confirm the hash against the actual file.

The same sandboxed player works offline and online. Only visible cards run, and the preview size comes from the PNG. Offscreen players are unloaded and start over when they reappear. The gallery respects reduced motion by default. Viewers can switch to a still at any time.

For new prompts, submit paired English and Chinese IDs with the same task constraints. Preserve previous versions once used.
