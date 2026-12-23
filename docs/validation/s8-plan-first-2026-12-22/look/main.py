import json,sys
sys.path.insert(0,'/home/user/maps-scratch/visual')
from shapely.geometry import LineString
from shapely.ops import unary_union
from shapely import hausdorff_distance
from compare import load,match
from shapely.geometry import Polygon,Point
for a,b in [l.split(',') for l in sys.argv[1:]]:
    A,B=load(a),load(b)
    U=lambda D:unary_union([LineString([(p['x'],p['y']) for p in w['line']]) for w in D['ways'] if w['class'] in('through','primary','secondary') and len(w['line'])>1])
    h=hausdorff_distance(U(A),U(B),densify=0.01)
    M=match(A,B)
    D=[Polygon([(p['x'],p['y']) for p in f[0]]).buffer(0) for f in A['districts']]
    per=[[0,0] for _ in D]
    for i,p in enumerate(A['P']):
        c=p.representative_point()
        for k,d in enumerate(D):
            if d.contains(c): per[k][0]+=1; per[k][1]+= M[i][0]<0.9; break
    same=sum(1 for n,x in per if n and x==0); has=sum(1 for n,x in per if n)
    diff=sum(1 for m in M if m[0]<0.9)
    print(a,'main streets differ by at most',round(h,2),'cm | blocks different',diff,'of',len(M),'| districts with no visible change',same,'of',has,'| per district',[tuple(x) for x in per])
