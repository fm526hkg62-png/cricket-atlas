# Today's map still has the old name 'Senwes Park' (Esri World Topo Map); OpenStreetMap has 'JB Marks Oval'.
GROUND = dict(half=110, field='present', ring_note='The line follows the fence at the edge of the field.',
  square=m((-24,21),(16,18),(15,-7),(-24,-5)), bearing=2, within=6,
  note='The square lay under covers when the aerial picture was taken. The covers run from west to east, so the pitch is taken to lie across them, about north and south. ' + MID, ends=[('University End',2),('JB Marks End',182)], ends_source=W + 'JB_Marks_Oval', ends_note='The campus of the North-West University lies to the north-west on the map, so the JB Marks End is the southern one.',
  ring=m((0.1,84.5),(10.0,83.8),(19.7,80.8),(28.5,76.3),(37.1,71.2),(44.3,64.3),(50.8,56.7),(56.9,48.9),(61.4,39.8),(65.1,30.5),(67.5,20.7),(67.5,10.6),(66.1,0.7),(64.2,-8.9),(62.5,-18.6),(59.7,-28.1),(55.4,-37.0),(49.8,-45.1),(42.9,-52.0),(35.3,-58.2),(27.1,-63.3),(18.1,-67.1),(8.7,-69.6),(-1.0,-70.9),(-10.8,-71.1),(-20.1,-69.7),(-29.2,-67.0),(-37.8,-62.8),(-45.8,-57.5),(-53.1,-51.1),(-59.4,-43.8),(-64.6,-35.8),(-68.6,-27.2),(-71.2,-18.1),(-72.5,-8.7),(-72.3,0.9),(-71.9,10.6),(-71.2,20.4),(-70.1,29.9),(-67.4,39.1),(-63.4,47.8),(-58.6,56.3),(-52.9,64.2),(-45.7,70.7),(-38.1,76.9),(-29.2,80.9),(-19.6,83.1),(-9.8,84.2)),
  features=[
    f('building', m((-30,110),(-27,91),(-8,94),(2,90),(25,88),(32,92),(32,112)), 9),
    f('building', m((-94,-22),(-84,-22),(-80,34),(-92,35)), 9),
    f('building', m((-50,-82),(-36,-82),(-36,-71),(-48,-70)), 5),
    f('building', m((55,71),(63,75),(69,67),(62,61)), 5),
    f('building', m((60,108),(66,112),(84,96),(80,92)), 5),
    f('sightscreen', m((-6,-76),(13,-73)), 4, line=True),
    f('building', m((70,18),(76,18),(76,7),(70,7)), 5),
    f('trees', m((210,160),(225,180),(260,120),(280,-60),(245,-60),(240,80)), 18),
    f('road', m((-300,198),(-210,197),(-144,206),(-60,204),(42,194),(168,189)), name='Loop Street', src=ESRI + "'Loop St'", line=True),
    f('road', m((-198,-132),(-102,-138),(156,-143)), name='Johannes Dreyer Street', src=ESRI + "'Johannes Dreyer St'", line=True)])
