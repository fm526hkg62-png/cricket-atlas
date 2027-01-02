"""Which weather model does the plain archive answer come from? Asks for one day, the plain way and model by model, and compares every hour.
usage: wind_grid.py   (some 100 calls; answers kept in ATLAS_WEATHER/grid.json)"""
import json, os, time, urllib.parse, urllib.request
from wind_fetch import C, G
VAR = 'wind_speed_10m,wind_direction_10m,temperature_2m,relative_humidity_2m,cloud_cover'; f = C + 'grid.json'; K = json.load(open(f)) if os.path.exists(f) else {}
DAYS = ['1948-01-10', '1955-07-10', '1985-01-10', '2005-07-10', '2016-12-20', '2017-01-10', '2020-07-10', '2023-07-10', '2024-12-10']
for g in ('waca-ground-perth', 'arundel-castle-arundel'):
    for d in DAYS:
        for m in ('', 'era5', 'era5_land', 'ecmwf_ifs'):
            k = f'{g} {d} {m}'
            if k in K: continue
            q = dict(latitude=G[g][0], longitude=G[g][1], start_date=d, end_date=d, hourly=VAR, timezone='GMT') | ({'models': m} if m else {})
            try: K[k] = json.load(urllib.request.urlopen(urllib.request.Request('https://archive-api.open-meteo.com/v1/archive?' + urllib.parse.urlencode(q), headers={'User-Agent': 'ResearchFetcher/1.0'}), timeout=60))
            except urllib.error.HTTPError as e: K[k] = {'error': e.read()[:200].decode()}; assert b'imit' not in K[k]['error'].encode(), K[k]
            json.dump(K, open(f, 'w')); time.sleep(.6)
        p = K[f'{g} {d} ']; o = []
        for v in VAR.split(','):
            a = p['hourly'][v]; o.append(v.split('_')[0] + '=' + '+'.join(m for m in ('era5', 'era5_land', 'ecmwf_ifs') if 'hourly' in K[f'{g} {d} {m}'] and a[0] is not None and all(x is not None and abs(x - y) < .051 for x, y in zip(K[f'{g} {d} {m}']['hourly'][v], a))))
        print(g[:7], d, (p['latitude'], p['longitude']), *o)
