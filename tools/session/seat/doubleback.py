"""python3 doubleback.py <file.jsonl> … : main roads of the last stage that begin out in the land and come back towards the town: how far nearer to the last wall they get than their own start"""
import json,sys
from shapely.geometry import LineString,Polygon,Point
N=R=0; out=[]
for f in sys.argv[1:]:
    d=json.loads(open(f).readline())
    if not d['walls']: continue
    N+=1; W=Polygon(d['walls'][-1]['ring']).buffer(0); K=len(d['stages'])
    for i,w in enumerate(d['net']):
        if w['c']!='primary' or w['s']!=K or len(w['pts'])<2: continue
        L=LineString(w['pts'])
        if L.intersects(W): continue
        R+=1; a,b=Point(w['pts'][0]),Point(w['pts'][-1]); fr=d['frame'][2][0]
        s=a if min(fr-abs(a.x),fr-abs(a.y))>min(fr-abs(b.x),fr-abs(b.y)) else b
        back=(s.distance(W)-L.distance(W))/100; det=L.length/max(1,a.distance(b))
        if back>100 or det>1.8: out.append((round(back),round(det,2),round(L.length/100),round(L.distance(W)/100),f.split('/')[-1][:-6],i))
out.sort(reverse=True); print('towns',N,'roads of the last stage in the land',R,'coming back over 100 m or detour over 1.8:',len(out))
for o in out[:int(__import__('os').environ.get('TOP','30'))]: print('back',o[0],'m, detour',o[1],', length',o[2],'m, least distance to the wall',o[3],'m',o[4],'way',o[5])
