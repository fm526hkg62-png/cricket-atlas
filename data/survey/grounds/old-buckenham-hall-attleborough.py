GROUND = dict(half=130, field='present', ring_note='The line follows the fence, the trees and the front of the pavilion that close the field in; in the south it stops short of the nets and the pitch covers. No rope is out.',
  fine=True,   # the shaded heights were looked at: they show edges finer than 30 m that the aerial shows too
  square=m((-32,17),(16,16),(15,-9),(-31,-9)), bearing=2.5, within=2,
  note='The worn strips of the square can be seen. ' + MID,
  ends=[],
  ring=m((-58,70),(-45,67),(-30,68),(-15,72),(0,73),(15,73),(30,75),(43,72),(49,62),(51,50),(50,38),(50,27),(54,15),(55,2),(54,-12),(51,-24),(45,-36),(36,-44),(24,-49),(10,-51),(-5,-51),(-18,-47),(-28,-42),(-38,-33),(-48,-22),(-57,-13),(-63,-4),(-63,12),(-62,30),(-61,48),(-60,62)),
  features=[
    f('pavilion', m((57,15),(67,15),(68,-9),(57,-9)), 6, 'The pavilion', OSM + "'Old Buckenham Cricket Club Pavilion'"),
    f('trees', m((-75,65),(-67,65),(-68,0),(-66,-10),(-72,-15),(-85,10),(-85,50)), 18),
    f('trees', m((-62,-14),(-40,-34),(-20,-55),(-5,-62),(-10,-72),(-40,-60),(-60,-35),(-72,-20)), 18),
    f('trees', m((46,85),(54,60),(53,35),(56,24),(70,30),(100,35),(140,40),(160,80),(130,140),(80,180),(0,210),(-60,225),(-65,110),(-10,95)), 18, 'The Dell', OS10 + "'The Dell'"),
    f('trees', m((70,-5),(72,-15),(62,-20),(60,-60),(75,-90),(65,-120),(90,-180),(160,-200),(190,-60),(150,-5),(100,0)), 18),
    f('trees', m((0,-72),(60,-125),(70,-180),(0,-220),(-80,-200),(-120,-130),(-60,-112),(-25,-100)), 18, 'Nuttery Plantation', OS10 + "'Nuttery Plantation'"),
    f('building', m((-98,-28),(-90,-22),(-81,-38),(-88,-44)), 4),
    f('building', m((-182,160),(-143,155),(-143,138),(-182,142)), 6),
    f('other', m((-195,215)), name='Lodge Farm', src=OS10 + "'Lodge Farm'")])
