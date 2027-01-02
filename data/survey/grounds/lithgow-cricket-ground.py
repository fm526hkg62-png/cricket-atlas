GROUND = dict(level=18, half=130, field='present', ring_note='The grass inside the oval track is about 290 by 165 metres, much more than one cricket field, and nothing marks an edge within it, so no boundary is drawn.',
  square=px((1210,862),(1297,865),(1280,996),(1195,990)), bearing=7, within=3, note='The clay square at the eastern end of the grass can be seen clearly; the line follows its long sides. ' + MID, ends=[],
  features=[
    f('building', px((22,490),(130,375),(160,405),(65,520)), 5), f('building', m((-9,-126),(52,-132),(52,-148),(-9,-144)), 9), f('building', px((635,1440),(690,1435),(695,1478),(640,1480)), 5), f('building', m((197,-95),(238,-94),(226,-136),(199,-135)), 9), f('building', m((61,-191),(91,-191),(91,-231),(60,-231)), 9),
    f('building', m((102,-164),(140,-164),(140,-180),(123,-189),(110,-189),(110,-182),(102,-182)), 5), f('building', m((205,-35),(224,-36),(222,-68),(205,-68)), 5), 
    f('trees', px((300,340)), 18), f('trees', px((560,300),(690,310)), 18, line=True), f('trees', px((950,120),(1050,190)), 18, line=True), f('trees', px((1280,250),(1490,330)), 8, line=True), f('trees', px((40,930)), 18), f('trees', px((60,1230),(220,1260)), 18, line=True), f('trees', px((330,1380),(560,1470)), 8, line=True),
    f('floodlight', px((62,522)), 25),
    f('road', m((-328,152),(-234,185),(-161,185),(-66,164),(77,117),(226,55),(314,49)), name='Geordie Street', src=ESRI + "'Geordie St'", line=True), f('road', m((-328,-91),(-197,-212),(-88,-248),(102,-234),(321,-102)), name='Barton Street', src=ESRI + "'Barton St'", line=True),
    f('road', m((-328,-172),(-220,-265),(-113,-328)), name='Main Street', src=ESRI + "'Main St'", line=True), f('railway', m((-328,-150),(-219,-248),(-51,-328)), line=True)])
