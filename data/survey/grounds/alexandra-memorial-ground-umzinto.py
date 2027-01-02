GROUND = dict(half=110, level=18, field='altered', field_note='The pin is on a small mown field, about 120 by 60 metres, with no sign of cricket on it today.', ring_note='The mown grass is too small and narrow for the boundary of a full cricket field, so no boundary is drawn.',
  pitch_note='No cricket square can be seen on this field, and no source found says how the pitch lay.',
  features=[
    f('building', m((65,8),(99,5),(95,-16),(70,-14),(74,-22),(63,-58),(74,-63),(66,-80),(37,-68),(62,-16)), 9),
    f('building', m((-165,35),(-72,32),(-72,15),(-78,-5),(-105,-5),(-105,-30),(-140,-28),(-140,5),(-165,10)), 5),
    f('building', m((-100,-48),(-71,-50),(-70,-26),(-80,-26),(-81,-40),(-100,-40)), 5),
    f('trees', m((-45,42),(-30,22),(-50,-10),(-45,-40),(-62,-35),(-65,0),(-45,25)), 18),
    f('trees', m((-25,62),(5,78),(30,60),(10,52),(-10,45),(-25,35),(-42,45)), 18),
    f('trees', m((40,55),(48,45),(58,25),(72,30)), 8, line=True),
    f('trees', m((-45,-58),(-15,-66),(15,-62),(22,-80),(-10,-88),(-50,-85)), 18),
    f('road', m((-300,115),(-210,58),(-180,62),(-130,112),(-85,215),(-55,270),(-10,292),(60,265),(110,235),(160,160),(290,50)), name='Aster Road', src=ESRI + "'Aster Rd'", line=True)])
