GROUND = dict(pin=(-0.405278, 54.288333), half=110, field='present',
  fine=True,   # the shaded heights (terrain.py shade) show things finer than 30 m that the aerial shows too
  square=px((470,825),(900,590),(955,700),(530,940)), bearing=152.0, within=4,
  note='One worn pitch and the edges of the strips can be seen on the square. ' + MID,
  ends=[('Trafalgar Square End', 152), ('Peasholm Park End', 332)], ends_source=W + 'North_Marine_Road_Ground,_Scarborough',
  ends_note='Trafalgar Square is the street along the south side; Peasholm Park lies to the north-west.',
  ring=px((600,287),(680,276),(760,286),(860,301),(925,300),(952,305),(1010,390),(1060,480),(1120,580),(1180,680),(1230,760),(1256,815),(1253,860),(1225,890),(1160,950),(1060,1048),(960,1108),(880,1148),(760,1208),(650,1268),(560,1323),(535,1333),(500,1270),(440,1200),(400,1150),(385,1060),(368,970),(348,910),(323,850),(293,780),(278,700),(265,650),(243,610),(228,572),(252,538),(340,482),(440,417),(530,342)),
  features=[
    f('pavilion', px((735,150),(905,160),(880,270),(725,245)), 9, 'The pavilion', OS6 + "'Pavilion'"),
    f('building', px((175,500),(500,260),(530,300),(235,532)), 6),
    f('building', px((958,300),(1000,300),(1250,600),(1415,860),(1300,930),(1260,850),(1258,815)), 6),
    f('building', px((1232,892),(1290,960),(1000,1180),(680,1360),(580,1360),(562,1327),(960,1112),(1062,1052)), 6),
    f('building', px((210,700),(274,700),(318,850),(364,970),(392,1140),(285,1180)), 6),
    f('building', px((0,460),(690,0)), 9, line=True),
    f('building', px((930,120),(1240,440),(1500,780)), 9, line=True),
    f('building', px((850,1400),(1500,1060)), 9, line=True),
    f('water', m((130,330),(200,240),(330,110)), name='North Bay', src=W + 'Scarborough,_North_Yorkshire', line=True),
    f('water', m((-290,240)), name='Peasholm Lake', src=OS10 + "'Peasholm Lake'"),
    f('building', m((-33.2,72.1), (-21.2,83.1), (-9.1,81.5), (-11.6,73.8), (-25.5,73.4)), 6)])
