# Today's map labels this field 'Oudtshoorn Rugby Club' (Esri World Topo Map).
GROUND = dict(half=110, level=18, field='present', ring_note='The line follows the fence at the edge of the field. A second, fainter line lies some metres inside it.',
  square=m((-6,-6),(14,-8),(13,-32),(-7,-33)), bearing=1, within=3,
  note='The strips of the square can be seen. ' + MID, ends=[('Voortrekker Street End',1),('Vrede Street End',181)], ends_source=W + 'Recreation_Ground,_Oudtshoorn', ends_note='Voortrekker Street runs past the north side on the map and Vrede Street past the south side.',
  ring=m((-0.0,56.3),(9.3,55.9),(18.6,54.9),(27.4,52.9),(35.8,49.4),(43.7,44.9),(50.7,39.2),(57.1,32.6),(62.6,25.4),(66.9,17.4),(70.6,8.9),(73.5,0.0),(73.5,-9.3),(73.0,-18.7),(72.2,-27.9),(71.2,-37.3),(67.7,-46.0),(61.5,-53.1),(54.0,-58.6),(46.6,-64.4),(39.9,-70.7),(32.6,-76.5),(24.1,-79.8),(15.2,-82.6),(6.3,-84.2),(-2.9,-84.3),(-12.3,-83.8),(-21.6,-82.8),(-31.0,-81.1),(-39.7,-77.0),(-47.3,-71.0),(-53.7,-63.8),(-59.1,-56.0),(-63.6,-47.4),(-66.1,-38.0),(-66.5,-28.4),(-65.9,-19.0),(-64.9,-9.7),(-63.1,-0.5),(-61.1,8.6),(-57.6,17.3),(-53.6,25.6),(-48.5,33.3),(-42.5,40.3),(-35.5,46.4),(-27.3,50.7),(-18.5,53.7),(-9.3,55.6)),
  features=[
    f('building', m((-4,78),(0,94),(41,84),(38,70)), 9),
    f('building', m((-80,-4),(-68,0),(-68,-38),(-80,-40)), 9),
    f('building', m((-64,86),(-52,95),(-43,84),(-55,73)), 5),
    f('sightscreen', m((-8,-92),(0,-92)), 4, line=True),
    f('trees', m((2,-88),(25,-80),(34,-74),(28,-95),(5,-105),(-5,-97)), 18),
    f('trees', m((78,60),(82,75),(100,75),(100,60),(88,52)), 18),
    f('trees', m((-100,100),(-92,50),(-95,0),(-100,-60)), 18, line=True),
    f('building', m((85,-30),(112,-30),(112,-55),(90,-56)), 5),
    f('building', m((-60,185),(-60,285),(60,285),(75,200),(20,190)), 9, name='Queens Mall', src=ESRI + "'Queens Mall'"),
    f('road', m((-300,161),(-126,132),(-12,111),(228,69)), name='Voortrekker Street', src=OSM + "'Voortrekker Street'", line=True),
    f('road', m((-300,-285),(-78,-165),(96,-66),(177,-27),(237,-26)), name='Vrede Street', src=ESRI + "'Vrede St'", line=True),
    f('water', m((-63,300),(-120,180),(-122,-18),(-81,-165),(-36,-300)), line=True)])
