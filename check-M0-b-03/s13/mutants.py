#!/usr/bin/env python3
# The closing checker's own mutants of M0-b-03 S13 (lane check/M0-b-03-close-s13). Two mirrors, one mutant each at a time, one worker.
# usage: mutants.py check | base | run [ids…]   — a result is mut/<id>.rc (JSON), logs beside it; a finished id is never run again.
import os, shutil, subprocess, sys, threading, queue, json, time
D='/home/user/maps-scratch/waves/check-M0-b-03/s13'
TREE='/home/user/maps-architecture/plat'
LI='packages/layout/src/infill/'
ST,FA,W,G,L,J=LI+'stage.ts',LI+'plan/fabric.ts',LI+'plan/write.ts',LI+'plan/groups.ts',LI+'plan/ladder.ts',LI+'plan/judge.ts'
DI,PN,RF=LI+'deepInterior.ts',LI+'planner.ts',LI+'plan/refused.ts'
BA,CU,P1='packages/layout/src/pipeline/base.ts','packages/layout/src/fields/cuts.ts','packages/layout/src/fields/pass1.ts'
MO='packages/model/src/schema/order.ts'
RD,FX,DC,TB=['packages/testkit/src/ladders/'+x for x in ('readers.ts','fixtures.ts','declared.ts','table.ts')]
SG,ME,RU='bench/src/bentcut/signature.ts','bench/src/fusion/measure.ts','bench/src/fusion/runs.ts'
T={
 'fabric':['packages/layout/test/infill/plan/fabric.test.ts'],
 'ground':['packages/layout/test/infill/plan/ground.test.ts'],
 'fillet':['packages/layout/test/infill/planner/fillet.test.ts'],
 'cuts':['packages/layout/test/fields/cuts.test.ts'],
 'quarters':['packages/layout/test/pipeline/base/quarters.test.ts'],
 'basetable':['packages/layout/test/pipeline/base/table.test.ts'],
 'fields':['packages/layout/test/fields'],
 'chain':['packages/testkit/test/ladders/chain.test.ts'],
 'ladders':['packages/testkit/test/ladders/rungs-s8.test.ts','packages/testkit/test/ladders/table.test.ts','packages/testkit/test/ladders/coverage.test.ts'],
 'model':['packages/model/test/digest/leaf.test.ts','packages/model/test/schema/schema.test.ts'],
 'sig':['bench/test/bentcut/signature.test.ts'],
 'pieces':['bench/test/fusion/pieces.test.ts'],
 'drift':['bench/test/fusion/drift.test.ts'],
 'derive':['bench/test/fusion/derive.test.ts'],
 'registry':['packages/layout/test/infill/fabric/registry.test.ts'],
 'plan':['packages/layout/test/infill/plan/'+x+'.test.ts' for x in ('groups','write','commit','refused','ladder')],
 'written':['bench/test/plan-first/written-integrated.test.ts'],
 'same':['bench/test/plan-first/ladder-faces.test.ts'],
}
NEAREST="const v = discreteCell(rows, set.bands[(() => { const e = [0, ...set.cuts, 1]; let best = 0; let bd = Infinity; for (let i = 0; i < set.bands.length; i += 1) { const d = Math.abs(prosperity - (e[i] + e[i + 1]) / 2); if (d < bd) { bd = d; best = i; } } return best; })()], set.bands);"
BAND="const v = discreteCell(rows, bandOf(prosperity, set), set.bands);"
PROS="prosperity: placeInOrder(districtValue(input.fields.prosperity, d.id), d.id, order, hysteresis),"
OWN="q.district === district ? 0 : mean - q.mean"
# id, line, [(file, old, new)…], what, [test sets]   — old 'LINE:<prefix>' deletes the one line that starts so
M=[
 # ---- LINE 1
 ('A1','1',[(ST,"      together.set(fabric, all);\n","")],'runS8: partitionAll called again for every district of the fabric',['fabric']),
 ('A2','1',[(W,"        seams: shared.seams,\n","")],'townStage.result: the seams as the district\'s own write left them (the first group\'s for its districts)',['fabric']),
 ('A3','1',[(W,"  ctx.live.push(...result.minted);\n","")],'handOn: the live list left empty',['fabric']),
 ('A4','1',[(W,"  if (tell !== null) for (const [code, n] of result.warningList) tell(code, n);\n","")],'handOn: the warnings not told',['fabric']),
 ('A5','1',[(ST,"const own = order.filter((x) => fabrics.get(x.district.fabric) === fabric);","const own = order.filter((x) => fabrics.get(x.district.fabric) !== undefined);")],'runS8: partitionAll given the districts of another fabric too',['fabric']),
 ('A5b','1',[(ST,"const own = order.filter((x) => fabrics.get(x.district.fabric) === fabric);","const own = order.filter((x) => fabrics.get(x.district.fabric) !== undefined);"),(FA,"  for (const { district, record } of districts) if (record.fabric !== BENT_CUT) throw new RangeError(`PlannedFabric: district ${district} asks for fabric '${record.fabric}', not ${BENT_CUT}`);\n","")],'the same, and PlannedFabric does not look at the fabric asked for',['fabric']),
 ('A6','1',[(W,"report: { ...report, rungs: [...report.rungs, ...rungs], warnings },","report: { ...report, warnings },")],'townStage.result: the commit line left out',['fabric','ladders']),
 ('A7','1',[(G,"    if (next === null) return { job, plan: item.plan, commit: barred.length, refusals, lost: 0, today: null, refused: null };","    if (next === null) {\n      stage.today(job);\n      return { job, plan: item.plan, commit: barred.length, refusals, lost: 0, today: null, refused: null };\n    }")],'again: today called for a district whose new plan stands',['fabric','plan']),
 ('A8','1',[(ST,"import { PlannedFabric } from './plan/fabric.js';","import { BentCutFabric } from './bentCutFabric.js';"),(ST,"new Map([[BENT_CUT, PlannedFabric]])","new Map([[BENT_CUT, BentCutFabric]])")],'BASE_FABRICS: the arena\'s ladder registered',['registry','fabric']),
 ('A8b','1',[(BA,"import { BENT_CUT } from '../infill/bentCutFabric.js';","import { BENT_CUT, BentCutFabric } from '../infill/bentCutFabric.js';"),(BA,"registry.fabric.set(BENT_CUT, PlannedFabric);","registry.fabric.set(BENT_CUT, BentCutFabric);")],'registerBase: the arena\'s ladder registered',['basetable']),
 ('A9','1',[(ST,"        shared.seams = r.value.seams;\n","")],'runS8: the seams of a fabric without partitionAll not carried on',['fabric']),
 ('A10','1',[(W,"outcome: i < x.commit ? 'cut' : 'none'","outcome: 'cut'")],'the commit line that led to the arena\'s ladder says cut',['fabric']),
 ('A12','1',[(FA,"const parts: PlanParts = prove === undefined ? PARTS : {","const parts: PlanParts = prove === undefined || true ? PARTS : {")],'PlannedFabric: FabricFaults.prove never asked',['fabric','ladders']),
 ('A13','1',[(W,"    delete ctx.faults;\n","")],'townStage: the arena\'s ladder handed the faults',['fabric','plan']),
 # ---- LINE 2
 ('B1','2',[(PN,"  const floor = Math.max(wMin, LATTICE.minEdgeCm);\n  const sharp = (u: number | null, why: FilletPlan['sharpBecause'], chordCm = floor)","  const floor = Math.max(minFrontageCm, LATTICE.minEdgeCm);\n  const sharp = (u: number | null, why: FilletPlan['sharpBecause'], chordCm = floor)"),(PN,"fitFillet(sides.rings, A, K, B, wMin, cells.minSamplePoints)","fitFillet(sides.rings, A, K, B, minFrontageCm, cells.minSamplePoints)")],'filletOf: the factor on the chance only',['fillet','ground']),
 ('B2','2',[(PN,"sharpChance(A, K, B, wMin);\n  const floor","sharpChance(A, K, B, minFrontageCm);\n  const floor")],'filletOf: the factor on the chord only',['fillet','ground']),
 ('B3','2',[(PN,"const wMin = cells.frontageFactor * minFrontageCm;","const wMin = cells.frontageFactor * cells.frontageFactor * minFrontageCm;")],'filletOf: the factor twice',['fillet','ground']),
 ('B4','2',[(L,"minFrontageM: minFrontage(bands), cutKind: 'way', table: cutT","minFrontageM: 1.75 * minFrontage(bands), cutKind: 'way', table: cutT")],'plan/ladder planBase: the caller\'s minFrontageM multiplied as well',['ground','fillet']),
 ('B5','2',[(PN,"const wMin = cells.frontageFactor * minFrontageCm;","const wMin = 1.75 * minFrontageCm;")],'filletOf: 1.75 written, the table not read',['fillet','ground']),
 ('B6','2',[(PN,"sharpBecause'], chordCm = floor)","sharpBecause'], chordCm = Math.max(minFrontageCm, LATTICE.minEdgeCm))")],'filletOf: a corner left sharp by the draw reports w_min as its chord',['fillet','ground']),
 # ---- LINE 3
 ('C1','3a',[(DI,BAND,NEAREST)],'laneFallsToAlley: the flag of the nearer band centre',['ground']),
 ('C2','3a',[(DI,BAND,"const v = discreteCell(rows, set.bands[Math.max(0, set.bands.indexOf(bandOf(prosperity, set)) - 1)], set.bands);")],'laneFallsToAlley: the flag read at the band below',['ground']),
 ('C14','3a',[(W,"laneFallsToAlley: laneFallsToAlley(job.ctx.prosperity, job.ctx.tables?.interior), ...extra","...extra")],'townStage: the flag not handed to the plans',['ground','fabric']),
 ('C14b','3a',[(W,"laneFallsToAlley: laneFallsToAlley(job.ctx.prosperity, job.ctx.tables?.interior), ...extra","laneFallsToAlley: true, ...extra")],'townStage: the flag always yes',['ground','fabric']),
 ('C3','3b',[(J,"const LEAST_CIRCLE = 0.58;","const LEAST_CIRCLE = 1;")],'underFloor: 0.58 as 1',['ground']),
 ('C19','3b',[(J,"const LEAST_CIRCLE = 0.58;","const LEAST_CIRCLE = 0.6;")],'underFloor: 0.58 as 0.6 (above 2 - sqrt 2)',['ground']),
 ('C4','3b',[(J,"return !(shortSide(rings[0]) >= minWidthCm) || (ground && circleOf(rings).thicknessCm < LEAST_CIRCLE * minWidthCm);","return ground ? circleOf(rings).thicknessCm < LEAST_CIRCLE * minWidthCm : !(shortSide(rings[0]) >= minWidthCm);")],'underFloor: the circle in place of the box',['ground']),
 ('C5','3b',[(J,"(ground && circleOf(rings).thicknessCm < LEAST_CIRCLE * minWidthCm)","(ground && circleOf([rings[0]]).thicknessCm < LEAST_CIRCLE * minWidthCm)")],'underFloor: the circle of the outer ring alone',['ground']),
 ('C13','3b',[(L,"settled: true, ground: true, spines: fallingSpines","settled: true, ground: false, spines: fallingSpines")],'AT_THE_SWITCH: ground off',['ground','fabric']),
 ('C17','3b',[(L,"settled: false, ground: false, spines: todaysSpines","settled: false, ground: true, spines: todaysSpines")],'AS_THE_ARENA: ground on',['plan','same']),
 ('C6','3b',[(L,"const area = unread ? areaOf(this.canonical(item.face)[0] ?? []) : rings.length","const area = unread ? 0 : rings.length")],'makeBlock: the area of an unread block left 0',['ground']),
 ('C15','3b',[(L,"if (how === 'court' || unread) this.residueArea += area;","if (how === 'court') this.residueArea += area;")],'makeBlock: an unread block not in the residue',['ground']),
 ('C16','3b',[(L,"    if (unread) this.warn('W_BLOCK_EDGE_UNREAD');\n","")],'makeBlock: no W_BLOCK_EDGE_UNREAD',['ground']),
 ('C7','3c',[(L,"  if (part === undefined) return 'lost';","  if (part === undefined) return 'same';")],'record: lost counted as same',['ground']),
 ('C8','3c',[(L,"      this.settledCount.read += 1;\n      const now = face < 0 ? null : this.edgeOf(this.town, face);","      if (face < 0) continue;\n      this.settledCount.read += 1;\n      const now = this.edgeOf(this.town, face);")],'settle: a seed in no face passed over',['ground']),
 ('C8b','3c',[(G,"    done.read += 1;\n    const now = face < 0 ? null : edgeOf(town, face);","    if (face < 0) continue;\n    done.read += 1;\n    const now = edgeOf(town, face);")],'settleOnMap: a seed in no face passed over',['ground']),
 ('C8c','3c',[(L,"const was = now?.ok === true ? record(this.blockFaces, s, now.value) : 'lost';","const was = now?.ok === true ? record(this.blockFaces, s, now.value) : 'same';")],'settle: an edge unread counted as same',['ground']),
 ('C9','3c',[(G,"    if (lost > 0) stage.lost(x.job, lost);\n    return { ...x, lost };","    return { ...x, lost: 0 * lost };")],'the warning on the plan\'s own settling alone: the stage\'s end tells nobody',['ground']),
 ('C10','3c',[(W,"    lost: (_job, pieces) => warningSink(sc)?.(LOST, pieces),","    lost: () => undefined,")],'the stage\'s end told to the report and not to the sink',['ground']),
 ('C11','3c',[(W,"      if (x.lost > 0) warnings = { ...warnings, [LOST]: (warnings[LOST] ?? 0) + x.lost };\n","")],'the stage\'s end told to the sink and not to the report',['ground']),
 ('C12','3d',[(L,"[OFF_RINGS, 'off-rings'], [ACROSS_TIP, 'across-tip']","[OFF_RINGS, 'across-tip'], [ACROSS_TIP, 'off-rings']")],'the two names swapped',['ground']),
 ('C12b','3d',[(L,"forget(COPY_ONLY.get(r.detail) ?? r.code)","forget(r.code)")],'the two refusals under the code of every other',['ground']),
 # ---- LINE 4
 ('D1','4',[(RD,"else if (r.rung === 'commit' && took)","else if (r.rung === 'commit')")],'readS8 counts a refused commit line',['ladders']),
 ('D2','4',[(FX,"LINE:  { id: 'cut/commit'","")],'the row without its fixture',['ladders']),
 ('D3','4',[(FX,"return asked === 1 ? err(","return asked === 0 ? err(")],'the fixture\'s refusal never made',['ladders']),
 ('D4','4',[(DC,"LINE:  'S8 F-CUT commit'","")],'declared.ts does not map commit',['ladders']),
 ('D5','4',[(ST,"'substitution', 'commit'] },","'substitution'] },")],'S8\'s declared F-CUT ladder without commit',['registry','ladders']),
 # ---- LINE 5
 ('E1','5',[(BA,PROS,"prosperity: districtValue(input.fields.prosperity, d.id),")],'baseS8Input: the mean handed on',['quarters','chain']),
 ('E2','5',[(CU,"const over = (d: number): number => (hysteresis > 0 ? Math.max(0, Math.min(2 * hysteresis, d + hysteresis)) : d > 0 ? 1 : d < 0 ? 0 : 0.5);\n  const whole = hysteresis > 0 ? 2 * hysteresis : 1;","const over = (d: number): number => (d > 0 ? 1 : d < 0 ? 0 : 0.5);\n  const whole = 1;")],'placeInOrder: the ramp left out',['cuts']),
 ('E3','5',[(CU,OWN,"q.district === district ? hysteresis : mean - q.mean")],'placeInOrder: the own land counted whole',['cuts']),
 ('E4','5',[(CU,OWN,"q.district === district ? -hysteresis : mean - q.mean")],'placeInOrder: the own land not counted',['cuts']),
 ('E5','5',[(BA,PROS,"prosperity: placeInOrder(order.find((q) => q.district === d.id)?.mean ?? districtValue(input.fields.prosperity, d.id), d.id, order, hysteresis),")],'baseS8Input: the recorded mean handed to placeInOrder',['quarters','basetable','chain']),
 ('E6','5',[(CU,OWN,"mean - q.mean")],'placeInOrder: the own land by the ramp',['cuts']),
 ('E7','5',[(P1,"if (fc.field === 'prosperity') bands.order","if (fc.field === 'density') bands.order")],'fieldsPass1: the order on the density field',['cuts','quarters']),
 ('E7b','5',[(P1,"if (fc.field === 'prosperity') bands.order","if (fc.field !== 'x') bands.order")],'fieldsPass1: the order on every field',['cuts','fields']),
 ('E8','5',[(MO,"'source', 'epoch', 'order'],","'source', 'epoch'],")],'SCHEMA_ORDER.fieldBands without order',['model']),
 ('E9','5',[(BA,PROS,PROS+"\n      bands: granularityBands(placeInOrder(districtValue(input.fields.prosperity, d.id), d.id, order, hysteresis), rungProfile(site.rung), { set: input.fields.prosperity.bands }),"),(BA,"import { s8Stage, type S8District, type S8Input } from '../infill/stage.js';","import { s8Stage, type S8District, type S8Input } from '../infill/stage.js';\nimport { granularityBands } from '../infill/granularityBands.js';")],'baseS8Input: the town\'s own cuts handed on as well',['quarters','chain']),
 ('E10','5',[(P1,"    if (f.bands.order === undefined) continue;\n","    if (f.bands.order === undefined || f.bands.order !== undefined) continue;\n")],'fieldsDigest does not write the order',['fields','quarters']),
 ('E11','5',[(RU,"return bandOf(land > 0 ? poorer / land : 0.5, defaultBandCuts());","return bandOf(mean, fields.prosperity.bands);")],'bench runs.ts: a quarter labelled by its mean',['derive']),
 ('E12','5',[(CU,"land: own.reduce((n, fv) => n + fv.cells, 0)","land: own.length")],'quarterOrder: the land in faces, not cells',['cuts']),
 # ---- LINE 6
 ('F1','6',[(FA,"laid === undefined ? {} : { laid }","{}")],'PlannedFabric: the ear left out of the stage',['sig']),
 ('F2','6',[(SG,"void told.set(lane, { face, plan, cut })","void (told.has(lane) || told.set(lane, { face, plan, cut }))")],'replayDistrict: a lane of a refused plan measured',['sig']),
 ('F5','6',[(SG,"if (x === undefined) return 'the stage did not tell of it';","if (x === undefined) return null;")],'replayDistrict: a planner cut the ear was not told of is no miss',['sig']),
 ('F3','6',[(ME,"const halves = b.land.filter((x) => x.kind === 'half');","const halves = b.land.filter((x) => x.kind === 'half').reverse();")],'landPieces: the halves handed out in the other order',['pieces']),
 ('F4','6',[(ME,", ...further.map((x) => ({ seed: x.seed, stop: x.kerb }))];","];")],'landPieces: the further parts skipped',['pieces','drift']),
 ('F7','6',[(ME,"stop: halves.length > 0 ? (halves[i]?.kerb ?? []) : b.kerb","stop: b.kerb")],'landPieces: a half compared with the block\'s one edge',['pieces']),
 # ---- addendum G
 ('G1','G',[(W,"        handOn(r, { widths, live }, sc);\n","        handOn(r, { widths, live }, job === items[0].job ? sc : ({ ...sc, report: undefined } as typeof sc));\n")],'of a batch of several districts only the first one\'s warnings are told',['written','fabric']),
]
def edit(text, old, new, path):
    if old.startswith('LINE:'):
        pre=old[5:]; lines=text.split('\n'); hit=[i for i,l in enumerate(lines) if l.startswith(pre)]
        if len(hit)!=1: raise SystemExit(f'{path}: {len(hit)} lines start with {pre!r}')
        del lines[hit[0]]; return '\n'.join(lines)
    if text.count(old)!=1: raise SystemExit(f'{path}: {text.count(old)} occurrences of {old[:70]!r}')
    return text.replace(old,new)
