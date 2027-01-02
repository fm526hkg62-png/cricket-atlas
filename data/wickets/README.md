# Wickets to spin and pace, by ground

Makes `site/data/wickets.json`: how the wickets credited to bowlers were shared between spin and pace at each ground, for Tests and for first-class matches, counted from Cricsheet's ball-by-ball files. The rules are in the brief `x-pitch.md`, section "Job p1-wickets". The files hold counts; the site works out the shares.

| File | What it is |
| --- | --- |
| `venues.csv` | Every venue name in the files, by hand: the atlas ground (empty where the atlas has none), the country, and how it was matched |
| `bowlers.csv` | Every bowler with a wicket: his style as the source gives it, the kind that follows from it, the source, his wickets in each kind of match |
| `styles_extra.csv` | Styles read outside the infobox of a bowler's own article: squad tables, a sentence in an article, player pages of ESPNcricinfo |
| `wk.py` | Reads the match files; holds the list of dismissals credited to a bowler |
| `bowlers.py` | Makes `bowlers.csv` |
| `count.py` | Makes `site/data/wickets.json` and prints how many grounds pass the thresholds |

To run it again: unpack `tests_json.zip` and `mdms_json.zip` from https://cricsheet.org/downloads/ into `tests/` and `mdms/` of one folder, and set `WK_RAW` to that folder. `mdms` is the whole of the multi-day matches (County Championship, Sheffield Shield, Plunket Shield, Bob Willis Trophy, Major League Tournament, Intercontinental Cup and Shield), so the files of the single competitions are not needed. `python3 count.py 2027-01-02` takes the date for `made`. `bowlers.py` also needs `WK_PEOPLE` (Cricsheet's `people.csv`), `WK_WIKIDATA` (Cricinfo number to Wikidata item and English article) and `WK_DUMP` (the folder of the project's reader of the Wikipedia dump). A new venue name stops `count.py`: add it to `venues.csv`.

Kinds: fast, fast-medium, medium-fast, medium and seam are pace; off break, leg break, left-arm orthodox and left-arm wrist spin are spin. A bowler whose source gives both is `both` in `bowlers.csv`, one for whom no style was found is `unknown`. So are the two whose source says only "slow" (Jimmy Hansra) or "slow seam" (Alastair Cook), one wicket each, since slow bowling is neither of the two kinds here. The site's file counts the two together as `unknown`.

Countries are those of the column `country` in `site/data/grounds.csv`, with two exceptions: the West Indian islands and Guyana are "West Indies", and England and Wales are "England and Wales".

Ball-by-ball records from [Cricsheet](https://cricsheet.org/), under the [Open Data Commons Attribution License](http://opendatacommons.org/licenses/by/1.0/). The raw files are not kept in this repository.
