KIM = 'https://www.kimberley.org.za/today-in-kimberleys-history-08-april/'
GROUND = dict(half=110, field='lost', field_note='The Karen Muir swimming pool and a parade ground cover the field today.',
  pitch_note='The field is built over, and no plan, photograph or names of the ends that would fix the pitch have been found.',
  features=[
    f('water', m((18,10),(69,9),(69,-16),(18,-15)), name='Karen Muir swimming pool', src=KIM),
    f('building', m((-13,32),(-4,32),(0,10),(0,-17),(-14,-16)), 5),
    f('building', m((21,20),(75,20),(75,12),(21,12)), 5),
    f('building', m((18,-39),(25,-33),(37,-33),(37,-39),(73,-40),(84,-34),(84,-44),(90,-48),(84,-59),(73,-58),(73,-50),(35,-49),(35,-57),(18,-49)), 5),
    f('other', m((-80,38),(-25,38),(-30,-25),(-65,-25),(-92,-10)), name='The parade ground', src=KIM),
    f('trees', m((-22,28),(-28,8),(-28,-15)), 18, line=True),
    f('road', m((-300,78),(-180,86),(0,72),(300,48)), name='Regiment Way', src=ESRI + "'Regiment Way'", line=True),
    f('railway', m((-100,300),(0,185),(100,135),(220,92),(300,75)), line=True)])
