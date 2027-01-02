GROUND = dict(half=130, field='present', ring_note='The line follows the low fence round the field, the edge of the wood in the south and the front of the pavilion.',
  fine=True,   # the shaded heights were looked at: they show edges finer than 30 m that the aerial shows too
  square=m((-38,7),(14,8),(14,-17),(-37,-17)), bearing=178.0, within=2,
  note='The worn strips of the square can be seen. ' + MID,
  ends=[],
  ring=m((-21,70),(-6,71),(6,66),(17,58),(28,48),(38,36),(47,21),(56,8),(62,-6),(63,-20),(60,-36),(46,-52),(30,-58),(12,-62),(-10,-65),(-32,-66),(-40,-58),(-47,-49),(-55,-42),(-62,-33),(-69,-25),(-72,-15),(-70,-2),(-68,14),(-65,25),(-62,37),(-53,48),(-43,59),(-33,66)),
  features=[
    f('pavilion', m((-78,-40),(-68,-36),(-55,-53),(-67,-60),(-77,-47)), 9, 'The pavilion', OS10 + "'Pav'"),
    f('other', m((-52,-50),(-40,-63),(-52,-68),(-61,-59))),
    f('other', m((60,90),(82,108),(108,108),(105,92),(80,72),(62,76)), name='Wellington Rocks', src=W + 'Royal_Tunbridge_Wells'),
    f('trees', m((63,-8),(75,-8),(92,-30),(88,-48),(70,-45),(63,-30)), 18),
    f('trees', m((-130,-130),(-85,-60),(-60,-65),(-45,-70),(-10,-70),(20,-65),(45,-58),(60,-42),(90,-50),(130,-35),(220,-60),(230,-180),(60,-220),(-120,-210)), 18),
    f('trees', m((-130,50),(-95,48),(-95,0),(-85,-35),(-85,-60),(-130,-100),(-190,-30)), 18),
    f('trees', m((-60,120),(-62,80),(-30,82),(20,85),(40,90),(60,110),(55,135),(0,140)), 18),
    f('trees', m((112,105),(135,150),(220,120),(225,50),(130,40),(112,70)), 18),
    f('road', m((-65,110),(-65,50),(-75,-5),(-83,-60),(-90,-165)), name='Fir Tree Road', src=ESRI + "'Fir Tree Road'", line=True),
    f('road', m((-258,105),(-150,120),(-60,130),(0,160),(60,205),(115,255)), name='Bishops Down', src=ESRI + "'Bishops Down'", line=True),
    f('road', m((-258,-55),(-180,-115),(-80,-172),(0,-215),(75,-258)), name='Major Yorks Road', src=ESRI + "'Major Yorks Road'", line=True),
    f('building', m((-85,160),(-85,210),(-50,210),(-45,170),(-15,165),(-20,148),(-50,145)), 9, 'The Wellington Hotel', OS10 + "'Wellington Hotel'")])
