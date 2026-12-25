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
- Formats in the repo today: transparent WebM for the elements, typography and templates (batches 1 to 4); MP4 for backgrounds; ProRes `.mov` masters for some elements (22 files in total, including the stamps and the ribbon banner). Anything else can be made with `tools/render.mjs` and the scene files.
- `templates/*/scene.js`, `elements/element.js`, `elements/element4.js`, `backgrounds/background.js`, `backgrounds/background4.js`, `typography/typo.js`, `typography/typo4.js` are the editable sources. Each template has a `props.json`.
- `audio/generate.py` and `audio/generate4.py` synthesize the sounds; `audio/params-batch4.json` holds the batch 4 settings; `audio/qa.sh` measures loudness and clipping.
- Batch 6: `templates/explainer-b6/scene.js` (23 explainer layouts), `typography/typo6.js`, `elements/element6.js`, `audio/generate6.py`.
- Batch 5: `tools/bokeh_glow.py` draws the bokeh-orb loops with numpy and pipes them to ffmpeg (`python3 -I tools/bokeh_glow.py --out DIR --all --jobs 3`). `templates/broadcast-kit/scene.js` holds the nine broadcast kinds. `audio/generate5.py` makes the batch 5 sounds.

## Counts (batch 8, verified)

Counted from the files on disk by `catalog/build_catalog.py` (1,697 files in the catalog). Every new file was checked with ffprobe (vp9 with alpha for typography, 8 s for the explainers and broadcast clips, 48 kHz WAV for audio). Batch 8 added 216 new files. The 400 target was not reached.

| Category | Files |
| --- | --- |
| Templates | 362 (340 before + 22 new explainer-b7 MP4s) |
| Typography | 256 (176 before + 80 new) |
| Backgrounds | 326 (unchanged) |
| Elements | 300 (unchanged) |
| Audio | 453 WAV (339 before + 114 new) |
| **Total** | **1697** of 3000 |

The count-up re-renders replaced existing files and are not counted as new: `typography/number-countup/` (4 clips in condensed, display, mono and poster) and `templates/broadcast-kit/out/` (6 clips: bar-count, rank-bars and donut-share, each in breaking-red and signal-teal).

## Batch 8 (what changed)

- Explainer gaps filled: 22 of the batch 7 explainer-b7 renders that were missing or broken now exist and pass ffprobe (for example steps, timeline-h, process-flow, map-callout, comparison-table, bar-chart, intro-title, ranking-top5, why-matters square, and others). Run with `templates/explainer-b7/scene.js`.
- Count-up fix on the broadcast kit: bar-count (breaking-red, signal-teal), rank-bars (breaking-red, signal-teal) and donut-share (breaking-red, signal-teal) now start at 0 for the first second. The donut-share signal-teal clip was re-rendered last, so it is the newest.
- Count-up fix on typography: `typography/number-countup/` (4 files) re-rendered with the same start-at-zero timing.
- 80 new typography clips in `typography/`: eight effects (lower-third-slide, question-hook, takeaway-line, count-dial, key-phrase-stagger, myth-strike, orb-glow-reveal, chip-slide) in four fonts (condensed, display, mono, poster), with plain and orb looks, portrait and landscape sizes, 3 s each, transparent WebM. Drawn by `typography/typo7.js`.
- 114 new sound files in `audio/files/`: 108 short sound effects (whoosh, rise, impact, tick, click, chime, glass, notify, sting, pop, toggle, swipe, error) and 6 music beds (pad-soft, pulse-light, drone-deep, arp-clean, tension-low, glow-warm). All are 48 kHz, peaks at -3 dBFS or lower (no clipping). Made by `audio/generate7.py` with settings in `audio/params-batch8.json`.
- Preview: `previews/preview-batch8.mp4` (51 s, 9:16 at 720 x 1280, 1.4 MB, no sound, because no audio was added to the preview) and `previews/contact-sheet-batch8.png` (14 frames).

## Batch 8 weak spots

