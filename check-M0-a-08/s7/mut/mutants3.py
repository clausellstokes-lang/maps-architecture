#!/usr/bin/env python3
# check/M0-a-08-close-s7 — own targeted mutants. usage: mutants.py dry | run
import os, subprocess, sys, shutil, filecmp
S='/home/user/maps-scratch/waves/check-M0-a-08/s7'
MIR=f'{S}/mirror'; MUT=f'{S}/mutmirror'; RUNS=f'{S}/mut/runs'
K='packages/kernel/src/arr/'; TK='packages/testkit/'
KT='packages/kernel/test/arr/booleans-buffers'
BANDS='packages/kernel/test/arr/bands/'
TKT='packages/testkit/test/kernel/arr-booleans-buffers'
RUN='packages/testkit/test/runner/'
M=[]
def m(id,file,old,new,kill,promise,t=None): M.append(dict(id=id,file=file,old=old,new=new,kill=kill,promise=promise,t=t))
# ---- LINE 1
m('A01',K+'offsetFace.ts',"const r = regionOf([rings, parts.value], (w) => w[0] !== 0 && w[1] === 0);\n  return r.ok && r.value.length === 0 ? emptyResult() : r;",
  "const c = cutRegion([rings, parts.value], [(w) => w[0] !== 0 && w[1] === 0]);\n  const r: KernelResult<Ring[]> = c.ok ? { ok: true, value: c.value[0], warnings: [] } : { ok: false, code: c.code, detail: c.detail };\n  return r.ok && r.value.length === 0 ? emptyResult() : r;",
  [KT],'L1(a) one door: offsetFace through regionOf (the scan of callers)')
m('A02',K+'buffer.ts',"const r = regionOf([parts.value], (w) => w[0] !== 0);\n  return r.ok && r.value.length === 0 ? emptyResult() : r;",
  "const half = parts.value.length >> 1;\n  const first = regionOf([parts.value.slice(0, half)], (w) => w[0] !== 0);\n  if (!first.ok) return first;\n  const r = regionOf([[...first.value, ...parts.value.slice(half)]], (w) => w[0] !== 0);\n  return r.ok && r.value.length === 0 ? emptyResult() : r;",
  [KT],'L1(a) buffer hands its parts whole, in one call (MUTANT: the parts handed in groups)')
m('A03',K+'onePass.ts',"return r.ok ? ok(r.value[0], []) : err(r.code, r.detail);","return r.ok ? ok(r.value[0], [{ code: 'W_ATTRACTED', count: 1 } as never]) : err(r.code, r.detail);",
  [KT],'L1(c) no result carries a warning (MUTANT: a warning invented)')
m('A04',K+'booleans.ts',"export function booleans(op: BooleanOp, a: readonly Ring[], b: readonly Ring[], fill: FillRule): KernelResult<Ring[]> {",
  "export function booleans(op: BooleanOp, a: readonly Ring[], b: readonly Ring[], fill: FillRule, opts?: { by?: string }): KernelResult<Ring[]> {\n  if (opts?.by === 'overlay') return emptyResult();",
  [KT],'L1(b) the option goes (MUTANT: the option still read)')
m('A05',K+'onePass.ts',"      if (bad !== null) return err(bad.code, bad.detail);\n","      if (bad !== null && bad === undefined) return err(bad.code, bad.detail);\n",
  [KT,BANDS+'tileRings.test.ts'],"L1(d) the range check is cutRegion's (MUTANT: removed)")
m('A06',K+'onePass.ts',"Object.freeze([CYCLE_OPEN, BOUNDARY_OPEN, PIECES_CROSS])","Object.freeze([CYCLE_OPEN, BOUNDARY_OPEN])",
  [KT,BANDS+'exactread.test.ts'],'L1(d) the three texts (MUTANT: an engine text left out of the list)')
m('A07',K+'onePass.ts',"    if (failed === undefined) throw e;\n    return err('E_INVARIANT', failed);\n  }\n}\n\n/** The region one reader","    throw e;\n  }\n}\n\n/** The region one reader",
  [KT],'L1(d) cutRegion returns E_INVARIANT and never throws it')
