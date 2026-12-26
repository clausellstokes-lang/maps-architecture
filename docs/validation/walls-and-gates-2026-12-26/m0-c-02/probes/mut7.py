import subprocess,shutil,os
W='/home/user/maps-scratch/waves/trial/'; T='/home/user/maps-scratch/waves/trial-trees/dev5/plat'; E=T+'/packages/layout/src/enceinte/course.ts'; src=open(W+'proto-v5/course.ts').read()
IN=[W+'in-ho/relief-3000-34-c1.json']+[W+'in-np/'+n+'.json' for n in ('relief-3000-10-c1','relief-3000-6-c2','relief-3000-28-c2','relief-3000-37-c1','relief-3000-37-c2','river-48-30x6-c1','river-64-30x6-c1','river-58-30x6-c1')]
env={**os.environ,'PATH':'/opt/node24/bin:'+os.environ['PATH']}
def run():
    o=''
    for a in (['fr/sites7.mts'],['fr/two.mts']+IN):
        r=subprocess.run(['node','--conditions=plat-source','--import','tsx']+a,cwd=T+'/bench',capture_output=True,text=True,env=env); o+=r.stdout+(r.stderr[-300:] if r.returncode else '')
    return o.splitlines()
M=[('60 m made 20','const GATES_APART_CM = 6000;','const GATES_APART_CM = 2000;'),
('100 m in place of 60','const GATES_APART_CM = 6000;','const GATES_APART_CM = 10000;'),
("siting's own distance not granted",'Math.min(GATES_APART_CM, dist(streets[i].at, streets[j].at)) - 2','GATES_APART_CM - 2'),
('the earlier gives way','...near.map(([, j]) => j), ...streetsCut','...near.map(([i]) => i), ...streetsCut'),
('the earlier never','near.length === 0 ? [later]','near.length >= 0 ? [later]'),
('both at once','near.length === 0 ? [later] : [later, new Set','near.length === 0 ? [later] : [new Set'),
('a cut street not asked','...near.map(([, j]) => j), ...streetsCut(input, held)]','...near.map(([, j]) => j)]'),
('the outer part asked too','const own = partFrom(street, gates[k], from.way);','const own = partFrom(street, gates[k], from.way) === null ? null : [...street];'),
('the edge\'s own crossing not excused','if (from === null || streetCrossings(from.part, edge).some((p) => dist(p, at) > OWN_CROSSING_CM)) return [];','if (from === null) return [];'),
('more gates left allowed','faultsOf(c).left <= left && ','left >= 0 && '),
('the own spacing alone','for (const share of [1, ...CLOSER]) {\n      const c = lay(share, giving);','for (const share of [1]) {\n      const c = lay(share, giving);'),
('the first laying whatever',' && gatesTooNear(input, c).length === 0 && streetsCut(input, c).length === 0) return c;',') return c;'),
('one side of the gate alone','const beside = [gateAt((i + 1) % m), gateAt((i + m - 1) % m)].filter((index) => index !== undefined);\n    return { free: true, entry: p, exit: p, normal, inward: beside.length > 0 ? Math.min(top, BESIDE_GATE_CM) : top, gates, ...(beside.some((index) => g.still.has(index)) ?','const beside = [gateAt((i + 1) % m), gateAt((i + m - 1) % m)].filter((index) => index !== undefined);\n    return { free: true, entry: p, exit: p, normal, inward: beside.length > 0 ? Math.min(top, BESIDE_GATE_CM) : top, gates, ...(g.still.has(gateAt((i + 1) % m) ?? -1) ?')]
out=W+'mutants7.txt'; ref=None
if not os.path.exists(W+'mut7.ref'):
    open(E,'w').write(src); open(W+'mut7.ref','w').write('\n'.join(run()))
ref=open(W+'mut7.ref').read().splitlines(); done=open(out).read() if os.path.exists(out) else ''
import re
key=lambda l:re.sub(r' (points|SAME|MOVED|out of|over|touches).*','',l)
strip=lambda l:re.sub(r', layings.*| layings \d+','',l)
for n,a,b in M:
    if n+' | ' in done: continue
    assert src.count(a)==1,(n,src.count(a)); open(E,'w').write(src.replace(a,b)); o=run(); d=[key(q) for p,q in zip(ref,o) if strip(p)!=strip(q)]
    open(out,'a').write(f"{n} | {'RED: '+', '.join(d) if d else 'green'}{'' if len(o)==len(ref) else ' (length differs) '+str(o[-1])[:200]}\n")
open(E,'w').write(src)
