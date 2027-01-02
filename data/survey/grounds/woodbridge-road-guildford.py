GROUND = dict(half=130, field='present', ring_note="The line follows the trees on the east, the path on the west and the pavilion's front on the south. On the north the grass runs on without an edge, and the line passes in front of the sightscreen.",
  fine=True,   # the shaded heights were looked at: they show edges finer than 30 m that the aerial shows too
  square=m((-28,-10),(27,-7),(28,-35),(-28,-38)), bearing=174.0, within=2,
  note='The worn strips of the square can be seen, with a sightscreen at each end. ' + MID,
  ends=[('Pavilion End', 174), ('Railway End', 354)], ends_source=W + 'Sports_Ground,_Woodbridge_Road,_Guildford',
  ends_note='The railway crosses on its bank to the north; the pavilion stands at the south.',
  ring=m((-38,43),(-15,44),(0,44),(20,44),(42,42),(50,28),(53,0),(56,-30),(58,-60),(57,-85),(50,-95),(30,-96),(0,-96),(-20,-93),(-35,-85),(-44,-76),(-49,-50),(-54,-25),(-59,-3),(-58,8),(-52,20),(-43,36)),
  features=[
    f('pavilion', m((-12,-100),(16,-98),(17,-121),(-12,-123)), 9, 'The pavilion', W + 'Sports_Ground,_Woodbridge_Road,_Guildford'),
    f('sightscreen', m((-13,46),(0,48)), 4, line=True),
    f('sightscreen', m((2,-89),(13,-88)), 4, line=True),
    f('building', m((-63,20),(-46,44),(-41,41),(-57,12)), 4),
    f('trees', m((36,105),(48,70),(55,35),(58,0),(60,-40),(61,-80),(58,-110)), 18, line=True),
    f('trees', m((-45,125),(-25,110),(0,103),(25,107)), 18, line=True),
    f('trees', m((-70,15),(-62,-10),(-55,-40),(-48,-75)), 18, line=True),
    f('railway', m((-255,165),(-180,176),(-90,168),(40,128),(140,92),(255,55)), line=True),
    f('water', m((-165,255),(-185,200),(-165,120),(-135,70),(-150,20),(-215,10),(-235,-30),(-205,-70),(-180,-100),(-155,-200)), name='River Wey', src=ESRI + "'River Wey'", line=True),
    f('road', m((15,240),(42,130),(60,50),(68,-60),(75,-250)), name='Woodbridge Road', src=ESRI + "'Woodbridge Road'", line=True),
    f('other', m((-95,45)), name='Dapdune Wharf', src=OS10 + "'Dapdune Wharf'")])
