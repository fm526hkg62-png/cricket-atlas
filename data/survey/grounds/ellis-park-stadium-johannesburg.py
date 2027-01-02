GROUND = dict(half=110, field='lost', field_note='The old Ellis Park was pulled down in 1979. A rugby and football stadium stands on the site.',
  pitch_note='The old ground is built over, and no plan, photograph or names of the ends that would fix the pitch have been found.',
  features=[
    f('other', m((-52,60),(-10,64),(35,60),(43,30),(44,0),(40,-40),(36,-64),(-10,-69),(-48,-66),(-56,-20),(-55,20)), name=''),
    f('building', m((-65,118),(-60,100),(0,107),(62,100),(66,120),(0,131)), 30),
    f('building', m((-95,90),(-78,102),(-62,88),(-75,40),(-72,0),(-66,-60),(-85,-80),(-96,-45),(-100,0),(-98,45)), 30),
    f('building', m((63,88),(72,100),(82,103),(96,50),(97,0),(90,-50),(80,-78),(70,-72),(62,-58),(73,0),(72,50)), 30),
    f('building', m((-68,-84),(-66,-72),(40,-78),(60,-80),(62,-88),(30,-95),(-30,-95)), 30),
    f('water', m((160,47),(212,47),(212,12),(160,12))),
    f('railway', m((-300,-45),(-240,-84),(-180,-150),(-108,-240),(-78,-300)), line=True),
    f('other', m((-186,-150)), name='Ellis Park Station', src=ESRI + "'Metrorail-Ellis Park'"),
    f('road', m((-108,114),(48,109),(114,90),(144,12),(138,-84)), name='North Park Lane', src=ESRI + "'North Park Ln'", line=True),
    f('road', m((-99,114),(-138,48),(-171,-84),(-120,-159)), name='Staib Street', src=ESRI + "'Staib St'", line=True)])
