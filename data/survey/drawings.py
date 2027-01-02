"""What was read off the aerial pictures: one file a ground, grounds/<id>.py, which sets GROUND = dict(...) with the words below.
Two scales are used. px(...): pixels of a 1500-pixel picture, `half` metres from the pin to its edge (aerial.py <id> 19 <half>).
m(...): metres east and north of the pin, read off the grid of the wide picture (aerial.py <id> 17 330).

GROUND = dict(skip='why') leaves a ground without a survey: its pin marks only a town, and no field can be tied to the match.
Otherwise GROUND holds: half, field ('present', 'altered', 'lost') and field_note; ring and ring_note; square (or pitch_centre), bearing, within, note, ends, ends_source, ends_note,
basis and source where the line does not come from the aerial, or pitch_note where there is none; features, each made by f(...); and where they are needed
  level=18         the level of the aerial picture it was drawn on, when that is not 19
  fine=True        the shaded laser heights were looked at and show what the aerial shows too: only then is a slope written
  slope_why="The height survey is older than today's field, so its fall is not given."   no fall, and this sentence in place of the standard one, where that would be untrue
  flat='why'       the land is level and no contour lines are drawn (outside England, New Zealand and Australia's laser model)
  height=(5.8, 'why')   the height taken by eye, when the one in heights.json is wrong; (None, 'the sentence for the page') leaves it blank
  pin=(lon, lat)   the pin the readings were measured from: draw.py writes it, nobody types it
  banks=[('east', 5, 117), ...]   the sides of a New Zealand ground whose banks laser.py measures, from bearing to bearing"""
import os
def px(*p): return ('px', p)
def m(*p): return ('m', p)
W = 'https://en.wikipedia.org/wiki/'
MID = 'The pitch in use changes from game to game, so its centre is the middle of the square.'

def f(kind, shape, height=None, name='', src='', line=False, hb='typical', hs=''):
    """a name needs src: the map and its label as printed, or the address of a page that places the thing. No source, no name:
    a building nobody has identified is kind 'building' with an empty name, whatever it looks like from above.
    hb: where the height comes from, 'typical' for its kind, 'counted' (storeys in a photograph), 'source', or 'measured' (a laser surface model); hs: the address or survey behind it, needed for the last two."""
    return dict(kind=kind, shape=shape, height=height, name=name, src=src, line=line, hb=hb, hs=hs)
ESRI, OSM, OS10, OS6 = 'Esri World Topo Map: ', 'OpenStreetMap: ', 'Ordnance Survey 1:10,560, 1950s: ', 'Ordnance Survey six-inch, second edition: '

DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'grounds')
def drawn():
    """the grounds that have a file and are not left out, in the order of their names"""
    return [i for i in sorted(x[:-3] for x in os.listdir(DIR) if x.endswith('.py')) if 'skip' not in read(i)]
def skipped():
    return [i for i in sorted(x[:-3] for x in os.listdir(DIR) if x.endswith('.py')) if 'skip' in read(i)]

def stamp(i, pin):
    p = os.path.join(DIR, i + '.py'); t = open(p, encoding='utf-8').read(); k = t.index('GROUND = dict(') + len('GROUND = dict(')
    open(p, 'w', encoding='utf-8').write(t[:k] + f'pin=({pin[0]}, {pin[1]}), ' + t[k:])

def read(i):
    """what was read off the pictures of one ground; an empty dict for a ground without a file"""
    p = os.path.join(DIR, i + '.py')
    if not os.path.exists(p): return {}
    ns = {k: globals()[k] for k in ('px', 'm', 'f', 'W', 'MID', 'ESRI', 'OSM', 'OS10', 'OS6')}
    exec(compile(open(p, encoding='utf-8').read(), p, 'exec'), ns); return ns['GROUND']
