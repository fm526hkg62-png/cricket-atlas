GROUND = dict(level=18, half=130, field='altered', field_note='A track runs round the field today and no cricket square can be seen on it.',
  ring_note='The line follows the edge of the grass inside the track.',
  pitch_note='No square can be seen on the field, so no pitch is drawn.',
  ring=m((-15.6,69.1),(-2.5,78.9),(13.9,86.8),(32.4,90.2),(50.7,87.1),(65.9,77.5),(76.9,63.1),(81.6,45.4),(80.7,27.2),(73.8,10.1),(62.9,-4.1),(52.8,-14.9),(43.9,-23.4),(36.8,-30.8),(30.0,-37.2),(23.6,-43.3),(17.3,-49.4),(10.7,-55.7),(3.3,-62.1),(-5.4,-68.2),(-15.6,-76.4),(-28.6,-86.1),(-45.3,-95.5),(-64.5,-100.1),(-82.8,-96.5),(-98.1,-86.6),(-108.6,-71.7),(-112.6,-53.5),(-110.4,-34.9),(-102.5,-17.8),(-92.7,-4.1),(-82.0,6.4),(-73.2,14.6),(-65.7,21.4),(-59.2,27.6),(-52.9,33.2),(-46.9,38.9),(-40.5,44.8),(-33.8,51.9),(-25.8,60.5)),
  features=[
    f('building', px((165,565),(410,325),(455,365),(210,605)), 5),
    f('building', px((1395,560),(1440,515),(1500,560),(1500,610),(1470,640)), 5),
    f('floodlight', px((885,110)), 25), f('floodlight', px((1335,637)), 25), f('floodlight', px((400,1438)), 25),
    f('trees', px((210,370),(330,290),(470,190),(580,110)), 8, line=True),
    f('road', m((-330,-95),(-200,0),(-30,112),(120,215),(250,310)), name='Williams Street', src=ESRI + "'Williams St'", line=True),
    f('road', m((115,222),(230,55),(265,5)), name='Garnet Street', src=ESRI + "'Garnet St'", line=True),
    f('road', m((-210,-20),(-100,-180),(-20,-285)), name='Warnock Street', src=ESRI + "'Warnock St'", line=True),
    f('other', m((130,150)), name='Memorial Oval', src=ESRI + "'Memorial Oval'")])
