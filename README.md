# Signal Desk Motion Pack

Original motion graphics for short news explainers (9:16, 1080 x 1920, English), made for the
Signal Desk / Verified Update look. Everything here is built from scratch and released under the MIT license.

- **Templates**: animated cards and overlays (`templates/`)
- **Elements**: transparent clips for stamps, arrows, underlines, highlights and marks (`elements/`)
- **Typography**: animated one-line text in several fonts and motions (`typography/`)
- **Backgrounds**: seamless looping backgrounds (`backgrounds/`)
- **Audio**: sound effects and music beds, synthesized here (`audio/files/`)
- **Brand**: colors, fonts and sizes in `brand/brand.json`
- **Catalog**: `catalog/CATALOG.md` and `catalog/index.json`, built from the files on disk by `catalog/build_catalog.py`

Start here: [docs/QUICK-START.md](docs/QUICK-START.md)

## What is not included

- Native After Effects (.aep) and Premiere Pro (.mogrt) project files.
- Stock footage, stock music, photos of real people, or any font outside the open license list in [LICENSES.md](LICENSES.md).

## How it is built

- `engine/` draws each scene in headless Chromium, one frame at a time, at 30 fps.
- `tools/render.mjs` captures the frames and encodes them with ffmpeg: transparent WebM (VP9 with alpha) or MP4.
- `templates/*/scene.js`, `elements/element.js`, `backgrounds/background.js`, `typography/typo.js` are the editable sources. Each template has a `props.json`.
- `audio/generate.py` synthesizes the sounds; `audio/qa.sh` measures loudness and clipping.

## Rebuild the catalog

```
python3 catalog/build_catalog.py
```

## License

MIT (see [LICENSE](LICENSE)). Font licenses are listed in [LICENSES.md](LICENSES.md).
