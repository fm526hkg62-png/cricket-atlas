GROUND = dict(pin=(-0.557713, 50.858719), half=110, field='present', ring_note='Trees hide the edge in places on the west and south sides; the line follows on between the parts that show.',
  fine=True,   # the shaded heights (terrain.py shade) show things finer than 30 m that the aerial shows too
  square=[(-22, -9), (16, -2), (23, -25), (-15, -32)], bearing=165.0, within=3,
  note='The mown strips of the square can be seen. ' + MID,
  ends=[('Castle End', 165), ('Park End', 345)], ends_source=W + 'Arundel_Castle_Cricket_Ground',
  ends_note='The castle lies to the south-east and the park to the north.',
  ring=px((243,650),(270,585),(330,500),(400,425),(490,360),(600,322),(700,308),(800,310),(900,328),(1000,365),(1090,420),(1170,480),(1230,560),(1270,630),(1295,720),(1300,820),(1290,920),(1265,1000),(1220,1080),(1155,1170),(1060,1270),(980,1370),(900,1430),(770,1435),(640,1430),(500,1405),(410,1362),(345,1330),(300,1300),(282,1210),(286,1100),(285,1000),(268,880),(246,740)),
  features=[
    f('pavilion', m((-118,20),(-99,20),(-98,-11),(-118,-13)), 5, 'The pavilion', 'https://www.espncricinfo.com/page2/content/story/801265.html'),
    f('trees', m((-95,64),(-70,69),(-40,80),(-10,92),(15,100),(40,110)), 18, line=True),
    f('trees', m((-80,-8),(-72,-20)), 18, line=True),
    f('trees', m((86,15),(90,2),(88,-14),(86,-30)), 18, line=True),
    f('trees', m((72,-60),(66,-66)), 18, line=True),
    f('trees', m((-12,-104),(5,-102),(22,-104)), 18, line=True),
    f('trees', m((44,-98),(54,-102)), 18, line=True),
    f('trees', m((98,100),(96,70),(95,48),(112,30),(112,0),(102,-30),(98,-58),(78,-75),(74,-100)), 18, line=True),
    f('marquee', m((92,20),(100,20),(101,11),(94,10)), 4),
    f('marquee', m((95,7),(103,7),(103,3),(96,2)), 4),
    f('building', m((-97,-79),(-83,-73),(-80,-79),(-95,-86)), 5)])
