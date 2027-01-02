# OpenStreetMap labels it 'Kimberley Stadium' today.
GROUND = dict(half=110, field='altered', field_note='An athletics track has been laid round the field, which is marked for rugby and football today.',
  ring_note='The track covers the edge of the old field, so no boundary is drawn.',
  pitch_note='No cricket square can be seen inside the track, and no source found says how the pitch lay.',
  features=[
    f('building', m((-65,85),(-50,85),(-70,-35),(-86,-35)), 9),
    f('building', m((-98,-35),(-76,-40),(-88,-87),(-108,-82)), 9),
    f('building', m((-66,101),(-59,100),(-61,80),(-67,82)), 5),
    f('building', m((-45,175),(-30,175),(-45,103),(-60,105)), 9),
    f('bank', m((82,30),(72,-25),(62,-60),(40,-85),(5,-102),(-30,-102),(-55,-85),(-68,-62)), 2, line=True),
    f('floodlight', m((-27,79)), 25),
    f('building', m((85,-32),(95,-32),(88,-55),(80,-53)), 5),
    f('building', m((75,-56),(87,-60),(83,-73),(72,-71)), 5),
    f('trees', m((95,40),(115,40),(112,-15),(95,-10)), 18),
    f('other', m((170,160),(230,170),(285,140),(300,80),(290,0),(250,-45),(185,-42),(152,0),(160,90))),
    f('road', m((-80,300),(-100,190),(-135,0),(-188,-280)), name='Kenilworth Road', src=ESRI + "'Kenilworth Rd'", line=True)])
