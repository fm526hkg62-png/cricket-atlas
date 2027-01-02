GROUND = dict(level=18, half=130, field='present', ring_note='The line follows the fence, which runs straight on the west side; trees hide a stretch of it on the east.',
  square=px((766,685),(864,700),(850,865),(750,850)), bearing=9, within=4, note='The dry square can be seen; the line follows its long sides. ' + MID, ends=[],
  ring=m((-41.0,66.0),(-28.0,61.5),(-12.0,60.0),(0.0,63.5),(12.0,64.5),(24.0,63.0),(34.0,59.0),(44.0,53.0),(53.0,46.5),(60.0,39.5),(66.0,31.0),(70.5,21.0),(73.0,11.0),(73.0,0.0),(72.0,-12.0),(70.0,-25.0),(66.0,-37.0),(58.0,-47.0),(48.0,-55.0),(38.0,-61.0),(25.0,-66.5),(10.0,-69.5),(-4.0,-69.0),(-20.0,-64.0),(-34.0,-54.0),(-48.0,-42.0),(-58.0,-38.0),(-71.0,-35.5),(-66.0,-17.0),(-60.5,4.0),(-54.0,26.0),(-48.0,45.0)),
  features=[
    f('building', px((345,595),(400,600),(375,690),(340,680)), 5), f('building', px((330,710),(362,715),(355,790),(322,785)), 4), f('building', px((300,790),(325,790),(320,835),(298,830)), 4), f('building', px((0,685),(78,690),(60,830),(0,805)), 5), f('building', px((980,1315),(1080,1320),(1055,1480),(985,1475)), 5),
    f('trees', px((300,290),(370,230),(540,240),(680,250)), 18, line=True), f('trees', px((660,360)), 18), f('trees', px((810,300)), 18), f('trees', px((1055,455)), 18), f('trees', px((1205,660),(1200,960)), 8, line=True), f('trees', px((1145,1045)), 18), f('trees', px((1040,1170)), 18), f('trees', px((820,1230)), 18), f('trees', px((565,1140)), 18), f('trees', px((410,1030)), 18), f('trees', px((420,500)), 8),
    f('floodlight', px((1143,592)), 20), f('floodlight', px((880,1180)), 20),
    f('road', m((-91,328),(-146,-30),(-190,-321)), name='Boundary Street', src=ESRI + "'Boundary'", line=True),
    f('road', m((-175,-193),(30,-225),(234,-259)), name='Dangar Road', src=ESRI + "'Dangar Rd'", line=True), f('road', m((-7,-88),(-29,-212)), name='Cameron Street', src=ESRI + "'Cameron St'", line=True),
    f('other', m((135,200)), name='Singleton Golf Club', src=ESRI + "'Singleton Golf Club'")])
