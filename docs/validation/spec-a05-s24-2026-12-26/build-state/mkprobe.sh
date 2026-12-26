#!/bin/bash
# the probe mirror: the tree as it stands, the meter added, the probes in
W=/home/user/maps-scratch/waves/s24-build
rm -rf /home/user/maps-scratch/waves/s24-build/probe
mkdir -p /home/user/maps-scratch/waves/s24-build/probe
cp -a /home/user/maps-architecture/plat /home/user/maps-scratch/waves/s24-build/probe/
python3 - <<'P'
f='/home/user/maps-scratch/waves/s24-build/probe/plat/packages/kernel/src/insert/insertChain.ts'
s=open(f).read()
a='''    if (again()) fifth = attempt(true, null, true, true);
    if (again()) fifth = attempt(true, null, true, true, true);
'''
assert s.count(a)==1
s=s.replace(a,'''    const meter = (globalThis as { __att?: unknown[] }).__att; const w1 = tx.work.total; const ok1 = fifth.ok;
    if (again()) fifth = attempt(true, null, true, true);
    const w2 = tx.work.total; const ok2 = fifth.ok;
    if (again()) fifth = attempt(true, null, true, true, true);
    meter?.push({ upto1: w1, second: w2 - w1, third: tx.work.total - w2, ok1, ok2, ok3: fifth.ok });
''')
open(f,'w').write(s)
P
for d in base probe; do cp $W/probes/zzlib.ts $W/$d/plat/packages/kernel/test/insert/step3-5/zzlib.ts; done
cp $W/probes/*.test.ts $W/probe/plat/packages/kernel/test/insert/step3-5/
