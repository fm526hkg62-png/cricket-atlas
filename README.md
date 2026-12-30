# Cricket Atlas

**[Open the atlas](https://fm526hkg62-png.github.io/cricket-atlas/)**

A 3D Earth of the grounds that have hosted men's Test cricket and, stage by stage, the warm-up matches before each Test series.

- `site/` is the website: plain files, no build step. Any static server run from that folder will serve it.
- `site/config.js` holds the aerial imagery key.
- `data/` holds the research records. `data/grounds.csv` is copied to `site/data/` when it changes.

The `gh-pages` branch is a copy of `site/` and is what the public address serves. To publish `main`:

```
git subtree split --prefix site -b gh-pages && git push -f origin gh-pages
```

Photos in `site/img/photos/` come from Wikimedia Commons, resized (one is cropped). Each keeps its own licence: the author, licence and source page are in `site/data/grounds.csv` and beside every photo on the site. Grounds without a usable free photo are listed in `data/photo-gaps.md`.

Credits: Earth imagery, NASA Earth Observatory (Reto Stöckli), adapted by NordNordWest, public domain. Borders, Natural Earth. Globe, MapLibre GL JS (licence in `site/vendor`). Typeface, Archivo (licence in `site/fonts`).
