# instr.py <plat dir>: counts the index readings (__q) and the gate route's searches (__gate); PLAT_FORM=none: no gate route
import sys
r=sys.argv[1]+'/packages/kernel/src/'
f=r+'index/query.ts'; t=open(f).read(); a="  check(isLevel(level), 'a query level is 0 … 4');\n"; assert t.count(a)==1
open(f,'w').write(t.replace(a,a+"  (globalThis as any).__q = ((globalThis as any).__q ?? 0) + 1;\n"))
f=r+'insert/snapRound.ts'; t=open(f).read(); a="  const { pa, pb } = ends;\n"; assert t.count(a)==1
open(f,'w').write(t.replace(a,a+"  (globalThis as any).__gate = ((globalThis as any).__gate ?? 0) + 1;\n  if ((process as any).env.PLAT_FORM === 'none') return ok(null);\n"))
