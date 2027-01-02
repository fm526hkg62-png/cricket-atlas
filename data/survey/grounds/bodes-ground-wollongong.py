GROUND = dict(half=130, field='lost', field_note='Houses and their streets cover the ground today, and its exact place is not known.',
  pitch_note='The field is built over, and no plan, photograph or names of the ends that would fix the pitch have been found.',
  features=[
    f('building', m((60,61),(95,55),(97,52),(112,40),(104,10),(55,28),(58,40)), 9), f('building', m((-88,-37),(-72,-20),(-60,-43),(-80,-54)), 5), f('building', m((-85,-90),(-60,-87),(-55,-107),(-82,-112)), 9),
    f('building', m((-15,79),(-2,100),(10,105),(10,92),(-5,73)), 5), f('building', m((3,0),(15,-3),(8,-28),(-3,-25)), 9), f('building', m((81,228),(95,224),(140,211),(139,187),(150,173),(148,145),(78,165),(63,179),(72,216)), 9),
    f('trees', m((105,-15),(95,-60),(70,-85),(20,-105),(-10,-110)), 18, line=True), f('trees', m((20,72),(60,55)), 8, line=True), f('trees', m((-90,100),(-70,75),(-45,92)), 18, line=True),
    f('road', m((-106,8),(-40,31),(80,-10),(88,-30)), name='Exeter Avenue', src=ESRI + "'Exeter Ave'", line=True), f('road', m((88,-30),(55,-90),(-102,-80)), name='Achilles Avenue', src=ESRI + "'Achilles Ave'", line=True),
    f('road', m((-106,110),(-40,132),(20,112)), name='Ajax Avenue', src=ESRI + "'Ajax Ave'", line=True), f('road', m((20,112),(50,170),(95,328)), name='Montague Street', src=ESRI + "'Montague St'", line=True),
    f('road', m((-170,328),(-112,125),(-110,-10),(-70,-235),(-70,-328)), name='Flinders Street', src=ESRI + "'Flinders St Princes Hwy'", line=True),
    f('railway', m((-155,300),(-205,20),(-260,-328)), line=True), f('other', m((-208,-28)), name='North Wollongong station', src=OSM + "'North Wollongong'"), f('other', m((-63,-130)), name='North Wollongong Hotel', src=OSM + "'North Wollongong Hotel'"),
    f('water', m((95,-85),(135,-10),(172,70),(162,200),(155,328)), name='Fairy Creek', src=OSM + "'Fairy Creek'", line=True)])
