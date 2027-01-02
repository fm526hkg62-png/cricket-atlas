GROUND = dict(half=110, field='altered', field_note='The pin is on an open field of mown grass with football goals, closed in by trees.',
  ring_note='The grass is a square plot between trees, with no edge of a cricket field, so no boundary is drawn.',
  pitch_note='No cricket square can be seen on the field, and no source found says how the pitch lay.',
  features=[
    f('trees', m((-80,45),(-70,35),(-68,0),(-72,-40),(-70,-60),(-88,-75),(-88,30)), 18),
    f('trees', m((-50,-58),(-10,-55),(15,-50),(30,-38),(47,-33),(40,-50),(20,-70),(-45,-76)), 18),
    f('trees', m((23,38),(40,35),(42,18),(25,18)), 18),
    f('trees', m((32,-8),(48,2),(47,-22),(32,-20)), 8),
    f('trees', m((80,38),(98,30),(100,-60),(82,-68),(80,-20)), 18),
    f('trees', m((-55,62),(-45,95),(0,105),(60,100),(65,62),(45,55),(0,58),(-28,55)), 18),
    f('building', m((-75,-85),(-60,-75),(-43,-77),(-43,-88),(-15,-92),(-17,-105),(-30,-110),(-65,-112)), 9),
    f('building', m((35,165),(45,200),(68,200),(85,188),(122,188),(120,158),(80,155),(75,142),(58,145)), 9, name='Government House', src=OSM + "'Government House Pretoria'"),
    f('road', m((-60,60),(0,52),(95,48),(300,45)), line=True),
    f('other', m((426,-131)), name='Bryntirion Golf Course', src=OSM + "'Bryntirion Golf Course'")])
