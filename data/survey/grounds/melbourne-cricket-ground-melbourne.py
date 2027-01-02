# 85 m: https://mcg.org.au/the-stadium/stadium-operations/light-towers
GROUND = dict(pin=(144.983447, -37.819943), half=125, field='present',
  fine=True,   # the shaded laser heights (terrain.py shade) show the edge of the field and the banks and stands round it, as the aerial does
  square=px((690,690),(815,688),(820,860),(705,862)), bearing=178.0, within=3,
  note='The strips of the square and the sightscreens north and south of it can be seen. ' + MID,
  ends=[('Shane Warne Stand End', 178), ('Members End', 358)], ends_source=W + 'Melbourne_Cricket_Ground',
  ends_note='The source puts the Members End at the north and the Shane Warne Stand End at the south.',
  ring=px((750,348),(840,350),(920,362),(1000,385),(1080,430),(1150,490),(1205,560),(1240,620),(1262,690),(1270,760),(1262,840),(1240,910),(1200,980),(1150,1040),(1090,1095),(1010,1140),(930,1178),(850,1203),(760,1218),(690,1216),(610,1203),(530,1175),(460,1140),(400,1095),(350,1050),(305,985),(270,910),(250,840),(245,770),(252,700),(275,640),(312,590),(362,535),(422,483),(492,432),(562,395),(642,364)),
  features=[
    f('stand', m((-135,-35),(-135,20),(-120,80),(-70,125),(0,143),(60,138),(110,110),(135,60),(87,20),(70,45),(45,59),(15,68),(-20,65),(-50,47),(-75,25),(-85,-5),(-80,-27)), 30, 'The Members, Olympic and Ponsford stands', W + 'Melbourne_Cricket_Ground'),
    f('stand', m((140,50),(145,0),(135,-45),(100,-90),(50,-115),(0,-125),(-50,-115),(-95,-85),(-125,-50),(-76,-41),(-60,-58),(-35,-72),(0,-79),(30,-73),(55,-60),(78,-36),(88,0),(87,15)), 30, 'Shane Warne Stand', W + 'Melbourne_Cricket_Ground'),
    f('sightscreen', px((760,336),(858,336)), 4, line=True),
    f('sightscreen', px((762,1232),(908,1214)), 4, line=True),
    f('trees', m((105,-100),(150,-60),(165,0),(170,60),(160,110)), 18, line=True),
    f('railway', m((-330,24),(-220,-42),(-110,-115),(0,-168),(110,-209),(286,-279)), line=True),
    *[f('floodlight', m(q,), 85, hb='source', hs='https://mcg.org.au/the-stadium/stadium-operations/light-towers') for q in ((-116,80),(7,136),(128,57),(121,-78),(-4,-138),(-123,-56))]])
