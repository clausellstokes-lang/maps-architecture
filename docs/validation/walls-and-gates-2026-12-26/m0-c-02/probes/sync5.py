"""lay proto-v5 into trees/v5 with a record of what line 7 saw and did (output unchanged)"""
import shutil,os,sys
W='/home/user/maps-scratch/waves/trial'; T='/home/user/maps-scratch/waves/trial-trees/'+(sys.argv[1] if len(sys.argv)>1 else 'v5')+'/plat/packages/layout/src/enceinte'; V=W+'/'+(sys.argv[2] if len(sys.argv)>2 else 'proto-v5')
for f in os.listdir(V): shutil.copy(V+'/'+f,T+'/'+f)
x=open(T+'/course.ts').read()
def r(a,b):
    global x
    assert x.count(a)==1,(x.count(a),a); x=x.replace(a,b)
r("  if (later.size === 0) return held;\n","""  const rec7: any = { n: input.streets.length, near: gatesTooNear(input, held), cut: streetsCut(input, held), least: leastOf(held.gates), set: leastOf(input.streets.map((q) => q.at)), small: held.gates.flatMap((p, i) => held.gates.slice(0, i).map((q, j) => [j, i, Math.round(dist(p, q)), Math.round(dist(input.streets[i].at, input.streets[j].at))])).filter((q) => q[2] < 10000) };
  ((globalThis as any).__L7 ??= []).push(rec7);
  if (later.size === 0) return held;
""")
r("streetsCut(input, c).length === 0) return c;","streetsCut(input, c).length === 0) { rec7.took = [share, [...giving]]; rec7.after = leastOf(c.gates); return c; }")
r("/** The wall without the small pieces of far bank","const leastOf = (g: readonly XY[]): number => Math.round(Math.min(1e9, ...g.flatMap((p, i) => g.slice(0, i).map((q) => dist(p, q)))));\n\n/** The wall without the small pieces of far bank")
open(T+'/course.ts','w').write(x)
t=open(W+'/town3.mts').read(); t=t.replace("const rec = { r7: (globalThis as any).__R7, cs,","const rec = { l7: (globalThis as any).__L7, cs,"); assert '__L7' in t; open(W+'/town7.mts','w').write(t)
