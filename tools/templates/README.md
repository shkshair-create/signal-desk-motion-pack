# Signal Desk Motion Pack - live preview

This branch (`gh-pages`) is the live gallery. Open it at the GitHub Pages address of the repo.
It lets you watch every graphic, play every sound, search and download each file.

## What is generated

Nothing on this branch is edited by hand. The page is built from `tools/templates/`
by `tools/build_site.py`:

- `index.html` and the hashed `assets/style.*.css` and `assets/app.*.js` files
- `data/index.json` (the page's summary) and one list file per category in `data/`
- `files/` (light previews made from the originals: 540 px video as MP4, or WebM where the picture has
  transparency; audio as 96 kbit/s mono MP3). The page plays these. They are not the downloads.
- `thumbs/` (a small poster picture per video) and `waves/` (a waveform picture per audio file)

The originals are not copied here. Download buttons link to the full-quality originals on their
GitHub release (one release per category in the repo). Until a file has a release copy, its button
links to the original on `main`. Both are byte for byte the files the render produced.

## Rebuilding

After each new batch lands on `main`, run from the root of this branch:

```
python3 tools/build_site.py --publish
```

It fetches `main`, makes previews for new items (each preview is cached, so only new or changed
files are encoded again), rebuilds everything above, commits to this branch and pushes. Run it
without `--publish` to rebuild locally first. The script needs git, ffmpeg and Python 3.8 or newer.
Without ffmpeg, previews, posters and waveforms that are not already there cannot be made.

## Notes

- Videos only play when you tap them (or hover with a mouse). Only one plays at a time.
- Files are loaded in pages of 48 as you scroll, so the first screen loads fast.
- Transparent clips show over the backdrop you pick (dark, checker or light).
- The page is plain HTML, CSS and JavaScript. No frameworks, no build tools beyond the script.
