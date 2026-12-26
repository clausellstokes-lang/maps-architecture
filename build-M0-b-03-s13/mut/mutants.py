import subprocess,sys,json,os,shutil,filecmp
SRC='/home/user/maps-architecture/plat/'; M='/home/user/maps-scratch/waves/selfcheck-build-M0-b-03-fix-s13/plat/'
OUT='/home/user/maps-scratch/waves/build-M0-b-03-s13/mut/'
L='packages/layout/src/infill/'; P=L+'plan/'; TP='packages/layout/test/infill/plan/'
FAB=[TP+'fabric.test.ts',TP+'commit.test.ts']; GR=[TP+'ground.test.ts']
FIL=['packages/layout/test/infill/planner/fillet.test.ts',TP+'ground.test.ts']
LAD=['packages/testkit/test/ladders/rungs-s8.test.ts','packages/testkit/test/ladders/table.test.ts','packages/testkit/test/ladders/coverage.test.ts']
Q=['packages/layout/test/pipeline/base/table.test.ts','packages/layout/test/fields/cuts.test.ts','packages/layout/test/pipeline/base/quarters.test.ts','packages/testkit/test/ladders/chain.test.ts']
QQ=['packages/layout/test/pipeline/base/quarters.test.ts']
SCH=['packages/model/test/schema/schema.test.ts','packages/model/test/digest/leaf.test.ts','packages/layout/test/fields/cuts.test.ts']
SIG=['bench/test/bentcut/signature.test.ts']; PIE=['bench/test/fusion/pieces.test.ts']
WR=['bench/test/plan-first/written-fusion.test.ts']
X=[
('L1-1','a second call of `partitionAll`',[(L+'stage.ts','      together.set(fabric, all);\n','')],FAB),
('L1-2','the seams of the first group handed out',[(P+'write.ts','        seams: shared.seams,\n        ...(x.plan','        ...(x.plan')],FAB),
('L1-2e','the seams of the first district written alone',[(P+'write.ts','    shared.seams = r.seams;\n','    if (results.size === 0) shared.seams = r.seams;\n')],FAB),
('L1-3','the live list left empty',[(P+'write.ts','  ctx.live.push(...result.minted);\n','')],FAB),
('L1-4','the warnings not told',[(P+'write.ts','  if (tell !== null) for (const [code, n] of result.warningList) tell(code, n);','  void tell;')],FAB),
('L1-5','`partitionAll` given districts of another fabric',[(L+'stage.ts','order.filter((x) => fabrics.get(x.district.fabric) === fabric)','order.slice()')],FAB),
('L1-6','the commit line left out',[(P+'write.ts','rungs: [...report.rungs, ...rungs]','rungs: rungs.length < 0 ? rungs : report.rungs')],FAB),
('L1-7','`today` called for a district whose plan stands',[(P+'groups.ts','(why === undefined ? {','(why === undefined ? stage.today(item.job) && {')],FAB),
("L1-8","the arena's ladder registered in S8's own map",[(L+'stage.ts',"import { PlannedFabric } from './plan/fabric.js';","import { BentCutFabric as PlannedFabric } from './bentCutFabric.js';")],FAB),
("L1-9","the arena's ladder registered by the base",[('packages/layout/src/pipeline/base.ts',"import { PlannedFabric } from '../infill/plan/fabric.js';","import { BentCutFabric as PlannedFabric } from '../infill/bentCutFabric.js';")],['packages/layout/test/pipeline/base/table.test.ts','packages/layout/test/pipeline/base/quarters.test.ts']),
('L2-1','the factor on the chance alone',[(L+'planner.ts','const floor = Math.max(wMin,','const floor = Math.max(minFrontageCm,'),(L+'planner.ts','fitFillet(sides.rings, A, K, B, wMin,','fitFillet(sides.rings, A, K, B, minFrontageCm,')],FIL),
('L2-2','the factor on the chord alone',[(L+'planner.ts','sharpChance(A, K, B, wMin);\n  const floor','sharpChance(A, K, B, minFrontageCm);\n  const floor')],FIL),
('L2-3','the factor twice',[(L+'planner.ts','cells.frontageFactor * minFrontageCm','cells.frontageFactor * cells.frontageFactor * minFrontageCm')],FIL),
("L2-4","the caller's `minFrontageM` multiplied as well",[(P+'ladder.ts','minFrontageM: minFrontage(bands),','minFrontageM: 1.75 * minFrontage(bands),')],FIL),
('L3-1','the flag of the nearer band centre',[(L+'deepInterior.ts','discreteCell(rows, bandOf(prosperity, set), set.bands)','discreteCell(rows, set.bands.map((b, i) => ({ b, d: Math.abs(prosperity - ((i === 0 ? 0 : set.cuts[i - 1]) + (i === set.bands.length - 1 ? 1 : set.cuts[i])) / 2) })).reduce((x, y) => (y.d < x.d ? y : x)).b as never, set.bands)')],GR),
('L3-2','the flag read at a poorer band',[(L+'deepInterior.ts','discreteCell(rows, bandOf(prosperity, set), set.bands)','discreteCell(rows, set.bands[Math.max(0, set.bands.indexOf(bandOf(prosperity, set)) - 1)] as never, set.bands)')],GR),
('L3-3','0.58 as 1',[(P+'judge.ts','LEAST_CIRCLE = 0.58','LEAST_CIRCLE = 1')],GR),
('L3-4','the circle in place of the box',[(P+'judge.ts','return !(shortSide(rings[0]) >= minWidthCm) || (ground &&','return (!ground && !(shortSide(rings[0]) >= minWidthCm)) || (ground &&')],GR),
('L3-5','the circle of the outer ring alone',[(P+'judge.ts','(ground && circleOf(rings).thicknessCm <','(ground && circleOf([rings[0]]).thicknessCm <')],GR),
('L3-6','the area of an unread edge left 0',[(P+'ladder.ts','const area = unread ? areaOf(this.canonical(item.face)[0] ?? []) :','const area =')],GR),
('L3-6r','its ground not in the residue',[(P+'ladder.ts',"if (how === 'court' || unread) this.residueArea","if (how === 'court') this.residueArea")],GR),
("L3-7","'lost' counted as 'same'",[(P+'ladder.ts',"if (part === undefined) return 'lost';","if (part === undefined) return 'same';")],GR),
('L3-8','a seed in no face passed over, by the plan',[(P+'ladder.ts','      this.settledCount.read += 1;\n','      this.settledCount.read += 1;\n      if (face < 0) continue;\n')],GR),
("L3-8e","a seed in no face passed over, at the stage's end",[(P+'groups.ts','    done.read += 1;\n','    done.read += 1;\n    if (face < 0) continue;\n')],GR),
("L3-9","the warning on the plan's own settling alone",[(P+'groups.ts','    if (lost > 0) stage.lost(x.job, lost);\n    return { ...x, lost };','    return lost < 0 ? { ...x, lost } : x;')],GR),
("L3-10","the stage's end told to the report and not to the sink",[(P+'groups.ts','    if (lost > 0) stage.lost(x.job, lost);\n','')],GR),
("L3-11","the two names not given",[(P+'ladder.ts',"new Map([[OFF_RINGS, 'off-rings'], [ACROSS_TIP, 'across-tip']])","new Map([[OFF_RINGS, OFF_RINGS], [ACROSS_TIP, ACROSS_TIP]])")],[TP+'refused.test.ts',TP+'ladder.test.ts',TP+'ground.test.ts']),
('L3-12','the flag not handed to the plans',[(P+'write.ts','{ ...contextOf(job), laneFallsToAlley: laneFallsToAlley(job.ctx.prosperity, job.ctx.tables?.interior), ...extra }','{ ...contextOf(job), laneFallsToAlley: laneFallsToAlley.length < 0, ...extra }')],GR),
('L4-1','the reader counts a refused line',[('packages/testkit/src/ladders/readers.ts',"r.rung === 'commit' && took","r.rung === 'commit'")],LAD),
('L4-2','the row without its fixture',[('packages/testkit/src/ladders/table.ts',"'commit', 'cut/commit')","'commit', 'cut/commits')")],LAD),
("L4-3","the fixture's refusal never made",[('packages/testkit/src/ladders/fixtures.ts','return asked === 1 ? err(','return asked < 1 ? err(')],LAD),
('L5-1','the mean handed on',[('packages/layout/src/pipeline/base.ts','placeInOrder(districtValue(input.fields.prosperity, d.id), d.id, order, hysteresis)','placeInOrder.length < 0 ? hysteresis : districtValue(input.fields.prosperity, d.id)')],Q),
('L5-2','the ramp left out',[('packages/layout/src/fields/cuts.ts','(hysteresis > 0 ? Math.max(0, Math.min(2 * hysteresis, d + hysteresis)) :','(hysteresis > 0 ? (d > 0 ? 2 * hysteresis : d < 0 ? 0 : hysteresis) :')],Q),
('L5-3','the own land counted whole',[('packages/layout/src/fields/cuts.ts','q.district === district ? 0 :','q.district === district ? 9 :')],Q),
('L5-4','the own land not counted',[('packages/layout/src/fields/cuts.ts','q.district === district ? 0 :','q.district === district ? -9 :')],Q),
('L5-5','the recorded mean handed to `placeInOrder`',[('packages/layout/src/pipeline/base.ts','placeInOrder(districtValue(input.fields.prosperity, d.id), d.id,','placeInOrder(order.find((q) => q.district === d.id)?.mean ?? 0, d.id,')],Q),
('L5-6','the own land by the ramp',[('packages/layout/src/fields/cuts.ts','q.district === district ? 0 : mean - q.mean','district.length < 0 ? 0 : mean - q.mean')],Q),
('L5-7','the order on the density field',[('packages/layout/src/fields/pass1.ts',"if (fc.field === 'prosperity') bands.order","if (fc.field === 'density') bands.order")],Q),
("L5-8","the order left out of the schema's list",[('packages/model/src/schema/order.ts',"'epoch', 'order']","'epoch']")],SCH),
("L5-9","the town's own cuts handed on as well",[('packages/layout/src/pipeline/base.ts','      density: districtValue(input.fields.density, d.id),',"      bands: granularityBands(placeInOrder(districtValue(input.fields.prosperity, d.id), d.id, order, hysteresis), rungProfile(site.rung), { set: { bands: input.fields.prosperity.bands.bands.map((b: { band: string } | string) => (typeof b === 'string' ? b : b.band)), cuts: input.fields.prosperity.bands.cuts } as never }),\n      density: districtValue(input.fields.density, d.id),"),('packages/layout/src/pipeline/base.ts',"import { BENT_CUT } from '../infill/bentCutFabric.js';","import { BENT_CUT } from '../infill/bentCutFabric.js';\nimport { granularityBands } from '../infill/granularityBands.js';")],QQ),
('L6-1','the ear left out of the stage',[('bench/src/bentcut/signature.ts','runS8({ ...fd.input, faults },','runS8({ ...fd.input, faults: fd.input.faults ?? { ...(faults as object), laid: undefined } } as never,')],SIG),
('L6-1p','the ear not handed to the plans',[(P+'fabric.ts','laid === undefined ? {} : { laid }','laid === undefined ? {} : {}')],SIG),
('L6-2','a lane of a refused plan measured',[('bench/src/bentcut/signature.ts','=> void told.set(lane, { face, plan, cut })','=> void (told.has(lane) || told.set(lane, { face, plan, cut }))')],SIG),
('L6-3','the halves handed out in the other order',[('bench/src/fusion/measure.ts',"b.land.filter((x) => x.kind === 'half');","b.land.filter((x) => x.kind === 'half').reverse();")],PIE),
('L6-4','the further parts skipped',[('bench/src/fusion/measure.ts',"b.land.filter((x) => x.kind === 'further');","b.land.filter((x) => x.kind === 'further' && x.kerb.length < 0);")],PIE),
("L6-5","every piece compared with the block's own edge",[('bench/src/fusion/measure.ts','halves.length > 0 ? (halves[i]?.kerb ?? []) : b.kerb','b.kerb')],PIE),
("G-1","of a batch of several districts the first one's warnings told alone",[(P+'write.ts','        handOn(r, { widths, live }, sc);','        handOn(r, { widths, live }, job === items[0].job ? sc : ({ ...sc, report: undefined } as never));')],WR),
]
only=set(sys.argv[1].split(',')) if len(sys.argv)>1 else None
dry=os.environ.get('DRY')
for (i,what,edits,tests) in X:
    if only and i not in only: continue
    texts={}
    for f,a,b in edits:
        s=texts.get(f) or open(SRC+f).read()
        if s.count(a)!=1: print('BAD',i,f,s.count(a),a[:70]); break
        texts[f]=s.replace(a,b)
    else:
        if dry: continue
        for f,s in texts.items(): open(M+f,'w').write(s)
        js=OUT+i+'.json'
        env=dict(os.environ,PLAT_FUZZ_SEED='20261225',PLAT_FUZZ_RUNS=os.environ.get('RUNS','10'))
        extra=['-t','seed (1|2|3|4)$'] if i=='G-1' else []
        r=subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=1','--bail=1','--reporter=json','--outputFile='+js,*tests,*extra],cwd=M,env=env,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)
        red=[]
        try:
            d=json.load(open(js))
            for t in d['testResults']:
                for q in t['assertionResults']:
                    if q['status']=='failed': red.append(os.path.basename(t['name'])+': '+q['title'][:110]+' | '+(q['failureMessages'] or [''])[0].split('\n')[0][:120])
                if t['status']=='failed' and not red: red.append(os.path.basename(t['name'])+' FILE '+t.get('message','')[:160])
        except Exception as e: red=['NOJSON '+r.stdout[-300:]]
        for f in texts:
            shutil.copy2(SRC+f,M+f); assert filecmp.cmp(SRC+f,M+f,shallow=False)
        line=i+' | '+what+' | '+('RED '+' ;; '.join(red) if red else 'GREEN exit '+str(r.returncode))
        open(OUT+'results.txt','a').write(line+'\n')
if not dry: open(OUT+'done','w').write('')
