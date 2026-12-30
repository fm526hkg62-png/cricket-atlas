# The ground surveys

Everything in `site/data/surveys/`, `site/data/shapes.json`, `site/data/air.csv` and `site/data/days/` is made by these scripts. Nothing in those files is typed by hand.

1. `aerial.py` stitches the aerial picture with a grid of metres to read from; tiles are kept in `ATLAS_CACHE` and never fetched twice.
2. `drawings.py` holds what was read off the pictures; `strips.py` measures the direction of the strips on a square.
3. `draw.py`, `terrain.py`, `measure.py`, `shapes.py`, `air.py` write the files, in that order. `air.py` needs the raw weather answers in `ATLAS_WEATHER`, fetched by `wind_fetch.py`.
4. `overlay.py` draws a survey over the clean picture, to be looked at. `check.py` checks every file against the contract.

Needs numpy, scipy, shapely, pillow and timezonefinder.
