GROUND = dict(half=110, field='altered', field_note='The old field is rough grass, closed in by bushes and new houses.',
  ring_note='Bushes have grown in over the edge of the old field, so no boundary is drawn.',
  pitch_note='The old field is overgrown, and no plan, photograph or names of the ends that would fix the pitch have been found.',
  features=[
    f('other', m((-38,46),(0,48),(8,60),(24,61),(32,40),(38,20),(36,-5),(28,-30),(18,-45),(0,-50),(-28,-56),(-38,-48),(-40,0))),
    f('trees', m((-40,42),(-5,47),(6,60),(30,60),(38,75),(10,80),(-38,78),(-45,60)), 8),
    f('trees', m((-58,-60),(-42,-50),(-41,0),(-41,42),(-58,50)), 8),
    f('trees', m((30,-28),(44,-10),(46,-48),(25,-46)), 18),
    f('building', m((-155,60),(-62,58),(-60,0),(-60,-70),(-195,-70),(-195,60)), 5),
    f('building', m((-60,-78),(-36,-70),(-10,-65),(12,-60),(38,-55),(38,-63),(12,-70),(-12,-75),(-40,-82),(-58,-87)), 5),
    f('building', m((57,72),(98,68),(96,-10),(92,-45),(65,-45),(62,20)), 5),
    f('road', m((300,295),(150,170),(55,82),(50,40),(50,-60),(38,-78),(-40,-95),(-110,-105)), name='Melk Road', src=ESRI + "'Melk Rd'", line=True),
    f('road', m((-300,155),(-245,60),(-220,-20),(-205,-300)), name='Ferreira Street', src=ESRI + "'Ferreira St'", line=True)])
