"""Make bowlers.csv: every bowler with a wicket in the Cricsheet files, his bowling style as a written
source gives it, and the kind that follows from it: spin, pace, both (the source gives both kinds) or
unknown (no style found, or none that settles it). In the site's file both and unknown are one figure.

    WK_RAW=<unpacked JSON> WK_PEOPLE=<people.csv> WK_WIKIDATA=<wikidata.json> WK_DUMP=<folder of dump.py> python3 bowlers.py

Route: Cricsheet's register of people gives the Cricinfo number, Wikidata (property P2697) the English
Wikipedia article with that number, the article's infobox the style. styles_extra.csv holds the styles
read by hand elsewhere, for bowlers without an article or with an empty infobox."""
import collections, csv, json, os, re, sys
import wk
sys.path.insert(0, os.environ['WK_DUMP'])
import dump

PACE = re.compile(r'\b(fast|medium|seam|pace)\b')
SPIN = re.compile(r'off[ -]?(break|spin)|leg[ -]?(break|spin)|orthodox|googly|\bspin|slow left')

def plain(v):
    v = re.sub(r'<!--.*?-->|<ref[^>]*/>|<ref.*?</ref>', '', v, flags=re.S)
    v = re.sub(r'\{\{(efn|refn|cite).*', '', v, flags=re.S | re.I)
    v = re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\]', r'\1', v)
    v = re.sub(r'\{\{(ubl|unbulleted list|plainlist|hlist)\|', '', v, flags=re.I).replace('}}', '').replace('|', ', ')
    v = re.sub(r'<br ?/?>', ', ', v)
    return ' '.join(re.sub(r'<[^>]*>', '', v).replace('\u2013', '-').split())

def infobox_style(text):
    text = re.sub(r'<!--.*?-->|<ref[^>]*/>|<ref.*?</ref>', '', text, flags=re.S)
    m = re.search(r'\|\s*bowling\s*=[ \t]*(.*?)(?=\n\s*\||\n\s*\}\}|\|\s*\w+\s*=)', text, re.S)
    return plain(m.group(1)) if m else ''

def kind(style):
    s = style.lower()
    if 'slow seam' in s:
        return 'unknown'
    p, q = bool(PACE.search(s)), bool(SPIN.search(s))
    return 'both' if p and q else 'pace' if p else 'spin' if q else 'unknown'

def main():
    n = collections.defaultdict(collections.Counter)
    for _, k, _, bowlers in wk.matches():
        for b in bowlers:
            n[b][k] += 1
    people = {r['identifier']: r for r in csv.DictReader(open(os.environ['WK_PEOPLE'], encoding='utf-8'))}
    wd = json.load(open(os.environ['WK_WIKIDATA']))
    extra = {r['id']: r for r in csv.DictReader(open(f'{wk.HERE}/styles_extra.csv', encoding='utf-8'))}
    rows = []
    for b, c in sorted(n.items(), key=lambda x: (-sum(x[1].values()), x[0])):
        p = people[b]
        nums = [p[k] for k in ('key_cricinfo', 'key_cricinfo_2', 'key_cricinfo_3') if p[k]]
        item, title = next(((i, t) for x in nums for i, t in wd.get(x, []) if t), ('', ''))
        style = infobox_style(dump.text(title)[1] or '') if title else ''
        source = 'https://en.wikipedia.org/wiki/' + title.replace(' ', '_') if style else ''
        if b in extra:
            style, source = extra[b]['style'], extra[b]['source']
        rows.append([b, p['unique_name'], nums[0], item, style, kind(style), source, c['test'], c['first_class']])
    with open(f'{wk.HERE}/bowlers.csv', 'w', newline='', encoding='utf-8') as f:
        w = csv.writer(f, lineterminator='\n')
        w.writerow('id name cricinfo wikidata style kind source test_wickets first_class_wickets'.split())
        w.writerows(rows)
    t = collections.Counter()
    for r in rows:
        t[r[5]] += r[7] + r[8]
    print(len(rows), 'bowlers', dict(collections.Counter(r[5] for r in rows)), 'wickets', dict(t))

if __name__ == '__main__':
    main()
