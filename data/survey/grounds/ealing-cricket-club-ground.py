GROUND = dict(pin=(-0.29732, 51.51881), half=130, field='present', ring_note='The line follows a painted boundary where it shows, in the east and the south, and the edge of the grass elsewhere.',
  fine=True,   # the shaded heights were looked at: they show edges finer than 30 m that the aerial shows too
  square=m((-28,-10),(-22,11),(18,3),(11,-20)), bearing=15.0, within=2,
  note='The worn strips of the square can be seen. ' + MID, ends=[],
  ring=m((-8,55),(8,52),(24,48),(37,42),(47,32),(54,20),(57,7),(57,-7),(53,-20),(47,-31),(39,-42),(29,-53),(18,-61),(4,-63),(-10,-61),(-24,-56),(-38,-51),(-50,-43),(-57,-33),(-61,-21),(-63,-8),(-60,6),(-57,20),(-50,33),(-40,43),(-25,51)),
  features=[
    f('building', m((-78,-25),(-70,-17),(-61,-32),(-60,-50),(-66,-54),(-80,-38)), 6),
    f('other', m((38,64),(69,66),(70,37),(50,34),(39,38))),
    f('trees', m((-63,-3),(-60,20),(-48,42),(-28,58),(-28,66),(-62,62),(-78,20),(-76,-5)), 9),
    f('trees', m((-58,-52),(-30,-62),(-8,-66),(35,-76),(68,-76),(100,-75),(100,-92),(30,-90),(-60,-72)), 9),
    f('trees', m((80,40),(90,38),(92,-45),(81,-45)), 5),
    f('building', m((82,-64),(117,-64),(117,-74),(82,-72)), 9),
    f('building', m((-15,-103),(60,-108),(60,-120),(-10,-116)), 9),
    f('road', m((-22,255),(-45,130),(-60,60),(-80,0),(-100,-55)), name='Corfton Road', src=ESRI + "'Corfton Road'", line=True),
    f('road', m((-240,-62),(-160,-52),(-100,-55),(-30,-78),(60,-92),(130,-94),(258,-80)), name='Woodville Gardens', src=ESRI + "'Woodville Gardens'", line=True),
    f('road', m((112,240),(118,120),(122,20),(126,-92)), name='Park View Road', src=ESRI + "'Park View Road'", line=True),
    f('road', m((-100,-55),(-130,-130),(-235,-258)), name='Haven Lane', src=ESRI + "'Haven Lane'", line=True)])
