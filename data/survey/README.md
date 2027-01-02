# The ground surveys

Everything in `site/data/surveys/`, `site/data/relief/`, `site/data/shapes.json`, `site/data/air.csv`, `site/data/days/` and `data/weather/` is made by the scripts in this folder. Nothing in those files is typed or merged by hand.

## Who owns what
| Files | Owner |
| --- | --- |
| `grounds/<id>.py` (what was read off the pictures), `site/data/surveys/<id>.json` and `site/data/relief/<id>.json` made from it | the survey lane of the lot |
| `data/weather/<id>.json` (usual wind and air, climate), `site/data/days/<id>.csv` | the weather lane (`wind_fetch.py`, `air.py`); nobody else calls Open-Meteo |
| `shapes.json`, `air.csv`, and `wind` and `air` inside the surveys | nobody: `build.py` makes them again from the files above, and `push.sh` runs it after every rebase |
| `sea.json`, `heights.json`, `laser_au.json`, `laser_nz.json`, `zones.json`, `lots.json` and the scripts | the weather and tools lane. They hold all 694 grounds already. Report a fault, do not edit |

# How to survey a lot

## Once, at the start
```
pip install numpy scipy shapely pillow rasterio pyproj contourpy
export ATLAS_CACHE=~/atlas-cache       # put it in your shell's profile; without it the same folder is used
mkdir -p $ATLAS_CACHE && tar xf /mnt/project-files/atlas/builder-notes/x/survey/survey-all.tar -C $ATLAS_CACHE     # heights of every kind for all 694 grounds, and the sea maps; no aerial tiles
export TRAILER="$(printf 'Co-Authored-By: ...\nClaude-Session: ...')"     # the two lines your own instructions give you; push.sh puts them under each commit
```
The cache holds every tile once; the aerial tiles come off Barrie's free allowance, so never fetch one twice and never clear the folder. The cache is outside the repository and must stay there. Leave aerial tiles of each finished lot for the auditor and the writer: `tar cf /mnt/project-files/atlas/builder-notes/x/<your folder>/aerial-<lot>.tar -C $ATLAS_CACHE aerial`.

## The lots
`python3 lots.py` lists the lots with their state, `python3 lots.py b1-1` the grounds of one. The famous and the obscure are mixed in each. Work them in this order; the job of a lot is called `s2-<lot>`:
| Lane | Lots |
| --- | --- |
| Survey A | b1-1 to b1-6 (England, Wales, Ireland: 187), then b4 (West Indies and the rest: 39) |
| Survey B | b2-1 to b2-6 (Australia: 179), then b3nz (New Zealand: 37) |
| Survey C | b3-1 to b3-3 (South Africa, Zimbabwe: 80), then b5-1 to b5-5 (Asia: 156) |

