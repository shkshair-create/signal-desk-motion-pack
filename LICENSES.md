# Third-party licenses

Everything in this repo was made from scratch for this project: the motion scenes, the
sound effects and beds (synthesized by `audio/generate.py`, no samples), the backgrounds and
the elements. No stock footage, no stock music, no photos of people, no copyrighted images.

## Fonts (SIL Open Font License 1.1)

Full license texts are in `fonts/licenses/`.

| Font | Family name in the repo | Files | License file |
|---|---|---|---|
| Inter (variable) | SD Inter | `fonts/Inter-Variable.woff2` | `fonts/licenses/Inter-OFL.txt` |
| Barlow Condensed | SD Barlow | `fonts/BarlowCondensed-*.woff2` | `fonts/licenses/BarlowCondensed-OFL.txt` |
| JetBrains Mono | SD Mono | `fonts/JetBrainsMono-*.woff2` | `fonts/licenses/JetBrainsMono-OFL.txt` |
| Anton | SD Anton | `fonts/Anton-400.woff2` | `fonts/licenses/Anton-OFL.txt` |
| Bebas Neue | SD Bebas | `fonts/BebasNeue-400.woff2` | `fonts/licenses/BebasNeue-OFL.txt` |
| Oswald | SD Oswald | `fonts/Oswald-*.woff2` | `fonts/licenses/Oswald-OFL.txt` |
| Space Grotesk | SD Grotesk | `fonts/SpaceGrotesk-*.woff2` | `fonts/licenses/SpaceGrotesk-OFL.txt` |
| Archivo | SD Archivo | `fonts/Archivo-800.woff2` | `fonts/licenses/Archivo-OFL.txt` |

Font files are used unmodified. The fonts are only used for drawing text in the renders.

## Software

- The render pipeline (`engine/`, `tools/`) uses headless Chromium and ffmpeg at build time only.
  Renders you download do not contain any of their code.
