GROUND = dict(pin=(-0.41776, 51.89584), half=130, field='present', ring_note='The line follows a painted boundary, which shows in the east and the west; between them it follows the edge of the closer mown grass.',
  fine=True,   # the shaded heights were looked at: they show edges finer than 30 m that the aerial shows too
  square=m((-30,18),(30,19),(30,-10),(-30,-10)), bearing=178.8, within=2,
  note='The worn strips of the square can be seen. ' + MID, ends=[],
  ring=m((10,73),(24,70),(38,64),(50,55),(59,46),(66,33),(70,19),(71,4),(70,-11),(67,-26),(62,-38),(54,-48),(40,-54),(25,-56),(10,-57),(-5,-57),(-20,-53),(-33,-45),(-41,-33),(-45,-18),(-47,-2),(-47,14),(-46,30),(-43,45),(-35,58),(-22,67),(-6,72)),
  features=[
    f('building', m((-36,-66),(-14,-66),(-13,-79),(-36,-79)), 6),
    f('building', m((-40,-80),(-8,-80),(-6,-87),(-22,-90),(-36,-90)), 6),
    f('building', m((-88,-24),(-80,-24),(-79,-38),(-88,-38)), 5),
    f('building', m((-86,-57),(-80,-57),(-77,-76),(-85,-77)), 5),
    f('building', m((59,84),(66,84),(66,70),(60,70)), 6),
    f('other', m((-72,71),(-65,71),(-62,46),(-69,45))),
    f('trees', m((-93,95),(-50,92),(20,92),(70,98),(110,98),(105,62),(84,42),(70,52),(50,62),(38,78),(0,84),(-55,82),(-78,75),(-75,10),(-95,10)), 18),
    f('trees', m((84,40),(90,30),(80,-20),(82,-60),(74,-60),(70,-30),(78,10)), 9),
    f('trees', m((5,-62),(72,-58),(82,-75),(78,-130),(20,-130),(-5,-100),(-5,-75)), 18),
    f('other', m((-130,80),(-96,85),(-96,-10),(-108,-60),(-130,-75))),
    f('road', m((-165,90),(0,94),(258,99)), name='Stockingstone Road', src=ESRI + "'Stockingstone Road'", line=True),
    f('road', m((128,200),(124,98),(108,50),(95,0),(87,-60),(80,-130),(70,-258)), name='Old Bedford Road', src=ESRI + "'Old Bedford Road'", line=True),
    f('building', m((-58,-118),(-30,-108),(-22,-140),(-52,-146)), 18, 'Wardown House', ESRI + "'Wardown House'")])
