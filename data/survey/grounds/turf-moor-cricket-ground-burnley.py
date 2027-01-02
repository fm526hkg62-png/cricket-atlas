GROUND = dict(half=130, field='present', ring_note='The line follows the edge of the mown grass.',
  fine=True,   # the shaded heights were looked at: they show edges finer than 30 m that the aerial shows too
  square=m((-20,-22),(6,-30),(21,20),(-5,24)), bearing=18.0, within=3,
  note="The edges of the square and the line of worn ground at the bowlers' end can be seen; single strips do not show. " + MID, ends=[],
  ring=m((-20,60),(0,60),(18,55),(30,45),(45,29),(60,13),(66,2),(61,-15),(48,-38),(37,-54),(15,-48),(-20,-38),(-45,-32),(-62,-20),(-62,0),(-55,30),(-40,50)),
  features=[
    f('building', m((31,48),(40,50),(66,18),(66,11),(60,12)), 5),
    f('building', m((44,50),(52,58),(74,34),(66,24)), 9),
    f('building', m((52,-86),(72,-8),(103,-18),(83,-98)), 20, 'Turf Moor football ground', W + 'Turf_Moor'),
    f('building', m((103,-12),(112,20),(205,-8),(198,-45)), 20),
    f('building', m((76,4),(82,18),(98,10),(92,0)), 5),
    f('building', m((30,-75),(50,-81),(49,-88),(29,-82)), 5),
    f('other', m((42,-65),(49,-64),(57,-38),(52,-36))),
    f('trees', m((-78,-25),(-66,-20),(-60,-38),(-20,-45),(20,-58),(45,-66),(44,-74),(10,-66),(-40,-52),(-76,-42)), 9),
    f('trees', m((-58,74),(-20,72),(40,62),(88,52)), 9, line=True),
    f('building', m((-62,58),(-55,62),(-52,52),(-58,48)), 4),
    f('road', m((-15,258),(-55,130),(-75,20),(-90,-80)), name='Belvedere Road', src=ESRI + "'Belvedere Road'", line=True),
    f('road', m((-90,-80),(0,-95),(120,-130),(258,-170)), name='Harry Potts Way', src=ESRI + "'Harry Potts Way'", line=True)])
