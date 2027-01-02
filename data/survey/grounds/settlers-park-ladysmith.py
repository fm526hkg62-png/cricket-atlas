GROUND = dict(half=110, level=18, field='present', ring_note='The edge can only be made out on the west and the south, and trees hide the rest, so no boundary is drawn.',
  square=m((-19.3,66.2),(-6.9,59.8),(-19.7,34.8),(-32.1,41.2)), bearing=27, within=3,
  note='Two strips side by side, with white crease marks at both ends, can be seen on the field north of the pin. ', ends=[],
  features=[
    f('building', m((48,46),(61,71),(73,64),(62,40)), 9),
    f('building', m((30,5),(37,22),(50,16),(41,0)), 5),
    f('building', m((-62,-14),(-58,-5),(-42,-14),(-47,-22)), 5),
    f('sightscreen', m((-4,-20),(3,-19)), 4, line=True),
    f('trees', m((18,0),(28,2),(37,-10),(35,-25),(22,-30),(8,-20),(8,-12)), 18),
    f('trees', m((5,-50),(25,-55),(45,-70),(70,-85),(50,-110),(0,-110),(2,-80)), 18),
    f('trees', m((-90,140),(0,125),(80,90),(150,55),(140,40),(75,75),(40,70),(0,95),(-45,105),(-75,90),(-100,80)), 18),
    f('water', m((-10,300),(-60,250),(-95,190),(-115,130),(-135,50),(-160,-60),(-150,-130),(-110,-170),(-60,-175),(0,-150),(60,-120),(160,-95),(300,-40)), line=True),
    f('road', m((-300,255),(-115,195),(0,155),(170,90),(300,40)), name='Short Street', src=ESRI + "'Short St'", line=True)])
