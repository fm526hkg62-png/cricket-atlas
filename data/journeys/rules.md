# The usual way of travel

These rules give the way a touring side usually went from one stop to the next, for legs with no record of their own. They need only the date and the two grounds. `usual.py` beside this file says the way, with the number of its rule here; `routes.py` finds the route (see "The route" below); `build.py` writes the journey of every tour. A leg marked `usual` carries its rule's number in `rule`.

"Unsure" marks a date or a distance that is the writer's judgement and has no source of its own.

## Everywhere
1. Under 12 miles: by road. (Unsure: before 1900 some of these were by local train or tram.)
2. Between two host countries: by sea to 1945, by air from 1946. A tour of two countries, such as Australia and New Zealand, is meant here. The first air service across the Tasman began on 30 April 1940 [a]. South Africa and Rhodesia count as one land, because a railway joined them from 1897 [b]. (Unsure: some sides still crossed by sea in 1946 to 1950.)
22. A flight goes between the two airports nearest to the grounds that had airline services at the time (`airports.py`). Where a ground is more than 20 miles from its airport and the airport belongs to another town, the way there is by road and is shown as such: "By road to Cape Town, then by air". Where the two grounds share one airport, or the roads to and from the airports would be more than two fifths of a leg of under 250 miles, the whole leg is by road and carries this number. (Unsure: the two fifths and the 20 miles are the writer's.)
23. In the years of the railway, a leg of under 45 miles goes by road where the railway went more than 2.2 times round, and a leg of under 100 miles where it went more than three times round, if the road was shorter. In the years of rule 12 a leg of under 100 miles goes by coach where railway and ship together went more than three times round. (Unsure.)
24. A leg by rail or sea may need both, and a road at its end: the route takes the railway lines open on that day, and a ship where no line yet joined the two places or where the ship saved a long way round.

## England, Wales, Scotland and Ireland
3. By rail to 1959, by road from 1960. The main lines from London were open before the first tour in the atlas: to Bristol in 1841 [c], to York by 1850 [d], and the Midland's own line in 1868 [e]. The first long stretch of the M1 opened on 2 November 1959 [f]. In 1961 the counties went from match to match in coaches and cars, though Glamorgan still took the train and the ferry to the Isle of Wight [ab]. (Unsure: sides used coaches for short legs before 1960, and trains for long ones after it.)
4. Between Great Britain and Ireland: by sea to 1945, by air from 1946. (Unsure.)

## Australia
5. The eastern colonies and states, to 1945: by rail once the line was open, by sea before that. Melbourne and Sydney were joined at Albury on 14 June 1883, but from 3 February 1881 the two railways stood on either side of the Murray, at Wodonga and Albury [g]; for the legs between those days the route is by rail with two miles by road across the river. (Unsure: some sides will still have taken the steamer.) Melbourne and Adelaide were joined at Serviceton on 19 January 1887 [h], and Sydney and Brisbane when the last link, between Sydney and Newcastle, opened on 1 May 1889 [i]. Until 1930 the way from Sydney to Brisbane was by Wallangarra and Toowoomba [j].
6. To and from Perth: by sea until the two halves of the Trans-Australian Railway met on 17 October 1917 [k], by rail to 1945, by air from 1946.
7. Tasmania: across Bass Strait by the Launceston steamer to 1945 [l], with a train at each end, and by air from 1946. Within the island by rail to 1945 (Launceston to Hobart, open since 1876 [m]) and by road after that.
8. From 1946: by road up to 120 miles, by air beyond. Trans Australia Airlines began in 1946 beside Australian National Airways [n]. MCC in 1950-51 were the first side to make all their journeys inside Australia by air [ac], so the long legs of 1946-47 may still have been by train.

## New Zealand
9. Within one island, to 1946: by rail. Christchurch to Invercargill was open from January 1879 [o]. Between Auckland and the south of the North Island by sea until the main trunk line was open throughout, on 6 November 1908 [p].
10. Between the islands: by the night ferry between Wellington and Lyttelton [q] or across Cook Strait, to 1946; by air from 1947, when the National Airways Corporation began [r].
11. From 1947: by road up to 200 miles, by air beyond. (Unsure on the distance.)

## South Africa and Rhodesia
12. To 1894: by rail where there was a line, by coach where there was none, by sea between the ports. The railway reached Kimberley in 1885, Bloemfontein in 1890 and Johannesburg in 1892 [s]. The side of 1888-89 went nearly 800 miles by horse-drawn coach or cart, with 60 hours on the road from Kimberley to Johannesburg [ad]. For these years the route is by the railway as far as it went, by road (coach or cart) from its end, and by ship between the ports.
13. From 1895, when Durban was joined to Johannesburg [t], to 1951: by rail. Bulawayo was reached in 1897 [b]. Along the coast between Port Elizabeth, East London and Durban the railway went far inland, 420 miles round for 150 and 700 for 285; there the route is by the mail steamer. (Unsure.)
14. From 1952, and in Zimbabwe to this day: by road up to 120 miles, by air beyond. South African Airways had flown between the main cities since 1935 [u]. (Unsure on the year.)

## West Indies
15. Between islands, and to and from British Guiana: by sea to 1946, by air from 1947. British West Indian Airways began on 27 November 1940 [v].
16. On one island, and in Guyana: by road. (Unsure for Jamaica, where the railway between Kingston and Montego Bay ran from 1894 to 1992 [w].)

## India, Pakistan, Bangladesh, Sri Lanka, the Emirates
17. India to 1952, and the whole of British India to 1946: by rail. The lines between Calcutta, Delhi, Bombay and Madras were all open by 1901, long before the first Tests there in 1933 [x].
18. India from 1953: by road up to 120 miles, by air beyond. Indian Airlines began on 1 August 1953 [y]. (Unsure: trains were still used for middling distances in the 1950s and 1960s.)
19. Pakistan: by rail to 1959, then by road up to 120 miles and by air beyond. The line from Karachi to Peshawar was complete by 1900 [z]. Between West and East Pakistan always by air; Karachi and Dhaka were joined by a direct flight on 7 June 1954 [aa]. (Unsure on 1959.)
20. Bangladesh: by road up to 120 miles, by air beyond. (Unsure.)
21. Sri Lanka, the United Arab Emirates and anywhere else: by road up to 200 miles, by air beyond.

## The route
- **Railways.** `rail_uk.py`, `rail_aus.py`, `rail_nz.py`, `rail_sa.py` and `rail_asia.py` hold the lines, each with the towns it passes and the year it opened. `lines.md` gives for every line the sentence of its Wikipedia article that has the year; the few that opened late and have no such sentence are marked there. Three winding single lines (Cheltenham to Andover, Swansea to Shrewsbury through mid-Wales, Guildford to Horsham) and one cross-country line (Kettering to Cambridge) count a fifth longer when the way is chosen, so that they are taken only where they save a good deal. (Unsure on the fifth.) A leg takes the shortest way over the lines open on its day. A line that opened in the year of the leg counts as not yet open, unless its day is known. Between two towns the line on the map is straight: it shows the course of the railway, not its curves. Town positions are Wikidata's.
- **Ships** inside a country and between the islands: `sea.py`, lanes drawn through open water and tested against `site/data/land.geojson`.
- **Roads.** The path follows the main roads of Natural Earth's map at 1:10 million (public domain), which are today's roads. Main roads that this map lacks or breaks off are in `roads_more.py`, drawn from town to town. Before the Severn Bridge (1966) and the Humber Bridge (1981) the way goes round. Under 12 miles, and where that map has no road, the line is straight. The miles are measured along the line drawn.
- **Flights** are straight, airport to airport or ground to airport.
- The season of 1887-88 in Australia had two English sides, and the atlas lists their games as one tour. A leg between games of different sides was travelled by nobody, and its note says so. For the Test the two sides played as one, so the legs to it and from it have no note.

## The test
The rules were tried on the legs whose journey is on record in the three pilot tours: nine in Australia in 1932-33 and one in the West Indies in 1929-30. They gave the same way for all ten, and `routes.py` the same changes from rail to ship. For the last stretch from Port Augusta to Adelaide in 1932 the side changed to a coach, which the rule does not foresee. No journey inside South Africa in 1995-96 is on record yet, so rule 14 is untried. In eight of the ten the route found by script is also the route on record; the other two are the detours named in the next paragraph.

A rule gives the way, not the route. In 1932-33 the side twice went by a city that lay off the straight line (Bendigo to Adelaide by Melbourne, Sydney to Toowoomba by Brisbane), so a railway line should run through the capitals unless a source says otherwise.

## Sources
- [a] Tasman Empire Airways Limited: https://en.wikipedia.org/wiki/Tasman_Empire_Airways_Limited
- [b] Rail transport in South Africa: https://en.wikipedia.org/wiki/Rail_transport_in_South_Africa
- [c] Great Western Main Line: https://en.wikipedia.org/wiki/Great_Western_Main_Line
- [d] East Coast Main Line: https://en.wikipedia.org/wiki/East_Coast_Main_Line
- [e] Midland Main Line: https://en.wikipedia.org/wiki/Midland_Main_Line
- [f] M1 motorway: https://en.wikipedia.org/wiki/M1_motorway
- [g] Albury railway station: https://en.wikipedia.org/wiki/Albury_railway_station
- [h] Adelaide–Wolseley railway line: https://en.wikipedia.org/wiki/Adelaide%E2%80%93Wolseley_railway_line; Serviceton railway station: https://en.wikipedia.org/wiki/Serviceton_railway_station
- [i] History of rail transport in Australia: https://en.wikipedia.org/wiki/History_of_rail_transport_in_Australia
- [j] Sydney–Brisbane rail corridor: https://en.wikipedia.org/wiki/Sydney%E2%80%93Brisbane_rail_corridor
- [k] Trans-Australian Railway: https://en.wikipedia.org/wiki/Trans-Australian_Railway
- [l] SS Loongana: https://en.wikipedia.org/wiki/SS_Loongana
- [m] Tasmanian Government Railways: https://en.wikipedia.org/wiki/Tasmanian_Government_Railways
- [n] Trans Australia Airlines: https://en.wikipedia.org/wiki/Trans_Australia_Airlines
- [o] Main South Line: https://en.wikipedia.org/wiki/Main_South_Line
- [p] North Island Main Trunk: https://en.wikipedia.org/wiki/North_Island_Main_Trunk
- [q] Interislander: https://en.wikipedia.org/wiki/Interislander
- [r] New Zealand National Airways Corporation: https://en.wikipedia.org/wiki/New_Zealand_National_Airways_Corporation
- [s] Cape Government Railways: https://en.wikipedia.org/wiki/Cape_Government_Railways
- [t] Natal Government Railways: https://en.wikipedia.org/wiki/Natal_Government_Railways
- [u] South African Airways: https://en.wikipedia.org/wiki/South_African_Airways
- [v] BWIA West Indies Airways: https://en.wikipedia.org/wiki/BWIA_West_Indies_Airways
- [w] Montego Bay railway station: https://en.wikipedia.org/wiki/Montego_Bay_railway_station
- [x] Howrah–Chennai main line: https://en.wikipedia.org/wiki/Howrah%E2%80%93Chennai_main_line
- [y] Indian Airlines: https://en.wikipedia.org/wiki/Indian_Airlines
- [z] Karachi–Peshawar Line: https://en.wikipedia.org/wiki/Karachi%E2%80%93Peshawar_Line
- [aa] Pakistan International Airlines: https://en.wikipedia.org/wiki/Pakistan_International_Airlines
- [ab] Highway patrol, espncricinfo: https://www.espncricinfo.com/print/story/145228
- [ac] Ashes 1950-51, the pathbreaking journey, cricmash: https://cricmash.com/flashes-to-remember/ashes-1950-51-the-pathbreaking-journey
- [ad] England's first tours of South Africa, Yahoo Sports: https://uk.sports.yahoo.com/news/england-cricket-tours-south-africa-100940524.html

## Voyages out and home, for stage 2
MCC sailed all the way to Australia in 1950-51 [ac]. In 1962-63 they flew as far as Ceylon and went on by ship, and in 1965-66 they flew all the way by jet for the first time (The Cricketer, https://thecricketer.com/Topics/news/ashes_chronicles_part_6_air_travel_spooks_england_1965_66_.html). To South Africa they went by sea in 1948-49 and 1956-57 (espncricinfo, https://www.espncricinfo.com/ci/content/story/155257.html and https://www.espncricinfo.com/ci/content/story/152662.html). A voyage is drawn only when its own ship and ports are on record.

## Tours researched leg by leg
The tours named in `landmarks.txt` are not made by `build.py`. Each has a file in `tours/` with the legs on record, the voyages, the chapters and the sources; `landmarks.py` makes the page's file from it, and every leg with no record takes the usual way from the rules above. `ocean.py` holds the sea lanes of the voyages out and home. A voyage is drawn along the usual lane of such ships; only the ports named in its `calls` are on record. The three tours of the pilot (England in Australia 1932-33, in West Indies 1929-30, in South Africa 1995-96) were written before this script.
