# re-entrant: one log and one rc per part; parts of one test process each, as many at a time as the budget prints
import subprocess,os,sys,json,time,re,threading,queue
P='/home/user/maps-architecture/plat'; D='/home/user/maps-scratch/waves/s23/gates/'
B='packages/kernel/test/arr/bands/'; TK='packages/testkit/test/kernel/arr-bands/'
SEED='20261226'
V=['corepack','pnpm','exec','vitest','run','--maxWorkers=1','--passWithNoTests']
def v(proj,files,t=None,env=None,rep=None): 
    return (V+(['--project',proj] if proj else [])+(['--silent=false'] if rep is None else ['--reporter=json','--outputFile='+rep])+files+(['-t',t] if t else []),env or {})
S={'PLAT_FUZZ_SEED':SEED}
bands=sorted(f for f in os.listdir(P+'/'+B) if f.endswith('.test.ts'))
steps={}
steps['install']=(['corepack','pnpm','install','--frozen-lockfile'],{'PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD':'1'})
steps['build']=(['corepack','pnpm','build'],{}); steps['lint']=(['corepack','pnpm','lint'],{})
steps['near-ladder-main']=v('kernel',[B+'ladderfuzz.test.ts'],'main ladder',S)
steps['near-ladder-widened']=v('kernel',[B+'ladderfuzz.test.ts'],'widened ladder',S)
steps['near-ladder-rest']=v('kernel',[B+'ladderfuzz.test.ts'],'literals|teeth|unswitched',S)
steps['near-derived-straight']=v('kernel',[B+'derived.test.ts'],"straight lanes on B-FUZZ",S)
steps['near-derived-bent']=v('kernel',[B+'derived.test.ts'],"bent lanes and slits on the widened",S)
steps['near-derived-rest']=v('kernel',[B+'derived.test.ts'],"^((?!straight lanes on B-FUZZ|bent lanes and slits on the widened).)*$",S)
steps['near-derived-40507']=v('kernel',[B+'derived.test.ts'],"straight lanes on B-FUZZ",{'PLAT_FUZZ_SEED':'40507'})
for s in ('300','386','548'): steps['near-derived-bent-'+s]=v('kernel',[B+'derived.test.ts'],"bent lanes and slits on the widened",{'PLAT_FUZZ_SEED':s})
steps['near-bfuzz']=v('kernel',[B+'bfuzz.test.ts'],None,S)
steps['near-bfuzz-3']=v('kernel',[B+'bfuzz.test.ts'],None,{'PLAT_FUZZ_SEED':'3'})
steps['near-bfuzz-20261112']=v('kernel',[B+'bfuzz.test.ts'],None,{'PLAT_FUZZ_SEED':'20261112'})
for i,f in enumerate(x for x in bands if x not in('ladderfuzz.test.ts','derived.test.ts','bfuzz.test.ts')): steps['near-'+f[:-8]]=v('kernel',[B+f],None,S)
for t,n in(('by attraction','a'),('dead-end spine on a spine-less','b'),('generators widened','c')): steps['near-tk-corridor-'+n]=v('testkit',[TK+'agreement-corridor.test.ts'],t)
steps['near-tk-corridor-rest']=v('testkit',[TK+'agreement-corridor.test.ts'],"^((?!the built blocks and the bands, by attraction|dead-end spine on a spine-less|generators widened).)*$")
for f in sorted(os.listdir(P+'/'+TK)):
    if f.endswith('.test.ts') and f!='agreement-corridor.test.ts': steps['near-tk-'+f[:-8]]=v('testkit',[TK+f])
scan=subprocess.run("grep -rlE 'createProgram|readdirSync|readFileSync' --include='*.test.ts' packages/kernel/test/arr",shell=True,cwd=P,capture_output=True,text=True).stdout.split()
steps['scan-tests']=(['corepack','pnpm','exec','vitest','run','--maxWorkers=1','--project','kernel','--silent=false',*sorted(scan)],{**S,'PLAT_FUZZ_RUNS':'1000'})
rl=D+'related.json'
if not os.path.exists(D+'related-list.json'):
    subprocess.run(['corepack','pnpm','exec','vitest','related','--run','--maxWorkers=2','--reporter=json','--outputFile='+rl,'-t','^__no_such_test__$','packages/kernel/src/arr/bandUnion.ts','packages/kernel/src/arr/kerb.ts'],cwd=P,capture_output=True)
    fs=sorted({(re.search(r'plat/(packages|bench|tools)/',r['name']) and r['name'][len(P)+1:]) for r in json.load(open(rl))['testResults']})
    json.dump(fs,open(D+'related-list.json','w'))
fs=json.load(open(D+'related-list.json'))
for k in range(0,len(fs),12): steps['rel-%02d'%(k//12)]=(['corepack','pnpm','exec','vitest','run','--maxWorkers=1','--passWithNoTests','--reporter=json','--outputFile='+D+'rel-%02d.json'%(k//12),*fs[k:k+12]],{**S,'PLAT_FUZZ_RUNS':'1000'})
print(len(fs),'related files',len(steps),'steps',flush=True)
q=[n for n in steps if not os.path.exists(D+n+'.rc')]; lock=threading.Lock()
def one(n):
    c,e=steps[n]; t=time.time()
    with open(D+n+'.log','w') as f: r=subprocess.run(c,cwd=P,stdout=f,stderr=subprocess.STDOUT,stdin=subprocess.DEVNULL,env={**{k:x for k,x in os.environ.items() if not k.startswith('PLAT_')},**e})
    open(D+n+'.rc','w').write(str(r.returncode)); print(time.strftime('%H:%M'),n,r.returncode,round(time.time()-t),flush=True)
for n in('install','build','lint'):
    if n in q: q.remove(n); one(n)
def w():
    while True:
        with lock:
            if not q: return
            n=q.pop(0)
        one(n)
W=int(subprocess.run(['python3','/home/user/maps-architecture/tools/test_budget.py'],capture_output=True,text=True).stdout.strip() or 1)
ts=[threading.Thread(target=w) for _ in range(max(1,min(3,W)))]; [t.start() for t in ts]; [t.join() for t in ts]
