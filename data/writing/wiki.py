"""wiki.py 'Title' 'Title::words|to|find' ...   an article of Wikipedia's dump, or its sentences that hold the words. Costs no page."""
import sys
from lib import *
fetch([a.split('::')[0] for a in sys.argv[1:]])
for a in sys.argv[1:]:
    t, r = (a.split('::') + [None])[:2]; n, x = article(t); x = plain(x); print('\n##', t, '->', n, len(x))
    print('\n'.join(' - ' + s[:500] for s in sentences(x) if re.search(r, s, re.I)) if r else re.sub(r'\n{2,}', '\n', x))