m('A08',K+'onePass.ts',"const failed = ENGINE_REFUSALS.find((text) => e instanceof Error && e.message === `tx: ${text}`);\n    if (failed === undefined) throw e;",
  "const failed = ENGINE_REFUSALS.find((text) => e instanceof Error && e.message === `tx: ${text}`) ?? ENGINE_REFUSALS[0];",
  [KT],'L1(d) any other throw propagates')
m('A09',K+'booleans.ts',"return r.ok && r.value.length === 0 ? emptyResult() : r;","return !r.ok || r.value.length === 0 ? emptyResult() : r;",
  [KT],'L1(d) booleans passes the refusal on (swallowed as empty)')
m('A10',K+'insetRing.ts',"    const m = insetAt(ring, mid);\n    if (!m.ok) return m;","    const m = insetAt(ring, mid);\n    if (!m.ok) { hi = mid; continue; }",
  [KT],'L1(d) insetRing passes on a refusal at a trial distance of the bisection')
m('A11',K+'insetRing.ts',"  if (pts.length < 3) return ok([]);\n  return regionOf([[pts]], (w) => w[0] !== 0);",
  "  if (pts.length < 3) return ok([]);\n  const cut = regionOf([[pts]], (w) => w[0] !== 0);\n  if (cut.ok && cut.value.every((q) => { const xs = q.map((p) => p.x); const ys = q.map((p) => p.y); return Math.min(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) < LATTICE.attractCm; })) return ok([]);\n  return cut;",
  [KT],'L1(e) a region thinner than attraction is a ring; lastCm 499 pinned')
m('A12',K+'buffer.ts',"  const parts = bufferParts(chains, halfWidthCm, joins, ends);\n  if (!parts.ok) return parts;\n  const r = regionOf(",
  "  const parts = bufferParts(chains, halfWidthCm, joins, ends);\n  if (!parts.ok) return parts;\n  if (typeof halfWidthCm === 'number' && halfWidthCm < LATTICE_ATTRACT) return emptyResult();\n  const r = regionOf(",
  [KT],'L1(e) a 3 cm buffer is a ring (declared)',)
m('A13',K+'tileRings.ts',"  if (!r.ok) return err(r.code, r.detail);","  if (!r.ok) return ok(rings.map(() => []));",
  [KT,BANDS+'tileRings.test.ts'],'L1(d) tileRings passes the refusal on')
m('A14','packages/layout/src/enceinte/rungs.ts',"const region = booleans('union', [ccw(line)], [], 'nonzero');\n  if (!region.ok) return err(region.code, region.detail);\n  const outer","const region = (booleans as (...a: unknown[]) => ReturnType<typeof booleans>)('union', [ccw(line)], [], 'nonzero', { by: 'exact' });\n  if (!region.ok) return err(region.code, region.detail);\n  const outer",
  [KT+'/one-engine.test.ts'],"L2 pins: the scan for `by: '` in packages/*/src")
# ---- LINE 2
m('B01',K+'winding.ts',"/** The empty result. */","export function overlayRegion(): null {\n  return null;\n}\n\n/** The empty result. */",
  [KT+'/one-engine.test.ts'],'L2 the scan of deleted names (MUTANT: a name left)')
m('B02',K+'index.ts',"export { type EmptyResult, type Ring } from './winding.js';","export { type EmptyResult, type Ring } from './winding.js';\nexport const UNION_FAN_IN = 8;",
  ['packages/kernel/test/num/api-surface.test.ts',KT+'/one-engine.test.ts'],'L2 MUTANT: an export left (api-surface list)')
m('B03','bench/src/profile/counts.ts',"rollback,createPlat,mint,","rollback,createPlat,buildOverlay,mint,",
  [KT+'/one-engine.test.ts'],'L2(d) COUNT_FNS holds none of the deleted names')
