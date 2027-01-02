"""site/data/descriptions.json is the one file the descriptions are written in. The page fetches one text at a time, from site/data/descriptions/<ground id>.txt.
python3 data/texts.py          writes those files from it, and takes away any that no longer belong
python3 data/texts.py --check  writes nothing; stops with a fault if any file differs from it, is missing, or is one too many, or if a ground has no text"""
import csv, json, pathlib, sys

site = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else pathlib.Path(__file__).parent.parent / 'site')
one, folder = site / 'data/descriptions.json', site / 'data/descriptions'
want = {i: d['text'] for i, d in json.loads(one.read_text(encoding='utf-8')).items()}
have = {f.name[:-4]: f.read_bytes().decode('utf-8') for f in folder.glob('*.txt')} if folder.is_dir() else {}
grounds = {r['id'] for r in csv.DictReader(open(site / 'data/grounds.csv', encoding='utf-8'))}
bare = sorted(grounds - set(want))
if '--check' in sys.argv:
    wrong = sorted(i for i in want.keys() | have.keys() if want.get(i) != have.get(i))
    print(len(want), 'texts;', len(wrong), 'files wrong', wrong[:10], '; grounds without a text', bare[:10])
    sys.exit(1 if wrong or bare else 0)
folder.mkdir(exist_ok=True)
for i in have.keys() - want.keys(): (folder / f'{i}.txt').unlink()
changed = [i for i in want if have.get(i) != want[i]]
for i in changed: (folder / f'{i}.txt').write_bytes(want[i].encode('utf-8'))
print(len(want), 'texts;', len(changed), 'files written;', len(have.keys() - want.keys()), 'taken away; grounds without a text', bare[:10])
