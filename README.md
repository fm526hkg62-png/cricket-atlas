# Cricket Atlas

**[Open the atlas](https://fm526hkg62-png.github.io/cricket-atlas/)**

A 3D Earth of the grounds that have hosted men's Test cricket and the warm-up matches of every Test tour since 1877. Each tour plays as a film on the map, a stats page counts every tour's matches and days, and each game shows its score in brief and the weather.

- `site/` is the website: plain files, no build step. Any static server run from that folder will serve it.
- `site/config.js` holds the aerial imagery key.
- `site/data/land.geojson` is the drawn map under the tour routes, thinned from Natural Earth's 1:10m land.
- `data/` holds the research records. `data/grounds.csv` is copied to `site/data/` when it changes.
- `site/data/descriptions.json` is the file to edit for the description of a ground. After a change run `python3 data/texts.py`, which writes the small files the page fetches, one for each ground.

The `gh-pages` branch is what the public address serves. Its root is `site/` of `main`; its `preview/` folder is `site/` of `enhancements`, the branch where new work is tried first. To publish both:

```
git fetch origin && export GIT_INDEX_FILE=$(mktemp -u)
git read-tree origin/main:site
git read-tree --prefix=preview/ origin/enhancements:site
git push origin $(git commit-tree $(git write-tree) -p origin/gh-pages -m "Publish"):gh-pages
rm -f "$GIT_INDEX_FILE"; unset GIT_INDEX_FILE
```

Only a merge to `main` changes the live atlas. Leave out the second `read-tree` to publish without a preview.

Photos in `site/img/photos/` come from Wikimedia Commons, resized (one is cropped). Each keeps its own licence: the author, licence and source page are in `site/data/grounds.csv` and beside every photo on the site. Grounds without a usable free photo are listed in `data/photo-gaps.md`.

Credits: Earth imagery, NASA Earth Observatory (Reto Stöckli), adapted by NordNordWest, public domain. Coasts and borders, Natural Earth. Globe, MapLibre GL JS (licence in `site/vendor`). Typeface, Archivo (licence in `site/fonts`).