# ---- LINE 3
m('C01',K+'kerb.ts',"const r = cutRegion([rings, parts], [(w) => w[0] !== 0 && w[1] === 0]);\n  check(r.ok","const r = cutRegion([rings, parts], [(w) => w[0] !== 0 && w[1] !== 0]);\n  check(r.ok",
  [BANDS+'exactPlain.test.ts',BANDS+'exactread.test.ts',BANDS+'consolidated.test.ts'],"L3 MUTANT: the parts' winding read as non-zero")
m('C02',K+'kerb.ts',"  if (parts.length === 0) return ownRings(rings);\n  const r = cutRegion(","  const r = cutRegion(",
  [BANDS+'exactPlain.test.ts',BANDS+'exactread.test.ts',BANDS+'vertexcontact.test.ts'],'L3(a) MUTANT: the verbatim case dropped')
m('C03',K+'onePass.ts',"    check(!piecesCross(c), PIECES_CROSS);\n","",
  [KT,BANDS+'exactread.test.ts'],'L3(b) the crossing check runs in every build (MUTANT: the check never run)')
m('C04',K+'onePass.ts',"      steps += 1;\n      check(steps <= pieces, CYCLE_OPEN);\n      cycleOf[h] = firstOf.length;","      steps += 1;\n      check(steps < pieces, CYCLE_OPEN);\n      cycleOf[h] = firstOf.length;",
  [KT],"L3(b) the face cycle's bound (MUTANT: one short — a lone triangle red)")
m('C05',K+'onePass.ts',"        steps += 1;\n        check(steps <= pieces, CYCLE_OPEN);\n        seen[origin(h)] = 1;","        steps += 1;\n        check(steps < pieces, CYCLE_OPEN);\n        seen[origin(h)] = 1;",
  [KT],"L3(b) the second walk's bound one short")
m('C06',K+'kerb.ts',"  check(r.ok, r.ok ? '' : r.detail);\n  return r.value[0];","  if (!r.ok) return [];\n  return r.value[0];",
  [BANDS+'exactread.test.ts'],'L3(a) where cutRegion refuses, exactRegion throws the detail through check')
m('C07',K+'kerb.ts',"    const listed = ENGINE_REFUSALS.find((m) => message === `tx: ${m}`);\n    if (listed === undefined) throw e;","    const listed = ENGINE_REFUSALS.find((m) => message === `tx: ${m}`) ?? 'x';",
  [BANDS+'exactread.test.ts'],'L3(c) exactTyped turns only a listed throw into E_INVARIANT')
m('C08',K+'onePass.ts',"  return base + (base + f >= 0 ? f + 1 : f);","  return base + f + 1;",
  [KT,BANDS+'derived.test.ts'],'L3(a) the rounding rule on roundedCrossing: an exact half away from zero in each quadrant',t="rounding|half")
m('C09',K+'onePass.ts',"  if (Math.abs(part - 0.5) > NEAR_HALF) return base + (part < 0.5 ? f : f + 1);","  if (Math.abs(part - 0.5) > 0) return base + (part < 0.5 ? f : f + 1);",
  [KT,BANDS+'derived.test.ts'],'L3(a) just under / just over a half decided exactly',t="rounding|half")
m('C10',K+'onePass.ts',"        check(steps <= 4 * half, BOUNDARY_OPEN);\n        g = next[g ^ 1];","        check(steps <= 0, BOUNDARY_OPEN);\n        g = next[g ^ 1];",
  [KT],'L3(b) the boundary walk bound is no false refusal (sanity: an absurd bound must go red)')
