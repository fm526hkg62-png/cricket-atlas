GROUND = dict(half=110, level=18, field='altered', field_note='A rectangle lay under a pale green sheet or net when the aerial picture was taken, inside an oval rail. No sign of cricket can be seen.',
  ring_note='The rail that can be seen is the one round this rectangle. No edge of a cricket field can be made out, so no boundary is drawn.',
  pitch_note='No cricket square can be seen on the field, and no source found says how the pitch lay.',
  features=[
    f('building', m((-68,64),(-50,58),(-70,7),(-87,10)), 9),
    f('building', m((-87,10),(-70,6),(-69,-20),(-70,-42),(-58,-62),(-45,-76),(-25,-85),(-6,-88),(-8,-98),(-40,-92),(-60,-84),(-78,-68),(-92,-60),(-90,-20)), 9),
    f('floodlight', m((93,84)), 25),
    f('trees', m((105,-5),(100,-40),(92,-80)), 8, line=True),
    f('building', m((145,20),(192,35),(195,22),(145,5)), 9),
    f('road', m((-280,185),(-150,165),(0,125),(125,95),(300,55)), name='Cowen Ntuli Street', src=ESRI + "'Cowen Ntuli St'", line=True),
    f('road', m((-125,300),(-170,110),(-185,25)), name='O. R. Tambo Street', src=ESRI + "'O. R. Thambo St'", line=True)])
