GROUND = dict(half=110, level=18, field='present', ring_note='The grass thins out into bare earth on every side without a clear line, so no boundary is drawn.',
  square=m((14,5),(19,5),(18,-20),(14,-20)), bearing=3, within=3,
  note='One grey strip can be seen in the grass, about 15 metres east of the pin.', ends=[],
  features=[
    f('building', m((-104,22),(-82,20),(-74,18),(-75,-28),(-87,-28),(-88,-35),(-107,-34)), 9),
    f('building', m((-110,31),(-82,31),(-82,22),(-110,20)), 5),
    f('building', m((84,75),(97,75),(97,64),(84,64)), 5),
    f('trees', m((-65,90),(-50,92),(-48,82),(-62,82)), 8),
    f('trees', m((-26,90),(0,86),(22,78),(18,75),(-5,80),(-24,82)), 8),
    f('other', m((-106,-42),(-83,-42),(-85,-78),(-107,-76))),
    f('water', m((200,45),(240,48),(258,10),(245,-35),(205,-40),(185,-10),(188,25))),
    f('building', m((55,-180),(55,-210),(85,-225),(205,-222),(280,-225),(280,-165),(230,-165),(225,-125),(205,-125),(205,-195),(120,-195),(120,-180)), 9),
    f('road', m((-300,50),(-185,-60),(-100,-100),(-35,-125),(20,-133),(70,-130),(290,-108)), name='Church Street', src=ESRI + "'Church St'", line=True),
    f('road', m((300,175),(285,90),(285,-20),(292,-108)), name='Johan de Jong Drive', src=ESRI + "'Johan de Jong Dr'", line=True)])
