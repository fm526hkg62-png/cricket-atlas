GROUND = dict(pin=(77.9766, 30.3308), half=110, level=18, field='altered', field_note='The field is used for several sports today, and no cricket square can be seen on it.',
  ring_note='The grass runs up to the trees on every side, and no edge of a cricket field can be made out on it, so no boundary is drawn.',
  pitch_note='No cricket square can be seen on the field, and no source found says how the pitch lay.',
  features=[
    f('building', m((-87,79),(-68,80),(-82,40),(-93,15),(-108,18),(-105,40)), 9),
    f('building', m((-110,15),(-95,13),(-103,-12),(-115,-12)), 6),
    f('trees', m((-65,95),(-20,104),(40,100),(70,82),(92,60),(100,30),(112,30),(110,112),(-65,112)), 18),
    f('trees', m((85,-25),(108,-30),(112,-70),(75,-62)), 18),
    f('trees', m((-112,-20),(-98,-30),(-82,-60),(-62,-82),(-35,-98),(-50,-112),(-112,-112)), 18),
    f('building', m((52,160),(85,165),(98,140),(62,125)), 9),
    f('other', m((-235,20),(-180,50),(-160,30),(-115,-60),(-130,-100),(-175,-65))),
    f('other', m((-100,-160),(-60,-135),(-35,-170),(-80,-195))),
    f('water', m((-300,222),(-240,290),(-140,300),(-136,270),(-186,210),(-250,220)), name='Diamond Lake', src=ESRI + "'Diamond Lake'"),
    f('road', m((290,220),(220,60),(112,-88),(-12,-180)), line=True)])
