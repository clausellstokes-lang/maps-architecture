"""Resolves the seven conflicts of seams-4b on the trial of J2 (see the summary of 2026-12-25)."""
import re,subprocess,sys
W=sys.argv[1]
rx=re.compile(r'^<<<<<<< [^\n]*\n(.*?)(?:^\|\|\|\|\|\|\| [^\n]*\n(.*?))?^=======\n(.*?)^>>>>>>> [^\n]*\n',re.S|re.M)
rd=lambda p:open(f'{W}/{p}',encoding='utf-8').read()
def wr(p,t):
    assert '<<<<<<<' not in t and '>>>>>>>' not in t,p
    open(f'{W}/{p}','w',encoding='utf-8').write(t)
def each(p,fs):
    t=rd(p); ms=list(rx.finditer(t)); assert len(ms)==len(fs),(p,len(ms)); o='';pos=0
    for m,f in zip(ms,fs): o+=t[pos:m.start()]+f(m.group(1),m.group(3)); pos=m.end()
    return o+t[pos:]
def one(t,a,b): assert t.count(a)==1,(t.count(a),a[:80]); return t.replace(a,b)
# the design: the patch's row of the rings, our row of the weights
def arch(o,t):
    ro=[l for l in o.split('\n') if l.strip()]; rt=[l for l in t.split('\n') if l.strip()]
    assert len(ro)==2 and len(rt)==2 and rt[0].startswith('| `stages.rings`') and ro[1].startswith('| `growth.weight`')
    return rt[0]+'\n'+ro[1]+'\n'
wr('docs/ARCHITECTURE.md',each('docs/ARCHITECTURE.md',[arch]))
def ch(o,t):
    r=[l for l in t.split('\n') if l.strip()]; assert len(r)==1 and r[0].startswith('| C-0576 ')
    return o+r[0].replace('| C-0576 ','| C-0770 ',1)+'\n'
t=each('plat/docs/build/choices.md',[ch])
wr('plat/docs/build/choices.md',t)
T='plat/packages/layout/test/'
wr(T+'enceinte/commit.test.ts',each(T+'enceinte/commit.test.ts',[lambda o,t:o]))
wr(T+'growth/s5ab/growth.test.ts',each(T+'growth/s5ab/growth.test.ts',[
    lambda o,t:one(o,'flatFixture(3, { frameAreaHa: 240 })','flatFixture(3, { frameAreaHa: 240, ...TWO })'),
    lambda o,t:one(o,'flatFixture(3, { frameAreaHa: 400, walledHa: 30 })','flatFixture(3, { frameAreaHa: 400, walledHa: 30, ...TWO })')]))
wr(T+'growth/s5ab/held-unit.test.ts',each(T+'growth/s5ab/held-unit.test.ts',[
    lambda o,t:one(o,'flatFixture(1, { frameAreaHa: 400, walledHa: 30 })','flatFixture(1, { frameAreaHa: 400, walledHa: 30, rings: { walls: 2, growth: 1.6 } })')]))
def fld(o,t):
    a=[l for l in t.split('\n') if 'const orders' in l]; assert len(a)==1
    return one(o,[l for l in o.split('\n') if 'const orders' in l][0],a[0])
wr(T+'siting/field.test.ts',each(T+'siting/field.test.ts',[fld]))
def lev(o,t):
    o=one(o,"its land equals stage 1's share (137.5 ha) within one cell","its land equals stage 1's share within one cell")
    o=one(o,'set.landCm2 - 137.5e8','set.landCm2 - s.site.land.stagesHa[0] * 1e8')
    o=one(o,'const { set, gates } = read(sliceOf(seed));','const s = sliceOf(seed);\n        const { set, gates } = read(s);')
    return one(o,'expect(gates.length).toBe(7);','expect(gates.length).toBe(s.routes.length);')
wr(T+'siting/levelset.test.ts',each(T+'siting/levelset.test.ts',[lev]))
print(subprocess.run(['git','diff','--check'],cwd=W,capture_output=True,text=True).stdout[:600])
subprocess.run(['git','add','-A','docs','plat'],cwd=W,check=True)
print(subprocess.run(['git','status','--short'],cwd=W,capture_output=True,text=True).stdout.count('\n'),'files staged')
