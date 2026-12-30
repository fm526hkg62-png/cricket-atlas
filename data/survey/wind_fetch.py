"""Hourly wind, temperature, dew point, humidity and cloud from Open-Meteo's archive. Answers kept raw, nothing fetched twice.
usage: wind_fetch.py plan | fetch <cap>   (cap = weighted calls allowed today)"""
import csv,json,os,sys,time,math,datetime as dt,urllib.request,urllib.error,collections
import os as _o; R=_o.path.join(_o.path.dirname(_o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))),'site/data/'); C=os.environ.get('ATLAS_WEATHER','/home/user/w/wx')+'/'; os.makedirs(C,exist_ok=True)
PILOT="waca-ground-perth arundel-castle-arundel lords-london boland-park-paarl city-oval-pietermaritzburg melbourne-cricket-ground-melbourne eden-gardens-kolkata north-marine-road-ground-scarborough st-lawrence-ground-canterbury back-creek-ground-bendigo eastern-oval-ballarat pukekura-park-new-plymouth jarrett-park-montego-bay palam-a-stadium-delhi old-wanderers-johannesburg bramall-lane-sheffield".split()
TOURS=['england-in-south-africa-1995-96','england-in-west-indies-1929-30','england-in-australia-1932-33']
rd=lambda f:list(csv.DictReader(open(R+f,encoding='utf-8')))
G={g['id']:(float(g['lat']),float(g['lon'])) for g in rd('grounds.csv')}
games=[(m['id'],m['tour_id'],m['ground_id'],m['start_date'],m['end_date'] or m['start_date']) for m in rd('matches.csv')+rd('internationals.csv')]
games+=[(f"{t['tour_id']}-T{t['no']}",t['tour_id'],t['ground_id'],t['start_date'],t['end_date'] or t['start_date']) for t in rd('tests.csv')]
D=dt.date.fromisoformat
def tourgrounds():
    o=[]
    for t in TOURS:
        for g in sorted({x[2] for x in games if x[1]==t}):
            if g not in PILOT and g not in o: o.append(g)
    return o
def weight(a,b): return max(1,((D(b)-D(a)).days+1)/14)
def plan():
    # climate first: the 1995-96 tour, the surveyed grounds, the other tours. Every ground for itself: since 2017 the
    # answers come on a grid of some 9 km, finer than a quarter of a degree
    first=sorted({x[2] for x in games if x[1]==TOURS[0]}); P=[]
    for g in ['waca-ground-perth']+first+PILOT+tourgrounds():
        if (g,'2020-01-01','2024-12-31','clim') not in P: P.append((g,'2020-01-01','2024-12-31','clim'))
    P+= [(g,'2015-01-01','2019-12-31','clim') for g in ('waca-ground-perth','arundel-castle-arundel')]
    for g in PILOT:                         # match days, spells of 14 days at most
        ds=sorted({(D(a)+dt.timedelta(i)).isoformat() for _,_,h,a,b in games if h==g and b>='1940-01-01' for i in range((D(b)-D(a)).days+1)})
        ds=[d for d in ds if d>='1940-01-01' and d<=(dt.date.today()-dt.timedelta(2)).isoformat()]
        i=0
        while i<len(ds):
            j=i
            while j+1<len(ds) and (D(ds[j+1])-D(ds[i])).days<14: j+=1
            P.append((g,ds[i],ds[j],'day')); i=j+1
    return P
fn=lambda p:C+f'{p[0]}_{p[1]}_{p[2]}.json'
if __name__=='__main__':
    P=plan(); todo=[p for p in P if not os.path.exists(fn(p))]
    w=sum(weight(p[1],p[2]) for p in todo)
    k=collections.Counter(p[3] for p in todo)
    print('to do',len(todo),dict(k),'weighted',round(w))
    if sys.argv[1]=='plan':
        for p in todo[:45]: print(p)
        sys.exit()
    cap=float(sys.argv[2]); used=0; bad=0; hour=[]
    for p in todo:
        q=weight(p[1],p[2])
        if used+q>cap: print('cap reached',round(used)); break
        while sum(x for t,x in hour if t>time.time()-3600)+q>3900: time.sleep(20)          # 4,000 an hour at most
        la,lo=G[p[0]]
        u=f'https://archive-api.open-meteo.com/v1/archive?latitude={la}&longitude={lo}&start_date={p[1]}&end_date={p[2]}&hourly=wind_speed_10m,wind_direction_10m,temperature_2m,dew_point_2m,relative_humidity_2m,cloud_cover&timezone=auto'
        while True:
            try:
                r=json.load(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'ResearchFetcher/1.0'}),timeout=120))
                json.dump(r,open(fn(p),'w')); used+=q; bad=0; hour.append((time.time(),q)); break
            except urllib.error.HTTPError as e:
                m=e.read()[:200]; print(time.strftime('%T'),e.code,m,p,flush=True); bad+=1
                if b'aily' in m: sys.exit(f'daily limit; used {used:.0f}')
                if bad>6: sys.exit(f'stopped; used {used:.0f}')
                time.sleep(65 if b'inute' in m or b'concurrent' in m else 900)
            except Exception as e:
                print(time.strftime('%T'),repr(e)[:150],p,flush=True); bad+=1
                if bad>6: sys.exit(f'stopped; used {used:.0f}')
                time.sleep(20)
        time.sleep(max(1.2,q*0.13))          # 600 weighted calls a minute at most: stay well below
    print('done; used',round(used))