## One ground
Read its entry in `grounds.csv` first (`note`, `settled`, `name_original`, `status`): it says how sure the pin is.
1. **Pictures.** `python3 aerial.py <id> 17 330 wide.jpg` (the whole ground, a grid in metres from the pin) and `python3 aerial.py <id> 19 110 near.jpg` (1,500 pixels, `half` = 110 m). Add `plain` for a picture without the grid, and a smaller `half` for the square: `python3 aerial.py <lat>,<lon> 19 25 square.jpg`. Where `imagery_max_zoom` is 18 or 17, use that level and write `level=18`.
2. **Levels.** `python3 shift.py <id>`: how far the picture at the other levels stands from the deepest one. Half a metre is nothing. More than 2 m, or "sharp" under about 8 (another photograph): look at both, draw on the one the page opens on, and say so in the handoff.
3. **Pitch line.** Read the direction of the strips by eye, then `python3 strips.py <lon> <lat> <zoom> <radius> <bearing by eye>`: it agrees with the eye to about 2 degrees. Write `bearing` and `within`. A line is drawn only where it is seen, or fixed by a photograph, a plan or the names of the ends with a source; else `pitch_note` says why there is none, and there is no estimate. A line known only within more than 10 degrees is drawn as a fan. Beware of football and hockey markings, nets, and practice strips at the edge.
4. **Boundary.** The rope, the worn line or the fence, clockwise, 20 to 40 points, as a batsman would know it. `ring_note` says what was followed.
5. **What stands round it**, by `f(kind, shape, height, name, src)`: what is big enough to throw a shadow on the field or to help a visitor find their way, within about 200 m; some 8 to 15 things. **Names only from a source**: a label printed on a map (`ESRI`, `OSM`, `OS10`, `OS6` + the label) or a page that places the thing. Nothing is named from its look from above. No source: kind `building` or `stand`, no name. Heights are `typical` for the kind (trees 18, pavilion 9, stand 20 or 6, sightscreen 4) unless counted, read or measured: then `hb='counted'`, `'source'` or `'measured'`, the last two with `hs=` the address or the laser survey. The writer uses your names as they stand.
6. **Write `grounds/<id>.py`.** The first lines of `drawings.py` list every word it may hold; `grounds/eastern-oval-ballarat.py` and `grounds/arundel-castle-arundel.py` are good models, `grounds/old-wanderers-johannesburg.py` and `grounds/bramall-lane-sheffield.py` for a ground that is built over (`field='lost'`: the page shows what stands there now), `grounds/jarrett-park-montego-bay.py` for one without a pitch line. A pin that marks only a town, with no field the match can be tied to: `GROUND = dict(skip='why')`; the ground then keeps today's page.
7. **Make the files.** `python3 survey.py <id>` (or the name of a lot) runs draw, terrain, measure, relief, build and check in that order.
8. **Look.** `python3 overlay.py <folder> <id>` draws the finished survey over the clean picture. Look at every one.

### Slope
Written only from laser heights, and only after a look:
- England: the open tiles hold the Environment Agency's laser heights. Wales, Ireland and Scotland are not covered by that claim: no slope there until someone has shown otherwise.
- New Zealand: LINZ's 1 m survey, every ground but Marton Park. Found by `laser_nz.py`, read by `laser.py`.
- Australia: Geoscience Australia's 5 m laser model, 104 of the 183 grounds in full (`laser_au.json`: share covered, height; `laser_au.py` fetched it and kept it in the cache). Inland towns such as Bendigo and Ballarat have nothing. A dug or a raised field, a stadium under a roof, and a wrong pin all show as odd numbers.
- Elsewhere: never. The page says the survey is too coarse.

`python3 terrain.py shade <id> shade.png` draws the heights as a shaded picture. If it shows things finer than 30 m that the aerial shows too (a bank, a road, the edge of a cut field), write `fine=True` in the ground's file and run `survey.py` again. If it is smooth or shows steps, leave it out. Where the page's standard sentence for a missing fall would be untrue (a survey older than the field, a roof), write your own: `slope_why='...'`. A field that is level as a whole (under 0.1 m in 100) but stands 0.3 m or more higher in the middle than near the boundary also gets `crown`. `terrain.py` prints LOOK when a field falls more than 3 m in 100: most often the pin lies beside the field. Move the centre by drawing the ring where the field is; the pin in `grounds.csv` is not yours to move, tell the planning thread.

### Heights and relief lines
The height of every ground is in `heights.json` already, blank at three (Yallourn, Sturge Park, Perth Stadium). Where a ground is built over and today's land is not the land of the game (East Melbourne, the Albert Ground in Sydney), leave it blank unless a source says otherwise. If the value is plainly wrong (a stand, a quarry), write `height=(value, 'why')` in the ground's file, or `(None, 'the sentence for the page')`.
Outside England and New Zealand `relief.py` draws contour lines from Copernicus heights, which count stands and trees as ground. `python3 relief.py look <folder> <ids>` lays them over the aerial: no line may draw a hill that is not there. Look above all at stadiums and at grounds among towers or tall trees. `flat='why'` leaves them out.

### The sea
`sea.json` holds the nearest shore of the open sea for every ground within 40 km of it, measured by `sea.py` on Esri's topographic map, and null for the others. Nothing to do. One rule for all: the shore must be that of water at least 6 km wide and joined to the ocean. Coves of such water count as far as 1.2 km in, where they are more than 400 m wide. So no river, lagoon, harbour or head of an estuary is ever the sea: none at The Oval or Old Trafford, and at Hull the North Sea and not the Humber. The seven coastal grounds of the pilot keep their audited values, measured in December from seeds set by hand; the rule gives the same to 0.2 km and 11 degrees.

