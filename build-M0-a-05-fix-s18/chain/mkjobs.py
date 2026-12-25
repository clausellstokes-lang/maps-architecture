"""The measuring chain's jobs, in order: chain/jobs.jsonl {name, cwd, env, cmd}. A job with an rc file is done."""
import json,os,glob
W='/home/user/maps-scratch/waves/build-M0-a-05-fix-s18/'
B,T=W+'probe/base/plat',W+'probe/tree/plat'      # instrumented (inert) copies
F=W+'probe/final/plat'                             # the tree as it is, no instrument
J=[]
def job(name,cwd,cmd,**env): J.append(dict(name=name,cwd=cwd,cmd=cmd,env=env))
def vt(project,files,extra=''): return f"corepack pnpm exec vitest run {' '.join('--project '+p for p in project.split(','))} --maxWorkers=1 {extra} {' '.join(files)}"
S='packages/kernel/test/insert/step3-5'
R=lambda n: W+'chain/out/'+n
for side,P in (('tree',T),('base',B)):
    job(f'rungs.{side}',P,vt('layout',['packages/layout/test/districts/zzrungs.test.ts']),ZZOUT=R(f'rungs.{side}.jsonl'),ZZFIFTH=R(f'rungs.{side}.fifth.jsonl'))
tests=sorted(p[len(T)+1:] for d in('layout','site') for p in glob.glob(f'{T}/packages/{d}/test/**/*.test.ts',recursive=True) if '/zz' not in p)
for t in tests:
    for side,P in (('tree',T),('base',B)):
        n=f"work.{side}.{t[len('packages/'):].replace('/','~')}"
        job(n,P,vt(t.split('/')[1],[t],f'--reporter=default --reporter=json --outputFile.json={R(n)}.json'),ZZINS=R(f'ins.{side}'),PLAT_FUZZ_RUNS='1000')
tr=sorted(p[len(T)+1:] for p in glob.glob(f'{T}/packages/testkit/test/kernel/arr-booleans-buffers/{{}}'.replace('{}','*.test.ts')) if any(k in p for k in('agreement','pins','register')))
for side,P in (('tree',T),('base',B)):
    job(f'trio.{side}',P,vt('testkit',tr),PLAT_FUZZ_SEED='8611',PLAT_FUZZ_RUNS='1000',PLAT_REFUSALS_OUT=R(f'trio.{side}.refused.jsonl'),PLAT_FUZZ_COUNTS=R(f'trio.{side}.counts.jsonl'),ZZFIFTH=R(f'trio.{side}.fifth.jsonl'))
    job(f'bands.{side}',P,vt('kernel',['packages/kernel/test/arr/bands'],f'--reporter=default --reporter=json --outputFile.json={R("bands."+side)}.json'),PLAT_FUZZ_SEED='-906380766',ZZFIFTH=R(f'bands.{side}.fifth.jsonl'))
    for s in ('20261011','1012','1','2','3','4'):
        job(f'bandsbfuzz.{s}.{side}',P,vt('kernel',['packages/kernel/test/arr/bands/bfuzz.test.ts']),PLAT_FUZZ_SEED=s,ZZFIFTH=R(f'bandsbfuzz.{s}.{side}.fifth.jsonl'))
for side,P in (('tree',T),('base',B)):
    job(f'q211.{side}',P,vt('kernel',['packages/kernel/test/arr/booleans-buffers/buffer.test.ts']),PLAT_FUZZ_SEED='1368891952',PLAT_FUZZ_RUNS='1000')
    job(f'q212.{side}',P,vt('testkit',['packages/testkit/test/kernel/arr-booleans-buffers/agreement-buffer.test.ts']),PLAT_FUZZ_SEED='1186406395',PLAT_FUZZ_RUNS='1000',PLAT_REFUSALS_OUT=R(f'q212.{side}.refused.jsonl'),PLAT_FUZZ_COUNTS=R(f'q212.{side}.counts.jsonl'))
job('sound',T,vt('kernel',[f'{S}/bfuzz.test.ts',f'{S}/fidelity.test.ts']),PLAT_FUZZ_SEED='20261222',PLAT_FUZZ_RUNS='1000',PLAT_CERTIFY_COMMITS='1')
SEEDS="5101 -5203 5309 -5407 5501 -5623 5701 -5801 5903 -6007 6101 -6203 6301 -6421 6521 -6607 6703 -6803 6907 -7001 7103 -7207 7307 -7411 7507 -7603 7703 -7817 7901 -8009 8101 20261013".split()
def census(side,P,s,pr):
    t=f'{W}census/{side}/{s}.{pr}'
    env=dict(PLAT_FUZZ_SEED=s,PLAT_FUZZ_RUNS='10000',PLAT_FUZZ_CASELOG=t+'.tsv',PLAT_FUZZ_COUNTS=t+'.counts.jsonl',ZZFIFTH=t+'.fifth.jsonl')
    if side=='tree': env['PLAT_FUZZ_CERTIFICATES']=t+'.cert.jsonl'
    files=[f'{S}/bfuzz.test.ts',f'{S}/fidelity.test.ts'] if pr=='kernel' else [f'{S}/fidelity.test.ts']
    J.append(dict(name=f'census.{side}.{s}.{pr}',cwd=P,env=env,cmd=f'rm -f {t}.tsv {t}.*.jsonl; '+vt(pr,files),rc=t+'.rc',log=t+'.log'))
for s in SEEDS: census('tree',T,s,'kernel')
for s in SEEDS: census('base',B,s,'kernel')
for side,P in (('tree',T),('base',B)):
    for s in SEEDS: census(side,P,s,'kernel-tiny')
for run,s in (('fusion',3),('integrated',4),('fusion',1),('integrated',1),('integrated',310),('integrated',751)):
    for side,P in (('tree',T),('base',B)):
        job(f'root.{run}.{s}.{side}',P,f'corepack pnpm bench -- profile --seed {s} --run {run} --mode plain --load-max 99 --load-wait 0')
six=[f'{S}/{t}.test.ts' for t in 'bfuzz fidelity lifecycle promote q104 register router'.split()]
for side in('base','tree'):
    P=W+f'probe/line6-{side}/plat'
    job(f'line6.{side}.default',P,vt('kernel',six),ZZL6=R(f'line6.{side}.default.jsonl'))
    job(f'line6.{side}.seed',P,vt('kernel',six[:1]),ZZL6=R(f'line6.{side}.seed.jsonl'),PLAT_FUZZ_SEED='1816164111',PLAT_FUZZ_RUNS='1000')
if os.path.exists(W+'probe/related/files.txt'):
    fs=open(W+'probe/related/files.txt').read().split()
    for i in range(0,len(fs),12):
        n=f'related.{i//12:02d}'
        job(n,F,vt('*',fs[i:i+12],f'--reporter=default --reporter=json --outputFile.json={R(n)}.json').replace('--project *',''),PLAT_FUZZ_RUNS='1000',PLAT_FUZZ_SEED='20261223')
with open(W+'chain/jobs.jsonl','w') as f:
    for j in J:
        j.setdefault('rc',R(j['name']+'.rc')); j.setdefault('log',R(j['name']+'.log')); f.write(json.dumps(j)+'\n')
print(len(J))
