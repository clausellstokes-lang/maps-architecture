# Behaviour-neutral probe hooks into a mirror's sources (idempotent). usage: hooks.py <mirror plat>
import sys,re
P=sys.argv[1]+'/packages/layout/src/enceinte/'
T="const T = (tag: string, d: () => unknown): void => { (globalThis as unknown as { __T?: (t: string, d: () => unknown) => void }).__T?.(tag, d); };\n"
def sub(f,pairs):
    s=open(P+f).read()
    if 'const T = (tag' in s: return
    for a,b in pairs:
        n=s.count(a)
        if n!=1: print('HOOK MISSING',f,n,a[:80]); continue
        s=s.replace(a,b)
    i=s.index('\n/** ')
    s=s[:i+1]+T+s[i+1:]
    open(P+f,'w').write(s)
sub('trace.ts',[
 ("  const core: LatticePoint[][] = [];\n","  const core: LatticePoint[][] = [];\n  T('args', () => ({ encId, stage, ring0, gateSites, waters, reservations: reservations.map((r) => ringsOf(k, r.face, arena)), core: opts.core ?? [], band, batchStage: opts.batchStage }));\n"),
 ("  const waters = waterRings(water, k, arena);\n","  const waters = waterRings(water, k, arena);\n  T('cross', () => ({ encId, ring: withG, pins: [...gatePins], waters, ring0, band, verts: arenaVertices(k, arena)({ minX: Math.min(...withG.map((q) => q.x)) - 10000, minY: Math.min(...withG.map((q) => q.y)) - 10000, maxX: Math.max(...withG.map((q) => q.x)) + 10000, maxY: Math.max(...withG.map((q) => q.y)) + 10000 }) }));\n"),
 ("  const defect = defectOf(line, core);\n  if (defect !== null) {\n","  const defect = defectOf(line, core);\n  T('defect', () => defect);\n  if (defect !== null) {\n"),
 ("  const committed = k.tx(l1Spec(arena, opts.batchStage ?? STAGES.S5), (o) => {\n","  T('traced', () => ({ encId, line, rungs, bandSlack: (opts as { bandSlackCm?: number }).bandSlackCm ?? 0 }));\n  const committed = k.tx(l1Spec(arena, opts.batchStage ?? STAGES.S5), (o) => {\n"),
])
sub('strips.ts',[
 ("    if (w === null || w.length === 0 || farOn === 'frame') return T === null ? null : [T];\n","    if (w === null || w.length === 0 || farOn === 'frame') {\n      Tt('chord', () => ({ side, frame: farOn === 'frame', end, to: T, len: T === null ? null : dist(end, T) }));\n      return T === null ? null : [T];\n    }\n"),
])
s=open(P+'strips.ts').read().replace("const T = (tag","const Tt = (tag").replace(".__T?.(tag, d); };\n",".__T?.(tag, d); };\n",1)
open(P+'strips.ts','w').write(s)
