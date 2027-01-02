"""check.py <ids>   run before every push. BAD must be empty; READ is for your own eyes, line by line.
Facts: every year, number and name of a text is looked for in the sources that can be read here (Wikipedia's dump, map labels, the survey, the atlas's records)."""
import collections, sys
from lib import *
BAN = r"nestl|hallow|steeped|timeless|quintessential|\bjewel|\bgem\b|sentinel|keeps? watch|stands? guard|TODO|\?|iconic|majestic|breathtaking|picturesque|\bboasts?\b|—|\byou(r)?\b"
WAY = r"\b(north|south|east|west)(ern|-east|-west)?\b.*(of the pitch|from the pitch)|\b\d+ (yards|metres|miles) (from|off) the (pitch|field|ground)"
BUILT = r"Church|Chapel|College|School|Pavilion|Stand|Hall|House|Station|Mill|Cathedral|Castle|Bridge|Tower|Priory|Abbey|Hospital|Hotel|Inn|Club|Theatre|Barracks|Mosque|Temple|Brewery|Works|Museum|Library|University"
COMMON = r"\b(church|chapel|school|college|pavilion|clubhouse|grandstand|stand|hall|station|mill|tower|spire|houses?|factory|hospital|hotel|pub|inn|bridge|temple|mosque|barn|building)\b"
KINDS = 'railway church water hills trees pavilion stand scoreboard marquee sightscreen neighbour now'.split()
I = ids(sys.argv[1:]); DESC = load(SITE + '/data/descriptions.json'); G = {g['id']: g for g in rows('grounds.csv')}; bad, read, texts = [], [], []
wc = lambda t: len(t.split()); ends = lambda t: len(re.findall(r'[.!?]"?(?: |$)', re.sub(r'\b(?:[A-Z]|St|Dr|Mr|Mrs|Rev)\. ', '', t)))
RAW = {i: ' '.join(' '.join(r.values()) for f in ('matches.csv', 'tests.csv', 'internationals.csv') for r in rows(f) if r['ground_id'] == i) for i in I}
def same(t):
    t = re.sub(r'(?<=\d),(?=\d)', '', t).lower().replace('’', "'").replace('world war ii', 'second world war world war ii').replace('world war i ', 'first world war ')
    return re.sub(r'\b(street|road|avenue)\b', lambda m: {'street': 'st', 'road': 'rd', 'avenue': 'ave'}[m[0]], t)
def facts(k, i, t, src):
    """what the text says that no source readable here says"""
    s = survey(i) or {}; have_ = ' '.join([G[i]['name_current'], G[i]['town'], G[i]['country'], G[i]['names_historic'], RAW[i]] + [f['name'] for f in s.get('features', [])] + src); pages = []
    for u in src:
        if 'en.wikipedia.org/wiki/' in u: have_ += ' ' + plain(article(u.split('/wiki/')[1])[1])
        elif u.startswith('http') and 'commons.wikimedia' not in u: pages.append(u.split('/')[2])
    n = same(have_)
    u = re.sub(r'(?<=[.!?:] )(The|In|On|At|From|When|And|A|By|Since|Until)\b|^(The|In|On|At|From|When|A|By|Since|Until)\b', lambda m: m[0].lower(), t)
    want = re.findall(r'\b\d[\d,.]*\d\b', t) + re.findall(r"\b(?:[A-Z][\w'’.-]+ (?:of |the |and )?)+(?:%s)\b|\b[A-Z][\w'’]+ [A-Z][\w'’]+\b" % BUILT, u)
    miss = [w for w in dict.fromkeys(want) if same(re.sub(r"^The |['’]s$", '', w)) not in n]
    if miss: read.append((k, 'not in the sources read here' + (', look on ' + ', '.join(pages) if pages else ', AND NO OTHER SOURCE IS GIVEN'), miss))
def sources(k, src):
    for x in src:
        if x in ('map', 'photo', '') or 'TODO' in x: bad.append((k, 'source', x))
    if not src: bad.append((k, 'no source'))