def run(mirror, files, log):
    cmd=['corepack','pnpm','exec','vitest','run','--maxWorkers=1',*files]
    t0=time.time()
    with open(log,'w') as f:
        try: r=subprocess.run(cmd,cwd=mirror,stdout=f,stderr=subprocess.STDOUT,timeout=3000).returncode
        except subprocess.TimeoutExpired: r=124
    return r, round(time.time()-t0)
def one(mirror, m):
    mid,line,edits,what,sets=m
    rc=f'{D}/mut/{mid}.rc'
    if os.path.exists(rc): return
    files=sorted({e[0] for e in edits})
    try:
        for f in files:
            text=open(f'{TREE}/{f}').read()
            for (ff,old,new) in edits:
                if ff==f: text=edit(text,old,new,f)
            open(f'{mirror}/{f}','w').write(text)
        res={}
        for s in sets:
            r,sec=run(mirror,T[s],f'{D}/mut/{mid}.{s}.log'); res[s]=[r,sec]
            if r!=0: break   # killed: the first red set is enough
    finally:
        for f in files: shutil.copyfile(f'{TREE}/{f}',f'{mirror}/{f}')
    json.dump({'id':mid,'line':line,'what':what,'sets':res,'killed':any(v[0]!=0 for v in res.values())},open(rc,'w'))
