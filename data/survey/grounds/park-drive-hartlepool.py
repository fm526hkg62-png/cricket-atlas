GROUND = dict(pin=(-1.2448, 54.6848), half=130, field='present', ring_note='The line follows the edge of the grass. No rope is out.',
  fine=True,   # the shaded heights were looked at: they show edges finer than 30 m that the aerial shows too
  square=m((-19,7),(28,5),(27,-19),(-20,-18)), bearing=2.0, within=2,
  note='The worn strips of the square can be seen. ' + MID, ends=[],
  ring=m((-44,56),(-30,59),(-10,57),(10,56),(28,57),(40,52),(50,43),(61,33),(64,15),(65,0),(66,-20),(66,-40),(66,-58),(60,-69),(45,-72),(25,-71),(5,-70),(-15,-70),(-28,-68),(-37,-62),(-44,-52),(-48,-38),(-50,-20),(-50,0),(-51,20),(-51,42)),
  features=[
    f('building', m((46,54),(60,63),(66,48),(63,37),(52,45)), 6),
    f('building', m((68,8),(84,9),(87,-17),(69,-18)), 6),
    f('building', m((-46,-54),(-43,-54),(-38,-65),(-32,-69),(-33,-73),(-42,-70)), 4),
    f('other', m((71,-27),(84,-27),(86,-60),(73,-61))),
    f('trees', m((-95,110),(-20,98),(60,82),(100,72),(100,62),(64,63),(35,62),(-60,62)), 9),
    f('trees', m((-60,-76),(70,-74),(100,-64),(100,-74),(0,-82),(-60,-90)), 9),
    f('road', m((-80,68),(-62,63),(105,63)), name='Park Drive', src=ESRI + "'Park Drive'", line=True),
    f('road', m((-85,245),(0,180),(70,145),(100,110),(106,50),(107,-20),(118,-110)), name='Elwick Road', src=ESRI + "'Elwick Road'", line=True),
    f('road', m((-106,200),(-116,100),(-114,0),(-108,-60),(-102,-118)), name='West Park', src=ESRI + "'West Park'", line=True),
    f('road', m((-258,-128),(-102,-118),(118,-116)), name='Egerton Road', src=ESRI + "'Egerton Road'", line=True),
    f('other', m((245,10)), name='Ward Jackson Park', src=ESRI + "'Ward Jackson Park'")])
