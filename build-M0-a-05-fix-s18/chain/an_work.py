"""Stage fixtures' work base -> tree per test file, from chain/out/ins.{base,tree}; tests passed/failed per side from the JSON reports."""
import os,json,glob,collections
O='/home/user/maps-scratch/waves/build-M0-a-05-fix-s18/chain/out/'
files=sorted({os.path.basename(f) for s in('base','tree') for f in glob.glob(f'{O}ins.{s}/*.jsonl')})
T={s:collections.Counter() for s in('base','tree')}; same=0
def rd(s,f):
    c=collections.Counter(); r=[]; F=[]
    p=f'{O}ins.{s}/{f}'
    if os.path.exists(p):
        for l in open(p):
            v=json.loads(l); z=v[-1] if isinstance(v[-1],dict) else None
            w=v[-2] if z else v[-1]; ok=v[3]=='ok'
            c['calls']+=1; c['work']+=w; c['refused']+=not ok; c['wl']+=v[3]=='E_WORK_LIMIT'
            c['bound']+=(not ok) and (v[3]=='E_INVARIANT' or '(N-43)' in v[4])
            r.append((v[0],v[1],v[2],v[3],v[4]) if not ok else (v[0],v[1],v[2],'ok',v[4],v[5]))
            if z: c['p5']+=1; c['p5ok']+=z['fifthOk']; c['p5spend']+=z['spend']; c['gates']+=z['gates']; c['gateOk']+=z['gateOk']; c['gspend']+=z['gateSpend']; c['gworst']=max(c['gworst'],z['gateWorst']); F.append((z,v))
    return c,r,F
for f in files:
    d={s:rd(s,f) for s in('base','tree')}
    done=all(os.path.exists(f'{O}work.{s}.{f[:-6]}.rc') for s in('base','tree'))
    if not done: continue
    for s in d:
        g=T[s]['gworst']; T[s].update({k:v for k,v in d[s][0].items() if k!='gworst'}); T[s]['gworst']=max(g,d[s][0]['gworst'])
    b,t=d['base'],d['tree']
    if b[1]==t[1] and b[0]['work']==t[0]['work']: same+=1; continue
    i=next((i for i,(x,y) in enumerate(zip(b[1],t[1])) if x!=y),None)
    print(f); print('  base',dict(b[0])); print('  tree',dict(t[0])); print('  first moved record',i,b[1][i] if i is not None else None,'->',t[1][i] if i is not None else None)
    for z,v in t[2]:
        if z['fifthOk']: print('   tree commit',v[:3],z)
print('fixtures equal',same,'of',len(files))
for s in T: print(s,dict(T[s]))
def rep(s):
    R={}
    for p in glob.glob(f'{O}work.{s}.*.json')+glob.glob(f'{O}bands.{s}.json'):
        for t in json.load(open(p))['testResults']:
            for a in t['assertionResults']: R[(t['name'].split('/plat/')[1],a['fullName'])]=(a['status'],(a.get('failureMessages') or [''])[0][:300])
    return R
b,t=rep('base'),rep('tree'); k=set(b)&set(t); print('tests',len(b),len(t),'failed',sum(v[0]=='failed' for v in b.values()),sum(v[0]=='failed' for v in t.values()))
for x in sorted(set(b)|set(t)):
    if x in b and x in t and (b[x][0]!=t[x][0]): print('MOVED',x,b[x],'->',t[x])
    elif t.get(x,('',))[0]=='failed': print('red both',x,t[x][1][:150])
