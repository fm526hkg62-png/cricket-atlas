# Today's map labels it 'Harry Gwala Stadium' (OpenStreetMap).
GROUND = dict(half=110, field='altered', field_note='A football stadium with a stand on either side has the field today.',
  ring_note='The stands and the football field cover the edge of the old field, so no boundary is drawn.',
  pitch_note='Only the lines of a football pitch can be seen, and no source found says how the cricket pitch lay.',
  features=[
    f('building', m((-84,43),(-60,49),(-45,-10),(-34,-58),(-58,-65),(-68,-30),(-77,-32),(-86,5),(-77,8)), 20),
    f('building', m((30,75),(49,80),(78,-32),(60,-40)), 20),
    f('floodlight', m((-72,60)), 25), f('floodlight', m((31,83)), 25), f('floodlight', m((-40,-73)), 25), f('floodlight', m((64,-45)), 25),
    f('trees', m((50,85),(62,90),(75,55),(95,30),(80,20),(68,45)), 18),
    f('trees', m((80,-25),(95,-20),(85,-85),(72,-75)), 18),
    f('trees', m((-95,100),(-55,95),(-55,85),(-80,62),(-105,65)), 18),
    f('other', m((-250,290),(-190,300),(-145,270),(-130,130),(-180,110),(-235,150))),
    f('other', m((-236,222)), name='Alexandra Park', src=ESRI + "'Alexandra Park'"),
    f('road', m((210,300),(165,140),(140,-20),(100,-215),(88,-300)), name='Alexandra Road', src=ESRI + "'Alexandra Rd'", line=True),
    f('road', m((-300,155),(-195,48),(60,-192),(105,-218)), name='Princess Margaret Drive', src=ESRI + "'Princess Margaret Dr'", line=True),
    f('road', m((50,300),(115,235),(132,180),(130,110),(118,0),(95,-160),(60,-192)), name='Princess Elizabeth Drive', src=ESRI + "'Princess Elizabeth Dr'", line=True)])
