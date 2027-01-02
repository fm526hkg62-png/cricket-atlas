"""The weather lane's own: data/weather/<id>.json (usual wind and air, climate) for every ground whose records have been fetched, and site/data/days/<id>.csv (match days).
build.py then puts them into air.csv and into the surveys.
Raw answers: ATLAS_WEATHER, one file a request, named <ground>_<from>_<to>.json. usage: air.py

Open-Meteo gives a whole answer at one fixed offset from Greenwich, so a summer hour in England is an hour out as it comes.
GRID says how fine the records are: found by wind_grid.py, which asks for the same hours model by model and sees which one the plain answer equals.
Every hour is put here to the clock at the ground, by the summer-time rules of 2026 for all years: the same clock as the site's sun."""
import collections, csv, datetime as dt, glob, json, math, os, sys
from zoneinfo import ZoneInfo
import numpy as np
from geo import HERE, ROOT
from build import WEATHER, build, dump
from wind_fetch import YEARS, covered, full, groups, held, months, points
RAW = os.environ.get('ATLAS_WEATHER', '/home/user/w/wx'); GROUPS = groups(); DATA = os.path.join(ROOT, 'site/data'); HOURS = range(9, 20); GRID = 9
rd = lambda f: list(csv.DictReader(open(os.path.join(DATA, f), newline='', encoding='utf-8')))

def offset(day, zone, memo={}):
    """how far the clock is ahead of universal time on that day of the year, by the rules of 2026: at 12:00 universal time, 29 February as 1 March"""
    k = (zone, day.month, day.day) if (day.month, day.day) != (2, 29) else (zone, 3, 1)
    if k not in memo: memo[k] = dt.datetime(2026, k[1], k[2], 12, tzinfo=dt.timezone.utc).astimezone(ZoneInfo(zone)).utcoffset()
    return memo[k]

