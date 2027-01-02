GROUND = dict(half=110, level=18, field='present', ring_note='Walls and trees close the field in on three sides, but no edge of a cricket field can be made out, so no boundary is drawn.',
  square=m((-12,-5),(-5,-6),(-2,-34),(-9,-36)), bearing=172, within=5,
  note='One strip can be seen in the grass, about 20 metres south-west of the pin. ' + MID, ends=[],
  features=[
    f('building', m((-100,-28),(-90,-28),(-89,-46),(-100,-45)), 5),
    f('building', m((-60,115),(-57,85),(-75,65),(-92,78),(-82,90),(-98,100),(-75,125)), 9),
    f('wall', m((-98,-62),(-96,-100),(-40,-97),(20,-92),(60,-88),(86,-84)), 2, line=True),
    f('trees', m((25,100),(42,75),(50,45),(58,15),(62,-20),(68,-45),(76,-75)), 18, line=True),
    f('trees', m((-102,38),(-104,10),(-102,-15)), 18, line=True),
    f('building', m((150,70),(190,75),(195,50),(195,12),(130,18),(120,50),(150,55)), 9),
    f('other', m((-25,55)), name='D. H. C. du Plessis Park', src=ESRI + "'D. H. C. du Plessis Park'"),
    f('road', m((-40,295),(20,190),(70,50),(95,-50),(110,-300)), name='Commissioner Street', src=ESRI + "'Commissioner St'", line=True),
    f('road', m((-98,-115),(105,-90),(300,-70)), name='Golf Street', src=ESRI + "'Golf St'", line=True),
    f('road', m((-70,280),(-125,110),(-108,-80),(-95,-230)), name='Cambridge Street', src=ESRI + "'Cambridge St'", line=True)])
