"""licence.py <ids>   the licence as written on each photograph's own page at Commons. Read every line. One page in five seconds, as Commons asks"""
import sys
from lib import *
J = os.path.join(WORK, 'licence.json'); O = load(J, {})
for i in ids(sys.argv[1:]):
    for s in load(f'{SITE}/data/spots/{i}.json')['spots']:
        p = s['photo']
        if not p: continue
        u = p['source_url']
        if u not in O:
            b, c = subprocess.run(['curl', '-sS', '-L', '-m', '30', '-A', AGENT, '-w', '\n%{http_code}', u + '?action=raw'], capture_output=True, text=True).stdout.rsplit('\n', 1); time.sleep(5)
            if c != '200': print('NOT READ', c, u); continue
            O[u] = b; json.dump(O, open(J, 'w'), ensure_ascii=False)
        t = O[u]; k = t.lower().find('license')
        print(f"{i}-{s['n']} | {p['licence']} | {p['author'][:40]} |", re.findall(r'\{\{\s*([^{}]{0,110})', t[k - 5:] if k > 0 else t)[:4], '| READ THE PAGE: deletion or permission' if re.search(r'delet|no permission|no source|npd', t, re.I) else '')
