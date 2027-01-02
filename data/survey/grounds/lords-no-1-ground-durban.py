GROUND = dict(half=110, field='lost', field_note='Railway tracks run over the site of the field today, with sheds and a car park beside them.',
  pitch_note='The field is built over, and no plan, photograph or names of the ends that would fix the pitch have been found.',
  features=[
    f('railway', m((110,300),(45,110),(5,10),(-15,-50),(-55,-150)), line=True),
    f('building', m((79,80),(104,67),(68,-12),(40,0)), 9),
    f('building', m((-33,62),(-18,55),(-52,-28),(-62,-16)), 5),
    f('building', m((40,-51),(69,-48),(76,-110),(45,-112)), 9),
    f('road', m((-60,300),(-130,70),(-135,0),(-120,-80),(-60,-170),(0,-225)), name='Umgeni Road', src=ESRI + "'Umgeni Rd'", line=True),
    f('road', m((300,-110),(0,-160),(-130,-185),(-300,-215)), name='K. E. Masinga Road', src=ESRI + "'K. E. Masinga Rd'", line=True)])
