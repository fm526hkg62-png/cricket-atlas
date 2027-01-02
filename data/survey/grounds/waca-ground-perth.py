GROUND = dict(pin=(115.8795, -31.95985), half=110, field='present',
  fine=True,   # the shaded laser heights (terrain.py shade) show the edge of the field and the banks and stands round it, as the aerial does
  square=px((715,635),(940,635),(940,838),(715,838)), bearing=180.0, within=1,
  note='The strips of the square and the worn ends of its pitches can be seen. ' + MID,
  ends=[("Members' End", 180), ('Gloucester Park End', 0)], ends_source=W + 'WACA_Ground',
  ends_note='Gloucester Park, the trotting track, lies to the north-east; the Lillee-Marsh Stand, the other name of the Members\' End, is on the south side.',
  ring=px((250,745),(258,650),(280,560),(310,490),(360,430),(430,375),(500,335),(572,305),(655,280),(740,262),(825,261),(910,262),(990,283),(1085,310),(1155,335),(1225,390),(1295,440),(1345,500),(1370,570),(1390,650),(1396,740),(1388,840),(1370,910),(1348,965),(1290,1030),(1210,1080),(1130,1125),(1070,1165),(960,1190),(860,1205),(760,1202),(670,1190),(580,1165),(490,1125),(410,1070),(350,1020),(300,965),(268,880),(252,810)),
  features=[
    f('stand', px((585,1178),(760,1206),(860,1209),(1068,1170),(1110,1260),(1090,1420),(800,1480),(530,1400)), 20, 'Lillee-Marsh Stand', W + 'WACA_Ground'),
    f('building', px((285,985),(575,1170),(530,1310),(190,1080)), 6),
    f('building', px((1090,1165),(1320,1010),(1430,1200),(1200,1350)), 6),
    f('building', m((-35.1,120.6), (51.9,120.6), (55.1,108.6), (90.3,110.6), (136.0,74.1), (109.9,45.4), (85.6,65.3), (69.9,79.0), (45.5,82.7), (-25.9,83.6), (-35.1,87.0)), 9),
    f('bank', px((300,500),(225,450),(150,620),(140,760),(240,1010),(296,965),(248,800),(250,650)), 2),
    f('bank', px((1376,560),(1490,520),(1530,740),(1470,980),(1384,910),(1400,740)), 2),
    f('trees', m((-118,100),(-116,40),(-117,-10)), 18, line=True),
    f('other', px((100,330),(310,155),(400,245),(140,455)), name='The Pavilion Swimming Pool', src=OSM + "'The Pavilion Swimming Pool'"),
    f('water', m((-270,90)), name='The ponds of Queens Gardens', src=ESRI + "'Queens Gardens'"),
    f('other', m((200,210)), name='Gloucester Park', src=OSM + "'Gloucester Park'")])
