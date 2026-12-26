import subprocess
D='/home/user/maps-scratch/waves/check-M0-c-01/s20'; M='/home/user/maps-scratch/waves/check-M0-c-01/m5'; T='/home/user/maps-architecture/plat'
tf='/packages/layout/test/siting/bank.test.ts'; sf='/packages/layout/src/siting/bank.ts'
t=open(T+tf).read(); s=open(T+sf).read(); mark="  it('a deck whose far bank ends at a second water"
assert t.count(mark)==1
import sys
open(M+tf,'w').write(t.replace(mark,open(D+'/probe/owed.txt').read().replace('FAN',sys.argv[1])+mark))
for n,a,b in(('tree','',''),('f','!(besideDeck(a) && besideDeck(b))','!(besideDeck(a) || besideDeck(b))'),('g','beyond(near, far, quay)','beyond(near, far, 2 * quay)')):
    open(M+sf,'w').write(s.replace(a,b) if a else s)
    r=subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=1','packages/layout/test/siting/bank.test.ts','-t','no more; and both ends'],cwd=M,capture_output=True,text=True)
    print(n,r.returncode,[l for l in (r.stdout+r.stderr).split('\n') if 'AssertionError' in l or 'Error:' in l or 'Tests ' in l])
open(M+sf,'w').write(s); open(M+tf,'w').write(t)
