GROUND = dict(half=130, field='present', ring_note='The line follows the foot of the walls and banks that close the field in. No rope is out.',
  fine=True,   # the shaded heights were looked at: they show edges finer than 30 m that the aerial shows too
  square=m((-26,9),(16,38),(27,13),(-14,-10)), bearing=148.0, within=4,
  note='The square stands out in darker grass and one worn strip can be seen on its western side. ' + MID,
  ends=[],
  ring=m((-10,80),(3,72),(15,62),(26,50),(36,37),(46,24),(56,10),(64,-3),(68,-13),(56,-24),(44,-34),(32,-43),(20,-51),(8,-56),(-5,-56),(-16,-50),(-26,-39),(-36,-26),(-46,-12),(-55,2),(-62,16),(-70,30),(-68,40),(-56,49),(-43,58),(-30,67),(-20,75)),
  features=[
    f('building', m((-4,-70),(10,-64),(14,-70),(0,-77)), 5),
    f('pavilion', m((18,-66),(34,-56),(52,-58),(52,-72),(36,-86),(22,-76)), 9, 'The pavilion', OS10 + "'Pav.'"),
    f('other', m((40,-40),(72,-16),(95,-45),(62,-70))),
    f('building', m((-108,18),(-90,25),(-55,-30),(-20,-78),(-45,-100),(-75,-70),(-72,-40)), 6, 'Werneth Primary School', ESRI + "'Werneth Primary School'"),
    f('building', m((-50,90),(-22,110),(-15,102),(-45,82)), 9),
    f('building', m((34,62),(44,62),(55,42),(46,33),(36,48)), 5),
    f('building', m((60,-95),(105,-65),(112,-78),(75,-108)), 6),
    f('road', m((-150,0),(-100,40),(-45,78),(0,105),(60,130),(120,160)), name='Wellington Road', src=ESRI + "'Wellington Road'", line=True),
    f('road', m((-35,-145),(10,-112),(60,-75),(110,-40),(170,15),(230,75)), name='Chamber Road', src=ESRI + "'Chamber Road'", line=True),
    f('road', m((-200,75),(-150,0),(-90,-85),(-25,-160)), name='Coppice Street', src=ESRI + "'Coppice Street'", line=True),
    f('church', m((-142,192),(-120,207),(-108,192),(-132,175)), 18, "St Thomas's Church", ESRI + "'St Thomas's Church'")])
