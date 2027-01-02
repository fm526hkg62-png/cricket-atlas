GROUND = dict(half=130, field='present', ring_note='The line follows the worn track round the south of the field and the hedge and fences on the other sides. No rope is out.',
  fine=True,   # the shaded heights were looked at: they show edges finer than 30 m that the aerial shows too
  square=m((-29,-5),(37,-6),(39,-33),(-27,-35)), bearing=174.0, within=2,
  note='The worn strips of the square can be seen. ' + MID,
  ends=[],
  ring=m((-63,24),(-44,28),(-11,35),(22,43),(52,52),(59,44),(61,24),(62,0),(62,-35),(57,-51),(47,-64),(31,-72),(13,-76),(-7,-79),(-22,-79),(-32,-73),(-38,-64),(-46,-54),(-52,-40),(-56,-20),(-59,-2),(-63,12)),
  features=[
    f('building', m((65,18),(106,18),(107,-20),(66,-20)), 9),
    f('building', m((-58,65),(-9,79),(-6,61),(-54,45)), 9),
    f('building', m((-4,79),(50,96),(57,74),(1,61)), 9),
    f('building', m((-98,40),(-72,50),(-70,35),(-96,27)), 6),
    f('building', m((-50,-69),(-41,-60),(-36,-66),(-45,-74)), 4),
    f('building', m((-43,-118),(-34,-116),(-30,-138),(-39,-140)), 5),
    f('sightscreen', m((0,-80),(9,-78),(9,-82),(0,-84)), 4),
    f('road', m((-260,40),(-190,55),(-100,78),(0,104),(100,125),(200,150),(258,165)), name='Green Lane', src=ESRI + "'Green Lane'", line=True),
    f('road', m((-118,60),(-103,20),(-95,-30),(-80,-100),(-65,-180),(-52,-245)), name='Ridley Avenue', src=ESRI + "'Ridley Avenue'", line=True),
    f('road', m((132,135),(145,60),(165,5),(205,-60),(195,-110),(180,-160)), name='Stanhope Grove', src=ESRI + "'Stanhope Grove'", line=True),
    f('road', m((-5,-255),(40,-225),(110,-200),(190,-172)), name='Ullswater Avenue', src=ESRI + "'Ullswater Avenue'", line=True),
    f('other', m((-28,-85),(38,-85),(66,-175),(-10,-208)))])
