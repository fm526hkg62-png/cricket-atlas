GROUND = dict(half=130, field='altered', field_note='The ground is laid out for athletics and football today, and no cricket square can be seen.',
  pitch_note='Only the lines for athletics and football can be seen inside the running track, so no cricket pitch is drawn.',
  features=[
    f('building', m((49,30),(73,31),(73,-1),(49,-1)), 9),
    f('building', m((-55,27),(-46,27),(-46,17),(-55,17)), 4),
    f('trees', m((-95,108),(-60,105),(-65,20),(-62,-60),(-100,-70),(-105,0)), 18),
    f('hedge', m((-62,-68),(-30,-76),(38,-77),(48,-50),(60,-20)), 2, line=True),
    f('trees', m((78,40),(100,90),(130,150),(160,120),(130,60),(95,40)), 18),
    f('building', m((95,-25),(118,30),(175,15),(165,-35),(150,-45),(135,-25)), 9),
    f('building', m((130,-95),(140,-62),(185,-70),(180,-110)), 9),
    f('road', m((212,255),(160,160),(110,90),(80,20),(50,-60),(30,-120),(0,-200),(-15,-255)), name="Tommy Taylor's Lane", src=ESRI + "'Tommy Taylors Lane'", line=True),
    f('road', m((-160,150),(-80,125),(0,118),(50,118),(100,155),(135,150)), name='Prince Regent Avenue', src=ESRI + "'Prince Regent Avenue'", line=True),
    f('building', m((-75,-85),(-40,-88),(-40,-115),(-75,-112)), 9),
    f('building', m((-35,-85),(0,-85),(0,-105),(-35,-105)), 9)])
