# How to write up a lot

For the three writing threads of stage 2, written by the writer of the pilot. The rules are in the briefs; this page is the way of working. Where the two differ, the briefs hold. Everything here was run on the pilot's sixteen grounds.

**Read first, whole:** `x-stage2.md`, `x-writer.md`, then in `x-contract.md` "Spots", "Verified names only" and "Ground descriptions: review and enrich", then the last section of `e-writer.md` ("The chosen style") and its list "What never appears", then `x-pitch.md` on notes. All in `/mnt/project-files/atlas/briefs/`. Then read three drafts of the pilot in `data/writing/grounds/`: a famous ground (`lords-london`), a country ground (`eastern-oval-ballarat`) and a lost one (`back-creek-ground-bendigo`).

## The commands, in order
Once in each container:

    git clone … && git checkout ground
    data/writing/start.sh                          # five minutes; 1.2 GB for the index of Wikipedia's dump

For each ground (`<id>` as in `site/data/grounds.csv`):

    git pull --rebase
    python3 data/writing/ground.py <id>            # everything held on the ground, in one sheet
    python3 data/writing/look.py look.jpg <id>     # the aerial and two maps, with the spots of your draft on them
    python3 data/writing/wiki.py 'Title::words'    # an article, or its sentences with those words, from the dump
    python3 data/writing/commons.py <id> --within 600 --sheet near.jpg     # free pictures taken near the pin
    python3 data/writing/commons.py 'words' --sheet found.jpg              # free pictures by words
    … write data/writing/grounds/<id>.json …
    python3 data/writing/build.py <id>             # makes the spots file, the photographs, the description
    python3 data/writing/look.py look.jpg <id>     # is every spot on its thing?

For each lot, before a push:

    python3 data/writing/check.py <ids>            # BAD must be 0; read every line of READ
    python3 data/writing/licence.py <ids>          # each picture's own page; one page every five seconds
    git add data/writing/grounds site/data/spots site/img/spots site/data/descriptions.json site/data/descriptions
    git commit -m "…"
    data/writing/sync.sh                           # the only way to push
    python3 data/writing/table.py <ids>            # the table for the handoff

`@lot.txt` in place of ids reads them from a file, one a line. `all` means every ground that has a draft.

## Three threads, no collisions
- **You write one kind of file: `data/writing/grounds/<id>.json`.** One ground, one file, one thread. Everything else is made from it by `build.py`: `site/data/spots/<id>.json`, `site/img/spots/<id>-…jpg`, the ground's entry in `site/data/descriptions.json`, and its small text in `site/data/descriptions/`. Never edit those by hand; the next build would undo it. `build.py` runs `data/texts.py` itself.
- `descriptions.json` is the one file all three of you change. `sync.sh` brings in the others' work and, where that file clashes, takes theirs and writes the descriptions of all drafts into it again. Never merge it by hand.
- If `sync.sh` says two threads changed the same file, stop and ask the other thread. It should not happen.
- Push each time five to ten grounds are done, not once a lot.
- Do not run `have.py`, and do not publish. That is the site builder's.

## One draft
    {"description": {"text": "60 to 100 words, three to five sentences",
                     "sources": ["https://…", "Esri World Topo Map: 'Back Creek'", "Atlas records: matches.csv, tests.csv"],
                     "names": [["the pavilion of 1864", "https://…"], ["Kennington Oval Reserve", "Esri World Topo Map: 'Kennington Oval Reserve'"]]},
     "spots": [{"kind": "trees", "name": "The gum trees", "ll": "-36.763824,144.296025", "feature": "f2",
                "text": "45 words at most", "basis": "aerial", "sources": ["aerial", "photo"],
                "photo": {"title": "Exact title on Commons.jpg", "caption": "what it shows, and when", "crop": [0, 0.1, 1, 0.9]}}],
     "notes": [{"about": "pitch", "kind": "soil", "year": 2023, "text": "…", "sources": ["https://…"]}]}

- `kind`: railway, church, water, hills, trees, pavilion, stand, scoreboard, marquee, sightscreen, neighbour, now.
- `ll`: latitude, longitude, as read from `look.py` or a map. With a `feature` the spot is moved on to the surveyor's shape. The order does not matter: `build.py` numbers them clockwise from north.
- `basis`: what shows that the thing is there: aerial, map, photo or source. `"gone": true` for a thing that has gone: past tense, with a source and a date.
- `sources`: an address; or `aerial`; or the map and its label as printed, `Esri World Topo Map: 'Back Creek'`; or `photo`, which becomes the address of the spot's own picture. Plain "map" is refused.
- `names` in the description lists every built or named thing in it and where its name comes from. It goes into the table Barrie sees, not on to the site.
- `photo`: `crop` is left, top, right, bottom as parts of the whole; leave it out if the picture is good as it is. Author, licence and address are filled in from Commons. Give `author` only where Commons has it wrong. After a change of crop alone run `build.py --photos <id>`.
- `notes`: `about` is wind, slope, light or pitch; a pitch note also has `kind` (soil or reputation) and `year`, and a reputation says its year in its text.