- No transparent elements (connectors, arrows, call-outs, badges, pictograms, step indicators) were made in this batch. The elements count is unchanged at 300.
- Four landscape orb explainers stalled in the renderer on every try (two or three tries each) and were stopped by the watchdog. They are missing: why-matters (orb land, breaking-red), glossary (orb land, paper-light), pros-cons (orb land, signal-teal), outro-recap (orb land, paper-light). Plain landscape cause-effect (night-gold) hangs deterministically, so it is also missing. The outro-recap orb land finance-green file was deleted (it was empty after a timeout) and not re-rendered.
- Renders were slow in parallel, so the lanes ran two at a time. Some clips that stalled were re-queued and then passed.
- Typography and audio were checked with ffprobe, levels and a few stills. Every clip was not checked by eye. The process-flow orb square night-gold explainer is valid but small (66 KB); it was not checked by eye.
- The 400 target was not reached (216 new files). Quality was checked on stills and by ffprobe, not by eye on every clip.

## Batches left (estimate)

About 4 more batches to reach 3000 at the current pace (1,303 files still to make). Batch 9 should add the transparent elements that were skipped here, then fix the four landscape orb explainers (try them one at a time), then add more typography and sound. This is a plan only and not started.

## Counts (batch 7, verified)

Counted from the files on disk by `catalog/build_catalog.py` (1,481 files in the catalog). Every new MP4 was checked with ffprobe (dimensions, length of 8 s, and no truncated files). Batch 7 added 165 files. The 400 target was not reached.

| Category | Files |
| --- | --- |
| Templates | 340 (241 before + 99 new) |
| Typography | 176 (unchanged) |
| Backgrounds | 326 (260 before + 66 new) |
| Elements | 300 (unchanged) |
| Audio | 339 WAV (unchanged) |
| **Total** | **1481** of 3000 |

The 99 new templates are 96 explainer-b7 MP4s and 3 explainer-b6 paper-light count-up files that were not in the repo before. The 15 explainer-b6 count-up fixes replaced existing files and are not counted as new.

## Batch 7 (what changed)

- Orb backgrounds: `backgrounds/bokeh-orb-b7/` has 66 new loops in six palettes (mint-coral, indigo-ice, copper-teal, plum-peach, lagoon-lime, graphite-cyan). 42 are portrait 1080 x 1920 (30 at 12 s, 12 at 8 s), 12 are square 1080 x 1080 and 12 are landscape 1920 x 1080. Drawn by `tools/bokeh_glow.py --batch7`.
- 16:9 and 1:1 explainers: `templates/explainer-b7/scene.js` adds five new layouts (faq, data-table, connector-flow, venn-overlap, layers-stack) and delegates the 23 batch 6 layouts to `templates/explainer-b6/scene.js`. Any aspect ratio is supported: the 9:16 canvas is centred on a full-frame background at landscape and square sizes.
- 96 new explainer MP4s in `templates/explainer-b7/out/`: plain and orb looks, in landscape (24 plain, 18 orb), square (24 plain, 20 orb) and portrait (5 plain, 5 orb) sizes, 8 s each, with the five brand colourways spread across them.
- Count-up fix: bar-chart, donut-share and number-reveal in `templates/explainer-b6/scene.js` now start counting at 1.0 s, so the first second shows the zero value. The 15 explainer-b6 files in `templates/explainer-b6/out/` were re-rendered (5 themes each). The same fix is in `typography/typo6.js` (number-countup) and `templates/broadcast-kit/scene.js` (bar-count, rank-bars and the donut lead figure), but those existing clips were not re-rendered.
- Preview: `previews/preview-batch7.mp4` (128 s, 9:16 at 720 x 1280, 2.8 MB, no sound) and `previews/contact-sheet-batch7.png` (14 sample frames).

## Batch 7 weak spots

