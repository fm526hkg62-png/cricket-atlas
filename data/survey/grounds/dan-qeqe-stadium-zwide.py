GROUND = dict(half=110, field='altered', field_note='The field is marked for rugby today.', ring_note='Only the lines of a rugby pitch can be made out inside the banks, no edge of a cricket field, so no boundary is drawn.',
  pitch_note='No cricket square can be seen on the field, and no source found says how the pitch lay.',
  features=[
    f('building', m((-73,10),(-61,13),(-37,-34),(-51,-39)), 9),
    f('other', m((-45,-41),(-38,-39),(-16,-72),(-26,-77)), 2),
    f('bank', m((-3,-72),(40,-50),(86,-25)), 2, line=True),
    f('bank', m((-92,64),(-60,86),(-20,97),(20,108)), 2, line=True),
    f('trees', m((-22,-85),(-8,-82),(-4,-92),(-12,-99),(-22,-94)), 8),
    f('building', m((-160,190),(-95,182),(-85,160),(-90,120),(-205,125),(-205,140),(-200,175)), 5, name='Ndzondelelo High School', src=OSM + "'Ndzondelelo High School'"),
    f('road', m((-38,240),(20,135),(80,22),(140,-85),(195,-145)), name='Koyana Street', src=ESRI + "'Koyana St'", line=True),
    f('road', m((-210,0),(-150,-110),(-100,-205),(-62,-285)), name='Van der Kemp Street', src=ESRI + "'Van der Kemp St'", line=True),
    f('road', m((-50,-285),(60,-220),(195,-145),(300,-85)), name='Johnson Street', src=ESRI + "'Johnson St'", line=True)])
