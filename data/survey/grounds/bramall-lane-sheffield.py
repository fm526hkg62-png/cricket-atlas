GROUND = dict(pin=(-1.470833, 53.370278), half=110, field='lost', field_note="The football ground's South Stand and its car park cover the cricket field today.",
  fine=True,   # the shaded heights (terrain.py shade) show things finer than 30 m that the aerial shows too
  pitch_centre=(10, -55), bearing=170.0, within=20, basis='ends', source='https://www.espncricinfo.com/story/a-farewell-to-a-cricket-ground-140272',
  ends=[('Pavilion End', 170), ('Football Ground End', 350)], ends_source=W + 'Bramall_Lane',
  note='The ends were the Pavilion End and the Football Ground End. The source puts the pavilion at the southern end and the football end at the northern, so the pitch ran between them, taken here along the line of the outer walls on a map of the 1950s. Its centre is taken as the middle of the South Stand, which was built over the square.',
  features=[
    f('stand', m((-44,-40),(62,-22),(73,-53),(-31,-77)), name='South Stand', src=W + 'Bramall_Lane'),
    f('stand', m((-70,70),(44,90),(70,84),(77,70),(51,62),(-62,33)), name='John Street Stand', src=W + 'Bramall_Lane'),
    f('stand', m((51,59),(88,68),(106,-31),(68,-37)), name='The Kop', src=W + 'Bramall_Lane'),
    f('stand', m((-90,66),(-66,64),(-48,-40),(-70,-35)), name='Bramall Lane Stand', src=W + 'Bramall_Lane'),
    f('other', m((-58.5,31.2), (47.9,52.0), (61.3,-19.5), (-45.5,-39.4)), name='The football field', src=OSM + "'Sheffield United F.C.', a football pitch"),
    f('other', m((-22,-81),(59,-57),(81,-110),(-2,-136))),
    f('church', m((-55,240)), name="St Mary's Church", src=OS10 + "'St Mary's Church'"),
    f('road', m((-120,230),(-102,60),(-75,-90),(-50,-250)), name='Bramall Lane', src=OS10 + "'Bramall Lane'", line=True)])