for i in I:
    d = load(f'{SITE}/data/spots/{i}.json')
    if not d: bad.append((i, 'not built')); continue
    if not survey(i) or not draft(i): bad.append((i, 'no survey, or no draft')); continue
    F = {f['id']: f for f in survey(i)['features']}; x = draft(i)
    if sorted([s['name'] + s['text'] for s in x['spots']] + [n['text'] for n in x.get('notes', [])]) != sorted([s['name'] + s['text'] for s in d['spots']] + [n['text'] for n in d['notes']]): bad.append((i, 'the spots are not the draft: run build.py'))
    t = x['description']['text']
    if DESC[i]['text'] != t: bad.append((i, 'descriptions.json is not the draft: run build.py'))
    if not 60 <= wc(t) <= 100 or not 3 <= ends(t) <= 5: bad.append((i, 'description: words, sentences', wc(t), ends(t)))
    for a in ('map', 'aerial', 'photo'):
        if a in DESC[i]['sources']: bad.append((i, 'description: bare source', a))
    sources((i, 'description'), DESC[i]['sources']); facts((i, 'description'), i, t, DESC[i]['sources']); texts.append(((i, 'description'), t))
    if re.search(r'\b(\d+|[a-z]+) (tours|touring sides|games|matches)\b|\bmore \w+ than\b', t): read.append(((i, 'description'), 'a count: can a script make it again? Tell the auditor', re.search(r'[^.]*\b(tours|touring sides|games|matches|more \w+ than)\b[^.]*', t)[0].strip()))
    if not x['description'].get('names'): bad.append((i, 'description: no list of names with their sources'))
    if len(d['spots']) < 2: bad.append((i, 'fewer than two spots'))
    for s in d['spots']:
        k, t = (i, s['name']), s['text']; texts.append((k, t)); sources(k, s['sources']); facts(k, i, s['name'] + '. ' + t, s['sources'])
        if s['kind'] not in KINDS: bad.append((k, 'kind', s['kind']))
        if wc(t) > 45 or not t: bad.append((k, 'words', wc(t)))
        if ends(t) > 3: bad.append((k, 'sentences', ends(t)))
        if re.search(WAY, t): bad.append((k, 'the site gives the direction and distance', t))
        if s['basis'] not in ('aerial', 'map', 'photo', 'source') or s['basis'] == 'aerial' and 'aerial' not in s['sources']: bad.append((k, 'basis', s['basis']))
        f = F.get(s['feature'] or '')
        if f and f['name'] and f['name'].lower().replace('the ', '') not in (s['name'] + ' ' + t).lower(): read.append((k, 'the survey calls it', f['name']))
        if f and f['kind'] == 'building' and not f['name']: read.append((k, 'the survey has no name for this building', f['id']))
        q = s['photo']
        if q and (not all(q[z] for z in ('caption', 'author', 'licence', 'source_url')) or q['licence'].startswith('CC') and not q['licence_url'] or not os.path.exists(f"{SITE}/img/spots/{q['file']}")): bad.append((k, 'photograph', q))
    if not any(s['photo'] for s in d['spots']): read.append((i, 'no photograph at any spot: list it in the handoff', ''))
    for n in d['notes']:
        k, t = (i, 'note ' + n['about'], n.get('kind', '')), n['text']; texts.append((k, t)); sources(k, n['sources']); facts(k, i, t, n['sources'])
        if n['about'] not in ('wind', 'slope', 'light', 'pitch') or not all(u.startswith('http') for u in n['sources']): bad.append((k, 'a note needs a written source'))
        if n['about'] == 'pitch' and (n.get('kind') not in ('soil', 'reputation') or type(n.get('year')) != int or ends(t) > 2 or wc(t) > 60): bad.append((k, 'kind, year, two sentences, 60 words'))
        if n['about'] == 'pitch' and n.get('kind') == 'reputation' and str(n['year']) not in t: bad.append((k, 'a reputation is dated in its text'))
for k, t in texts:
    if re.search(BAN, t, re.I): bad.append((k, 'not in this atlas', re.search(BAN, t, re.I)[0]))
    m = re.findall(r'\b(?:revers\w+|swing\w*|seam\w*|spin\w*|turn(?:s|ed|ing)?|crack\w*|bounc\w+)\b', t)
    if m and 'pitch' not in str(k[1]): read.append((k, 'how the ball behaves: only from a written source', m))
    m = re.findall(COMMON, t)
    if m: read.append((k, 'built things: is each one named from a label or a source?', m))
N = collections.defaultdict(set)
for i in set(drafted()) | set(I):
    x = draft(i)
    if x:
        for t in [x['description']['text']] + [s['text'] for s in x['spots']]:
            w = re.findall(r"[a-z0-9']+", t.lower())
            for a in range(len(w) - 4): N[' '.join(w[a:a + 5])].add(i)
for g, v in sorted(N.items(), key=lambda q: -len(q[1])):
    if len(v) > (1 if len(I) < 5 else 3) and v & set(I): read.append(('five words in', g, len(v), sorted(v)[:5]))
print('READ', len(read)); [print('  ', *r, sep=' | ') for r in read]
print('BAD', len(bad)); [print('  ', *b, sep=' | ') for b in bad]
sys.exit(bool(bad))
