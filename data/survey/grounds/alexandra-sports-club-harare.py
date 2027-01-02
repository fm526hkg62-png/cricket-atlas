GROUND = dict(half=110, field='present',
  square=m((-50,6),(-40,8),(-34,-16),(-46,-21)), bearing=167, within=3,
  note='The dark strips of the square can be seen on the western field. ' + MID, ends=[],
  features=[
    f('building', m((-20,-64),(45,-50),(50,-72),(-15,-89)), 9),
    f('building', m((-52,-80),(-40,-80),(-36,-92),(-50,-95)), 5),
    f('trees', m((100,45),(106,15),(112,-10)), 18, line=True),
    f('trees', m((50,-52),(65,-45),(55,-65)), 8, line=True),
    f('trees', m((-60,-73),(-90,-80)), 8, line=True),
    f('trees', m((-68,58),(-40,80),(-10,74)), 18, line=True),
    f('other', m((18,62),(85,80),(112,-25),(38,-40))),
    f('road', m((70,300),(100,170),(140,-20),(200,-300)), name='Blakiston Street', src=ESRI + "'Blakiston Street'", line=True),
    f('road', m((-240,300),(-190,110),(-135,-100),(-90,-300)), line=True)])