- 26 of the 122 planned explainer-b7 renders are missing. Most are orb looks at landscape or square size, and a few plain ones (steps square, timeline-h, cause-effect, process-flow, map-callout, comparison-table). The renders were too slow when run in parallel, and the time ran out. Missing: steps (plain sq, orb land), timeline-h (plain land, plain sq, orb sq), cause-effect (plain land), pros-cons (orb land), comparison-table (plain sq), process-flow (plain land, plain sq), map-callout (plain land), bar-chart (orb land), line-trend (orb land), ranking-top5 (orb sq), glossary (orb land, orb sq), why-matters (orb land, orb sq), source-bar (orb land, orb sq), intro-title (orb land, orb sq), outro-recap (orb land, orb sq), chapter-divider (orb land, orb sq).
- Typography and broadcast-kit clips were not re-rendered after the count-up fix, so their existing files still animate in the first second.
- No typography or sound sets were made in this batch.
- The 400 target was not reached (165 new files). Quality was checked on stills and by ffprobe, not by eye on every clip.

## Batches left (estimate)

About 4 more batches to reach 3000 at the current pace. The next batch should finish the 26 missing explainer renders first, then re-render the typography and broadcast-kit count-ups, then add typography and sound sets.

## Counts (batch 6, verified)

Counted from the files on disk by `catalog/build_catalog.py` (1,316 files in the catalog). Every new MP4, WebM and WAV was checked with ffprobe: size, dimensions, length, alpha flag (WebM) and sample format (WAV, 48 kHz mono 16-bit). The explainer set was checked by eye on stills and in the preview.

| Category | Files |
| --- | --- |
| Templates | 241 (103 before + 138 new) |
| Typography | 176 (152 before + 24 new) |
| Backgrounds | 260 (unchanged) |
| Elements | 300 (268 before + 32 new) |
| Audio | 339 WAV (303 before + 36 new) |
| **Total** | **1316** of 3000 |

Batch 6 added 230 files. The 400 target was not reached. The explainer set is the focus of this batch, and the count was kept to work that was checked file by file.

## Batch 6 (what changed)

- Focus: explainer videos. The new `templates/explainer-b6/scene.js` has 23 layouts, chosen by the `kind` prop: definition, steps, timeline-h, cause-effect, pros-cons, comparison-table, process-flow, map-callout, bar-chart, line-trend, donut-share, pictogram, quote-source, summary, question-hook, number-reveal, ranking-top5, glossary, why-matters, source-bar, intro-title, outro-recap and chapter-divider. Each is 8 s, 9:16, 1080 x 1920.
- Themes: plain looks in four colourways (signal-teal, breaking-red, finance-green, night-gold), 92 files. Orb looks (the soft glowing orb backdrop from the reference) in two colourways (breaking-red, night-gold), 46 files. Total: 138 MP4 files.
- Typography: 24 new transparent WebM clips, 3 s, in six motions: highlight-sweep, kinetic-key, number-countup, caption-bar (typography item only, never applied to member videos), underline-draw and word-cascade. Each is in four font styles (condensed, display, mono, poster).
- Elements: 32 new transparent WebM clips, 2.4 s, eight kinds: connector-dash, pin-drop, donut-arc, bar-up-3, check-circle, cross-circle, quote-mark, number-badge. Each is in four colours (accent, accent2, ok, danger).
- Audio: 36 new WAV files from `audio/generate6.py` (settings in `audio/params-batch6.json`): 32 one-shots (sfx6-wipe, sfx6-rise, sfx6-thud, sfx6-step, sfx6-reveal, sfx6-pop) and 4 seamless beds (bed6-pad-calm, bed6-pulse-steady, bed6-drone-news, bed6-pad-bright).
- Previews: `previews/batch6.mp4` (68 s, 9:16, with sound, 7.2 MB) and `previews/batch6-contact.png` (34 sample frames from the preview).

## Batch 6 weak spots

