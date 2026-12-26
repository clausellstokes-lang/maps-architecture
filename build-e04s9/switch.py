f='/home/user/maps-scratch/waves/build-e04s9/w/plat/packages/layout/src/districts/grow.ts'
s=open(f).read()
def r(a,b):
    global s
    assert s.count(a)==1,a
    s=s.replace(a,b)
r("  const isScrap =","  const on = (x: string): boolean => ((globalThis as { __S9?: Set<string> }).__S9 ?? new Set<string>()).has(x);\n  const isScrap =")
r("!(laneCm > 0 && touchCm <= width)","!(on('F') && laneCm > 0 && touchCm <= width)")
r("!isApart(d) || d.areaCm2 +","!on('B') || !isApart(d) || d.areaCm2 +")
r("const street = holeless(","const street = isAlone(d) && !on('A') ? undefined : holeless(")
r("if (beside.length === 0) return false;","if (!on('D') || beside.length === 0) return false;")
open(f,'w').write(s)
