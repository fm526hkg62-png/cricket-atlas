GROUND = dict(half=110, field='altered', field_note='The field of the stadium is marked for football today.',
  ring_note='The roof covers the edge of the field, so no boundary is drawn.',
  pitch_note='Only the lines of a football pitch can be seen, and no source found says how the pitch for the one cricket international was laid.',
  features=[
    f('building', m((20,90),(0,75),(-20,58),(-38,38),(-50,15),(-60,-15),(-68,-45),(-70,-75),(-65,-100),(-55,-120),(-85,-150),(-120,-115),(-140,-70),(-145,-20),(-135,30),(-110,70),(-70,105),(-30,122),(25,125)), 30),
    f('building', m((45,90),(55,65),(60,35),(58,0),(50,-35),(40,-65),(20,-100),(0,-118),(-25,-130),(-20,-165),(25,-163),(70,-140),(105,-105),(125,-60),(132,-10),(125,40),(105,80),(75,108),(50,122),(40,110)), 30),
    f('railway', m((-175,300),(-185,180),(-235,-80),(-290,-300)), line=True),
    f('building', m((35,295),(98,295),(98,255),(35,255)), 9),
    f('building', m((-195,-185),(-165,-190),(-180,-250),(-205,-245)), 9),
    f('trees', m((100,175),(130,182),(190,170),(210,120),(195,85),(175,90),(150,120)), 8),
    f('other', m((172,310),(270,310),(262,215),(190,210))),
    f('other', m((-155,-290)), name="King's Park Sports Ground", src=ESRI + "'King's Park Sports Ground'"),
    f('road', m((285,300),(255,160),(210,50),(180,-65),(140,-145),(40,-260),(0,-300)), name='Masabalala Yengwa Avenue', src=ESRI + "'Masabalala Yengwa Ave'", line=True)])