def base(mirror, s):
    rc=f'{D}/mut/base.{s}.rc'
    if os.path.exists(rc): return
    r,sec=run(mirror,T[s],f'{D}/mut/base.{s}.log'); json.dump({'set':s,'rc':r,'sec':sec},open(rc,'w'))
def pool(jobs):
    q=queue.Queue()
    for j in jobs: q.put(j)
    def work(mirror):
        while True:
            try: fn,arg=q.get_nowait()
            except queue.Empty: return
            fn(mirror,arg)
    th=[threading.Thread(target=work,args=(f'{D}/{m}',)) for m in ('m1','m2')]
    for t in th: t.start()
    for t in th: t.join()
if __name__=='__main__':
    mode=sys.argv[1]
    if mode=='check':
        ids=[m[0] for m in M]; assert len(ids)==len(set(ids))
        for m in M:
            for f in sorted({e[0] for e in m[2]}):
                text=open(f'{TREE}/{f}').read()
                for (ff,old,new) in m[2]:
                    if ff==f: text=edit(text,old,new,f)
            for s in m[4]: assert s in T, s
        print(len(M),'mutants ok')
    elif mode=='base': pool([(base,s) for s in T])
    elif mode=='run':
        want=set(sys.argv[2:]); pool([(one,m) for m in M if not want or m[0] in want])
        # every mirror file equals the tree again
        bad=[f for m in M for f in {e[0] for e in m[2]} for mi in ('m1','m2') if open(f'{TREE}/{f}').read()!=open(f'{D}/{mi}/{f}').read()]
        print('mirrors clean' if not bad else 'MIRROR DIFFERS: '+' '.join(sorted(set(bad))))