def records(raw, zone):
    """[(clock at the ground, (speed, direction, temperature, dew point, relative humidity, cloud cover))], one for each whole hour of universal time.
    Where the service's offset holds a half hour (India, Sri Lanka, Adelaide) it still keeps the records of whole universal hours and only labels them: '09:00' at Kolkata is 04:00 universal time, so 09:30."""
    h = raw['hourly']; o = []; gone = dt.timedelta(hours=raw['utc_offset_seconds'] // 3600)
    for t, *v in zip(h['time'], h['wind_speed_10m'], h['wind_direction_10m'], h['temperature_2m'], h['dew_point_2m'], h['relative_humidity_2m'], h['cloud_cover']):
        u = dt.datetime.fromisoformat(t) - gone; a = u + offset(u.date(), zone); o.append((u + offset(a.date(), zone), v))
    return o

def hours(raw, zone):
    """{(local day, local hour): values}. Where the clock stands off the whole hour, the value between the records on either side; the wind as the mean of two vectors"""
    o = {}; old = None
    for a, v in records(raw, zone):
        w = a.minute / 60; d = a - dt.timedelta(minutes=a.minute)
        if not w: o[d.date(), d.hour] = v
        elif old and a - old[0] == dt.timedelta(hours=1):
            p = old[1]
            if None in p or None in v: o[d.date(), d.hour] = [None] * 6
            else:
                e, n = (sum(k * s * f(math.radians(g)) for k, (s, g) in ((w, p[:2]), (1 - w, v[:2]))) for f in (math.sin, math.cos))
                o[d.date(), d.hour] = [round(math.hypot(e, n), 1), math.degrees(math.atan2(e, n)) % 360] + [w * x + (1 - w) * y for x, y in zip(p[2:], v[2:])]
        old = a, v
    return o

def usual(i):
    """the answers that hold a ground's usual weather: its own five years, or those of the ground it shares a grid point with, their temperatures put right for the height
    (the service itself takes 0.65 degrees off for each 100 m between its grid and the ground)"""
    own = full(i)
    if os.path.exists(own): return [json.load(open(own))], set(range(1, 13))
    p = points()
    if i not in p: return [], set()
    k = GROUPS[tuple(p[i][:2])][0]; dz = p[k][2] - p[i][2]; own = os.path.exists(full(k)); ms = set(range(1, 13)) if own else covered(k)
    if not months(i) <= ms or not ms: return [], set()
    o = [json.load(open(f)) for f in ([full(k)] if own else [f for _, _, f in held(k)])]
    for r in o:
        for v in ('temperature_2m', 'dew_point_2m'): r['hourly'][v] = [x if x is None else x + .0065 * dz for x in r['hourly'][v]]
    return o, ms

def usual_wind(H, ms):
    acc = collections.defaultdict(list)
    for (d, h), v in H.items():
        if h in HOURS and v[0] is not None and v[1] is not None: acc[d.month, h].append(v[:2])
    out = {}
    for m in sorted(ms):
        out[str(m)] = {'hours': {}}
        for h in HOURS:
            a = np.array(acc[m, h]); s = a[:, 0]; t = np.radians(a[:, 1]); e, n = (s * np.sin(t)).mean(), (s * np.cos(t)).mean()
            out[str(m)]['hours'][str(h)] = [round(math.degrees(math.atan2(e, n))) % 360, round(float(s.mean()), 1), round(float(math.hypot(e, n) / s.mean()), 2)]
    return out

def usual_air(H, ms):
    """mean temperature, relative humidity and cloud cover for each month and local hour"""
    acc = collections.defaultdict(list)
    for (d, h), v in H.items():
        if h in HOURS and None not in v[2:3] + v[4:6]: acc[d.month, h].append((v[2], v[4], v[5]))
    f = lambda q: [round(float(q[0]), 1), round(float(q[1])), round(float(q[2]))]
    return {str(m): {'hours': {str(h): f(np.mean(acc[m, h], axis=0)) for h in HOURS}} for m in sorted(ms)}

def climate(raws, H, ms, zone):
    """monthly means of the day's highest and lowest record, and of the dew point at 15:00"""
    days = collections.defaultdict(list); dew = collections.defaultdict(list)
    for a, v in (q for raw in raws for q in records(raw, zone)):
        if v[2] is not None: days[a.date()].append(v[2])
    for (d, h), v in H.items():
        if h == 15 and v[3] is not None: dew[d.month].append(v[3])
    hi, lo = collections.defaultdict(list), collections.defaultdict(list)
    for d, v in days.items():
        if len(v) >= 23 and d.year in YEARS: hi[d.month].append(max(v)); lo[d.month].append(min(v))
    return {k: {str(m): round(float(np.mean(q[m])), 1) for m in sorted(ms)} for k, q in (('tmax', hi), ('tmin', lo), ('dew', dew))}

def games():
    g = [(m['id'], m['ground_id'], m['start_date'], m['end_date'] or m['start_date']) for m in rd('matches.csv') + rd('internationals.csv')]
    return g + [(f"{t['tour_id']}-T{t['no']}", t['ground_id'], t['start_date'], t['end_date'] or t['start_date']) for t in rd('tests.csv')]

if __name__ == '__main__':
    years = '2020-2024'; Z = json.load(open(os.path.join(HERE, 'zones.json'))); n = miss = k = 0
    os.makedirs(WEATHER, exist_ok=True); os.makedirs(os.path.join(DATA, 'days'), exist_ok=True); by = collections.defaultdict(list); files = collections.defaultdict(list)
    for x in sorted(games()): by[x[1]].append(x)
    for f in glob.glob(os.path.join(RAW, '*.json')):
        q = os.path.basename(f)[:-5].split('_')
        if len(q) == 3 and not (q[1].endswith('-01-01') and q[2].endswith('-12-31')): files[q[0]].append(f)
    for i, z in Z.items():
        raws, ms = usual(i)
        if raws:
            H = {}; k += 1
            for r in raws: H.update({q: v for q, v in hours(r, z).items() if q[0].year in YEARS})
            dump(os.path.join(WEATHER, i + '.json'), {'years': years, 'wind': {'years': years, 'grid_km': GRID, 'months': usual_wind(H, ms)}, 'air': {'years': years, 'grid_km': GRID, 'months': usual_air(H, ms)}, 'climate': climate(raws, H, ms, z)})
        H = {}
        for f in files[i]: H.update(hours(json.load(open(f)), z))
        if not H: continue
        out = []
        for m, _, p, q in by[i]:
            d = dt.date.fromisoformat(p)
            while d <= dt.date.fromisoformat(q):
                if d.year >= 1940:
                    v = [H.get((d, h)) for h in HOURS]
                    if all(x and None not in x for x in v): out.append([m, d] + [r for x in v for r in (round(x[1]) % 360, x[0])] + [r for x in v for r in (round(x[2], 1), round(x[4]), round(x[5]))]); n += 1
                    else: miss += 1
                d += dt.timedelta(1)
        if out:
            w = csv.writer(open(os.path.join(DATA, 'days', i + '.csv'), 'w', newline='', encoding='utf-8'), lineterminator='\n')
            w.writerow(['match_id', 'date'] + [f'{k}{h:02d}' for h in HOURS for k in 'ds'] + [f'{k}{h:02d}' for h in HOURS for k in 'thc']); w.writerows(out)
    print(k, 'grounds with usual weather;', n, 'match days written;', miss, 'days of games begun but not complete')
    lack = [i for i in points() if not os.path.exists(os.path.join(WEATHER, i + '.json'))]; old = [i for i in points() if i not in lack and not usual(i)[0]]
    print(len(lack), 'grounds with a grid point but no wind yet', *lack[:400]); print(len(old), 'grounds keep an older wind, because the answers held no longer cover their months', *old); build()