# ---- engine behaviour promised by the module comment (every caller is on it now)
m('D01',K+'onePass.ts',"    return ex * hx < 0 && ey * hy < 0;","    return ex * hx <= 0 && ey * hy <= 0;",[KT],'meetsCell: a corner belongs to the cell that owns both sides')
m('D02',K+'onePass.ts',"(straight === 'boundary' ? leaving[v] > 1 : degree[v] > 2)","(straight === 'boundary' ? leaving[v] > 2 : degree[v] > 2)",[KT,TKT+'/pins.test.ts'],'C-0206 (1): a vertex where the kept boundary meets itself stays')
m('D03',K+'onePass.ts',"    if (sum.every((w) => w === 0)) continue;\n","",[KT],'a piece no operand winds along is dropped (the cycle bound rests on it)')
m('D04',K+'onePass.ts',"  order.sort(byPoints);\n","",[KT],'no decision reads the input order')
m('D05',K+'onePass.ts',"winding[outer * k + j] += up ? -net[e * k + j] : net[e * k + j];","winding[outer * k + j] += up ? net[e * k + j] : -net[e * k + j];",[KT],"each part's winding read past the parts to its left")
# ---- LINE 4
m('E01',K+'tileRings.ts',"rings.map((_, i) => firstIs(i)), 'thirdEdge');","rings.map((_, i) => firstIs(i)), 'boundary');",[BANDS+'tileRings.test.ts',KT,TK+'test/kernel/arr-bands/harness.test.ts',TK+'test/runner/constructive.test.ts'],'L4 MUTANT: boundary for thirdEdge')
m('E02',K+'tileRings.ts',"    for (let j = 0; j < i; j += 1) if (w[j] !== 0) return false;\n    return w[i] !== 0;","    for (let j = i + 1; j < w.length; j += 1) if (w[j] !== 0) return false;\n    return w[i] !== 0;",[BANDS+'tileRings.test.ts'],'L4 MUTANT: the last ring for the first')
m('E03',K+'tileRings.ts',"const hole = r.value[i].find((piece) => area2(piece) < 0);","const hole = r.value[i].find((piece) => area2(piece) < 0 && piece.length < 0);",[BANDS+'tileRings.test.ts',TK+'test/kernel/arr-bands/harness.test.ts',TK+'test/kernel/arr-bands/attracted-input.test.ts'],'L4 the hole refusal E_DEGENERATE overlap as now')
m('E04',K+'tileRings.ts',"at: { x: hole[0].x, y: hole[0].y }, warnings: [] };","at: { x: hole[0].x, y: hole[0].y }, warnings: [{ code: 'W_ATTRACTED', count: 1 } as never] };",[BANDS+'tileRings.test.ts',TK+'test/kernel/arr-bands/harness.test.ts'],"L4 overlap's warnings []")
# ---- LINE 5
J=TK+'src/invariants/regionJudge.ts'
m('F01',J,"      const boundCm2 = SHARD_CM * perimeterOf(face);","      const boundCm2 = 2 * SHARD_CM * perimeterOf(face);",[TKT+'/harness.test.ts',RUN+'judges.test.ts'],"L5 MUTANT: the face rule's factor doubled (the strip of 4 cm)")
m('F02',J,"    ['snapped-shard', () => large, () => largeFaceCount(snapped)],\n","",[TKT+'/harness.test.ts'],'L5 MUTANT: the snap-rounded step left out of the shard rule (necks.json)')
m('F03',J,"  if (part !== null) return { verdict: { ...v, pass: false, failures: [...v.failures, 'face'] }, count: null, part, partRefused: false };\n","",[TKT+'/harness.test.ts',RUN+'judges.test.ts'],'L5(a) the face rule: a lost face above the limit fails')
m('F04',J,"  return Math.max(1, Math.ceil(0.001 * runs));","  return Math.max(2, Math.ceil(0.001 * runs) + 1);",[TKT+'/harness.test.ts',RUN+'primitives.test.ts'],'L5(a) the neck cap max(1, ceil(0.001 x cases))')
m('F05',J,"  for (const [side, faces, region] of [['ours', facesOf(mine), theirs], ['oracle', facesOf(theirs), mine]] as const) {","  for (const [side, faces, region] of [['ours', facesOf(mine), theirs]] as const) {",[TKT+'/harness.test.ts',RUN+'judges.test.ts'],'L5(a) the face rule on EITHER side')
m('F06',J,"  return ringProblems(rings).filter((p) => p !== 'edge below minEdge');","  return ringProblems(rings);",[TKT+'/harness.test.ts',RUN+'planted.test.ts',TK+'test/kernel/arr-bands/harness.test.ts'],'L5(b) an edge under minEdge is lawful in a region')
SUP=TK+'test/kernel/arr-booleans-buffers/support.ts'
m('F07',SUP,"  if (r.ok && out.length === 0 && strayHoles(r.value) > 0) out.push('invalid: a hole in no outer ring');\n","",[TKT+'/harness.test.ts'],'L5(b) strayHoles moved into judge')
m('F08',SUP,"  if (warningsOf(r).length > 0) out.push('a warning where nothing is attracted');\n","",[TKT+'/harness.test.ts',TKT+'/guard.test.ts'],"L5(b) the rule 'no warning' moved into judge")
m('F09',SUP,"  for (const e of ORACLE_ENGINES) expect(h.necks[e].cases, said(`necks against ${e}: ${h.necks[e].kept.join(' | ')}`)).toBeLessThanOrEqual(cap);\n","",[TKT+'/harness.test.ts'],'L5(a) one neck above the cap is a failure')
m('F10',SUP,"  if (af !== null && SETUP_CODES.has(af.refusal.code)) tallyRefusal(h, op, c.source, af.refusal, c);\n  else settle(h, 'arena refused the face');","  settle(h, 'arena refused the face');",[TKT+'/harness.test.ts'],"L5(b) tallyRefusal keeps the setup's refusals: the one pin")
m('F11',TK+'src/oracles/compare.ts',None,None,[],'placeholder',)
PR=TK+'src/invariants/primitives.ts'
m('F12',PR,"problems: r.code === 'E_INVARIANT' ? [`the region engine's own check failed: ${r.detail}`] : [],","problems: [],",[RUN+'planted.test.ts'],'L5(b) runner: E_INVARIANT from a region operation is an invalid output (MUTANT: a refusal swallowed)')
m('F13',PR,"problems: [...outputProblems(r.value, true), ...insideProblems(r.value, region, 'the kerb')]","problems: [...outputProblems(r.value), ...insideProblems(r.value, region, 'the kerb')]",[RUN+'planted.test.ts'],'L5(b) outputProblems KEEPS the minEdge rule for kerb')
m('F14',PR,"    if (count === 'neck') notes.push(`neck ${e}`);\n","",[RUN+'judges.test.ts',RUN+'primitives.test.ts',RUN+'planted.test.ts'],'L5(a) runner: a neck is a note, counted against the cap')
BS=TK+'test/kernel/arr-bands/support.ts'
m('F15',BS,"    if (answers.length > 0 && answers.every((r) => hasHole(r.rings))) keep(","    if (answers.length < 0) keep(",[TK+'test/kernel/arr-bands/harness.test.ts',TK+'test/kernel/arr-bands/attracted-input.test.ts'],'L4 WHEN overlap IS RIGHT: pieces laid where the snap-rounded piece has a hole are wrong')
m('F16',BS,"    else if (!holed.includes(true)) keep(","    else if (holed.length < 0) keep(",[TK+'test/kernel/arr-bands/harness.test.ts',TK+'test/kernel/arr-bands/attracted-input.test.ts'],"L4 WHEN overlap IS RIGHT: a refusal with no hole in either oracle's piece is a failure")
m('F17',J,"      if (Math.min(ax, bx) <= x && x <= Math.max(ax, bx) && Math.min(ay, by) <= y && y <= Math.max(ay, by)) return true;","      if ((x === ax && y === ay) || (x === bx && y === by)) return true;",[TKT+'/harness.test.ts',RUN+'primitives.test.ts',RUN+'judges.test.ts'],'L5(a) touchMergedFaceCount sees a vertex inside an edge')
m('F18',SUP,"    if (j.count === 'neck') {\n      h.necks[e].cases += 1;","    if (j.count === 'neck') {\n      h.necks[e].cases += 0;",[TKT+'/harness.test.ts'],'L5(a) a neck is counted')
m('F19',TK+'src/invariants/constructive.ts',"    if (count === 'neck') return `${e}: ${String(v.faces.ours)} faces against ${String(v.faces.oracle)}`;\n","",[RUN+'constructive.test.ts'],'L5(a) constructive.ts: a neck is none a drawn case may hold')

