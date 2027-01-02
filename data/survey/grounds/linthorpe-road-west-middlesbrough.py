GROUND = dict(half=130, field='lost', field_note='Terraced streets cover the cricket field today.',
  pitch_note='The field is built over, and no plan, photograph or names of the ends that would fix the pitch have been found.',
  features=[
    f('building', m((5,25),(37,21),(16,-92),(-10,-92))),
    f('building', m((45,12),(78,8),(53,-112),(28,-108))),
    f('building', m((-33,70),(-3,66),(-28,-82),(-58,-68))),
    f('building', m((8,60),(42,64),(46,44),(12,36))),
    f('road', m((35,-215),(53,-147),(70,-55),(85,5),(98,70),(115,150),(140,255)), name='Linthorpe Road', src=ESRI + "'Linthorpe Road'", line=True),
    f('road', m((-150,105),(-90,92),(-25,80),(55,62),(95,55)), name='Clifton Street', src=ESRI + "'Clifton Street'", line=True),
    f('road', m((35,250),(18,140),(2,40),(-14,-50),(-25,-110)), name='Portman Street', src=ESRI + "'Portman Street'", line=True),
    f('road', m((48,32),(30,-50),(15,-118)), name='Tennyson Street', src=ESRI + "'Tennyson Street'", line=True),
    f('road', m((-255,42),(-173,0),(-93,-52),(-13,-105),(45,-140)), name='Gresham Road', src=ESRI + "'Gresham Road'", line=True),
    f('other', m((-165,-130),(-100,-150),(0,-190),(25,-215),(10,-255),(-190,-255)), name='Ayresome Gardens', src=ESRI + "'Ayresome Gardens'"),
    f('building', m((180,85),(235,80),(235,20),(168,22)), 9)])
