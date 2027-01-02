GROUND = dict(half=130, field='present', ring_note='The line follows the inner edge of the track round the field, and the wall on the north-west.',
  fine=True,   # the shaded heights were looked at: they show edges finer than 30 m that the aerial shows too
  square=m((-22,-13),(42,4),(46,-15),(-17,-33)), bearing=164.0, within=4,
  note='The edges of the square can be seen, and the line follows them; single strips hardly show. ' + MID, ends=[],
  ring=m((-58,13),(-40,21),(-20,30),(0,38),(14,41),(28,40),(42,32),(53,20),(61,6),(66,-10),(67,-25),(63,-38),(54,-50),(42,-58),(20,-67),(0,-75),(-15,-79),(-27,-77),(-40,-68),(-54,-55),(-60,-42),(-65,-25),(-67,-8),(-65,4)),
  features=[
    f('building', m((-85,-4),(-79,-4),(-77,-12),(-76,-34),(-92,-36),(-94,-14),(-85,-13)), 6),
    f('building', m((-80,10),(-68,12),(-68,-32),(-76,-32)), 4),
    f('wall', m((-78,6),(-40,23),(-10,36),(15,48)), 4, line=True),
    f('other', m((-76,-64),(-60,-64),(-50,-96),(-68,-100))),
    f('building', m((72,-30),(84,-26),(86,-46),(74,-52)), 5),
    f('road', m((-258,-55),(-150,-22),(-90,-2),(-40,24),(10,48),(45,62)), line=True),
    f('road', m((50,68),(110,45),(165,0),(220,-40),(258,-55)), name='Manchester Road', src=ESRI + "'Manchester Road'", line=True),
    f('road', m((88,38),(90,-20),(97,-90),(97,-250)), name='Clod Lane', src=ESRI + "'Clod Lane'", line=True),
    f('road', m((-258,115),(-120,118),(0,145),(150,168),(258,145)), name='A56', src=ESRI + "'A56'", line=True),
    f('road', m((-165,-155),(-100,-140),(0,-112),(60,-100),(95,-102)), name='Grasmere Road', src=ESRI + "'Grasmere Road'", line=True)])
