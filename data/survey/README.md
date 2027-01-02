# The ground surveys

Everything in `site/data/surveys/`, `site/data/shapes.json`, `site/data/air.csv` and `site/data/days/` is made by these scripts. Nothing in those files is typed by hand.

Names: a pavilion, stand, scoreboard or church needs a name and its source (`name_source`). Anything built that no map or source names is kind `building` with no name, and nothing is said about its look.

1. `aerial.py` stitches the aerial picture with a grid of metres to read from; tiles are kept in `ATLAS_CACHE` and never fetched twice.
2. `drawings.py` holds what was read off the pictures; `strips.py` measures the direction of the strips on a square.
3. `heights.py` gives every ground its height, from three sources by country (see its first lines); `laser_nz.py` first reads the laser heights of the New Zealand grounds. The heights outside England and New Zealand are produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-30.
4. `sea.py` measures the way to the sea; `laser.py` reads New Zealand's 1 m laser heights (needs rasterio and pyproj; contains data from Toitū Te Whenua Land Information New Zealand and Taranaki Regional Council, CC BY 4.0).
5. `draw.py`, `terrain.py`, `measure.py`, `shapes.py`, `air.py` write the files, in that order. `air.py` needs the raw weather answers in `ATLAS_WEATHER`, fetched by `wind_fetch.py`; `wind_grid.py` finds out which weather model the answers come from.
6. `relief.py` makes the contour lines of the ten pilot grounds outside England and New Zealand from Copernicus heights (needs contourpy; `relief.py look <folder>` draws them over the aerial, to be looked at before they are used).
7. `overlay.py` draws a survey over the clean picture, to be looked at. `check.py` checks every file against the contract.

Clocks that stand half an hour off universal time (India, Sri Lanka, Adelaide and the rest of South Australia): the weather records are those of whole universal hours, so what the service labels 9:00 at Kolkata is 9:30. `air.py` takes the mean of the two records on either side of the local hour, for the wind the mean of the two vectors.

Needs numpy, scipy, shapely, pillow and timezonefinder.
