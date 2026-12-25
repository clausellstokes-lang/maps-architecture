import json,os,sys
W='/home/user/maps-scratch/waves/build-M0-c-02-s16/'; N=sys.argv[1] if len(sys.argv)>1 else 'census-new'
fam={}
for j in open(W+'jobs').read().split():
    a=json.load(open(f'{W}census-base/{j}.json')); b=json.load(open(f'{W}{N}/{j}.json'))
    f=j.rsplit(':',1)[0]; r=fam.setdefault(f,dict(n=0,refB=0,refA=0,laidB=0,laidA=0,moved=0,bentB=0,bentA=0)); r['n']+=1
    ref=lambda x: bool(x.get('bugs')) or 'threw' in x or 'n' not in x
    r['refB']+=ref(a); r['refA']+=ref(b)
    if ref(a) or ref(b): print('REF',j,str(a.get('bugs'))[:200],str(b.get('bugs'))[:200]); continue
    r['laidB']+=a['course']['laid']; r['laidA']+=b['course']['laid']; r['bentB']+=len(a['bent']); r['bentA']+=len(b['bent'])
    if a['bent'] or b['bent']: print('BENT',j,a['bent'],b['bent'])
    if not a['course']['laid'] or not b['course']['laid']: print('PLAIN',j,a['course']['laid'],a['course']['why'],b['course']['laid'],b['course']['why'])
    if a['arena']!=b['arena'] or a['lineSha']!=b['lineSha'] or a['sliceGates']!=b['sliceGates'] or a['course']!=b['course']:
        r['moved']+=1; g=[(i,round(((p['x']-q['x'])**2+(p['y']-q['y'])**2)**.5/100,1)) for i,(p,q) in enumerate(zip(a['gates'],b['gates'])) if p!=q]
        print('MOVED',j,a['n'],'->',b['n'],'dep %.2f -> %.2f m'%(a['dep']/100,b['dep']/100),'gates',g,'held',json.dumps(a['course']['held']),'->',json.dumps(b['course']['held']))
    elif b['dep']>4000 or a['dep']>4000: print('OVER40',j,a['dep'],b['dep'])
for f,r in fam.items(): print(f,r)
