# scratch: page data, one compact JSON per place (decimetres, origin at the lower left, y down for the screen)
import json,sys,os
sys.path.insert(0,'/home/user/maps-scratch/visual')
from compare import load,match
from shapely.geometry import Polygon
OUT='/home/user/maps-scratch/visual/page'; os.makedirs(OUT,exist_ok=True)
info=[]
for key,name in (('i1','Town 1'),('i2','Town 2'),('i3','Town 3'),('i4','Town 4'),('c4','Full-size city')):
    A,B=load(f'base-{key}.json'),load(f'lay-{key}.json'); M,N=match(A,B),match(B,A)
    xs=[p['x'] for D in (A,B) for b in D['blocks'] for p in b['rings'][0]]; ys=[p['y'] for D in (A,B) for b in D['blocks'] for p in b['rings'][0]]
    x0,y1=min(xs)-600,max(ys)+600; W,H=(max(xs)-min(xs)+1200)/10,(max(ys)-min(ys)+1200)/10
    c=lambda r:[v for p in r for v in (round((p['x']-x0)/10),round((y1-p['y'])/10))]
    rows=[['size',round(W),round(H)],['wall',c(A['wall'])]]
    for tag,D,X in (('today',A,M),('new',B,N)):
        for b,m in zip(D['blocks'],X): rows.append([tag,1 if m[0]<.9 else 0,*[c(r) for r in b['rings']]])
    open(f'{OUT}/{key}.json','w').write('[\n'+',\n'.join(json.dumps(r,separators=(',',':')) for r in rows)+'\n]\n')
    ds=[Polygon([(p['x'],p['y']) for p in f[0]]).buffer(0) for f in A['districts']]; ch=set(); hv=set()
    for i,p in enumerate(A['P']):
        q=p.representative_point()
        for k,d in enumerate(ds):
            if d.contains(q): hv.add(k); (ch.add(k) if M[i][0]<.9 else None); break
    info.append(dict(key=key,name=name,today=len(A['P']),new=len(B['P']),diff=sum(m[0]<.9 for m in M),districts=len(hv),changed=len(ch),kb=round(os.path.getsize(f'{OUT}/{key}.json')/1024),size=[round(W),round(H)]))
for i in info: print(i)