m('G01',BS,"      h.notes[`neck ${v.engine}`] = (h.notes[`neck ${v.engine}`] ?? 0) + 1;","      h.notes[`neck ${v.engine}`] = (h.notes[`neck ${v.engine}`] ?? 0) + 0;",[TK+'test/kernel/arr-bands/harness.test.ts',TK+'test/kernel/arr-bands/attracted-input.test.ts',TK+'test/kernel/arr-bands/agreement-tilerings.test.ts'],"L5(a)/L4 arr-bands judge: a neck is counted")
m('G02',BS,"  for (const e of ORACLE_ENGINES) expect(h.notes[`neck ${e}`] ?? 0).toBeLessThanOrEqual(neckCap(runs));\n","",[TK+'test/kernel/arr-bands/harness.test.ts',TK+'test/kernel/arr-bands/attracted-input.test.ts',TK+'test/kernel/arr-bands/agreement-tilerings.test.ts'],"L5(a)/L4 arr-bands judge: one neck above the cap fails the run")
m('G03',PR,"      notes.push(...j.notes);\n","",[RUN+'judges.test.ts',RUN+'primitives.test.ts',RUN+'planted.test.ts'],"L5(a) runner tileRings: a neck is a note")
M[:]=[x for x in M if x['old'] is not None]
# A12 needs a symbol that exists: use the literal 5 (attractCm) instead of an undefined name
for x in M:
    if x['id']=='A12': x['new']=x['new'].replace('LATTICE_ATTRACT','5')

