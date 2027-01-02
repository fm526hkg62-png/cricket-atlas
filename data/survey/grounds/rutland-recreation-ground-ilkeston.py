GROUND = dict(pin=(-1.316667, 52.969722), half=130, field='present', ring_note='The line follows the edge of the grass and, in the south, the row of trees. No rope is out.',
  fine=True,   # the shaded heights were looked at: they show edges finer than 30 m that the aerial shows too
  square=m((7,14),(38,19),(42,-7),(11,-13)), bearing=170.5, within=4,
  note="The edges of the mown square can be seen, though single strips hardly show; the line follows them. " + MID, ends=[],
  ring=m((-28,68),(-10,73),(8,76),(20,84),(35,92),(55,96),(70,95),(76,80),(80,60),(84,40),(87,20),(90,2),(93,-16),(93,-32),(84,-44),(70,-50),(60,-62),(44,-70),(28,-76),(10,-83),(-8,-90),(-22,-86),(-32,-70),(-37,-50),(-41,-30),(-44,-10),(-49,6),(-55,20),(-58,32),(-52,44),(-42,56)),
  features=[
    f('pavilion', m((-17,92),(8,94),(8,82),(-14,80)), 6, 'Cricket Pavilion', OSM + "'Cricket Pavilion'"),
    f('pavilion', m((-68,-3),(-54,0),(-47,-33),(-60,-38)), 6, 'Rutland Sports Park Pavilion', OSM + "'Rutland Sports Park Pavilion'"),
    f('building', m((78,72),(79,77),(88,79),(89,73),(112,77),(129,25),(92,17)), 9),
    f('other', m((113,11),(132,16),(137,-20),(118,-26))),
    f('other', m((-130,52),(-82,52),(-74,0),(-65,-50),(-54,-88),(-75,-110),(-130,-116))),
    f('trees', m((-10,122),(60,128),(72,116),(20,106),(-10,104)), 18),
    f('road', m((-258,35),(-110,80),(0,104),(105,126),(250,182)), name='West End Drive', src=ESRI + "'West End Drive'", line=True),
    f('road', m((105,126),(130,50),(160,-60),(182,-150),(200,-255)), name='Oakwell Drive', src=ESRI + "'Oakwell Drive'", line=True)])
