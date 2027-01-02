GROUND = dict(half=130, field='present', ring_note='The line follows a painted boundary, which shows best in the east and the south-west and fades between.',
  fine=True,   # the shaded heights were looked at: they show edges finer than 30 m that the aerial shows too
  square=m((-36,17),(43,11),(41,-15),(-37,-12)), bearing=4.5, within=2,
  note='The mown and worn strips of the square can be seen. ' + MID,
  ends=[('North Downs End', 4.5), ('Cheriton Road End', 184.5)], ends_source=W + 'Cheriton_Road_Sports_Ground',
  ends_note='The North Downs rise to the north of the town, and Cheriton Road runs to the south.',
  ring=m((0,65),(20,62),(36,55),(49,45),(59,30),(66,12),(67,-8),(63,-26),(55,-42),(42,-54),(24,-63),(4,-68),(-16,-65),(-33,-56),(-46,-44),(-55,-28),(-60,-10),(-61,8),(-58,26),(-49,43),(-36,55),(-18,62)),
  features=[
    f('building', m((-94,100),(-62,84),(-67,58),(-102,68)), 9),
    f('building', m((-58,78),(-46,92),(-28,97),(-25,87),(-40,71),(-54,67)), 9),
    f('building', m((-108,58),(-84,50),(-88,38),(-108,44)), 5),
    f('wall', m((-69,20),(-68,-10),(-62,-35),(-52,-55),(-42,-67)), 4, line=True),
    f('other', m((-132,45),(-94,38),(-98,-40),(-132,-42)), name='The football ground', src=OS10 + "'Football Ground'"),
    f('building', m((-92,35),(-82,32),(-102,-44),(-114,-44)), 6),
    f('building', m((-96,-98),(-75,-100),(-5,-118),(-28,-175),(-98,-148)), 9),
    f('trees', m((82,70),(95,72),(98,0),(97,-45),(88,-45),(84,0)), 9),
    f('road', m((140,258),(132,150),(145,40),(160,-80),(178,-230)), name='Cornwallis Avenue', src=ESRI + "'Cornwallis Avenue'", line=True),
    f('road', m((-258,-112),(-150,-145),(0,-198),(118,-258)), name='Cheriton Road', src=ESRI + "'Cheriton Road'", line=True),
    f('water', m((65,258),(120,205),(180,165),(258,172)), name='Pent Stream', src=ESRI + "'Pent Stream'", line=True)])
