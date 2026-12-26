# The two new faults on the test files of before, and the land fault on clear.test.ts with and without its example (one mirror, sources put back).
import subprocess,json,os,shutil,filecmp,re,sys
sys.path.insert(0,'/home/user/maps-scratch/batch'); src=open('/home/user/maps-scratch/batch/mutants.py').read().rsplit('main()',1)[0]; ns={}; exec(src,ns); M=ns['M']; T=ns['T']
B='/home/user/maps-scratch/batch/fix-1/'; R='/home/user/maps-scratch/batch/mirror-fix1b/packages/layout/'
now=T+'test/siting/'
M['baseline']=('src/siting/rounded.ts','','')
M['TLAND']=('src/siting/rounded.ts',None,None)
def run(tag,test,name,m,seed='779804154'):
    shutil.copyfile(test,R+'test/siting/'+name); p,a,b=M[m]
    s=open(T+p).read()
    if a: assert s.count(a)==1; open(R+p,'w').write(s.replace(a,b))
    j=B+f'extra-{tag}.json'
    subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=1','--reporter=json','--outputFile='+j,'packages/layout/test/siting/'+name],cwd=R+'../..',env=dict(os.environ,PLAT_FUZZ_SEED=seed),capture_output=True)
    shutil.copyfile(T+p,R+p); assert filecmp.cmp(T+p,R+p,False); shutil.copyfile(now+name,R+'test/siting/'+name)
    r=json.load(open(j)); print(tag,r['numFailedTests'],'of',r['numTotalTests'])
    for t in r['testResults']:
        for x in t['assertionResults']:
            if x['status']=='failed': print('   ',x['title'][:90],'|',re.sub(r'\x1b\[[0-9;]*m','',x['failureMessages'][0]).split('\n')[0:3])
    sys.stdout.flush()
run('nocourse-before',B+'shore-before.ts','shore.test.ts','NOCOURSE')
run('role-before',B+'shore-before.ts','shore.test.ts','ROLE')
# the property asked for t1's land alone: the example turns it red at once, whatever the seed
for n,f in (('before',B+'clear-before.ts'),('now',now+'clear.test.ts')):
    s=open(f).read(); a='toBe(Math.max(s.threshold.landCm2, held))'; assert s.count(a)==1
    open(B+f'tland-{n}.ts','w').write(s.replace(a,'toBe((void held, s.threshold.landCm2))'))
    for seed in ('1','2','3','779804154'): run(f't1-land-{n}-{seed}',B+f'tland-{n}.ts','clear.test.ts','baseline',seed)
