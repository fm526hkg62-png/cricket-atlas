GROUND = dict(half=130, field='present', ring_note='The line follows the inner edge of the oval track round the field.',
  fine=True,   # the shaded heights were looked at: they show edges finer than 30 m that the aerial shows too
  square=m((-10,9),(40,27),(47,6),(-4,-15)), bearing=162.0, within=3,
  note='The worn strips of the square can be seen, one of them under a blue cover. ' + MID, ends=[],
  ring=m((0,51),(20,52),(40,48),(55,39),(67,26),(75,11),(76,0),(73,-12),(64,-27),(50,-41),(35,-49),(20,-55),(0,-61),(-20,-64),(-35,-59),(-50,-50),(-60,-38),(-66,-20),(-70,-5),(-70,10),(-64,21),(-54,31),(-38,41),(-20,47)),
  features=[
    f('building', m((-80,28),(-50,54),(-42,46),(-72,22)), 6),
    f('building', m((-36,49),(-10,56),(-8,52),(-34,44)), 4),
    f('building', m((-9,61),(6,62),(7,54),(-7,53)), 5),
    f('building', m((70,98),(82,98),(108,46),(92,38)), 6),
    f('building', m((-24,-74),(-15,-73),(-8,-88),(-17,-92)), 5),
    f('building', m((-88,-72),(-54,-60),(-52,-68),(-84,-78)), 5),
    f('other', m((-37,-109),(-6,-97),(9,-137),(-24,-152))),
    f('other', m((-124,36),(-90,48),(-80,10),(-112,2))),
    f('other', m((-110,0),(-78,6),(-64,-34),(-98,-42))),
    f('trees', m((66,90),(78,50),(95,10),(115,-50)), 6, line=True),
    f('road', m((-258,15),(-130,45),(0,80),(70,98),(140,128)), name="King's Mill Road", src=ESRI + "'Kings Mill Road'", line=True),
    f('road', m((-195,-250),(-180,-155),(-178,-120)), name='Bracken Road', src=ESRI + "'Bracken Road'", line=True),
    f('road', m((115,-190),(170,-60),(185,-40)), line=True)])
