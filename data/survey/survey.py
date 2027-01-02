"""From grounds/<id>.py to finished survey files, for some grounds or a whole lot. usage: survey.py <ids or lots>
draw (outline, pitch, features), terrain (height, slope), measure, relief (outside England and New Zealand), build (shared files), check."""
import os, subprocess, sys
from drawings import drawn
from geo import HERE
from lots import chosen
D = set(drawn()); want = chosen(sys.argv[1:]); ids = [i for i in want if i in D]
if not ids: sys.exit('no ground with a file in grounds/ among these')
print(len(ids), 'of', len(want), 'have a file')
for s in ('draw', 'terrain', 'measure', 'relief', 'build', 'check'):
    print('--', s, flush=True)
    if subprocess.run([sys.executable, os.path.join(HERE, s + '.py'), *([] if s == 'build' else ids)]).returncode: sys.exit(f'{s}.py stopped')
