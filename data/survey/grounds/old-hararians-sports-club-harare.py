GROUND = dict(half=110, field='present', ring_note='The grass joins a second cricket field on the east without a clear line, so no boundary is drawn.',
  square=m((-46,6),(-27,11),(-24,-17),(-42,-16)), bearing=168, within=3,
  note='Pale strips and worn ends can be seen on the western of the two fields that share the grass. ' + MID, ends=[],
  features=[
    f('building', m((-17,104),(3,98),(0,82),(-13,78),(-8,73),(15,63),(20,82),(25,100),(10,108)), 9),
    f('building', m((26,39),(31,41),(33,32),(28,30)), 5),
    f('building', m((-89,58),(-74,62),(-75,66),(-60,69),(-60,65),(-75,60),(-88,55)), 5),
    f('sightscreen', m((-102,-1),(-106,-20),(-104,-35)), 4, line=True),
    f('trees', m((-35,110),(-20,100),(-22,82),(-12,72),(-18,60),(-30,64),(-38,80)), 18),
    f('trees', m((20,75),(35,90),(38,82),(25,60)), 18),
    f('other', m((92,42),(105,40),(112,20),(99,15))),
    f('trees', m((-60,-75),(-25,-72),(5,-65),(40,-55),(68,-52),(95,-42)), 8, line=True),
    f('road', m((-300,-12),(-132,-60),(-30,-96),(24,-96),(222,-48)), name='Colenbrander Road', src=ESRI + "'Colenbrander Road'", line=True),
    f('road', m((132,300),(156,240),(198,66),(246,-102),(294,-300)), name='Drummond Chaplin Street', src=ESRI + "'Drummond Chaplin Street'", line=True)])
