import sys; sys.argv=['x',sys.argv[1],sys.argv[2]]
import io,contextlib
with contextlib.redirect_stdout(io.StringIO()): exec(open('/home/user/maps-scratch/waves/s18/count.py').read())
from shapely.geometry import Polygon,LineString
from shapely import hausdorff_distance as h
dw=[];dg=[];dr=[];do=[];cnt=[]
for n in N:
    a,b=A[n],B[n]
    if len(a['walls'])!=len(b['walls']): cnt.append((n,'walls'))
    for p,q in zip(a['walls'],b['walls']): dw.append((h(LineString(p['ring']+p['ring'][:1]),LineString(q['ring']+q['ring'][:1])),n))
    if [(g['id'],g['at']) for g in a['gatesAll']]!=[(g['id'],g['at']) for g in b['gatesAll']]: dg.append(n)
    k=max(s['k'] for s in a['stages'])
    x={w['id']:w for w in a['ways'] if w['stage']<k and w['pts']}; y={w['id']:w for w in b['ways'] if w['stage']<k and w['pts']}
    if set(x)!=set(y): cnt.append((n,'roads'))
    for i in set(x)&set(y): dr.append((h(LineString(x[i]['pts']),LineString(y[i]['pts'])),n,i))
    if [s.get('outline') for s in a['stages'][:-1]]!=[s.get('outline') for s in b['stages'][:-1]]: do.append(n)
print('walls, most cm',max(dw),'gates differ',dg,'count differs',cnt,'earlier roads, most cm',sorted(dr)[-3:],'earlier edges differ',do)
