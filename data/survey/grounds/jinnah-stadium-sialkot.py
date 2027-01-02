# Esri's map and OpenStreetMap label it 'Jinnah Cricket Stadium'.
GROUND = dict(half=110, field='present', ring_note='Paths cross the worn grass and no edge of the playing field can be made out, so no boundary is drawn.',
  pitch_note='The middle of the field is bare earth on which no strips can be told apart, so the direction of the pitch is not given.',
  features=[
    f('building', m((-105,41),(-76,41),(-76,23),(-105,23)), 9),
    f('building', m((-142,42),(-112,42),(-108,-16),(-138,-16)), 9),
    f('building', m((-62,50),(-48,71),(-41,64),(-57,48)), 6),
    f('other', m((-98,18),(-79,18),(-79,-13),(-98,-13))),
    f('wall', m((-55,70),(-20,79),(20,82),(70,82),(80,78),(110,52)), 2, line=True),
    f('trees', m((90,10),(108,12),(108,-15),(92,-20)), 18),
    f('trees', m((62,-45),(85,-38),(90,-65),(70,-82),(45,-80),(50,-62)), 18),
    f('railway', m((-300,36),(-180,70),(0,96),(120,112),(300,124)), line=True),
    f('other', m((190,-145)), name='Government Jamia School', src=ESRI + "'Govt. Jamia School'"),
    f('road', m((-196,300),(-190,150),(-186,60),(-174,-60),(-182,-115),(-212,-188),(-256,-300)), name='Jinnah Flyover', src=ESRI + "'Jinnah Flyover'", line=True)])
