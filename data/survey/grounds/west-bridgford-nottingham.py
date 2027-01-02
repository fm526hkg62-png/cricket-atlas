GROUND = dict(half=130, field='present', ring_note='The line follows a boundary that shows faintly in the grass.',
  fine=True,   # the shaded heights were looked at: they show edges finer than 30 m that the aerial shows too
  square=m((-18,2),(4,22),(24,-2),(6,-22)), bearing=54.2, within=3,
  note='The worn strips of the square can be seen. ' + MID, ends=[],
  ring=m((0,60),(18,57),(34,50),(48,39),(58,22),(63,3),(62,-17),(55,-35),(44,-50),(28,-60),(10,-65),(-10,-64),(-28,-57),(-43,-46),(-55,-32),(-61,-14),(-63,4),(-60,22),(-52,38),(-38,51),(-20,58)),
  features=[
    f('pavilion', m((24,68),(34,82),(60,57),(52,46)), 6, 'West Park sports pavilion', OSM + "'West Park sports pavilion'"),
    f('pavilion', m((21,-76),(44,-60),(53,-72),(34,-86)), 6, 'A pavilion on the map of the 1950s', OS10 + "'Pav'"),
    f('other', m((2,80),(25,110),(40,98),(16,68))),
    f('other', m((35,98),(44,102),(68,72),(56,62),(34,80))),
    f('other', m((68,55),(78,64),(99,50),(88,38))),
    f('building', m((104,52),(116,54),(116,20),(104,22)), 6),
    f('trees', m((-75,32),(-30,70),(-5,98),(-12,104),(-45,72),(-88,40)), 8),
    f('trees', m((-42,-50),(-28,-66),(0,-84),(-20,-100),(-58,-72)), 8),
    f('trees', m((72,-10),(88,-5),(112,-15),(108,-38),(85,-32),(76,-22)), 9),
    f('road', m((145,258),(142,80),(118,-20),(106,-90),(125,-170),(155,-258)), name='Loughborough Road', src=ESRI + "'Loughborough Road'", line=True),
    f('road', m((60,150),(135,140)), name='Chestnut Grove', src=ESRI + "'Chestnut Grove'", line=True),
    f('road', m((-20,-125),(70,-120),(140,-85),(250,-10)), name='North Road', src=ESRI + "'North Road'", line=True)])
