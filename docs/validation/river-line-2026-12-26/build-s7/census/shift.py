import json,glob,math,sys
from collections import Counter
from multiprocessing import Pool
from shapely.geometry import LineString,Point
n=sys.argv[1]
raw={t:{(r:=json.loads(l))['id']:r for f in glob.glob(f'{n}-{t}-?.jsonl') for l in open(f)} for t in 'BT'}
def one(i):
    a,b=raw['B'][i],raw['T'][i]; h=a['frame'][0]/100
    ca,cb=[[(x/100,y/100) for x,y in d['course'][0]] for d in (a,b)]
    if ca!=cb:
        A,B=LineString(ca),LineString(cb); pts=[B.interpolate(10*k) for k in range(int(B.length//10))]
        mv=max((A.distance(p) for p in pts if max(abs(p.x),abs(p.y))<h),default=0)
    else: mv=0
    last=lambda d: sum(1 for u in d['uses'] if u[0]=='retrace')
    return i,ca!=cb,mv,a['widths']!=b['widths'],a['knots']!=b['knots'],a['fallbacks'],b['fallbacks'],a['sites'],b['sites']
if __name__=='__main__':
    mv=[i for i in raw['B'] if raw['B'][i]['dB']!=raw['T'][i]['dB']]
    with Pool(3) as p: R=p.map(one,mv)
    kind=lambda i:i.rsplit('-',1)[0]
    print('moved',len(mv),dict(Counter(map(kind,mv))),'of',dict(Counter(kind(i) for i in raw['B'])))
    print('course moves',sum(r[1] for r in R),'widths alone',sum(not r[1] for r in R),'knots move',sum(r[4] for r in R))
    s=sorted(r[2] for r in R if r[1]); print('course moves on the map by, m: middle',round(s[len(s)//2],1),'nine in ten',round(s[int(.9*len(s))],1),'most',[(r[0],round(r[2])) for r in sorted(R,key=lambda r:-r[2])[:5]],'under 1 m on the map',sum(x<1 for x in s))
    print('sites change in',sum(r[7]!=r[8] for r in R),'+',sum(max(0,r[8]-r[7]) for r in R),'-',sum(max(0,r[7]-r[8]) for r in R)); print('fallbacks',[(r[0],r[5],r[6]) for r in R if r[5]!=r[6]])