- 16:9 and 1:1 versions of the explainers were not made. The layouts are fixed at 9:16, so these are a weak spot until responsive layouts are added.
- No new orb backgrounds were added in this batch. The orb look uses the existing bokeh-orb loops from batch 5.
- Orb explainers are in two colourways only (breaking-red and night-gold), not four.
- Some count-up numbers and bars are still animating in the first second, so a single frame can show a partial value. Each clip ends on its final value.
- The 400 target was not reached (230 new files). Quality was put first.

## Batches left (estimate)

About 5 more batches at the batch 5 and 6 pace (roughly 230 to 350 files each) to reach 3000. The explainer 16:9 and 1:1 versions and more orb backgrounds would make the most of the next one.

## Counts (batch 5, verified)

Counted from the files on disk by `catalog/build_catalog.py` (1,086 files in the catalog). Every new file was decoded with ffmpeg to check that it is not cut short, and the sizes and dimensions were checked. The bokeh-orb loops and broadcast kits were also checked by eye on stills and in the preview.

| Category | Files |
| --- | --- |
| Templates | 103 (83 before + 20 new) |
| Typography | 152 (104 before + 48 new) |
| Backgrounds | 260 (180 before + 80 new) |
| Elements | 268 (172 before + 96 new) |
| Audio | 303 WAV (193 before + 110 new) |
| **Total** | **1086** of 3000 |

Batch 5 added 354 files. Earlier flat bokeh-orb files (12) were deleted on purpose, because the new bokeh-orb family replaces them. The total is 1,086 of 3,000, so the 3,000 target is not reached yet.

## Batch 5 (what changed)

- Look: a more professional, broadcast-style direction, built from the two reference images. Deep dark bases, soft out-of-focus colour orbs, glass cards, strong headline hierarchy and eased motion. The look was redesigned, not recoloured.
- Backgrounds, bokeh-orb: 66 loops of 12 seconds, in 12 palettes (ember-mint, teal-blue, gold-amber, violet-magenta, emerald-lime, sunset, ice-blue, rose-gold, ocean-cyan, forest-jade, ruby-violet, signal-teal-mix). Each palette has five layouts (scatter, arc, column, dense, giant), in 9:16 (1080 x 1920). Six of them are landscape (1920 x 1080). The renderer is `tools/bokeh_glow.py`.
- Backgrounds, other looks: diagonal-shimmer (4), dot-matrix-wave (6), equalizer-bars (1) and ring-pulse-halo (3), as 6.0 s MP4 loops.
- Templates, broadcast-kit (new): nine animated kinds with real motion, not just text sliding in: bar-count (bars with count-up numbers), rank-bars, donut-share, line-trend, compare-rows (with arrows and a percent pill), stat-glass (a glass stat card), list-stagger, headline-orb (orb backdrop with a headline) and quote-orb (quote card on the orb look). Each kind is in signal-teal and breaking-red, 8 s, 9:16. Also lower-third-glass in both colourways as transparent WebM (alpha), 6 s.
- Templates, explainer-kit: the "Then and now" two-stat scene is rebuilt. It has two real bars that grow with an overshoot, count-up numbers, an arrow that draws itself, a "+100%" pill and a glass takeaway card. The old flat version is replaced in `templates/explainer-kit/scene.js`.
- Typography: 48 new transparent WebM clips, 3 s: six motions (typewriter, wipe-reveal, flip-words, tilt-swing, blur-resolve, word-stack), each in four font styles (condensed, display, mono, poster) and two colours (text and accent).
- Elements: 96 new transparent clips (16 kinds, six colourways each).
- Audio: 110 new WAV files at 48 kHz mono, made with `audio/generate5.py` from `audio/params-batch5.json`. Peaks are kept below full scale, with no clipped samples.
- Previews: `previews/batch5.mp4` (54 s, 9:16, with sound, 6.7 MB) and `previews/batch5-contact.png` (sample frames from the preview).

## Batch 5 weak spots

