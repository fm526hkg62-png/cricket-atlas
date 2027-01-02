GROUND = dict(half=110, field='lost', field_note='Houses and their streets cover the cricket field today.',
  pitch_centre=(20, 30), bearing=160.0, within=25, basis='ends', source=W + 'County_Ground,_Southampton',
  ends=[('City End', 160), ('Northlands Road End', 340)], ends_source=W + 'County_Ground,_Southampton',
  ends_note='',
  note='The ends were the City End and the Northlands Road End. Northlands Road curves round the north-west and north of the site and the middle of Southampton lies to the south, so the pitch ran between them. Its centre is taken as the middle of the field on a map of the 1950s.',
  features=[
    f('road', m((-240,-210),(-170,-160),(-145,-100),(-152,-40),(-130,10),(-90,45),(-50,85),(0,130),(60,160),(150,185),(250,215)), name='Northlands Road', src=ESRI + "'Northlands Road'", line=True),
    f('road', m((-120,68),(-95,60),(-60,18),(-35,42),(-20,70),(10,95),(40,95),(62,60),(66,20),(30,-10),(-10,-35)), name='Marshall Square', src=ESRI + "'Marshall Square'", line=True),
    f('other', m((-145,-60),(-125,-40),(-90,-100),(-130,-145),(-138,-100)), name='County Bowling Club', src=ESRI + "'County Bowling Club'"),
    f('road', m((5,-45),(15,-85),(40,-105),(90,-90),(150,-82),(250,-88)), name='Charles Knott Gardens', src=ESRI + "'Charles Knott Gardens'", line=True),
    f('building', m((-28,58),(-10,76),(-2,68),(-20,50))),
    f('building', m((3,62),(20,92),(28,86),(12,56))),
    f('building', m((0,-5),(18,22),(28,12),(12,-14))),
    f('building', m((48,50),(56,86),(72,80),(64,40)))])
