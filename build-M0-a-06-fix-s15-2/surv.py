# surv.py: the mutants that live over seats.test.ts and runs.test.ts, each against the whole of test/tx at 1 000 runs, in the lane's mirror; one exit file a mutant
import subprocess,os,json,shutil
B='/home/user/maps-scratch/waves/build-a06s15'; D='/home/user/maps-scratch/waves/build-M0-a-06-fix-s15-2/surv'; os.makedirs(D,exist_ok=True)
s=open(B+'/mut.py').read(); ns={}; exec(s[:s.index('only=sys.argv')],ns); W,SRC=ns['W'],ns['SRC']
for d in ('src/tx','test/tx'):
    for f in os.listdir(f'{SRC}/packages/kernel/{d}'):
        if f.endswith('.ts'): shutil.copy(f'{SRC}/packages/kernel/{d}/{f}',f'{W}/packages/kernel/{d}/{f}')
for name,f,a,b,_ in ns['M']:
    i=name[:2]
    if i not in ('64','68','83','84','87','88','91'): continue
    j=f'{D}/{i}.json'
    if not os.path.exists(f'{D}/{i}.rc'):
        t=open(f'{SRC}/{f}').read(); assert t.count(a)==1; open(f'{W}/{f}','w').write(t.replace(a,b))
        c=subprocess.run(['corepack','pnpm','exec','vitest','run','--project','kernel','--maxWorkers=3','--bail=1','--reporter=json','--outputFile='+j,'packages/kernel/test/tx'],cwd=W,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,env={**os.environ,'PLAT_FUZZ_RUNS':'1000','PLAT_FUZZ_SEED':'20261226'}).returncode
        open(f'{W}/{f}','w').write(t); open(f'{D}/{i}.rc','w').write(str(c))
    r=json.load(open(j)); print(name,'exit',open(f'{D}/{i}.rc').read(),r['numPassedTests'],'passed',[x['fullName'][:140] for y in r['testResults'] for x in y['assertionResults'] if x['status']=='failed'],flush=True)