- Broadcast-kit templates are in two colourways only (signal-teal and breaking-red). finance-green and night-gold were not rendered in this batch.
- The 66 bokeh-orb loops differ mainly by palette and layout (five layouts). Distinct looks grow more slowly than the file count.
- Most new items are 9:16 only. The landscape set is small (six bokeh-orb loops).
- The ProRes `.mov` master for lower-third-glass was left out (about 66 MB each). The transparent WebM with alpha is kept.
- The rebuilt "Then and now" scene is checked as a still only. An MP4 of it was not rendered in this batch.
- In bar-count, the takeaway card sits close to the axis labels and its text is tight at the bottom.
- The batch 5 count is 354 new files, below the 400 target. Quality was put first, so the volume was not pushed further.

## Counts (batch 4, verified)

Counted from the files on disk by `catalog/build_catalog.py`. Every new file was decoded with ffprobe and checked for size and duration. Audio was checked for clipping and loudness.

| Category | Files |
| --- | --- |
| Templates | 83 (33 before + 50 new) |
| Typography | 104 (40 before + 64 new) |
| Backgrounds | 180 (100 before + 80 new) |
| Elements | 172 (60 before + 112 new) |
| Audio | 193 WAV (99 before + 94 new) |
| **Total** | **732** of 3000 |

Batch 4 added 400 files. Seven earlier background files were re-rendered brighter, so they were replaced rather than added.

## Batch 4 (what changed)

- Typography: eight new kinetic motions (letter-drop, slide-mask, glitch-type, bounce-in, rotate-in, outline-fill, caption-pop, caption-karaoke), transparent WebM, 3 s. The caption styles are typography items only and are never applied to a member video.
- Backgrounds: sixteen new looks (aurora-bands, sun-burst, prism-stripes, bokeh-drift, wave-lines, diagonal-bars, halftone-pulse, orbit-dots, soft-blobs, beam-sweep, checker-slide, plasma-glow, confetti-drift, spark-field, pinwheel, mesh-gradient) in the brand colourways, as 6.0 s MP4 loops. They are brighter than batch 3, with a soft accent glow over the gradient.
- Templates: one new explainer kit with ten editable scene kinds (quote-card, two-stat, timeline-steps, checklist, myth-fact, key-facts-grid, source-stack, question-answer, poll-bars, before-after). Each has editable props in `scene.js`.
- Elements: sixteen new transparent clips (burst-star, ring-pulse, arrow-curve, wave-divider, tag-slant, badge-round, scribble-circle, bracket-round, sparkle-four, speech-bubble, shield-check, lock-open, star-rating, chevron-stack, progress-ring, signal-bars), with ProRes masters for some.
- Audio: 94 new WAV files at 48 kHz mono: whooshes, risers, hits, ticks, UI pops, toggles, chimes, error and success sounds, and four music beds (pad, pulse, drone, arpeggio). Peaks sit at -3 dBFS, with no clipped samples. Loudness is in `audio/qa/report.tsv`.
- Previews: `previews/batch4.mp4` (62 s, 9:16, with sound, under 14 MB) and `previews/batch4-contact.png` (sample frames).

## Batch 4 weak spots

- Many files are colour variants of the same design, so the number of distinct looks grows more slowly than the file count.
- ProRes `.mov` masters duplicate some WebM designs; they are there for editing, not as new looks.
- Most new items are 9:16 (1080 x 1920) only. Landscape versions are few.
- The audio count (94 new) is below the 100 to 140 that was planned.
- Eight background files were cut short during the first render. They were re-rendered and checked to 6.0 s each.
- The explainer checklist had its first row overlapping the title. Fixed and re-rendered.

## Counts (batch 3, earlier)

## Rebuild the catalog

```
python3 catalog/build_catalog.py
```

## Originals, previews and downloads

There are two copies of every file, and only one of them is ever changed:

- **Originals** (this repo, `main`, and the GitHub release files): full quality, byte for byte what the
  render produced. They are never re-encoded, moved or deleted by the website steps. Each category has
  one release (`originals-templates`, `originals-typography`, `originals-backgrounds`,
  `originals-elements`, `originals-audio`), each with a `SHA256SUMS.txt` for checking a download.
  Files that share a name inside a category are published under their full path (`/` becomes `__`).
