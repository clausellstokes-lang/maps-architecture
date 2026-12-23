# fold.py: the declared shift from c/*.jsonl
import json,glob,statistics as S,math,sys
W='/home/user/maps-scratch/waves/build-M0-e-02-s6/c/'
def rows(p):
    d={}
    for f in sorted(glob.glob(W+p)):
        for l in open(f):
            r=json.loads(l); d[r['id']]=r
    return d
def arcs(c):
    a=[0]
    for p,q in zip(c,c[1:]): a.append(a[-1]+math.dist(p,q))
    return a
def step(w,a):
    j=0;m=1
    for i in range(1,len(w)):
        while a[i]-a[j]>w[j]/2: j+=1
        m=max(m,w[i]/w[j])
    return m
BAND=30000
def sites(r): return {(q[0],int(q[2]//BAND)):q for q in r['sites']}
def fold(name,A,B):
    print(f'== {name}: {len(A)} before, {len(B)} after; ids equal',A.keys()==B.keys())
    bad=[i for i in A if not A[i].get('ok') or not B[i].get('ok')]; print(' not ok',bad, 'threw',[i for d in (A,B) for i in d if d[i].get('note')])
    for n,d in (('before',A),('after',B)):
        R=[r['rep'] for r in d.values() if r.get('ok')]
        print(' ',n,'dropped',sum(len(q['dropped']) for q in R),'retried',sum(q['retried'] for q in R),[r['id'] for r in d.values() if r['rep']['retried']],'rows hold',all(q['holds'] for q in R),'bodies on the kernel ring',sum(bool(q['fallbacks']) for q in R),'river warnings',sum(len(r['river']['warnings']) for r in d.values()),'stage warnings',sum(q['warnings'] for q in R))
    mv=[];area=[];L=[];same=0;bank=[];st0=[];st1=[]
    app=gone=typ=kept=moved=0;TY=[];TB=TA=0
    for i,a in A.items():
        b=B[i]
        for k in ('river','flow','frameOut','nOut'):
            if a[k]!=b[k]: print('  DIFFERS',k,i,a[k],b[k])
        for x,y in zip(a['bodies'],b['bodies'],strict=True):
            assert (x['id'],x['course'],x['knots'])==(y['id'],y['course'],y['knots']),i
            c=arcs(x['course']); w,e=x['w'],y['w']; assert all(q>=p for p,q in zip(w,e)) and w[-1]==e[-1]
            for v in range(len(e)-2,-1,-1): assert e[v]==max(w[v],math.floor(e[v+1]-(c[v+1]-c[v])/4+.5)),(i,v)
            st0.append(step(w,c)); st1.append(step(e,c))
            if w!=e:
                mv.append(i); bank.append(max(q-p for p,q in zip(w,e))/200); area.append(100*(b['areaM2']/a['areaM2']-1))
                L.append(sum(t-s for s,t,p,q in zip(c,c[1:],w,e) if q-p>20)/100)
            else: same+=(a['heights']==b['heights'] and a['sites']==b['sites'] and a['outfalls']==b['outfalls'] and a['areaM2']==b['areaM2'])
        s,t=sites(a),sites(b); TB+=len(a['sites']);TA+=len(b['sites']); assert len(s)==len(a['sites']) and len(t)==len(b['sites'])
        app+=len(t.keys()-s.keys()); gone+=len(s.keys()-t.keys())
        for k in s.keys()&t.keys():
            if s[k][1]!=t[k][1]: typ+=1; TY.append((i,s[k][1:4],t[k][1:4]))
            if s[k]==t[k]: kept+=1
            else: moved+=1
        for k in sorted(t.keys()^s.keys()): TY.append((i,'appears' if k in t else 'goes',(t.get(k) or s.get(k))[1:4]))
    q=lambda v,p: sorted(v)[int(p*(len(v)-1))]
    print('  rivers moved',len(mv),'of',len(A),'; unmoved ones equal in ground, sites, outfalls and area:',same)
    if mv: print('  bank m median/max %.1f %.1f'%(S.median(bank),max(bank)),'(max',mv[bank.index(max(bank))]+')','course touched m median/max %.0f %.0f'%(S.median(L),max(L)),'area %% median/max/min %.2f %.2f %.2f'%(S.median(area),max(area),min(area)),'(max',mv[area.index(max(area))]+')')
    print('  largest step before %.3f after %.3f; rivers >1.3 %d -> %d, >1.6 %d -> %d'%(max(st0),max(st1),sum(x>1.3 for x in st0),sum(x>1.3 for x in st1),sum(x>1.6 for x in st0),sum(x>1.6 for x in st1)))
    print('  sites',TB,'->',TA,'appear',app,'go',gone,'change type',typ,'same',kept,'moved in place',moved)
    for z in TY: print('    ',z)
    for i in A:
        x,y=A[i]['rep']['fallbacks'],B[i]['rep']['fallbacks']
        if x!=y: print('  RING',i,x,'->',y)
    return bank,area,mv
allA={};allB={}
for f in ('relief-60','relief-3000'):
    for c in ('default','coarse'):
        a,b=rows(f'town-before-{f}-{c}.jsonl'),rows(f'town-tree-{f}-{c}.jsonl'); fold(f+' '+c,a,b); allA|=a; allB|=b
fold('all 400',allA,allB)
fold('q281',rows('q281-before-*.jsonl'),rows('q281-tree-*.jsonl'))
