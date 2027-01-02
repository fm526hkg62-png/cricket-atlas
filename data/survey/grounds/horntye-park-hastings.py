GROUND = dict(half=130, field='present', ring_note='The line follows the edge of the mown grass, inside the track and the trees.',
  fine=True,   # the shaded heights were looked at: they show edges finer than 30 m that the aerial shows too
  square=m((-27,-15),(-18,6),(36,-17),(26,-38)), bearing=23.5, within=3,
  note='The edges of the square can be seen, and the line follows them; single strips do not show. ' + MID, ends=[],
  ring=m((0,60),(15,59),(28,51),(38,38),(49,25),(58,12),(63,0),(64,-20),(61,-40),(50,-54),(35,-66),(20,-76),(5,-82),(-10,-81),(-25,-77),(-40,-69),(-50,-58),(-60,-42),(-70,-25),(-77,-12),(-76,2),(-69,16),(-62,32),(-52,47),(-36,56),(-20,60)),
  features=[
    f('building', m((32,58),(54,74),(80,45),(84,12),(74,8),(64,14),(60,24),(44,42)), 9),
    f('building', m((-84,32),(-72,43),(-60,32),(-69,19)), 5),
    f('other', m((85,44),(132,38),(135,-52),(80,-56))),
    f('trees', m((-85,-20),(-64,-40),(-50,-62),(-30,-82),(0,-90),(40,-76),(70,-62),(75,-85),(40,-110),(-20,-125),(-70,-80),(-100,-30)), 18),
    f('trees', m((-120,15),(-102,20),(-95,45),(-65,62),(-20,90),(-28,112),(-70,85),(-115,50)), 9),
    f('building', m((28,116),(66,94),(64,88),(25,106)), 6),
    f('other', m((35,160)), name="St Paul's Church of England School", src=ESRI + "'St Paul's Church Of England School'"),
    f('church', m((-195,-20),(-160,-12),(-158,-30),(-195,-36)), 18, "St Peter's Church", ESRI + "'St Peter's Church'"),
    f('road', m((-258,85),(-160,0),(-110,-60),(-60,-122),(20,-190),(85,-258)), name='Bohemia Road', src=ESRI + "'Bohemia Road'", line=True),
    f('road', m((-165,235),(-60,150),(20,98),(150,45),(258,-55)), line=True),
    f('road', m((-110,-2),(-100,25),(-60,60),(-20,84),(15,82),(50,76)), line=True)])
