import re
p='/home/user/maps-scratch/dbg/plat/packages/layout/src/enceinte/trace.ts'
s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)>=1,a
    s=s.replace(a,b,n)
r("/** The registered name of","const T = (tag: string, d: unknown): void => { (globalThis as unknown as { __T?: (t: string, d: unknown) => void }).__T?.(tag, d); };\n\n/** The registered name of")
r("  const mask = pinMask(ring, pins);","  T('in', { encId, stage, ring0, gates: gateSites.map((g) => ({ o: g.ordinal, at: g.at })), ring, pins: [...pins], keep: [...crossed.keep], crossings: crossed.crossings, waters, core, band });\n  const mask = pinMask(ring, pins);")
r("  const rungs: WallRung[] = [];","  T('pulled', { line: pulled.line, off: pulled.offsetsCm });\n  T('smooth', { line });\n  const rungs: WallRung[] = [];")
r("    if (re.ok && reWhy === null) return re.value;","    T('reoffset', { why: reWhy, det: re.ok ? null : re.detail, from: l, line: re.ok ? re.value : null });\n    if (re.ok && reWhy === null) return re.value;")
r("    rungs.push(unWhy === null ?","    T('union', { why: unWhy, raw: un.ok ? un.value : null, line: cand });\n    rungs.push(unWhy === null ?")
r("        const why = accept(again);","        const why = accept(again);\n        T('retry', { base: bases.indexOf(b), i: retries.findIndex((q) => q.p === p && q.smooth === smooth), why, line: again, p: p.line });")
r("    line = fixed;\n","    line = fixed;\n    T('fixed', { line });\n")
r("  const committed = k.tx(","  T('final', { line, pinned, knots, plat: k.plat(arena) });\n  const committed = k.tx(")
r("  if (!committed.ok) return err(committed.code, committed.detail);\n","  T('committed', { ok: committed.ok, code: committed.ok ? null : committed.detail, plat: k.plat(arena), k });\n  if (!committed.ok) return err(committed.code, committed.detail);\n")
open(p,'w').write(s)
