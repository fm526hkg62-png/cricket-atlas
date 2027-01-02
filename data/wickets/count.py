"""Make site/data/wickets.json from the Cricsheet files, bowlers.csv and venues.csv.

    WK_RAW=<unpacked JSON> python3 count.py"""
import collections, csv, datetime, json, sys
import wk

OUT = f'{wk.HERE}/../../site/data/wickets.json'

# Countries taken together for the comparison: the County Championship is one competition.
TOGETHER = {'England': 'England and Wales', 'Wales': 'England and Wales'}

def main():
    kind = {r['id']: 'unknown' if r['kind'] == 'both' else r['kind'] for r in csv.DictReader(open(f'{wk.HERE}/bowlers.csv', encoding='utf-8'))}
    venue = {(r['venue'], r['city']): r for r in csv.DictReader(open(f'{wk.HERE}/venues.csv', encoding='utf-8'))}
    new = lambda: {'matches': 0, 'wickets': 0, 'spin': 0, 'pace': 0, 'unknown': 0}
    grounds, countries = {}, {}
    for _, k, info, bowlers in wk.matches():
        v = venue[(info['venue'], info.get('city') or '')]
        places = [countries.setdefault(TOGETHER.get(v['country'], v['country']), {})]
        if v['ground_id']:
            places.append(grounds.setdefault(v['ground_id'], {}))
        for place in places:
            d = place.setdefault(k, new())
            d['matches'] += 1
            d['wickets'] += len(bowlers)
            for b in bowlers:
                d[kind[b]] += 1
            d['first'] = min(d.get('first', '9'), info['dates'][0])
            d['last'] = max(d.get('last', '0'), info['dates'][-1])
    order = lambda x: {a: {k: x[a][k] for k in ('test', 'first_class') if k in x[a]} for a in sorted(x)}
    made = sys.argv[1] if len(sys.argv) > 1 else datetime.date.today().isoformat()
    with open(OUT, 'w', encoding='utf-8') as f:
        json.dump({'made': made, 'from': 2001, 'countries': order(countries), 'grounds': order(grounds)}, f, ensure_ascii=False, indent=1)
        f.write('\n')
    for k in ('test', 'first_class'):
        g = [x[k] for x in grounds.values() if k in x]
        enough = [d for d in g if d['matches'] >= 5 and d['wickets'] >= 150]
        print(k, 'grounds', len(g), 'enough matches', len(enough), 'pass', sum(d['unknown'] * 10 <= d['wickets'] for d in enough))

if __name__ == '__main__':
    main()
