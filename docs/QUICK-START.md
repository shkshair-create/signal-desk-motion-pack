# Quick start (for people who do not code)

This pack is a set of ready-made motion graphics for short news videos (9:16, 1080 x 1920).
Most of you only need the **ready files**. You do not need to run anything.

## What you get

- `templates/` - finished animated cards and overlays (lower third, breaking stamp, number counter, headline card, numbered cards, quote card, bar chart, timeline, ticker, intro, end card, source card, outro subscribe, disclaimer bar, progress bars, map callout, fact check card, news ribbon, chapter title, compare split). Each folder has a video file and a `props.json` file with the text and settings it uses.
- `elements/` - small transparent clips: stamps (VERIFIED, FACT CHECK, UPDATE), arrows, underlines, a highlight bar, corner brackets, check and cross marks, a live dot, a play symbol, a pointer curve, and a label pill. Drop these on top of your video.
- `typography/` - one-line animated text in four fonts (poster, condensed, display, mono) and ten motions.
- `backgrounds/` - seamless looping backgrounds (6 seconds, no sound).
- `audio/files/` - sound effects and music beds made for this pack. No samples from anywhere else.
- `brand/brand.json` - the colors, fonts and sizes. Themes: signal-teal (default), breaking-red, finance-green, night-gold, paper-light.
- `catalog/CATALOG.md` - a list of every file with its size, length and details.

**Not included:** native After Effects (.aep) project files and native Premiere (.mogrt) templates. This pack ships video files and the source the videos are made from, not those project formats.

## Step 1: Pick a file

Each video is either:

- **Transparent (.webm, "alpha")**: the background is see-through. Use it as an overlay on top of your footage.
- **Full picture (.mp4)**: a finished frame with its own background. Use it as a full-screen clip.

The file list in `catalog/CATALOG.md` shows "alpha: yes" for every transparent clip.

## Step 2: Put it in your editor

First, test one file. Drop a transparent .webm on a track above some footage and check that the background is see-through. Editors differ: some show WebM transparency, some show a solid background.

If your editor shows a solid background, use the full-picture .mp4 version of the same clip, or use the ProRes `.mov` version where one exists (currently the four stamps, the ribbon banner and the location pin). The shared rule for every editor: put overlays on a track above your footage.

- **DaVinci Resolve, Premiere Pro, After Effects, CapCut**: import the file, place it on a track above your video, and check the transparency as described above.
- **Native project files** (.aep for After Effects, .mogrt for Premiere) are NOT included in this pack.

## Step 3: Change the text, colors or fonts (optional, needs a computer with tools)

You need: Node.js 22 or newer, ffmpeg, and Chromium (or Google Chrome). A person who codes can set this up in about 10 minutes.

1. Open `templates/<name>/props.json` in any text editor.
2. Change the words, numbers or colors in it. Keep the quote marks and commas.
3. Render it from the main folder:

```
node tools/render.mjs --scene templates/lower-third/scene.js --props templates/lower-third/props.json --theme breaking-red --formats webm --out out/my-lower-third
```

The new file appears in the `out/my-lower-third` folder.

Options:
- `--theme` picks a color theme from `brand/brand.json` (signal-teal, breaking-red, finance-green, night-gold, paper-light).
- `--formats` can be `webm` (transparent), `mp4` (full picture) or both as `webm,mp4`.
- `--duration 4` sets the length in seconds.

## Changing colors and fonts

- Colors live in `brand/brand.json`, under each theme name. Change `accent`, `text`, `bg0` and the others. Keep the same format, for example `#2DE2D0`.
- Fonts: the families are listed in the `fonts` part of `brand/brand.json`. The font files are in `fonts/`. Every font here is open license (SIL Open Font License), listed in `LICENSES.md`.

## Sound

- Files in `audio/files/` are ready to drop into your editor.
- Each sound effect is peak-checked (no clipping). The music beds are about -22 LUFS, so they sit under a voice. Short effects under half a second do not get a loudness number; they are checked by peak only.
- The file `audio/params.json` shows how each sound was made. You can change its numbers in `audio/generate.py` and run it again.

## Quick checks before you publish

- Play the file on a phone-sized screen. Text must be inside the safe area (about 80 pixels in from the sides, 170 from the top and 300 from the bottom).
- Check the transparent overlays on top of your real footage, not on a black frame.

## Questions and fixes

Open an issue on the repo. Please do not paste private details (emails, account names, private footage) into an issue.
