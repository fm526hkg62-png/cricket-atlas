GROUND = dict(half=130, field='present', ring_note='The line follows the edge of the closer mown grass. No rope is out.',
  square=m((-10,9),(10,14),(16,-9),(-3,-15)), bearing=163.0, within=3,
  note='The mown strips of the square can be seen; it was laid in 2009, and no source found shows that it lies as the old one did. ' + MID, ends=[],
  ring=m((-20,58),(0,61),(20,61),(40,57),(54,48),(66,34),(78,20),(81,2),(77,-14),(64,-28),(45,-44),(25,-57),(5,-60),(-15,-55),(-30,-45),(-45,-30),(-54,-10),(-57,10),(-54,30),(-42,46)),
  features=[
    f('pavilion', m((62,51),(68,55),(78,38),(72,33)), 5, 'The pavilion', W + 'Sheffield_Park_cricket_ground'),
    f('trees', m((-62,45),(-40,62),(0,74),(40,80),(80,60),(95,40),(100,-20),(70,-35),(45,-60),(20,-80),(40,-120),(125,-100),(130,125),(-60,125),(-90,95),(-95,30)), 18),
    f('trees', m((-60,-62),(-35,-64),(5,-64),(12,-75),(-10,-95),(-50,-85)), 18),
    f('trees', m((-80,25),(-65,22),(-70,10),(-82,14)), 9),
    f('trees', m((-88,-10),(-80,-10),(-78,-28),(-86,-25)), 9),
    f('trees', m((-82,-48),(-72,-48),(-70,-64),(-80,-62)), 9),
    f('water', m((-258,15),(-240,-20),(-215,0),(-150,30),(-105,75),(-78,118),(5,160),(60,190),(75,255),(55,258),(45,200),(0,175),(-60,165),(-130,120),(-200,90),(-258,60)), name='Upper Womans Way Pond', src=OS10 + "'Upper Womans Way Pond'"),
    f('other', m((60,-130)), name='East Park', src=OS10 + "'East Park'"),
    f('road', m((80,30),(88,10),(80,-25)), line=True)])