- **Previews** (website only): smaller copies the gallery plays. They are made from the originals
  by `tools/build_site.py` on the `gh-pages` branch: video at 540 px on the short side (H.264 MP4,
  or VP9 WebM where the picture has transparency), audio as 96 kbit/s mono MP3. Each preview is
  cached by the original's file hash, so a rebuild only encodes new or changed files.

### Adding a batch

Run these from the root of this repo, in order, after the new files are rendered:

```
python3 catalog/build_catalog.py         # 1. list the new files in the catalog
python3 tools/publish_assets.py          # 2. upload the originals to their releases, write catalog/release-map.json
python3 catalog/build_catalog.py         # 3. rebuild the catalog so it has the download links
git add catalog tools README.md && git commit -m "..." && git push origin main
```

Then, in the `gh-pages` checkout, run `python3 tools/build_site.py --publish`. That fetches `main`,
reads the release map, makes the previews (only for new files), and pushes the site.

`tools/publish_assets.py` options: `--dry-run` (print the plan, no network writes), `--verify N`
(download N random originals and compare checksums), `--category NAME` (one category only).
It skips files already on a release with the same size and checksum, so it can be run again after
an interruption. It needs write access to GitHub Releases (the uploads connection). If that access is
missing, it stops with a message and the site keeps working: the download buttons then point at the
originals on `main`.

## License

MIT (see [LICENSE](LICENSE)). Font licenses are listed in [LICENSES.md](LICENSES.md).

## Counts (batch 3, verified)

Counted from the files on disk by `catalog/build_catalog.py`. Every new file was decoded with ffprobe and ffmpeg and checked for size, duration, frame size and alpha.

| Category | Files |
| --- | --- |
| Templates | 33 (8 new kinds in batch 3, each with a colour variant) |
| Typography | 40 (4 new kinds x 4 styles in batch 3) |
| Backgrounds | 100 (25 kinds x 4 brand themes, 6.0 s loops) |
| Elements | 60 (54 kinds) |
| Audio | 99 WAV |
| **Total** | **332** of 3000 |

Batch 3 added 98 files: 16 templates, 16 typography, 16 backgrounds, 11 elements and 39 WAV files.

## Batch 3 (what changed)

- Backgrounds: four new kinds (chevron-flow, ribbon-waves, scatter-squares, square-grid-pulse), each in the four brand themes, as 6.0 s MP4 loops.
- Templates: eight new kinds (chapter-title, compare-split, disclaimer-bar, fact-check-card, map-callout, news-ribbon, outro-subscribe, progress-bars), each with a base look and a colour variant. Each has an editable `scene.js` and `props.json`.
- Typography: four new motions (blur-in, flip-up, split-wipe, tracking-expand), each in four styles. Transparent WebM.
- Elements: eleven new transparent WebM clips (check-burst, cross-mark, bolt-icon, calendar-tick, clock-spin, globe-spin, megaphone, mic-pulse, chart-up-arrow, dot-pulse, frame-corners).
- Audio: 39 new WAV files at 48 kHz mono (whoosh, riser, impact, thud, click, tap, chime, blip, glitch, ping, bass stinger, logo sting, countdown tick, and six music beds). Loudness report updated in `audio/qa/report.tsv`.
- Previews: `previews/preview-batch3.mp4` (56 s, 9:16, with sound, under 14 MB) and `previews/contact-sheet-batch3.png` (sample frames of the new backgrounds, elements, typography and templates).

## Batch 3 weak spots

- No ProRes `.mov` masters in batch 3. The new elements, typography and templates are transparent WebM only, and the new backgrounds are MP4.
- The new backgrounds are very dark (faint textures on near-black). The scatter-squares looks are the faintest.
- Many files are colour variants of the same design, so the number of distinct kinds grows more slowly than the file count.

## Counts (batch 2, verified, earlier)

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
