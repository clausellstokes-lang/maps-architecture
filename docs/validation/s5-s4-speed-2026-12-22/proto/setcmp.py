# setcmp.py <today dir> <new dir> [n] : of every vertex of today's setback lines the distance (cm) to the new lines of the same wall; the n farthest
import json,sys,os,math,re
A,B=sys.argv[1:3]; N=int(sys.argv[3]) if len(sys.argv)>3 else 8
def d(q,a,b):
    ux,uy=b['x']-a['x'],b['y']-a['y']; L=ux*ux+uy*uy; t=0 if L==0 else max(0,min(1,((q['x']-a['x'])*ux+(q['y']-a['y'])*uy)/L)); return math.hypot(q['x']-a['x']-t*ux,q['y']-a['y']-t*uy)
def near(q,ls):
    m=1e18
    for l in ls:
        for i in range(len(l)-1):
            a,b=l[i],l[i+1]
            if min(a['x'],b['x'])-m>q['x'] or max(a['x'],b['x'])+m<q['x'] or min(a['y'],b['y'])-m>q['y'] or max(a['y'],b['y'])+m<q['y']: continue
            v=d(q,a,b)
            if v<m: m=v
    return m
R={}
for f in sorted(os.listdir(A)):
    if not os.path.exists(B+'/'+f): print('missing',f); continue
    a=json.load(open(A+'/'+f)); b=json.load(open(B+'/'+f)); eb={e['id']:e for e in b['encs']}; k=a['town'].split(':')[0]
    for e in a['encs']:
        n=eb.get(e['id'])
        if n is None: print('no wall',a['town'],e['id']); continue
        wm=max((near(q,n['wall']) for l in e['wall'] for q in l),default=0)
        for l in e['setback']:
            for q in l: R.setdefault(k,[]).append((near(q,n['setback']),a['town'],e['id'],q['x'],q['y'],round(wm)))
allr=[]
for k,v in sorted(R.items()):
    v.sort(reverse=True); allr+=v; over=[x for x in v if x[0]>35.6]
    print(k.ljust(12),'vertices',len(v),'farthest %.1f cm'%v[0][0],'| over 35.6 cm:',len(over),'(%.2f %%)'%(100*len(over)/len(v)),'in',len({x[1] for x in over}),'towns')
allr.sort(reverse=True)
seen={}
for x in allr:
    if x[0]>35.6: seen.setdefault((x[1],x[2]),[]).append(x)
for t,xs in list(seen.items())[:N]: print(t,len(xs),'over; farthest %.0f cm at (%d, %d); the wall itself moved up to %d cm'%(xs[0][0],xs[0][3],xs[0][4],xs[0][5]))
