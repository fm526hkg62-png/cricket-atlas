GROUND = dict(pin=(-2.2501, 51.8448), half=130, field='present', ring_note='The line follows the painted boundary, which goes out of sight under the trees in the east.',
  fine=True,   # the shaded heights were looked at: they show edges finer than 30 m that the aerial shows too
  square=m((-6,20),(28,8),(20,-17),(-14,-5)), bearing=20.8, within=2,
  note='The worn strips of the square can be seen. ' + MID, ends=[],
  ring=m((2,67),(20,64),(36,57),(49,46),(57,32),(61,16),(61,0),(57,-16),(51,-31),(43,-45),(32,-55),(16,-61),(0,-62),(-16,-59),(-31,-51),(-44,-39),(-53,-24),(-58,-8),(-58,8),(-54,25),(-45,41),(-32,54),(-15,63)),
  features=[
    f('building', m((80,-25),(92,-27),(86,-56),(77,-53)), 6),
    f('building', m((55,-42),(74,-44),(80,-62),(52,-59)), 6),
    f('building', m((45,-64),(69,-68),(65,-80),(45,-75)), 6),
    f('building', m((60,-80),(88,-82),(87,-92),(72,-90)), 6),
    f('other', m((44,-81),(83,-95),(70,-130),(31,-119))),
    f('trees', m((47,80),(80,66),(112,48),(100,38),(90,5),(68,0),(65,25),(61,42),(66,56)), 18),
    f('trees', m((63,0),(72,-5),(72,-28),(56,-33),(60,-16)), 18),
    f('other', m((-130,110),(-100,105),(-78,95),(-63,80),(-57,62),(-63,35),(-73,5),(-98,-8),(-130,-10))),
    f('trees', m((-110,-98),(-40,-102),(35,-103),(30,-118),(-50,-115),(-110,-112)), 9),
    f('road', m((-150,235),(-60,170),(10,122),(60,92),(130,38),(258,-62)), name='Tuffley Avenue', src=ESRI + "'Tuffley Avenue'", line=True),
    f('road', m((-205,-115),(-160,-142),(-60,-154),(30,-156),(50,-175)), name='Laburnum Road', src=ESRI + "'Laburnum Road'", line=True)])
