GROUND = dict(half=120, field='present',
  level=18,   # drawn on level 18: Esri has no level 19 here, or shows another photograph there
  square=px((735,675),(800,690),(757,842),(688,815)), bearing=18.5, within=4,
  note='The strips of the square and the worn ends of its pitches can be seen. ' + MID, ends=[],
  ring=px((245,720),(250,650),(262,590),(300,520),(360,440),(430,380),(500,340),(570,320),(650,318),(740,335),(830,360),(900,390),(980,430),(1060,490),(1130,540),(1190,610),(1215,690),(1225,780),(1215,870),(1190,950),(1150,1020),(1090,1080),(1010,1122),(930,1146),(850,1152),(750,1145),(640,1125),(540,1090),(442,1041),(364,982),(304,910),(268,830),(251,780)),
  features=[
    f('building', px((740,95),(785,35),(1145,215),(1110,320),(1060,300),(780,250),(820,130)), 5),
    f('trees', px((1200,480),(1280,580),(1290,720),(1270,850),(1240,940)), 18, line=True),
    f('trees', px((140,700),(170,780),(180,930),(265,945)), 18, line=True),
    f('trees', px((560,1180),(700,1195),(830,1250),(1010,1250)), 18, line=True),
    f('trees', px((1010,1112)), 8),
    f('building', px((1090,1095),(1130,1070),(1175,1120),(1135,1150)), 5),
    f('other', px((150,0),(580,0),(580,190),(145,185)), name='Tennis and netball courts', src=OSM + 'a pitch for netball and tennis'),
    f('road', m((-110,250),(-115,0),(-118,-150)), name='Neale Street', src=ESRI + "'Neale St'", line=True)])
