import subprocess,shutil,os,re,sys,filecmp,time
W='/home/user/maps-scratch/waves/build-M0-c-02-s16/'; O=W+'mut/'; os.makedirs(O,exist_ok=True)
T='/home/user/maps-architecture/plat/'; M='/home/user/maps-scratch/waves/selfcheck-build-M0-c-02-fix-s16/plat/'
S='packages/layout/src/enceinte/'; E='packages/layout/test/enceinte/'
C='course.ts';R=['repair'];
L='''    if (gap <= CORNER_STRETCH_CM && corners.length > 0) return corners.map(({ p, s }) => ({ at: p, s, kind: 'set' }));'''
PUT="line = putAgain(line.flatMap((a, i) => (cut.has(i) ? [a, ...pointsOf(a, line[i + 1 === line.length ? 0 : i + 1], stretchOf(line, i))] : [a])));"
muts={
# LINE 1
'1a-middle':(C,[(L,"    if (gap <= CORNER_STRETCH_CM) return [{ at: lat(loop.at(a.s + gap * 0.5)), s: a.s + gap * 0.5, kind: 'set' }];")],R,'LINE 1'),
'1b-nearest-corner-only':(C,[(L,"    if (gap <= CORNER_STRETCH_CM && corners.length > 0) return corners.slice().sort((p, q) => Math.abs(p.go - gap / 2) - Math.abs(q.go - gap / 2)).slice(0, 1).map(({ p, s }) => ({ at: p, s, kind: 'set' }));")],R,'cure-relief'),
'1c-corners-of-the-edge-given':(C,[("    g.crossed.forEach((p, j) => {\n      const go = roundOf(loop.along[j] - a.s, length);","    input.edge.forEach((p) => {\n      const at = loop.of(p);\n      const go = roundOf(at - a.s, length);"),("corners.push({ p, s: loop.along[j], go })","corners.push({ p, s: at, go })")],R,'LINE 1'),
'1d-no-100cm':(C,[("const CORNER_CLEAR_CM = 100;","const CORNER_CLEAR_CM = 0;")],R,'LINE 1'),
# LINE 3
'3-01-not-again':(C,[(PUT,PUT.replace('putAgain(','(').replace('[a])));','[a])));'))],R,'LINE 3'),
'3-02-middle-beside-gate':(C,[("return a.kind === 'gate' ? off : gap - off;","return half;")],R,'LINE 3'),
'3-03-from-the-other-stop':(C,[("return a.kind === 'gate' ? off : gap - off;","return a.kind === 'gate' ? gap - off : off;")],R,'LINE 3'),
'3-04-no-24m':(C,[("GATE_SPACING * spacing, gap - GATE_BANK_CM)","GATE_SPACING * spacing, gap)")],R,'LINE 3'),
'3-05-once-after-the-loop':(C,[(PUT,PUT.replace('putAgain(','(')),("  // The gates left at their old places, in the ring's order.","  line = putAgain(line);\n  // The gates left")],R,'LINE 3'),
'3-06-own-side-alone':(C,[("const cut = putGate(street, bends.map((q) => q.at), false);\n        const side = cut === null ? bends.slice(1, -1).filter((q) => go(q.s) <= go(p.s)).length : cut.side;","const side = bends.slice(1, -1).filter((q) => go(q.s) <= go(p.s)).length;\n        const cut = putGate(street, bends.slice(side, side + 2).map((q) => q.at), false);")],R,'LINE 3'),
'3-07-next-gate-only':(C,[("      const put = onEdge.map((p) => {\n        const street = p.street as number;\n        const cut = putGate(street, bends.map((q) => q.at), false);","      const put = onEdge.map((p) => {\n        const street = p.street as number;\n        const here = run.indexOf(p);\n        const next = run[here - 1]?.kind === 'set' || run[here + 1]?.kind === 'set';\n        const cut = next ? putGate(street, bends.map((q) => q.at), false) : null;")],R,'LINE 3'),
'3-08-band-asked':(C,[("bends.map((q) => q.at), false)","bends.map((q) => q.at), true)")],R,'LINE 3'),
'3-09-between-two-gates':(C,[("if (a.kind === 'gate' && b.kind === 'gate' && stops","if (false && stops")],R,'LINE 3'),
'3-10-beyond-one-side':(C,[("const beyond = [first, last]","const beyond = [first]")],R,'LINE 3'),
'3-11-beyond-however-short':(C,[(">= 2 * GATE_BANK_CM",">= HALVING_MIN_CM")],R,'LINE 3'),
'3-12-list-order':(C,[(".filter((q) => q.side === side).sort((p, q) => p.off - q.off)",".filter((q) => q.side === side)")],R,'LINE 3'),
'3-13-keeps-its-place':(C,[("const s = cut === null ? p.s : a.s + cut.share * roundOf(bends[side + 1].s - a.s, length);","const s = p.s;")],R,'LINE 3'),
'3-14-entry-stays':(C,[("    unplaced.delete(index);\n","")],R,'LINE 3'),
'3-15-entries-before-the-loop':(C,[("  for (let round = 0; round < HALVING_ROUNDS; round += 1) {\n    const cut = cutSides","  const early = new Map(unplaced);\n  for (let round = 0; round < HALVING_ROUNDS; round += 1) {\n    const cut = cutSides"),("? unplaced.get(anchor.index)","? early.get(anchor.index)")],R,'LINE 3'),
'3-16-streets-order':(C,[("  for (const { anchor } of slots) {\n    const why","  for (const { anchor } of [...slots].sort((p, q) => (p.anchor?.index ?? 0) - (q.anchor?.index ?? 0))) {\n    const why")],R,'LINE 3'),
'3-17-first-cut':(C,[("if (d >= far || waters","if (best !== null || waters")],R,'LINE 3'),
'3-18-first-cut-again':(C,[("if (d >= far || waters","if ((banded ? d >= far : best !== null) || waters")],R,'LINE 3'),
'3-19-nearest-where-it-stands':(C,[("    const { at: old, line } = streets[index];\n    let best: { p","    const { at: old, line } = streets[index];\n    const now = gates[index];\n    let best: { p"),("const d = dist(p, old);\n        if (d >= far || waters","const d = dist(p, banded ? old : now);\n        if (d >= far || waters")],R,'LINE 3'),
# LINE 2
'2-01-whole-crossed-edge':('water.ts',[("keep: r.keep, shores: r.shores };","keep: r.keep, shores: [[...r.ring, r.ring[0]]] };")],['course','trace'],None),
'2-02-not-in-the-proof-before':('trace.ts',[("filter((i) => [ring0, ...banks].every","filter((i) => [ring0].every")],['banks'],None),
'2-03-not-in-the-proof-inside':('trace.ts',[(" && banks.every((r) => sideDeparture(q,"," && [].every((r) => sideDeparture(q,")],['banks'],None),
'2-04-not-in-the-simplify':('trace.ts',[(" || banks.some((r) => sideHolds(a, b, r, limit))) continue;",") continue;")],['trace','banks'],None),
'2-05-not-in-the-rung':('trace.ts',[("core, wet, shores) ??","core, wet) ??")],['banks'],None),
'2-06-closed-ring':('plane.ts',[("return [...line, ...line.slice(1, -1).reverse()];","return [...line];")],['banks'],None),
'2-07-commit-hands-none':('commit.ts',[("shores: c.shores }","shores: [] }")],['banks'],None),
'2-08-band-widened':('trace.ts',[("const limit = bandLimit(proofBand);","const limit = bandLimit(proofBand) + 300;"),],['banks','laid'],None),
'2-09-far-bank':('water.ts',[("shores.push([entry, ...arc.vertices, end]);","{ const o = waters[a.w].ring; const j0 = o.findIndex((v) => v === arc.vertices[0]); shores.push(arc.vertices.length === 0 ? [end, ...o.slice(b.j + 1), ...o.slice(0, b.j + 1), entry] : [...o.slice(j0 + arc.vertices.length), ...o.slice(0, j0)]); }")],['banks'],None),
'2-10-a-crossing-gives-one':('water.ts',[("    const from = out.length - 1;\n    if (!chord) {","    shores.push([entry, end]);\n    const from = out.length - 1;\n    if (!chord) {")],['course','trace'],None),
'2-11-not-in-the-course':(C,[("const lines = [edge, ...made.shores.map(thereAndBack)];","const lines = [edge];")],['repair'],'LINE [12]'),
# LINE 4
'4a-crossings-within-a-metre':(C,[("dist(z, p) < 100","dist(z, p) < 0")],['course'],None),
'4b-ends-of-the-side':(C,[("x.u < 0.02 || x.u > 0.98","x.u < 0 || x.u > 1")],['course'],None),
'4c-core-clear':(C,[("const CORE_CLEAR_CM = 200;","const CORE_CLEAR_CM = 0;")],['course'],None),
'4d-pin-lost':('trace.ts',[("why = un.detail === 'fixed' ? 'pin_lost' : 'empty';","why = 'empty';")],['words'],None),
}
only=sys.argv[1:]
for f in os.listdir(T+S): shutil.copy(T+S+f,M+S+f)
subprocess.run(['cp','-r',T+E+'.',M+E])
for n,(f,edits,tests,flt) in muts.items():
    if only and n not in only: continue
    if not only and os.path.exists(O+n+'.rc'): continue
    s=open(T+S+f).read()
    for a,b in edits:
        assert s.count(a)==1,(n,s.count(a),a[:70]); s=s.replace(a,b)
    open(M+S+f,'w').write(s); t0=time.time()
    cmd=['corepack','pnpm','exec','vitest','run','--maxWorkers=1','--bail=1',*[E+t+'.test.ts' for t in tests]]+(['-t',flt] if flt else [])
    r=subprocess.run(cmd,cwd=M,capture_output=True,text=True); out=r.stdout+r.stderr
    open(O+n+'.log','w').write(out); shutil.copy(T+S+f,M+S+f); assert filecmp.cmp(T+S+f,M+S+f,False)
    open(O+n+'.rc','w').write(str(r.returncode))
    fail=re.findall(r'FAIL\s+(.*)',out)[:1]; err=re.findall(r'((?:Assertion|Type|Reference|Range)?Error: .*)',out)[:1]
    print(n,'RED' if r.returncode else '*** GREEN',f'{time.time()-t0:.0f}s',(fail[0].split('enceinte/')[-1][:130] if fail else ''),'|',(err[0][:110] if err else ''),flush=True)
print('done')
