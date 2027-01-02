AGRI = 'Department of Agriculture, Land Reform and Rural Development'
GROUND = dict(half=110, field='altered', field_note='Offices of the Department of Agriculture stand on the eastern part of the old field, and the strip of grass that is left is marked for football.',
  pitch_note='Most of the field is built over, and no plan, photograph or names of the ends that would fix the pitch have been found.',
  features=[
    f('building', m((23,-30),(25,40),(88,47),(91,31),(50,22),(52,8),(93,13),(95,-4),(55,-12),(55,-27),(96,-22),(98,-40),(60,-45),(60,-60),(98,-58),(102,-75),(92,-105),(75,-185),(45,-190),(0,-145),(36,-102),(27,-85),(30,-70),(40,-62),(34,-45)), 20, AGRI, OSM + "'" + AGRI + " (DALRRD)'"),
    f('building', m((-60,37),(-27,43),(-22,4),(-53,-3)), 9),
    f('building', m((31,92),(52,91),(52,79),(47,76),(31,82)), 5),
    f('trees', m((130,120),(140,40),(130,-60),(95,-130),(55,-185)), 18, line=True),
    f('road', m((-45,190),(-65,80),(-62,-60),(-35,-130),(45,-240)), name='Lilian Ngoyi Street', src=ESRI + "'Lilian Ngoyi St'", line=True),
    f('road', m((235,170),(165,50),(165,-60),(120,-170),(70,-300)), name='Nelson Mandela Drive', src=ESRI + "'Nelson Mandela Dr'", line=True),
    f('other', m((-15,-48),(-17,37),(0,42),(15,38),(20,0),(20,-45),(5,-57)))])
