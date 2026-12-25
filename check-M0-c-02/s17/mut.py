# Mutants of the closing check of S17, each alone in a mirror; the source restored and compared after each.
import subprocess, shutil, filecmp, json, os, re
D='/home/user/maps-scratch/waves/check-M0-c-02/s17'
T='/home/user/maps-architecture/plat'
M=D+'/mirror'
BASE='/home/user/maps-scratch/base-f5983c63/plat/packages/layout/src/enceinte'
if not os.path.exists(M): subprocess.run(['cp','-a',T,M],check=True)
S='/packages/layout/src/enceinte'
E='packages/layout/test/enceinte/'
OLD="      gates[index] = old;\n      unplaced.set(index, best === null ? 'missed' : 'far');\n"
assert open(T+S+'/course.ts').read().count(OLD)==1
W=[E+'repair.test.ts',E+'course.test.ts']
muts={
 '0-none':(OLD,W),
 'a-old-place-not-restored':("      unplaced.set(index, best === null ? 'missed' : 'far');\n",W),
 'b-restored-where-missed-only':("      if (best === null) gates[index] = old;\n      unplaced.set(index, best === null ? 'missed' : 'far');\n",W),
 'c-restored-where-far-only':("      if (best !== null) gates[index] = old;\n      unplaced.set(index, best === null ? 'missed' : 'far');\n",W),
 'd-restored-in-the-first-putting-only':("      if (banded) gates[index] = old;\n      unplaced.set(index, best === null ? 'missed' : 'far');\n",W),
 'e-sent-back-untold':("      gates[index] = old;\n      if (banded) unplaced.set(index, best === null ? 'missed' : 'far');\n",W),
 'f-far-taken-at-the-far-cut':("      gates[index] = best === null || banded ? old : lat(best.p);\n      unplaced.set(index, best === null ? 'missed' : 'far');\n",W),
 'g-base-source':(None,[E+'repair.test.ts']),
}
for n,(new,files) in muts.items():
    if os.path.exists(f'{D}/mut/{n}.rc'): continue
    if new is None:
        for f in os.listdir(BASE): shutil.copyfile(f'{BASE}/{f}',f'{M}{S}/{f}')
    else:
        p=M+S+'/course.ts'; t=open(p).read(); assert t.count(OLD)==1; open(p,'w').write(t.replace(OLD,new))
    r=subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=2','--reporter=default','--reporter=json',f'--outputFile={D}/mut/{n}.json',*files],cwd=M,stdout=open(f'{D}/mut/{n}.log','w'),stderr=subprocess.STDOUT)
    for f in os.listdir(T+S): shutil.copyfile(f'{T}{S}/{f}',f'{M}{S}/{f}')
    assert not subprocess.run(['diff','-r',T+S,M+S]).returncode
    j=json.load(open(f'{D}/mut/{n}.json'))
    reds=[(a['title'],re.sub(r'\x1b\[[0-9;]*m','',a['failureMessages'][0])[:230]) for t in j['testResults'] for a in t['assertionResults'] if a['status']=='failed']
    print(n,'rc',r.returncode,'passed',j['numPassedTests'],'failed',j['numFailedTests'],flush=True)
    for x in reds: print('   ',x,flush=True)
    open(f'{D}/mut/{n}.rc','w').write(str(r.returncode))
