GROUND = dict(half=130, field='present', ring_note='The line follows the paths, the hedge in the south and, in the east, the fence of the football ground.',
  fine=True,   # the shaded heights were looked at: they show edges finer than 30 m that the aerial shows too
  square=m((-25,2),(9,16),(18,-6),(-16,-20)), bearing=157.0, within=3,
  note='The worn strips of the square can be seen. ' + MID,
  ends=[('Sea End', 157), ('Larkins End', 337)], ends_source=W + 'The_Saffrons',
  ends_note="The sea lies to the south-east; the source puts Larkins field on the side of the clubhouse, which is the north.",
  ring=m((-62,56),(-45,60),(-28,67),(-20,76),(-6,79),(8,76),(19,78),(28,64),(45,36),(60,10),(75,-20),(81,-27),(74,-40),(67,-54),(62,-64),(48,-73),(30,-82),(12,-91),(3,-88),(-4,-78),(-16,-67),(-32,-60),(-46,-50),(-56,-35),(-61,-18),(-64,0),(-67,18),(-71,32),(-77,44),(-70,50)),
  features=[
    f('building', m((22,88),(28,100),(56,108),(52,95)), 5),
    f('trees', m((2,92),(10,119),(20,117),(22,95),(14,84)), 18),
    f('trees', m((-108,70),(-95,80),(-75,76),(-66,66),(-66,56),(-90,52)), 18),
    f('trees', m((-85,38),(-75,10),(-68,-18)), 8, line=True),
    f('trees', m((14,-94),(40,-82),(66,-66),(100,-50)), 8, line=True),
    f('building', m((68,-50),(99,-38),(97,-34),(67,-46)), 4),
    f('building', m((-128,-75),(-122,-46),(-97,-46),(-74,-98),(-82,-106),(-100,-74),(-120,-83)), 9),
    f('road', m((-180,220),(-130,95),(-95,20),(-60,-45),(-10,-130)), name='Compton Place Road', src=ESRI + "'Compton Place Road'", line=True),
    f('road', m((-60,-200),(-10,-150),(60,-95),(110,-50),(160,10),(230,45)), name='Meads Road', src=ESRI + "'Meads Road'", line=True),
    f('church', m((200,5)), name='Church of Our Lady of Ransom', src=ESRI + "'Church Of Our Lady Of Ransom'"),
    f('other', m((205,75)), name='Town Hall', src=OS6 + "'Town Hall'")])