## Names come from the survey
- Start a ground only when `site/data/surveys/<id>.json` is there. `ground.py` lists its features with their names and where each name comes from.
- Use those names as they stand and put the feature's id in `feature`. A name you think wrong goes to the surveyor with the address that says so; do not write another beside it.
- A building the survey has no name for is not in the atlas unless you find the name yourself on a map label or a page. Tell the surveyor then, so that both files carry it.
- A label on a map proves the name, not the view. The pilot once gave a ground a mountain that cannot be seen from it. Say what lies near, and say "seen from the ground" only from a photograph or a text.
- With nothing named, write trees, banks, water, roads, railways, the lie of the land. Two honest spots are enough.

## Facts
- `ground.py` is the start: the old text, the atlas's own records, the survey, what Wikidata has near the pin, the ground's Wikipedia article. Then `wiki.py` for the club, the town, the church, the railway. None of that is counted against the page allowance.
- Your share is 18 pages an hour (WebFetch), about three a ground. WebSearch is not counted. Spend pages on what only a page can give: the club's own history, a heritage listing, a groundsman's interview. Keep a list of pages read, with the hour.
- **WebFetch gives you a summary, not the page.** Ask it for the exact words, and write from those. Four sentences of the pilot failed the audit because the summary said a little more than the page. Ask for the words before you write "still", "first", "since", "improved", a number or a condition.
- Today's details belong to today. A stand seen in a photograph of 2022 was not there in 1948 unless a source says so.
- No distance and no direction from the pitch: the site works those out.
- **Touring context comes from the records**, as `ground.py` counts them: who came first, when, how many tours opened or ended here, the last visit. A count is allowed only if a script can make it again. List each in the handoff with the words used and how it was counted, so that the auditor adds it to the recount at every release. "Seven games by 1887" cannot go out of date; "23 tours" can.
- Barrie is "particularly interested in the more obscure matches/venues". Give a village ground the same search as a Test ground before you settle for two spots.

## Photographs
- Free pictures only from Wikimedia Commons, by `commons.py`. Not from Geograph's own site, Openverse, Flickr, newspapers or club pages.
- Look at every picture before you use it and ask one question: **is the thing in it?** A picture of the right place without the thing is the wrong picture. By day, not by night.
- `licence.py` prints what each picture's own page says. Refuse one whose licence rests on nothing (a picture copied from Reddit, a council's site or Twitter).
- Try hard for at least one true picture a ground: by position, by the ground's name, by the church's or the station's name. A ground with none shows a link for archive pictures; list those grounds in the handoff.

## Pitch notes
- A ground that staged first-class cricket: two or three searches, "<ground> groundsman square loam", "<ground> pitch relaid", "<ground> pitch report". What paid in the pilot: interviews with groundsmen at pitchcare.com, TurfPro and cag.org.uk (they name the loam), the county's newspaper (a square relaid), New Zealand Cricket's pitch preparation pdf (blocks by clay), IOL and SA Cricket Mag, September 2026 (six South African grounds), W. G. Grace's Reminiscences of 1899 (full text at archive.org, `wgcricketingremi00grac`; many English and Australian grounds), Ian Peebles on Australian grounds in 1960 (espncricinfo.com, story 67716).
- Any other ground: one search. Read a page only if a result speaks of the pitch. Most will have no note, and the page says so.
- Report the source and its year. Spin, seam, bounce, cracks and reverse swing only where a written source says it of this ground.

## The writing
- Read "The chosen style" again before the first ground of a lot and after every eighth. A touch of romance, plain words. No personification, no superlative without a source, no "you", no crowd, sound or smell that is not on record.
- Lead with what is strongest and true at this ground, and name it. Then one plain fact, one line of touring context, and at most one light human note.
- Seven hundred of these will stand side by side. `check.py` lists any five words used at several grounds: rewrite until the list is short. Vary the first words and the last.
- A lost ground is written as it was where a source describes it, and ends with what stands there now.
- If the atlas pins only a town (`note` and `status` in `grounds.csv`), write the town's setting and say that the field is not known.

## What `check.py` tells
- BAD: must be fixed. Lengths, kinds, sources, missing licence, a banned word, a build that is behind its draft.
- READ: for your own eyes, and worth the time, because the auditor asks the same. "Not in the sources read here" lists names and years that are in none of the sources the script can open: find each on the page you cite, or cite the page, or cut it. "AND NO OTHER SOURCE IS GIVEN" is nearly always a fault of the draft. The script only looks for the word, not for the sense: that is yours to check.

## Hand in
Handoff `/mnt/project-files/atlas/handoffs/r2-<batch>-<lot>.md`: the commit; the output of `table.py` (old text, new text, names with their sources, notes); the counts; grounds without a photograph; what you looked for and did not find; names sent to the surveyor. Then tell the thread "Audit the roll-out's writing and journeys". Correct, push, hand in again until it passes, then tell the planning thread. Nobody marks their own work passed.

## Limits
Commons through the scripts here only (they ask Wikidata's query service, and its own pages at one every five seconds). No page of CricketArchive, Papers Past or Geograph. Nominatim one call a second. Open-Meteo never: it is the surveyor's. Aerial tiles are fetched once and kept in `~/work/writing`; do not clear it. Never put Barrie's name or email in a request. An error in the records (`matches.csv`, `tests.csv`, `grounds.csv`, `tours.csv`) goes to the planning thread with the evidence; do not change it.
