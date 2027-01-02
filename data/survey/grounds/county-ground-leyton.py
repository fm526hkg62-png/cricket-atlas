GROUND = dict(half=130, field='present', ring_note='The line follows a boundary marked in the grass; where it fades on the west it follows the edge of the grass.',
  fine=True,   # the shaded heights were looked at: they show edges finer than 30 m that the aerial shows too
  square=m((-10,28),(2,36),(22,12),(8,-4)), bearing=48.0, within=2,
  note='The strips of the square can be seen, and a strip of matting beside them. ' + MID, ends=[],
  ring=m((5,84),(22,79),(40,68),(58,47),(67,25),(65,10),(60,0),(45,-20),(30,-40),(20,-60),(10,-70),(-2,-64),(-18,-50),(-35,-32),(-50,-14),(-56,0),(-58,20),(-54,45),(-45,60),(-30,74),(-12,82)),
  features=[
    f('pavilion', m((-68,-24),(-60,-20),(-36,-42),(-44,-50),(-60,-42)), 9, 'The pavilion', OS10 + "'Pav'"),
    f('building', m((-46,-52),(-38,-50),(-14,-72),(-22,-80),(-34,-70),(-44,-58)), 6),
    f('building', m((-112,24),(-76,52),(-60,38),(-62,10),(-84,-8),(-98,0)), 9),
    f('building', m((-16,-90),(-8,-86),(0,-96),(-8,-102)), 5),
    f('trees', m((118,58),(85,15),(55,-25),(38,-55),(22,-85)), 18, line=True),
    f('trees', m((4,-82),(18,-78),(30,-100),(15,-108),(4,-95)), 18),
    f('other', m((75,110),(82,114),(102,96),(94,90))),
    f('road', m((-235,-75),(-150,-10),(-60,85),(0,140),(70,165),(165,172)), name='Brewster Road', src=ESRI + "'Brewster Road'", line=True),
    f('road', m((-130,15),(-60,-55),(20,-130)), name='Crawley Road', src=ESRI + "'Crawley Road'", line=True),
    f('road', m((0,-240),(35,-125),(60,-50),(130,45),(160,120),(178,250)), name='High Road Leyton', src=ESRI + "'High Road Leyton'", line=True)])
