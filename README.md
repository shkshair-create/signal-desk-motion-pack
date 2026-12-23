# Signal Desk Motion Pack: live preview site

This branch (`gh-pages`) is the GitHub Pages site for the repo
https://github.com/shkshair-create/signal-desk-motion-pack

Live address: https://shkshair-create.github.io/signal-desk-motion-pack/

The site lets you watch every template, typography, background and element clip (muted, looping,
transparent where the clip has alpha), listen to every audio file, search, filter and download any file.

## Layout

- `index.html`: the page (top bar, search, filter chips, sections, footer).
- `assets/style.css`, `assets/app.js`: styling and behaviour. Edit by hand.
- `data/catalog.json`: the list of items, written by the build script. Do not edit by hand.
- `files/`: copies of the media files from `main`, in the same folder layout as the repo.
- `tools/build_site.py`: rebuilds `data/catalog.json` and `files/` from `main`.
- `.nojekyll`: tells GitHub Pages to serve the files as they are.

## Rebuild after a new batch lands on main

Run this from the root of this branch's checkout:

```
python3 tools/build_site.py --publish
```

It fetches `main`, reads `catalog/index.json` and `brand/brand.json` from it, copies the listed
media files into `files/`, rewrites `data/catalog.json`, commits the result to `gh-pages` and pushes.
GitHub Pages then publishes the new items within a few minutes.

Other options:

- Without `--publish` the script only rebuilds the local files, so you can check them first.
- `--no-fetch` skips the fetch and uses the `main` branch as it already is locally.
- `--ref REF` builds from another git ref.

New categories and new files are picked up automatically. A file in a known media folder that is
not in the catalog is still added, with a warning. The script warns if the media passes 800 MB,
because GitHub Pages sites should stay under 1 GB.

Requirements: git and Python 3.8 or newer. No other packages.

## Notes

- Transparent clips (WebM with alpha) show on a dark, checkerboard or light backdrop; use the Backdrop buttons.
- On some iPhone and iPad browsers, transparent WebM clips may not play. The Download link always works.
- Do not change the `main` branch from this site; this branch only holds the page and the copies of the files.
