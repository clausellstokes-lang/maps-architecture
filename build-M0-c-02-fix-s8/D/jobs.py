# The chain's jobs, resumable: each D/out/<name>.log + .rc (+ .json for tests); up to test_budget at a time, read before each start.
import subprocess,os,time,sys
S='/home/user/maps-scratch/waves/build-M0-c-02-fix-s8'; T='/home/user/maps-architecture/plat'; D=S+'/D'; O=D+'/out'; os.makedirs(O,exist_ok=True)
SEED='20261223'
L='packages/layout/test/'
J=[]
def t(name,files,filt=None,env={}):
    J.append((name,T,dict(PLAT_FUZZ_SEED=SEED,**env),['corepack','pnpm','exec','vitest','run','--maxWorkers=1','--passWithNoTests','--reporter=default','--reporter=json',f'--outputFile={O}/{name}.json',*files,*(['-t',filt] if filt else [])]))
def d(tree,fx,cf,seed,size,last):
    J.append((f'c-{tree}-{fx}-{cf}-{size}-{seed}-{last}',S,{},['bash','-c',f'echo "{fx} {cf} {seed} {size} {last}" > {O}/l-{tree}-{fx}-{cf}-{size}-{seed}-{last}; python3 {S}/drive.py {tree} {O}/l-{tree}-{fx}-{cf}-{size}-{seed}-{last} 1; test -e {S}/store/{tree}/{fx}_{cf}_{size}_{seed}'+('' if last=='S5' else '_'+last)+'.json']))
def both(*a):
    d('after',*a); d('base',*a)
SP=[('relief-60','coarse',239),('relief-60','coarse',242),('relief-60','default',42),('relief-60','default',118),('relief-3000','default',32),('relief-3000','default',81),('relief-3000','default',188),('relief-60','coarse',67),('relief-60','coarse',84),('relief-60','coarse',91),('relief-60','coarse',290),('relief-60','default',67),('relief-60','default',203),('relief-60','coarse',20),('relief-60','coarse',44)]
for fx,cf,s in SP[:3]: both(fx,cf,s,'city','S5')
for s in range(1,13):
    for fx in ['relief-3000','relief-60','river','flat']: both(fx,'default',s,'test','S5')
FE=['packages/layout/test/enceinte/'+f for f in sorted(os.listdir(T+'/'+L+'enceinte')) if f.endswith('.test.ts')]
LONG=[f for f in FE if f.split('/')[-1] in ('s3seeds.test.ts','s5seeds.test.ts','q173sites.test.ts')]
FULL={'PLAT_SITE_SEEDS':'full'}
light=[f for f in FE if f not in LONG]+[L+'growth/s5ab/second-try.test.ts',L+'growth/s5ab/later-gates.test.ts',L+'growth/s5ab/span.test.ts',L+'growth/s5ab/proof.test.ts',L+'growth/s5ab/ways.test.ts',L+'growth/s5ab/guards.test.ts',L+'growth/s5ab/growth.test.ts',L+'growth/s5ab/boundary.test.ts',L+'pipeline/base/loose.test.ts',L+'pipeline/base/run.test.ts']
for i in range(0,len(light),5): t(f'near-{i//5:02d}',light[i:i+5])
t('near-long-reduced',LONG)
for s in range(1,9):
    for fx,cf in [('relief-3000','default'),('relief-60','default'),('relief-60','coarse'),('flat','default'),('river','default')]: both(fx,cf,s,'city','S5')
for fx,cf,s in SP[3:]:
    if s in (81,188,91,290,203): both(fx,cf,s,'city','S5')
t('scan-1000',[f for f in FE if any(x in open(T+'/'+f).read() for x in ('createProgram','readdirSync','readFileSync'))],env={'PLAT_FUZZ_RUNS':'1000'})
F=[l.strip() for l in open(S+'/rel/files') if l.strip()]
for i in range(0,len(F),12): t(f'rel-{i//12:02d}',F[i:i+12],env={'PLAT_FUZZ_RUNS':'1000'})
t('full-corner',[L+'enceinte/corner.test.ts'],'frozen',FULL)
t('full-q173',[L+'enceinte/q173sites.test.ts'],None,FULL)
for n,c in [('s3-f60d','F-WALL — relief-60 default'),('s3-f60c','F-WALL — relief-60 coarse'),('s3-f3d','F-WALL — relief-3000 default'),('s3-f3c','F-WALL — relief-3000 coarse'),('s3-e3d','E_DEGENERATE — relief-3000 default'),('s3-e3c','E_DEGENERATE — relief-3000 coarse')]: t('full-'+n,[L+'enceinte/s3seeds.test.ts'],c,FULL)
for n,c in [('s5-riv900','RIVER 900 ha / 30 ha'),('s5-riv','RIVER_BLUEPRINT'),('s5-d2','seed 2.*seed 2:'),('s5-c1','coarse .Q88'),('s5-d1-31','default .Q202'),('s5-c20-44-67','coarse .Q202'),('s5-rivN','RIVER from the north'),('s5-42','seed 42'),('s5-239','seed 239')]: t('full-'+n,[L+'enceinte/s5seeds.test.ts'],c,FULL)
for s in (1,3): both('relief-3000','default',s,'city','S8')
for s in range(9,33):
    for cf in ('default','coarse'): d('base','relief-60',cf,s,'city','S3')
def rank(n):
    for i,p in enumerate(['c-after-relief-60-coarse-city-2','c-base-relief-60-coarse-city-2','near-','scan-','c-after-relief-3000-default-test','c-base-relief-3000-default-test','rel-','full-corner','full-s5','full-q','full-s3']):
        if n.startswith(p): return i
    return 6.5
if __name__=='__main__':
    J.sort(key=lambda j:rank(j[0]))
    if len(sys.argv)>1: print(len(J)); [print(j[0],os.path.exists(f'{O}/{j[0]}.rc') and open(f'{O}/{j[0]}.rc').read().strip()) for j in J]; sys.exit()
    live=[]
    todo=[j for j in J if not os.path.exists(f'{O}/{j[0]}.rc')]
    def budget():
        try: return max(1,int(subprocess.run(['python3','/home/user/maps-architecture/tools/test_budget.py'],capture_output=True,text=True).stdout.strip()))
        except Exception: return 1
    while todo or live:
        for x in live[:]:
            if x[1].poll() is not None: open(f'{O}/{x[0]}.rc','w').write(str(x[1].returncode)); live.remove(x)
        cap=2 if not os.path.exists(S+'/sweep/done') else min(3,len(live)+budget())
        go=os.path.exists(D+'/tests.go'); pick=[i for i,x in enumerate(todo) if go or x[0].startswith('c-')]
        if pick and len(live)<max(1,cap):
            n,cwd,env,cmd=todo.pop(pick[0]); live.append((n,subprocess.Popen(cmd,cwd=cwd,env={**os.environ,**env},stdout=open(f'{O}/{n}.log','w'),stderr=subprocess.STDOUT,stdin=subprocess.DEVNULL)))
            time.sleep(8); continue
        time.sleep(3)
