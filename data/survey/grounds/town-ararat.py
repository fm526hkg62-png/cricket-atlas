GROUND = dict(level=18, half=130, field='lost', field_note='The old cricket reserve is rough ground with trees now, and its eastern half has been dug over.',
  pitch_note='No trace of a pitch is left, and no plan, photograph or names of the ends that would fix it have been found.',
  features=[
    f('building', px((135,1190),(210,1170),(560,1220),(800,1270),(800,1340),(560,1330),(470,1440),(140,1400),(150,1340),(400,1320),(200,1270)), 9, 'Ararat District Hospital', ESRI + "'Ararat District Hospital'"),
    f('building', px((180,15),(300,15),(300,85),(180,85)), 5), f('building', px((635,70),(725,70),(725,130),(635,130)), 5), f('building', px((1150,100),(1215,120),(1200,230),(1130,225)), 5), f('building', px((1215,120),(1290,140),(1285,240),(1215,235)), 5),
    f('trees', px((180,400),(130,620),(100,830)), 18, line=True), f('trees', px((360,620)), 18), f('trees', px((690,520)), 18), f('trees', px((660,690)), 18), f('trees', px((540,820)), 18), f('trees', px((620,920)), 8), f('trees', px((890,480)), 8), f('trees', px((1100,500)), 18), f('trees', px((370,1070)), 18), f('trees', px((1400,1310)), 18),
    f('road', m((-328,130),(-135,102),(0,83),(328,38)), name='McNeill Street', src=ESRI + "'McNeill St'", line=True), f('road', m((-328,0),(-145,-22),(-70,-58),(20,-65),(60,-95),(110,-145),(175,-165),(328,-180)), name='Lowe Street', src=ESRI + "'Lowe St'", line=True),
    f('road', m((275,328),(238,265),(175,-250)), name='Queen Street', src=ESRI + "'Queen St'", line=True), f('road', m((-125,165),(-145,-22),(-175,-240)), name='Basham Street', src=ESRI + "'Basham St'", line=True)])
