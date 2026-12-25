import subprocess, shutil, os, filecmp
T='/home/user/maps-architecture/plat/packages/layout'; R='/home/user/maps-scratch/waves/selfcheck-build-M0-c-02-fix-s17/plat'; M=R+'/packages/layout'
S='/home/user/maps-scratch/waves/build-M0-c-02-s17'
for n in ('tree','w','s','v','miss'):
    p=M+'/src/enceinte/zz-%s.ts'%n
    if os.path.exists(p): os.remove(p)
shutil.copyfile(T+'/test/enceinte/repair.test.ts',M+'/test/enceinte/repair.test.ts')
src=open(T+'/src/enceinte/course.ts').read()
MU={'0-none':('',''),
 '3w-old-place-not-restored':('      gates[index] = old;\n',''),
 '3s-reach-not-asked-again':('far > GATE_REACH_BANDS * bandCm || (banded','(banded && far > GATE_REACH_BANDS * bandCm) || (banded'),
 'far-told-as-missed':("best === null ? 'missed' : 'far'","'missed'"),
 'missed-told-as-far':("best === null ? 'missed' : 'far'","'far'")}
for k,(a,b) in MU.items():
    assert k=='0-none' or src.count(a)==1,k
    open(M+'/src/enceinte/course.ts','w').write(src.replace(a,b) if a else src)
    with open(S+'/'+k+'.log','w') as l:
        rc=subprocess.call(['corepack','pnpm','exec','vitest','run','--maxWorkers=1','packages/layout/test/enceinte/repair.test.ts','-t','LINE 3'],cwd=R,stdout=l,stderr=subprocess.STDOUT)
    open(S+'/'+k+'.rc','w').write('%d\n'%rc)
    shutil.copyfile(T+'/src/enceinte/course.ts',M+'/src/enceinte/course.ts')
    assert filecmp.cmp(T+'/src/enceinte/course.ts',M+'/src/enceinte/course.ts',shallow=False)
    print(k,rc,flush=True)
