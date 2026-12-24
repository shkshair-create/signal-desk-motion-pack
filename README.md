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
- `tools/render.mjs` captures the frames and encodes them with ffmpeg. Formats: transparent WebM (VP9 with alpha), MP4 (H.264, no alpha), and ProRes 4444 `.mov` (with alpha, editing master, large files). Set `SD_MP4_CRF` to change MP4 quality (default 18; batch 2 backgrounds used 22 to keep the repo small, except the four noise-field files noted below).
- Formats in the repo today: transparent WebM for the elements and the batch 1 typography and template clips; ProRes `.mov` for the four stamps, the ribbon banner, the location pin and six batch 2 elements (not for the rest, to keep the repo small). Anything else can be made with `tools/render.mjs` and the scene files.
- `templates/*/scene.js`, `elements/element.js`, `backgrounds/background.js`, `typography/typo.js` are the editable sources. Each template has a `props.json`.
- `audio/generate.py` synthesizes the sounds; `audio/qa.sh` measures loudness and clipping.

## Rebuild the catalog

```
python3 catalog/build_catalog.py
```

## License

MIT (see [LICENSE](LICENSE)). Font licenses are listed in [LICENSES.md](LICENSES.md).

## Counts (batch 2, verified)

Counted from the files on disk by `catalog/build_catalog.py`. Every file was decoded and checked for size, duration, frame size and alpha.

| Category | Files |
| --- | --- |
| Templates | 17 |
| Typography | 24 |
| Backgrounds | 84 (21 kinds x 4 brand themes, 6.0 s loops) |
| Elements | 49 (43 kinds) |
| Audio | 60 WAV |
| **Total** | **234** |

## Batch 2 (what changed)

- Backgrounds: four weak looks reworked (radial-drift, rings-expand, particles-rise, noise-field) and nine new kinds added: radar-sweep, hex-grid, topo-lines, spotlight-beam, glow-streaks, bokeh-drift, ticker-bands, data-bars, flow-lines. Batch 2 adds MP4 backgrounds in the four brand themes (60 new files; 24 files in batch 1).
- Backgrounds, file size note: the noise-field files are very fine grain and were large at the default CRF. The breaking-red and night-gold noise-field files were re-encoded at CRF 36, and the signal-teal and finance-green files at CRF 30 (slow preset), to keep them small. They keep 1080 x 1920, 6.0 s, yuv420p, and match the original frames closely.
- Elements: 27 new element kinds (16 before, 43 now): stamps for breaking, live, exclusive and developing; location pin, target lock, progress ring, speech bubble, star badge, ribbon banner, subscribe bell, and more. New clips are transparent WebM; ProRes `.mov` for six of them.
- Audio: 36 new WAV files (24 before, 60 now) from the existing generators with new parameter sets (`audio/generate.py`, `audio/params.json`). Loudness and clipping report in `audio/qa/report.tsv`.
- Catalog: rebuilt with `python3 catalog/build_catalog.py`. Counts in `catalog/CATALOG.md` are the real files found on disk.
- Preview: `previews/preview-batch2.mp4` (48 s, 9:16, under 14 MB) and `previews/contact-sheet-batch2.png` (sample frames of the backgrounds and elements).

## Known weak spots

- The `click-ripple` element is a short one-second tap ring that fades out fully by design. It is small and subtle on its own.
- Backgrounds are 6.0 s seamless loops; the MP4 backgrounds have no alpha by design.
- The ProRes `.mov` masters are only for the stamps and a few elements, to keep the repo small.
