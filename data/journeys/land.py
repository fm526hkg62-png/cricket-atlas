"""land.py [ports]   where the sea lanes of ocean.py touch site/data/land.geojson: harbours, canals and rivers should be all of it"""
import sys,json; sys.path.insert(0,'/home/user/cricket-atlas/data/journeys'); sys.dont_write_bytecode=True
import ocean; from build import curve
land=json.load(open('/home/user/cricket-atlas/site/data/land.geojson')); P=[]
for f in land['features']:
    g=f['geometry']
    for p in (g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]):
        r=p[0]; P.append((min(c[0] for c in r),max(c[0] for c in r),min(c[1] for c in r),max(c[1] for c in r),r))
def on(x,y):
    x=(x+180)%360-180
    for a,b,c,d,r in P:
        if a<=x<=b and c<=y<=d:
            i=False;j=len(r)-1
            for k in range(len(r)):
                if (r[k][1]>y)!=(r[j][1]>y) and x<(r[j][0]-r[k][0])*(y-r[k][1])/(r[j][1]-r[k][1])+r[k][0]: i=not i
                j=k
            if i: return True
    return False
for a,b,p in ocean.LANES:
    if sys.argv[1:] and not any(w in(a,b) for w in sys.argv[1:]): continue
    q=curve(ocean.lane(a,b),90); h=[]
    for u,v in zip(q,q[1:]):
        n=max(2,int(max(abs(u[0]-v[0]),abs(u[1]-v[1]))/.03))
        h+=[(round(u[0]+(v[0]-u[0])*t/n,2),round(u[1]+(v[1]-u[1])*t/n,2)) for t in range(n) if on(u[0]+(v[0]-u[0])*t/n,u[1]+(v[1]-u[1])*t/n)]
    print(a,'-',b,len(h),h[:3],h[-2:])
