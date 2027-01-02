"""site/data/air.csv: height and time zone of every ground, and the usual temperatures of those whose weather has been fetched.
The wind of the surveyed grounds goes into their survey files, and the wind of match days into site/data/days/.
Raw answers: ATLAS_WEATHER, one file a request, named <ground>_<from>_<to>.json. usage: air.py [years, default 2020-2024]

Open-Meteo gives a whole answer at one fixed offset from Greenwich, so a summer hour in England is an hour out as it comes.
GRID says how fine the records are: found by wind_grid.py, which asks for the same hours model by model and sees which one the plain answer equals.
Every hour is put here to the clock at the ground, by the summer-time rules of 2026 for all years: the same clock as the site's sun."""
import collections, csv, datetime as dt, glob, json, math, os, sys
from zoneinfo import ZoneInfo
import numpy as np
from timezonefinder import TimezoneFinder
from geo import HERE, ROOT, SURVEYS, load
RAW = os.environ.get('ATLAS_WEATHER', '/home/user/w/wx'); DATA = os.path.join(ROOT, 'site/data'); HOURS = range(9, 20); GRID = 9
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

def usual_wind(H):
    acc = collections.defaultdict(list)
    for (d, h), v in H.items():
        if h in HOURS and v[0] is not None and v[1] is not None: acc[d.month, h].append(v[:2])
    out = {}
    for m in range(1, 13):
        out[str(m)] = {'hours': {}}
        for h in HOURS:
            a = np.array(acc[m, h]); s = a[:, 0]; t = np.radians(a[:, 1]); e, n = (s * np.sin(t)).mean(), (s * np.cos(t)).mean()
            out[str(m)]['hours'][str(h)] = [round(math.degrees(math.atan2(e, n))) % 360, round(float(s.mean()), 1), round(float(math.hypot(e, n) / s.mean()), 2)]
    return out

def usual_air(H):
    """mean temperature, relative humidity and cloud cover for each month and local hour"""
    acc = collections.defaultdict(list)
    for (d, h), v in H.items():
        if h in HOURS and None not in v[2:3] + v[4:6]: acc[d.month, h].append((v[2], v[4], v[5]))
    f = lambda q: [round(float(q[0]), 1), round(float(q[1])), round(float(q[2]))]
    return {str(m): {'hours': {str(h): f(np.mean(acc[m, h], axis=0)) for h in HOURS}} for m in range(1, 13)}

def climate(raw, zone):
    """monthly means of the day's highest and lowest record, and of the dew point at 15:00"""
    days = collections.defaultdict(list); dew = collections.defaultdict(list)
    for a, v in records(raw, zone):
        if v[2] is not None: days[a.date()].append(v[2])
    for (d, h), v in hours(raw, zone).items():
        if h == 15 and v[3] is not None: dew[d.month].append(v[3])
    hi, lo = collections.defaultdict(list), collections.defaultdict(list)
    for d, v in days.items():
        if len(v) >= 23: hi[d.month].append(max(v)); lo[d.month].append(min(v))
    f = lambda q: [round(float(np.mean(q[m])), 1) for m in range(1, 13)]
    return f(hi) + f(lo) + f(dew)

def games():
    g = [(m['id'], m['ground_id'], m['start_date'], m['end_date'] or m['start_date']) for m in rd('matches.csv') + rd('internationals.csv')]
    return g + [(f"{t['tour_id']}-T{t['no']}", t['ground_id'], t['start_date'], t['end_date'] or t['start_date']) for t in rd('tests.csv')]

if __name__ == '__main__':
    years = sys.argv[1] if len(sys.argv) > 1 else '2020-2024'; a, b = years.split('-'); T = TimezoneFinder(); rows = []; HIGH = json.load(open(os.path.join(HERE, 'heights.json'))); W = {}; zones = {}
    for g in rd('grounds.csv'):
        lon, lat = float(g['lon']), float(g['lat']); z = zones[g['id']] = T.timezone_at(lng=lon, lat=lat); n = HIGH[g['id']].get('note', '')
        f = os.path.join(RAW, f"{g['id']}_{a}-01-01_{b}-12-31.json"); y = ''
        if os.path.exists(f): raw = json.load(open(f)); H = hours(raw, z); W[g['id']] = usual_wind(H), usual_air(H); y = years; c = climate(raw, z)
        else: c = [''] * 36
        rows.append([g['id'], '' if n else round(HIGH[g['id']]['height']), z, y] + c + [n])
    w = csv.writer(open(os.path.join(DATA, 'air.csv'), 'w', newline='', encoding='utf-8'), lineterminator='\n')
    w.writerow(['ground_id', 'height', 'tz', 'years'] + [f'{k}_{m}' for k in ('tmax', 'tmin', 'dew') for m in range(1, 13)] + ['height_note']); w.writerows(rows)
    os.makedirs(os.path.join(DATA, 'days'), exist_ok=True); G = games(); n = miss = 0
    for x in sorted(os.listdir(SURVEYS)):
        i = x[:-5]; s = load(i); s['wind'], s['air'] = ({'years': years, 'grid_km': GRID, 'months': k} for k in W[i]) if i in W else (None, None)
        json.dump(s, open(os.path.join(SURVEYS, x), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
        H = {}
        for f in glob.glob(os.path.join(RAW, i + '_*.json')):
            if not f.endswith('-12-31.json') or '-01-01_' not in f: H.update(hours(json.load(open(f)), zones[i]))
        out = []
        for m, g, p, q in sorted(G):
            if g != i: continue
            d = dt.date.fromisoformat(p)
            while d <= dt.date.fromisoformat(q):
                if d.year >= 1940:
                    v = [H.get((d, h)) for h in HOURS]
                    if all(k and None not in k for k in v): out.append([m, d] + [r for k in v for r in (round(k[1]) % 360, k[0])] + [r for k in v for r in (round(k[2], 1), round(k[4]), round(k[5]))]); n += 1
                    else: miss += 1
                d += dt.timedelta(1)
        if out:
            w = csv.writer(open(os.path.join(DATA, 'days', i + '.csv'), 'w', newline='', encoding='utf-8'), lineterminator='\n')
            w.writerow(['match_id', 'date'] + [f'{k}{h:02d}' for h in HOURS for k in 'ds'] + [f'{k}{h:02d}' for h in HOURS for k in 'thc']); w.writerows(out)
    print(len(rows), 'grounds;', len(W), 'with climate;', n, 'match days written,', miss, 'still to fetch')
