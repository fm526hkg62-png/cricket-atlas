"""usual.py  the usual way of travel between two stops, by the numbered rules in rules.md

usual(date, a, b) -> (mode, rule number)   a and b: rows of site/data/grounds.csv
Run as a script it prints the way for every leg of a tour:  python3 usual.py england-in-australia-1932-33
"""
import csv, math, os, sys
DATA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../site/data/')

def miles(a, b):
    f = math.radians; p, q = f(float(a['lat'])), f(float(b['lat']))
    d = math.sin((q-p)/2)**2 + math.cos(p)*math.cos(q)*math.sin(f(float(b['lon'])-float(a['lon']))/2)**2
    return 7917.5*math.asin(math.sqrt(d))

WI = {'Barbados','Jamaica','Trinidad and Tobago','Guyana','Antigua and Barbuda','Saint Kitts and Nevis','Saint Lucia','Saint Vincent and the Grenadines','Grenada','Dominica','Montserrat','Anguilla','British Virgin Islands','Bermuda','United States','Puerto Rico'}
GB = {'England','Wales','Scotland','United Kingdom'}
def land(g):
    """The country, and the piece of land that a train or a car could cross."""
    c, la, lo = g['country'], float(g['lat']), float(g['lon'])
    if c in GB: return 'uk', 'britain'
    if c in ('Ireland','Northern Ireland'): return 'uk', 'ireland'
    if c == 'Australia': return 'aus', 'tasmania' if la < -39.5 and lo > 143 else 'perth' if lo < 129 else 'east'
    if c == 'New Zealand': return 'nz', 'south' if la < -40.4 and lo < 174.4 else 'north'
    if c in ('South Africa','Lesotho','Namibia','Eswatini','Botswana'): return 'sa', 'cape'
    if c in ('Zimbabwe','Zambia'): return 'zim', 'cape'
    if c in WI: return 'wi', c + (' tobago' if c.startswith('Trin') and lo > -60.9 and la > 11 else '')
    return c, c

def usual(date, a, b):
    y = int(date[:4]); d = miles(a, b); (ca, la), (cb, lb) = land(a), land(b)
    if d < 12: return 'road', 1
    if y < 1947 and {ca, cb} <= {'India', 'Pakistan', 'Bangladesh'}: return 'rail', 17
    if ca != cb and not {ca, cb} <= {'sa', 'zim'}: return ('sea' if y < 1946 else 'air'), 2
    c = ca
    if c == 'uk':
        if la != lb: return ('sea' if y < 1946 else 'air'), 4
        return ('rail' if y < 1960 else 'road'), 3
    if c == 'aus':
        if 'tasmania' in (la, lb):
            if la == lb: return ('rail' if y < 1946 else 'road'), 7
            return ('sea' if y < 1946 else 'air'), 7
        if 'perth' in (la, lb) and la != lb:
            return ('sea' if date < '1917-10-17' else 'rail' if y < 1946 else 'air'), 6
        if y >= 1946: return ('road', 8) if d <= 120 else ('air', 8)
        if d > 300:
            vic = lambda g: float(g['lat']) < -35.9 and float(g['lon']) > 141
            sau = lambda g: float(g['lon']) <= 141
            qld = lambda g: float(g['lat']) > -29 and float(g['lon']) > 141
            if vic(a) != vic(b) and not (sau(a) or sau(b)) and date < '1881-02-03': return 'sea', 5
            if (sau(a) or sau(b)) and not (sau(a) and sau(b)) and date < '1887-01-19': return 'sea', 5
            if qld(a) != qld(b) and date < '1889-05-01': return 'sea', 5
        return 'rail', 5
    if c == 'nz':
        if la != lb: return ('sea' if y < 1947 else 'air'), 10
        if y >= 1947: return ('road', 11) if d <= 200 else ('air', 11)
        if la == 'north' and d > 250 and date < '1908-11-06': return 'sea', 9
        return 'rail', 9
    if c in ('sa', 'zim') or {ca, cb} <= {'sa', 'zim'}:
        if y >= 1952: return ('road', 14) if d <= 120 else ('air', 14)
        return ('rail' if y >= 1895 else 'road'), 13 if y >= 1895 else 12
    if c == 'wi':
        if la != lb: return ('sea' if y < 1947 else 'air'), 15
        return 'road', 16
    if c == 'India': return ('rail', 17) if y < 1953 else (('road', 18) if d <= 120 else ('air', 18))
    if c == 'Pakistan': return ('rail', 19) if y < 1960 else (('road', 19) if d <= 120 else ('air', 19))
    if c == 'Bangladesh': return ('road', 20) if d <= 120 else ('air', 20)
    return ('road', 21) if d <= 200 else ('air', 21)

if __name__ == '__main__':
    R = lambda f: list(csv.DictReader(open(DATA+f, encoding='utf-8')))
    G = {g['id']: g for g in R('grounds.csv')}
    S = sorted({(m['start_date'], m['ground_id']) for f in ('matches.csv', 'tests.csv', 'internationals.csv') for m in R(f) if m['tour_id'] == sys.argv[1]})
    for (d1, g1), (d2, g2) in zip(S, S[1:]):
        if g1 != g2: print(d2, g1, '->', g2, round(miles(G[g1], G[g2])), *usual(d2, G[g1], G[g2]))
