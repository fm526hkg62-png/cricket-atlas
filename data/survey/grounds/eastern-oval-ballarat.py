EASTERN = 'https://hdp-au-prod-app-blrt-mysay-files.s3.ap-southeast-2.amazonaws.com/3217/0313/4170/Eastern_Oval_Draft_Masterplan_-_January_2015.pdf page 5, labelled '
GROUND = dict(pin=(143.863542, -37.557744), half=120, field='present',
  level=18,   # drawn on level 18: Esri has no level 19 here, or shows another photograph there
  square=px((700,705),(845,735),(815,890),(680,870)), bearing=9.5, within=2,
  note='The strips of the square can be seen. ' + MID,
  ends=[('Bowling Club End', 9.5), ('City End', 189.5)], ends_source=W + 'Eastern_Oval',
  ends_note='The bowling greens lie on the north side of the oval.',
  ring=px((750,392),(880,386),(1000,398),(1090,425),(1170,475),(1230,540),(1265,600),(1287,680),(1293,760),(1285,840),(1265,905),(1235,965),(1190,1015),(1120,1070),(1030,1125),(940,1165),(880,1190),(800,1206),(700,1210),(600,1205),(500,1190),(440,1175),(380,1140),(314,1083),(265,1020),(238,960),(215,880),(210,820),(216,760),(234,700),(275,640),(335,575),(392,522),(452,480),(530,450),(590,427),(660,406)),
  features=[
    f('trees', px((340,350),(470,360),(530,370)), 18, line=True),
    f('trees', px((1060,340),(1220,400),(1310,510)), 18, line=True),
    f('trees', px((1335,680),(1315,830),(1310,910),(1290,990)), 18, line=True),
    f('trees', px((510,1270),(700,1265),(840,1255),(945,1310)), 18, line=True),
    f('stand', px((215,530),(370,390),(402,430),(255,562)), 9, 'The Grandstand', EASTERN + "'Grandstand'"),
    f('building', px((55,765),(110,770),(65,930),(5,910)), 5),
    f('building', px((145,1080),(195,1045),(322,1185),(290,1205)), 5, 'The main clubrooms', EASTERN + "'Main clubrooms'"),
    f('sightscreen', px((715,1198),(806,1197)), 4, line=True),
    f('other', px((635,70),(1140,100),(1115,310),(930,340),(595,300)), name='The bowling club', src=EASTERN + "'Bowling club'"),
    f('road', m((110,104),(102,8),(86,-104)), name='Peel Street', src=ESRI + "'Peel St'", line=True),
    f('railway', m((-242,-176),(-110,-195),(0,-210),(150,-220),(286,-223)), line=True),
    f('building', m((-40.6,-88.1), (-1.8,-88.1), (-3.5,-115.2), (-41.5,-103.4)), 5),
    f('floodlight', m((-56.0,-72.6),), 25), f('floodlight', m((22.4,-70.6),), 25), f('floodlight', m((58.9,50.5),), 25), f('floodlight', m((-22.3,65.4),), 25),
    f('scoreboard', m((71.5,-66),(78.5,-58.5)), 9, 'The scoreboard', EASTERN + "'Main scoreboard'", line=True)])
