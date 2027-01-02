GROUND = dict(half=110, field='altered', field_note='An athletics track has been laid round the old field.',
  ring_note='The track covers the edge of the old field, so no boundary is drawn.',
  pitch_note='No cricket square is left inside the track, and no plan, photograph or names of the ends that would fix the pitch have been found.',
  features=[
    f('building', m((-78,7),(-70,14),(-64,10),(-22,-52),(-5,-62),(-12,-72),(-25,-62)), 9),
    f('building', m((-90,32),(-85,35),(-80,18),(-85,16)), 5),
    f('building', m((-10,-78),(-4,-72),(22,-102),(15,-108)), 6),
    f('building', m((100,-190),(115,-150),(215,-80),(225,-95),(130,-165),(120,-192)), 9),
    f('trees', m((-85,58),(-55,92),(-15,98),(-20,88),(-55,62),(-78,45)), 8),
    f('trees', m((68,50),(78,58),(90,38),(82,30)), 8),
    f('wall', m((40,112),(112,28)), 2, line=True),
    f('building', m((-300,60),(-215,90),(-210,100),(-145,95),(-140,50),(-290,0)), 9, name='Buffalo Metro Inner City High School', src=OSM + "'Buffalo Metro Inner City High School'"),
    f('road', m((-99,24),(6,-111),(114,-243)), name='Recreation Road', src=ESRI + "'Recreation Rd'", line=True),
    f('road', m((-102,48),(-72,81),(36,165),(114,225)), name='Graham Road', src=ESRI + "'Graham Rd'", line=True)])
