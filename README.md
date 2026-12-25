# TUNO (web)

The country radio apps as one web page: search a country, pick a station, listen. Plain HTML/JS, no build step.
Station data: https://akarafilovski.github.io/tuno-data/radio/<CC>.json (daily job in tuno-data).
Live: https://axarapps.github.io/radio/

Only https streams are listed (browsers block http streams on a secure page); the rest play in the Android apps.

## Layout (the same screens and flows as the Android app)

- **Tabs:** Home, Radio, TV, News; Settings (top right of Home) with More from us and Support.
- **Home:** search with a country chip, Favorites, Recently played, six top stations of the chosen country.
- **Radio and TV:** search, filter chips, favorites first; list or grid (Settings). TV opens full screen.
- **Phones:** radio plays in the mini player. **Wide screens:** a side rail and a player pane.
- **Back:** from a tab returns to Home; it also closes sheets and the TV player.

## Code

`index.html` is only the shell. `js/` has one file per job (data, screens, player, routing), `css/` the styles.
After editing `index.html` run `python tools/build_country_pages.py` (regenerates the country pages). Raise the `CACHE`
version in `sw.js` after any change.
