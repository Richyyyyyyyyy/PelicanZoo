<div align="center">

<a href="https://richyyyyyyyyy.github.io/PelicanZoo/?lang=en"><img src="web/park.svg" width="100%" alt="PelicanZoo"></a>

English · [简体中文](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/README.zh-CN.md)

**A museum of digital art and a very slow driving test for birds.**

[Visit the zoo](https://richyyyyyyyyy.github.io/PelicanZoo/?lang=en) · [Try a prompt](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/prompts/registry.json) · [Browse the data](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/dataset/coverage.md) · [Submit a work](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/CONTRIBUTING.md)

[![GitHub Pages](https://github.com/Richyyyyyyyyy/PelicanZoo/actions/workflows/pages.yml/badge.svg)](https://github.com/Richyyyyyyyyy/PelicanZoo/actions/workflows/pages.yml)

</div>

Ask a model a simple question.

> Generate an SVG of a pelican riding a bicycle.

Now look at the pedals.

Some models remember the reflections in the water and forget the chain. Some draw a perfect little sailboat on the horizon while the bird propels itself by telepathy. Ask the same question six months later and the feet might finally touch the pedals.

**We keep the whole flock.** PelicanZoo collects digital artwork, original files and the circumstances in which they were made. Over time, we want to see what changes as models and their tools evolve. A spectacular crash belongs in the collection just as much as a smooth ride.

## Meet the residents

| [Special Delivery](https://richyyyyyyyyy.github.io/PelicanZoo/#art/20261212-5da429f3) | [The Blue Bike](https://richyyyyyyyyy.github.io/PelicanZoo/#art/20261206-575c60e1) | [Above the Bay](https://richyyyyyyyyy.github.io/PelicanZoo/#art/20260924-f1611d4b) |
| :---: | :---: | :---: |
| [![Flower delivery by bicycle](samples/pelican-2d-zh-v1/20261212-5da429f3/preview.png)](https://github.com/Richyyyyyyyyy/PelicanZoo/tree/main/samples/pelican-2d-zh-v1/20261212-5da429f3) | [![Blue bicycle on the beach](samples/pelican-2d-zh-v1/20261206-575c60e1/preview.png)](https://github.com/Richyyyyyyyyy/PelicanZoo/tree/main/samples/pelican-2d-zh-v1/20261206-575c60e1) | [![Pelican cycling on the coast](samples/pelican-image-zh-v1/20260924-f1611d4b/preview.png)](https://github.com/Richyyyyyyyyy/PelicanZoo/tree/main/samples/pelican-image-zh-v1/20260924-f1611d4b) |
| Codex Desktop · HTML | MiniMax Code · HTML | Image generation · PNG |

[Open the gallery](https://richyyyyyyyyy.github.io/PelicanZoo/) to compare two works, ring the bell or surprise yourself. Each work has its own shareable link, GitHub reactions and discussion via [giscus](https://giscus.app/). For offline browsing, clone the repository and open [index.html](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/index.html).

Watch the pedals turn on the gallery cards. Open [Along the Seafront](https://richyyyyyyyyy.github.io/PelicanZoo/#art/20261119-coast) to try the artist's speed controls, restart or enlarge the ride. HTML, animated SVG, animated images and video play automatically on visible cards across the collection. Switch autoplay off to browse stills. Review downloaded source before running it.

Click a title or preview in an [artwork discussion](https://github.com/Richyyyyyyyyy/PelicanZoo/discussions/1) to go straight to that exhibit. The discussion key stays the same in English and Chinese.

These exhibits are historical. Their model labels come from the generation records. A **5.6 Luna · visual review** badge means the archive owner attributed the output to Luna by inspecting the picture. We preserve the requested ID separately. This judgment has no upstream receipt. An unverified route may also have changed.

## Three ways to take the test

| Track | Question | Conditions |
| --- | --- | --- |
| `claude-code` | What changes when you swap models? | Pin Claude Code, tool permissions, prompt and budget. Record the provider and adapter. |
| `native` | What can the whole product do? | Use the model developer’s own agent and record its exact version. |
| `text-to-image` | Can the image model draw a convincing ride? | Save the original still. Report native generation and controlled sampling separately. Diffusion models are welcome. |

The default is five attempts per condition, including timeouts and failures. Historical and community entries have separate shelves. Read the [protocol](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/docs/benchmark.md), [coverage report](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/dataset/coverage.md) and [record guide](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/docs/records.md) before comparing runs.

The [prompt collection](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/prompts/registry.json) includes English and Chinese editions of classic SVG, 2D animation, Canvas, Three.js, a 4,096-byte challenge, freestyle and text-to-image. Each language has its own versioned ID. Please send us the missing generations, local checkpoints and oddball models.

**Side quests** are strictly for fun. Sun Wukong can cross the sky on a cloud, so why is he taking flying lessons? And did anybody ask the polar bear before Qin Shi Huang climbed aboard?

## Bring your own bird

Pencil sketches, code, AI artwork and human touch-ups are all welcome. [Submit a work](https://github.com/Richyyyyyyyyy/PelicanZoo/issues/new?template=submission-en.yml) with a title, credit, license and the file or a link. For somebody else’s work with unclear permissions, send just the credit and original URL. Prefer a pull request? See [CONTRIBUTING.md](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/CONTRIBUTING.md).

## Study the flock

Download [JSONL](https://richyyyyyyyyy.github.io/PelicanZoo/dataset/results.jsonl) or build a local SQLite database with Python 3.10+.

```sh
python -m pip install -r requirements.txt
python zoo.py check
python zoo.py db
```

The `results` table contains every record. The `benchmark`, `image_benchmark` and `routing` views separate experiments and routing evidence. The `usage_costs` view shows token counts, standard API estimates, alternate route estimates and actual charges when known. See the [pricing method](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/docs/records.md#token-usage-and-api-prices). Keep private conversations and hidden reasoning out of the repository.

Want to work on the zoo itself? The [gallery](https://github.com/Richyyyyyyyyy/PelicanZoo/tree/main/web/src) uses TypeScript and native browser APIs. See the [frontend build guide](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/CONTRIBUTING.md#develop-the-gallery).

Inspired by [Simon Willison’s bicycle test](https://github.com/simonw/pelican-bicycle). Visit our neighbors at [Pelican Benchmark](https://pelicanbenchmark.com/) and [PelicanMap](https://pelicanmap.aveniqa.com/).

[MIT](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/LICENSE) covers project tools, documentation and gallery code. [Artwork and previews](https://github.com/Richyyyyyyyyy/PelicanZoo/blob/main/docs/artwork-terms.md) retain the terms in each record.

*Please check that you still have your bicycle on the way out.*