## Checking and pushing
`python3 check.py b1-1` (ids or lots; without one, every survey). Wind that is still to come is counted and is no fault.
`data/survey/push.sh "message"` commits your survey folders, rebases on what the others pushed, runs `build.py` again and pushes. Every five grounds or so. If it stops, it says why, and nothing has been pushed. Never `--force`. It does not run `have.py`: only the site builder does.
Then the handoff `handoffs/s2-<lot>.md`, a message to the audit of surveys, and a word to the writer of your letter that the lot is pushed.

## Where names were found in the pilot
Old Ordnance Survey maps (`/mnt/project-files/atlas/reviews/data/osmap.py`: "Pavilion" is printed on many), Esri's topographic map, OpenStreetMap (light towers with heights, seldom stands), a club's heritage page, a council's masterplan with labels on an aerial, Wikipedia's list of stands in order, the site's own photograph of the ground. A look from above misled two people at Canterbury: a stand was taken for the pavilion. WebFetch: 5 pages an hour for each survey lane.

# Weather (the weather lane only)
`wind_fetch.py plan` counts what is left, `wind_fetch.py fetch 5900` fetches a day's worth (Open-Meteo allows 10,000 calls a day on paper; it stopped at about 6,700 of ours), `air.py` turns the raw answers into `data/weather/` and `site/data/days/` and runs `build.py`. Raw answers stand in `ATLAS_WEATHER`, copied to `/mnt/project-files/atlas/builder-notes/x/survey/wx/` after each night.
Two savings bring 85,000 calls down to 37,000. Both were tested on 2 January 2027 on the 42 grounds whose full five years were held (`builder-notes/x/survey/economies/`, `test.py` there does it again):
- *Months of cricket.* Only the months with a match at the ground are fetched, with one on either side. All 22,080 figures of 42 grounds came out the same as from the full record, and 1,584 hours of short answers equal the same hours of the five-year ones. Other months have no wind, and the page says so.
- *One grid point, one record.* `points.json` holds the grid point and height each ground is answered from. On three pairs of grounds wind, direction and cloud are equal in every one of 43,848 hours; the temperature stands off by 0.65 degrees for each 100 m of height between the two grounds, which `air.py` puts right. No wind figure changes; a temperature may by 0.1 degree and a humidity by 1 in a hundred, by rounding.

# When a pin in grounds.csv moves
`moved.py` (tools lane) compares `grounds.csv` with `pins.json` and makes height, sea, time zone and laser cut again for the grounds that moved, and takes out ids that are gone. The heights of all others stay as they were passed. Readings in `grounds/<id>.py` are measured from the pin: `draw.py` writes that pin into the file (`pin=`), so a drawing does not move with the pin. If `draw.py` says that the pin has moved, look whether the field you read is still the right one; if not, read it again and take the `pin=` line out.

# The scripts
`aerial.py` pictures · `shift.py` levels · `strips.py` pitch line · `drawings.py`, `grounds/` the readings · `draw.py`, `terrain.py`, `measure.py`, `relief.py` the files · `build.py` shared files · `survey.py` all of these · `overlay.py` the look · `check.py` · `lots.py` · `push.sh` · `heights.py`, `laser.py`, `laser_nz.py`, `laser_au.py`, `sea.py` for all grounds at once · `wind_fetch.py`, `wind_grid.py`, `air.py` weather.

# Credits
Heights outside England, New Zealand and Australia's laser model are produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-30.
Contains data from Toitū Te Whenua Land Information New Zealand and the regional councils, CC BY 4.0; from Geoscience Australia, Digital Elevation Model (DEM) of Australia derived from LiDAR 5 Metre Grid, © Commonwealth of Australia (Geoscience Australia) 2015, CC BY 4.0; and from the Environment Agency, through the open terrain tiles, Open Government Licence. Coasts: Natural Earth.

# Clocks that stand half an hour off universal time
India, Sri Lanka, Adelaide and the rest of South Australia: the weather records are those of whole universal hours, so what the service labels 9:00 at Kolkata is 9:30. `air.py` takes the mean of the two records on either side of the local hour, for the wind the mean of the two vectors.
