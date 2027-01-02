# Esri's map labels it 'Nahar Singh Cricket Stadium'.
GROUND = dict(half=110, field='altered', field_note='Bare frames for new stands ring the field, and grass and bushes have grown over it. No sign of cricket can be seen.',
  ring_note='The frames of the stands close the field in, but its edge is hidden by bushes, so no boundary is drawn.',
  pitch_note='No cricket square can be seen under the growth, and no source found says how the pitch lay.',
  features=[
    f('building', m((-24,107),(5,106),(28,100),(25,85),(2,90),(-20,90)), 20),
    f('building', m((30,85),(35,100),(55,90),(78,65),(92,30),(95,0),(90,-25),(75,-60),(45,-85),(15,-102),(10,-85),(40,-72),(62,-52),(75,-25),(80,0),(78,28),(65,55),(48,72)), 20),
    f('building', m((-25,107),(-60,95),(-90,70),(-110,35),(-112,0),(-108,-30),(-95,-62),(-82,-75),(-67,-68),(-85,-45),(-97,-20),(-98,10),(-92,38),(-75,62),(-50,82),(-24,92)), 20),
    f('building', m((-68,-85),(-58,-73),(-30,-84),(2,-85),(2,-102),(-30,-104),(-55,-96)), 20),
    f('building', m((-117,-53),(-108,-53),(-84,-82),(-92,-92),(-117,-70)), 9),
    f('trees', m((35,-98),(70,-78),(90,-60),(108,-95),(60,-110)), 18),
    f('trees', m((-60,-105),(-10,-108),(20,-112),(20,-150),(-60,-150)), 18),
    f('other', m((-165,-52),(-125,-65),(-118,-100),(-145,-180),(-185,-212),(-235,-205),(-245,-175),(-220,-110),(-195,-65))),
    f('other', m((168,132)), name='Rose Garden', src=ESRI + "'Rose Garden'"),
    f('other', m((-290,60)), name='Aravali Golf Course', src=OSM + "'Aravali Golf Course'"),
    f('road', m((-72,140),(36,106),(256,18),(300,2)), line=True),
    f('road', m((-12,300),(-68,195),(-75,140),(-88,80),(-164,0),(-130,-50),(-110,-95),(-30,-125)), line=True)])
