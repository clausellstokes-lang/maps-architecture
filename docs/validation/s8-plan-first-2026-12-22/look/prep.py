import json,sys
sys.path.insert(0,'/home/user/maps-scratch/visual')
from compare import load,match
from shapely.geometry import Polygon,LineString,Point
from shapely.ops import unary_union
def city(a,b):
    A,B=load(a),load(b); M=match(A,B)
    D=[Polygon([(p['x'],p['y']) for p in f[0]]).buffer(0) for f in A['districts']]
    from shapely.strtree import STRtree
    T=STRtree(D); per={}
    for i,p in enumerate(A['P']):
        c=p.representative_point(); k=[int(j) for j in T.query(c) if D[int(j)].contains(c)]
        k=k[0] if k else -1; r=per.setdefault(k,[0,0,0,[]]); r[0]+=1; r[1]+=M[i][0]<.9; r[2]=max(r[2],M[i][2] or 0); r[3].append(M[i][2] or 0)
    diff=sum(1 for m in M if m[0]<.9); same=[v for v in per.values() if v[1]==0]; allsame=[h for v in same for h in v[3]]
    print(a.split('.')[0],'->',b.split('.')[0],'| blocks',len(A['P']),len(B['P']),'| different',diff,f'({diff/len(M):.0%})','| districts unchanged',len(same),'of',len(per),'| in them: largest move',round(max(allsame)),'cm, share within 25 cm',round(sum(h<=25 for h in allsame)/len(allsame),3))
for s in sys.argv[1:]: city(f'base-{s}.json',f'lay-{s}.json')
if len(sys.argv)==1: pass
A=load('base-i1.json'); B=load('lay-i1.json')
for n,X in (('today',A),('new',B)):
    lanes=[w for w in X['ways'] if w['class']=='lane']
    D=[Polygon([(p['x'],p['y']) for p in f[0]]).buffer(0) for f in X['districts']]
    for k,d in enumerate(D):
        L=[LineString([(p['x'],p['y']) for p in w['line']]) for w in lanes if d.buffer(5).contains(Point(LineString([(p['x'],p['y']) for p in w['line']]).interpolate(.5,normalized=True)))]
        have=d.exterior; bad=0
        for l in L:
            for e in (l.coords[0],l.coords[-1]):
                if have.distance(Point(e))>3: bad+=1
            have=unary_union([have,l])
        if n=='today' or k in (0,6,7): print(n,'district',k,'lanes',len(L),'ends not on an earlier line',bad,'size m',round((d.bounds[2]-d.bounds[0])/100),'x',round((d.bounds[3]-d.bounds[1])/100),'ha',round(d.area/1e8,2))
