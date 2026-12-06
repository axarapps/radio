# TUNO (web)

The country radio apps as one web page: search a country, pick a station, listen. Plain HTML/JS, no build step.
Station data: https://akarafilovski.github.io/tuno-data/radio/<CC>.json (daily job in tuno-data).
Live: https://axarapps.github.io/radio/

Only https streams are listed (browsers block http streams on a secure page); the rest play in the Android apps.

## Layout (follows the redesigned Android app)

- **Home:** search bar with a country chip (flag) that opens a country sheet; Favorites and Recently played from all
  countries with a small flag badge on each tile; "Radio in <country>" with See all; search results grouped
  "In <country>" first, then other countries. The chosen country is kept in `localStorage` (`radio.country`).
- **Screens 900 px and wider (tablet landscape design):** two flat panes with a thin divider, list on the left and the
  station details on the right, both on the same flat background (no page glow). The pane opens on the last played
  station, or the country's top station, without starting playback. Phones keep one column and have no details page: tapping a station plays it in the mini player, whose ⋮ menu holds Add/Remove favorite, Sleep timer, Share and Website (same as the Android app).
- **After editing `index.html`:** run `python tools/build_country_pages.py` (regenerates the 191 country pages) and raise
  the `CACHE` version in `sw.js` so returning visitors get the new page. `tools/patch_redesign.py` is the one-off patch
  that introduced this layout (kept for history; do not re-run).