EXTRA={'A01':[("import { regionOf } from './onePass.js';","import { cutRegion, regionOf } from './onePass.js';")]}
DROP=set()
M[:]=[x for x in M if x['id'] not in DROP]
def apply(x, root):
    p=f"{root}/{x['file']}"; s=open(p).read()
    for old,new in [(x['old'],x['new'])]+EXTRA.get(x['id'],[]):
        n=s.count(old)
        if n!=1: return f"{x['id']}: anchor count {n} in {x['file']}"
        s=s.replace(old,new)
    open(p,'w').write(s); return None

if sys.argv[1]=='dry':
    bad=0
    for x in M:
        s=open(f"{MIR}/{x['file']}").read(); n=s.count(x['old'])
        if n!=1: print('BAD',x['id'],n,x['file']); bad+=1
    print(len(M),'mutants,',bad,'bad anchors'); sys.exit(1 if bad else 0)
if sys.argv[1]=='list':
    for x in M: print(f"{x['id']}\t{x['file']}\t{x['promise']}\t{' '.join(x['kill'])}")
    sys.exit(0)
only=set(sys.argv[2:])
for x in M:
    if only and x['id'] not in only: continue
    rc=f"{RUNS}/{x['id']}.rc"
    if os.path.exists(rc): continue
    src=f"{MIR}/{x['file']}"; dst=f"{MUT}/{x['file']}"
    shutil.copyfile(src,dst)
    e=apply(x,MUT)
    if e: open(f"{RUNS}/{x['id']}.log",'w').write(e+'\n'); open(rc,'w').write('anchor\n'); shutil.copyfile(src,dst); continue
    w=subprocess.run(['python3','/home/user/maps-architecture/tools/test_budget.py'],capture_output=True,text=True).stdout.strip() or '1'
    cmd=['corepack','pnpm','exec','vitest','run',f'--maxWorkers={w}']+x['kill']+(['-t',x['t']] if x['t'] else [])
    env=dict(os.environ,PLAT_FUZZ_RUNS='300',PLAT_FUZZ_SEED='20261225')
    with open(f"{RUNS}/{x['id']}.log",'w') as lf:
        try: r=subprocess.run(cmd,cwd=MUT,env=env,stdout=lf,stderr=subprocess.STDOUT,timeout=1500).returncode
        except subprocess.TimeoutExpired: r='timeout'
    shutil.copyfile(src,dst)
    assert filecmp.cmp(src,dst,shallow=False)
    open(rc,'w').write(f"{r}\n")
print('mutants done')
