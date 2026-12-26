F='/home/user/maps-scratch/waves/build-e04s10/cplat/plat/packages/layout/src/districts/grow.ts'
t=open(F).read()
a="const met = longestFirst(d).filter((m) => together(d, m) <= top + floor);"
b="if (!isBit(d)) return false;\n"
c="opts.count !== undefined && plain(d) && d.areaCm2 < (opts.pastBoundCm2 ?? 0);"
for x in (a,b,c): assert t.count(x)==1,x
# no switch: the tree. Z: neither line (S9's rule). Y: LINE 1 alone.
sw="((globalThis as unknown as { __S9?: Set<string> }).__S9 ?? new Set<string>())"
t=t.replace(a,"const met = longestFirst(d).filter((m) => (%s.has('Z') && !isApart(d)) || together(d, m) <= top + floor);"%sw)
t=t.replace(c,"!%s.has('Z') && !%s.has('Y') && "%(sw,sw)+c)
open(F,'w').write(t)
