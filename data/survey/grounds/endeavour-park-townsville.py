GROUND = dict(half=130, field='present', fine=True, 
  ring_note='The park has three cricket fields, and the one drawn is the most likely of them, not a certain one. No rope or fence can be seen. The line follows the outer edge of the mowing.',
  square=px((747,660),(827,682),(800,821),(720,816)), bearing=11, within=4,
  note='The worn strips of the square can be seen; the line follows their long sides. ' + MID, ends=[],
  ring=m((0.9,61.5),(14.7,59.8),(27.7,55.1),(39.9,46.8),(49.4,35.5),(55.5,22.5),(58.6,8.7),(58.9,-5.2),(56.3,-19.1),(51.1,-32.9),(43.3,-45.1),(32.9,-55.5),(20.8,-62.4),(6.9,-65.9),(-6.9,-65.9),(-20.8,-61.5),(-32.9,-53.7),(-43.3,-43.3),(-50.3,-31.2),(-55.1,-17.3),(-56.9,-3.5),(-55.8,10.4),(-52.0,24.3),(-45.1,36.4),(-35.5,47.7),(-24.3,56.3),(-12.1,60.3)),
  features=[
    f('building', px((728,246),(905,250),(905,341),(728,338)), 9),
    f('building', px((468,135),(565,145),(560,188),(468,185)), 5),
    f('trees', px((400,110),(520,90),(590,160),(680,180)), 8, line=True),
    f('trees', px((350,960),(370,1060),(455,1095)), 8, line=True),
    f('trees', px((550,1165),(620,1195),(720,1210)), 8, line=True),
    f('road', m((-55,330),(-62,180),(-82,0),(-85,-45),(-70,-85),(-38,-120)), name='Murray Lyons Crescent', src=ESRI + "'Murray Lyons Cres'", line=True),
    f('road', m((-330,-320),(-150,-210),(-30,-138),(20,-100),(120,-15),(220,65)), name='Mervyn Crossman Drive', src=ESRI + "'Mervyn Crossman Dr'", line=True),
    f('road', m((20,330),(100,220),(200,110),(240,70),(330,-30)), name='Stuart Drive', src=ESRI + "'Stuart Dr'", line=True)])
