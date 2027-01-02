GROUND = dict(half=130, field='present', ring_note='The line follows the edge of the grass: the track in the north-west, the seats before the pavilion, the trees in the south-east and the edge of the tennis courts. No rope is out.',
  fine=True,   # the shaded heights were looked at: they show edges finer than 30 m that the aerial shows too
  square=m((-34,13),(-14,30),(30,-8),(12,-26)), bearing=41.5, within=2,
  note='The worn strips of the square can be seen. ' + MID, ends=[],
  ring=m((3,97),(20,84),(36,71),(58,50),(76,35),(87,18),(84,2),(76,-15),(64,-35),(48,-53),(30,-72),(14,-90),(5,-91),(-8,-81),(-25,-65),(-45,-49),(-62,-35),(-78,-21),(-97,-3),(-78,17),(-58,36),(-38,58),(-18,79)),
  features=[
    f('pavilion', m((40,68),(52,86),(68,82),(80,60),(66,49)), 9, "Liverpool Cricket Club's main pavilion", 'https://historicengland.org.uk/images-books/photos/item/DP371872'),
    f('building', m((68,45),(78,53),(93,36),(85,28)), 6),
    f('other', m((3,105),(25,123),(53,103),(30,80))),
    f('other', m((-95,-50),(-78,-37),(-53,-61),(-68,-76))),
    f('other', m((-42,-102),(-22,-80),(8,-104),(-15,-125))),
    f('trees', m((90,10),(110,2),(85,-30),(60,-52),(45,-70),(45,-55),(68,-32),(80,-16)), 18),
    f('trees', m((15,-92),(38,-76),(40,-88),(20,-100)), 9),
    f('railway', m((-258,45),(-165,-15),(-95,-72),(-22,-142),(60,-195),(150,-258)), line=True),
    f('road', m((-135,258),(-20,165),(90,92),(180,30),(258,-25)), name='Aigburth Road', src=ESRI + "'Aigburth Road'", line=True),
    f('road', m((15,145),(-40,85),(-110,12),(-165,-38),(-250,-150)), name='Riversdale Road', src=ESRI + "'Riversdale Road'", line=True),
    f('road', m((155,48),(80,-32),(15,-112),(-100,-230)), name='Beechwood Road', src=ESRI + "'Beechwood Road'", line=True)])
