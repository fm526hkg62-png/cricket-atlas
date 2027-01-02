GROUND = dict(half=110, level=18, field='altered', field_note='Football goals stand on the field today.',
  ring_note='The grass runs out to the trees without a clear line, so no boundary is drawn.',
  pitch_note='No cricket square can be seen on the field, and no source found says how the pitch lay.',
  features=[
    f('building', m((-92,-40),(-82,-32),(-62,-48),(-72,-60),(-84,-52)), 5),
    f('building', m((-48,-68),(-46,-66),(-26,-80),(-28,-82)), 5),
    f('trees', m((-35,82),(-5,88),(35,82),(35,72),(-35,73)), 18),
    f('trees', m((40,72),(60,75),(78,45),(100,20),(85,-10),(82,10),(65,40),(50,60)), 18),
    f('trees', m((-95,45),(-62,65),(-55,45),(-65,20),(-85,25)), 18),
    f('trees', m((68,-55),(85,-45),(90,-20),(80,-25),(65,-50)), 18),
    f('road', m((-198,300),(120,81),(300,-54)), name='Cathcart Road', src=ESRI + "'Cathcart Rd'", line=True),
    f('road', m((-207,279),(156,18),(300,-90)), name='Louis Botha Avenue', src=ESRI + "'Louis Botha Ave'", line=True),
    f('road', m((171,36),(156,18),(12,-180),(-36,-300)), name='Hertzog Street', src=ESRI + "'Hertzog St'", line=True)])
