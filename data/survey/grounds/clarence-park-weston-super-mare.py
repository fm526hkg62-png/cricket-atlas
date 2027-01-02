GROUND = dict(pin=(-2.977569, 51.336556), half=130, field='present', ring_note='The line follows the edge of the open lawn. No rope is out.',
  fine=True,   # the shaded heights were looked at: they show edges finer than 30 m that the aerial shows too
  pitch_centre=(-12,-10), bearing=3.0, within=8,
  note='Only faint strips near the middle of the lawn can be seen, running nearly north and south; the names of the two ends, after the roads to the north and south, agree with them.',
  ends=[('Clarence Road North End', 3), ('Clarence Road South End', 183)], ends_source=W + 'Clarence_Park,_Weston-super-Mare',
  ends_note='The two roads run along the northern and southern sides of the park.',
  ring=m((-48,83),(-30,81),(-10,78),(10,76),(35,75),(55,67),(55,45),(53,25),(50,5),(48,-12),(46,-30),(43,-50),(40,-66),(25,-69),(5,-73),(-15,-77),(-35,-81),(-55,-83),(-70,-82),(-66,-60),(-63,-35),(-62,-10),(-61,10),(-58,30),(-55,50),(-54,70)),
  features=[
    f('pavilion', m((-72,26),(-70,20),(-66,20),(-64,34),(-69,34)), 6, 'The cricket pavilion', W + 'Clarence_Park,_Weston-super-Mare'),
    f('trees', m((-98,105),(-50,108),(0,106),(50,98),(75,85),(78,70),(60,64),(40,76),(0,78),(-40,86),(-58,70),(-56,42),(-85,45),(-98,70)), 18),
    f('trees', m((60,66),(78,70),(72,10),(64,-60),(60,-90),(0,-98),(-70,-98),(-96,-100),(-94,-30),(-68,-5),(-68,-50),(-76,-88),(-20,-82),(42,-70),(52,-10),(58,30)), 18),
    f('church', m((-52,148),(-5,140),(-8,117),(-55,125)), 18, "St Paul's Church", ESRI + "'St Paul's Church'"),
    f('road', m((-205,137),(-75,113),(0,102),(85,88),(170,80)), name='Clarence Road North', src=ESRI + "'Clarence Road North'", line=True),
    f('road', m((-205,-125),(-98,-108),(0,-101),(62,-92)), name='Clarence Road South', src=ESRI + "'Clarence Road South'", line=True),
    f('road', m((80,88),(75,10),(66,-60),(50,-170)), name='Clarence Road East', src=ESRI + "'Clarence Road East'", line=True),
    f('road', m((-55,200),(-74,113),(-86,20),(-98,-70),(-110,-170)), name='Walliscote Road', src=ESRI + "'Walliscote Road'", line=True),
    f('other', m((-160,0)), name='Clarence Park', src=ESRI + "'Clarence Park'")])
