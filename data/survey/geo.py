"""Shared geometry for the survey scripts: tiles, metres round a point, angles."""
import math, os, json
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
SURVEYS = os.path.join(ROOT, 'site', 'data', 'surveys')
CACHE = os.environ.get('ATLAS_CACHE', os.path.expanduser('~/atlas-cache'))   # tiles and other fetched things, never in the repository

def tile(lat, lon, z):
    n = 2 ** z
    return (lon + 180) / 360 * n, (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n

def untile(x, y, z):
    n = 2 ** z
    return math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * y / n)))), x / n * 360 - 180

def per_degree(lat):
    """metres in a degree of latitude and of longitude (WGS84)"""
    p = math.radians(lat)
    return (111132.954 - 559.822 * math.cos(2 * p) + 1.175 * math.cos(4 * p),
            111412.84 * math.cos(p) - 93.5 * math.cos(3 * p) + 0.118 * math.cos(5 * p))

def to_m(pt, o):
    """[lon, lat] to metres east and north of o = [lon, lat]"""
    a, b = per_degree(o[1])
    return (pt[0] - o[0]) * b, (pt[1] - o[1]) * a

def to_ll(e, n, o):
    a, b = per_degree(o[1])
    return [round(o[0] + e / b, 6), round(o[1] + n / a, 6)]

def bearing(e, n):
    return (math.degrees(math.atan2(e, n)) + 360) % 360

def load(i):
    return json.load(open(os.path.join(SURVEYS, i + '.json'), encoding='utf-8'))
