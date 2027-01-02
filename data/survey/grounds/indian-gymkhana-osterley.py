GROUND = dict(half=130, field='present', ring_note='The line follows the hedges and trees round the field; no rope or painted line is out.',
  fine=True,   # the shaded heights were looked at: they show edges finer than 30 m that the aerial shows too
  square=m((-22,18),(15,30),(23,6),(-15,-5)), bearing=165.0, within=3,
  note='The strips of the square can be seen. ' + MID,
  ends=[],
  ring=m((-26,74),(-10,79),(8,86),(30,88),(50,89),(65,87),(69,70),(66,50),(70,35),(75,15),(80,-10),(85,-35),(91,-55),(88,-64),(70,-70),(48,-75),(25,-77),(5,-80),(-13,-80),(-22,-64),(-28,-48),(-42,-52),(-58,-58),(-66,-45),(-72,-22),(-79,0),(-87,20),(-90,31),(-74,37),(-60,42),(-54,55),(-42,67)),
  features=[
    f('building', m((82,92),(93,103),(104,98),(125,82),(112,61),(86,76)), 9),
    f('building', m((76,58),(81,63),(87,59),(85,53),(78,53)), 4),
    f('trees', m((66,58),(74,35),(82,5),(92,-30),(100,-52)), 8, line=True),
    f('trees', m((-38,95),(0,92),(40,98),(78,104)), 18, line=True),
    f('trees', m((-62,-62),(-45,-52),(-30,-46),(-24,-60),(-16,-82),(-40,-72)), 8),
    f('trees', m((-15,-88),(20,-82),(50,-84),(80,-76),(95,-68)), 18, line=True),
    f('trees', m((-95,35),(-88,8),(-78,-20),(-68,-52)), 8, line=True),
    f('building', m((-112,-22),(-103,-4),(-87,-20),(-96,-35)), 9),
    f('building', m((-115,-60),(-104,-40),(-91,-55),(-105,-74)), 9),
    f('railway', m((-95,175),(-140,130),(-165,60),(-175,-30),(-175,-250)), line=True),
    f('other', m((-72,178)), name='Osterley station', src=ESRI + "'Underground Osterley'"),
    f('road', m((-260,122),(-100,160),(0,193),(200,250)), name='Great West Road', src=ESRI + "'Great West Road'", line=True)])
