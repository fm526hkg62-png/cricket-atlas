GROUND = dict(pin=(144.9475, -37.8164), half=130, slope_why="The stadium's roof hides much of the field from the air, so its fall cannot be measured.", field='present',
  ring_note='The roof hides the two long sides and the north end. The line is drawn from the published size of the field, 160 by 129 metres (Wikipedia), and the corners that show.',
  pitch_note='The pitch is dropped in for cricket, and none lay on the field when the picture was taken, so no pitch is drawn.',
  ring=m((42.0,-81.9),(28.6,-86.0),(14.7,-87.4),(0.9,-85.1),(-11.6,-79.3),(-22.1,-70.9),(-30.5,-61.0),(-37.1,-50.6),(-42.2,-40.1),(-46.4,-29.6),(-50.2,-18.9),(-53.2,-7.6),(-55.1,4.6),(-55.2,17.5),(-52.7,30.7),(-47.1,43.3),(-38.2,54.1),(-26.8,62.2),(-14.0,67.9),(-0.6,72.0),(13.3,73.4),(27.1,71.1),(39.6,65.3),(50.1,56.9),(58.5,47.0),(65.1,36.6),(70.2,26.1),(74.4,15.6),(78.2,4.9),(81.2,-6.4),(83.1,-18.6),(83.2,-31.5),(80.7,-44.7),(75.1,-57.3),(66.2,-68.1),(54.8,-76.2)),
  features=[
    f('building', px((120,470),(330,400),(385,360),(655,1230),(690,1330),(440,1390)), 30),
    f('building', px((1000,190),(1240,70),(1500,760),(1490,1005),(1310,1080)), 30),
    f('building', px((260,400),(330,290),(420,190),(520,110),(640,60),(760,45),(900,60),(1040,115),(960,150),(700,230),(410,345)), 30),
    f('building', px((735,1285),(1290,1075),(1420,1050),(1390,1200),(1290,1320),(1170,1400),(1020,1440),(860,1430),(740,1400),(600,1335)), 30),
    f('road', m((-215,330),(-225,150),(-195,60),(-150,-60),(-75,-270)), name='Harbour Esplanade', src=ESRI + "'Harbour Espl'", line=True),
    f('road', m((-225,150),(0,235),(330,320)), name='La Trobe Street', src=ESRI + "'La Trobe St'", line=True),
    f('road', m((-60,330),(50,210),(130,80),(180,-40),(235,-180),(330,-310)), name='Wurundjeri Way', src=ESRI + "'Wurundjeri Way'", line=True),
    f('road', m((-60,-265),(100,-210),(250,-160)), name='Bourke Street', src=ESRI + "'Bourke St'", line=True),
    f('railway', m((30,330),(100,200),(190,60),(260,-50),(330,-130)), line=True)])
