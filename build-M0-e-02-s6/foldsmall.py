import json,glob,collections,sys
W='/home/user/maps-scratch/waves/build-M0-e-02-s6/c/'
def rows(v,m):
    d={}
    for f in glob.glob(W+f'small-{v}-{m}-*.jsonl'):
        for l in open(f):
            r=json.loads(l)
            if 'id' in r: d[r['id']]=r
    return d
for m,name in (('0','no tributary'),('2','two tributaries')):
  A,B=rows('before',m),rows('tree',m); 
  for est in ('none','est'):
    I=[i for i in A if i.split()[2]==est]; print(f'== {name}, mouth {est}: {len(I)} runs; same ids',A.keys()==B.keys())
    for n,d in (('before',A),('after',B)):
        R=[d[i] for i in I]; c=collections.Counter()
        for r in R:
            if not r.get('ok'): c['REFUSED/threw']+=1; print('   ',r); continue
            c['hard']+=r['hard']>0; c['retried']+=r['retried']; c['bodies']+=len(r['bodies'])
            for x in r['dropped']: c['dropped '+x['reason']]+=1
            for x in r['fallbacks']: c['fallback '+x['why'].split(':')[0] if x['why'].startswith('estuary not') else 'fallbacks']+=1
        print('  ',n,dict(c))
    mvr=mvt=0; runs=0; app=go=ty=tot=0; nd=[];gone=[];ring=[];retr=[]
    for i in I:
        a,b=A[i],B[i]; mo=False
        assert a['rivers']==b['rivers'],i
        for x,y in zip(a['bodies'],b['bodies'],strict=True):
            assert x[:2]==y[:2],i
            if x[3]!=y[3]: mo=True; mvr+='river' in x[0]and'tributary' not in x[0]; mvt+='tributary' in x[0]
        runs+=mo
        if not mo and a!=b: print('   unmoved but differs',i)
        da={x['id']:x['reason'] for x in a['dropped']}; db={x['id']:x['reason'] for x in b['dropped']}
        for k in db: 
            if k not in da: nd.append((i,k,db[k]))
        for k in da:
            if k not in db: gone.append((i,k,da[k]))
            elif da[k]!=db[k]: nd.append((i,k,da[k]+'->'+db[k]))
        fa={(x['id'],x['why'])for x in a['fallbacks']}; fb={(x['id'],x['why'])for x in b['fallbacks']}
        ka={x[0] for x in fa};kb={x[0] for x in fb}
        for k in sorted(ka^kb): ring.append((i,k,'to kernel' if k in kb else 'to fast',[w for q,w in fa|fb if q==k]))
        if a['retried']!=b['retried']: retr.append((i,a['retried'],b['retried']))
        s={(q[0],q[2]//30000):q for q in a['sites']};t={(q[0],q[2]//30000):q for q in b['sites']}; tot+=len(a['sites'])
        app+=len(t.keys()-s.keys());go+=len(s.keys()-t.keys());ty+=sum(s[k][1]!=t[k][1] for k in s.keys()&t.keys())
    print('   runs with a moved width',runs,'rivers',mvr,'tributaries',mvt,'| sites before',tot,'appear',app,'go',go,'type',ty)
    print('   newly dropped',nd,'\n   no longer dropped',gone,'\n   ring',len(ring),*ring,sep='\n     '); print('   retried changes',retr)
