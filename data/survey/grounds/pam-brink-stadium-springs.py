GROUND = dict(half=110, field='altered', field_note='Grass has grown over the whole oval, and no sign of cricket can be seen on it today.',
  ring_note='The edge of the oval is overgrown, so no boundary is drawn.',
  pitch_note='No cricket square can be seen on the field, and no source found says how the pitch lay.',
  features=[
    f('building', m((-64,71),(-50,61),(-62,40),(-66,10),(-66,-25),(-62,-50),(-49,-71),(-61,-82),(-76,-62),(-82,-35),(-82,20),(-78,50)), 20),
    f('building', m((-107,12),(-91,12),(-90,-22),(-107,-22)), 9),
    f('floodlight', m((-50,99)), 25), f('floodlight', m((70,94)), 25), f('floodlight', m((-50,-101)), 25), f('floodlight', m((70,-100)), 25),
    f('bank', m((60,82),(80,60),(90,40),(91,-45),(85,-72),(55,-92)), 2, line=True),
    f('building', m((112,-8),(152,-8),(152,-73),(112,-73)), 9),
    f('building', m((18,-218),(47,-145),(30,-140),(0,-212)), 9),
    f('water', m((80,245),(118,240),(112,206),(78,212))),
    f('trees', m((-130,-195),(-110,-120),(-130,-80),(-155,-100),(-150,-195)), 18),
    f('trees', m((-60,140),(-110,120),(-145,90),(-165,20)), 18, line=True),
    f('other', m((178,290)), name='Olympia Park', src=ESRI + "'Olympia Park'")])
