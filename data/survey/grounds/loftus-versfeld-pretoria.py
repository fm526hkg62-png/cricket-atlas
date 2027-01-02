GROUND = dict(half=110, field='altered', field_note='A large rugby stadium has closed in the field.',
  ring_note='The stands cover the edge of the old field, so no boundary is drawn.',
  pitch_note='Only the lines of a rugby pitch can be seen, and no source found says how the cricket pitch lay.',
  features=[
    f('pavilion', m((-55,88),(-45,112),(-25,120),(50,112),(90,105),(94,88),(80,86),(72,98),(0,106),(-28,108),(-38,92)), 30, name='Northern Pavilion', src=W + 'Loftus_Versfeld_Stadium'),
    f('building', m((-72,92),(-42,82),(-58,-49),(-88,-50),(-88,0)), 30),
    f('building', m((105,85),(82,76),(89,50),(86,10),(80,-45),(66,-72),(90,-84),(105,-50),(112,0),(114,50)), 30),
    f('building', m((-68,-50),(-58,-50),(-48,-72),(60,-82),(74,-88),(56,-98),(-55,-88),(-66,-75)), 30),
    f('building', m((-100,-110),(-75,-110),(-78,-200),(-100,-200)), 9),
    f('building', m((65,205),(115,205),(140,175),(95,145),(50,170)), 20),
    f('other', m((-75,-112),(88,-130),(75,-245),(-85,-225))),
    f('railway', m((300,-108),(220,-200),(150,-300)), line=True),
    f('trees', m((130,60),(150,60),(150,-60),(135,-60)), 18),
    f('road', m((-60,300),(-85,120),(-105,-20),(-120,-160),(-135,-300)), name='Kirkness Street', src=ESRI + "'Kirkness St'", line=True)])
