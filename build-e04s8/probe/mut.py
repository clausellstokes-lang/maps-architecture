import subprocess,sys,os,shutil,filecmp
S='/home/user/maps-architecture/plat/'
M=os.environ['MIRROR']; OUT='/home/user/maps-scratch/waves/build-e04s8/mut/'
os.makedirs(OUT,exist_ok=True)
D='packages/layout/src/districts/'; ST=D+'stage.ts'; GR=D+'grow.ts'; BA='packages/layout/src/pipeline/base.ts'; CP='packages/layout/src/growth/capacity.ts'; J=D+'s6.json'; TB=D+'table.ts'; PE=D+'perimeter.ts'
T='packages/layout/test/districts/'
RB=[T+'ribbon.test.ts']; RT=[T+'ribbon-towns.test.ts']; LC=[T+'loose-check.test.ts']; RUN=['packages/layout/test/pipeline/base/run.test.ts','-t','S6.s input is S5.s last boundary']
PER="settlementPerimeterRung(input.boundary, input.kernel, { ...(input.ribbon === true ? { offsetCm: 0 } : {}),"
MUT=[
('L1-one-hull',[(ST,PER,"settlementPerimeterRung((input.loose ?? []).length === 0 ? input.boundary : (hull([...input.boundary, ...(input.loose ?? []).flat()]) as { value: LatticePoint[] }).value, input.kernel, { ...(input.ribbon === true ? { offsetCm: 0 } : {}),"),(ST,"  const loose = input.loose ?? [];","  const loose: readonly (readonly LatticePoint[])[] = [];"),(ST,"  handleOf,\n","  handleOf,\n  hull,\n")],RB),
('L1-rings-left-out',[(ST,"    for (const ring of loose) {\n","    for (const ring of loose.slice(0, 0)) {\n")],RB),
('L1-0-for-every-town',[(ST,PER,"settlementPerimeterRung(input.boundary, input.kernel, { offsetCm: 0,")],RB),
('L1-50m-kept',[(ST,PER,"settlementPerimeterRung(input.boundary, input.kernel, {")],RB),
('L1-50m-kept-towns',[(ST,PER,"settlementPerimeterRung(input.boundary, input.kernel, {")],RT),
('L1-mark-lost-in-top-up',[(CP,"ribbon ? { ...wider, ribbon } : wider","wider")],RT+['-t','top-up grew']),
('L1-mark-not-read',[(BA,"    ...(o.ribbon ? { ribbon: true } : {}),\n","")],RUN),
('L1-mark-always',[(BA,"    ...(o.ribbon ? { ribbon: true } : {}),\n","    ribbon: true,\n")],RUN),
('L1-street-in-a-ring-crossed',[(GR,"const street = isAlone(d) ? undefined : holeless","const street = holeless")],RB),
('L1-alone-not-handed',[(ST,"alone: (i: number) => loose.some((ring) => faceInRing(g, i, ring))","alone: () => false")],RB),
('L1-no-scrap-rule',[(ST,"      if (areaCm2 >= small.openLeastCm2) continue;","      if (areaCm2 >= 0) continue;")],RB),
('L1-scraps-face-by-face',[(ST,"for (const part of compartments(g, beyond)) {","for (const part of beyond.flatMap((b, i) => (b ? [[i]] : []))) {")],RB),
('L1-scraps-by-town',[(ST,"for (const part of compartments(g, beyond)) {","for (const part of compartments(g, claimable)) {")],RB),
('L1-scraps-unowned',[(ST,"g.faces.filter((f, i) => open[i] || s6Takes(f, 'outside'))","g.faces.filter((f) => s6Takes(f, 'outside'))")],RB),
('L1-scraps-no-side',[(ST,"      return open[i] || s6Takes(g.faces[i], 'outside') ? hinterland : null;","      return s6Takes(g.faces[i], 'outside') ? hinterland : null;")],RB),
('L1-tree-across-a-scrap',[(ST,"      if (open[i] || (f.side === 'outside' && !f.water)) return;","      if (f.side === 'outside' && !f.water) return;")],RB),
('L1-scraps-claimable',[(ST,"        claimable[i] = false;\n","")],RB),
('L1-soft-check-blind',[(BA,"input.water, s6in.value.loose);","input.water);")],LC),
('L1-soft-check-every-ring',[(BA,"[boundary, ...loose].some(","[boundary, ...loose].every(")],LC),
('L2-seeds-over-all',[(ST,"placeSeeds(g, counted, inside,","placeSeeds(g, claimable, inside,")],RB),
('L2-A-over-all',[(ST,"      if (counted[i]) landCm2 += f.areaCm2;","      if (claimable[i]) landCm2 += f.areaCm2;")],RB),
('L2-stop-held-outside',[(GR,"(!stopped || isApart(d) || isScrap(d))","(!stopped || isScrap(d))")],RB),
('L2-strips-in-the-stop',[(GR,"!isApart(d) && !isScrap(d)).length","!isScrap(d)).length")],RB),
('L2-strips-in-the-count',[(GR,"counted().length > opts.count + 1","alive().length > opts.count + 1")],RB),
('L2-count-moves-apart',[(GR,"    for (const d of counted()) {\n      if (!plain(d) || isAlone(d)) continue;","    for (const d of alive()) {\n      if (!plain(d) || isAlone(d)) continue;"),(GR,"if (isApart(t) || isAlone(t)) continue;","if (isAlone(t)) continue;")],RB),
('L2-count-into-apart',[(GR,"if (isApart(t) || isAlone(t)) continue;","if (isAlone(t)) continue;")],RB),
('L1-ring-in-the-count',[(GR,"if (!plain(d) || isAlone(d)) continue;","if (!plain(d)) continue;"),(GR,"if (isApart(t) || isAlone(t)) continue;","if (isApart(t)) continue;")],RB),
('L2-20m-for-a-row',[(GR,"const least = meetsWall(d) ? width : (opts.apartScrapWidthCm ?? width);","const least = width;")],RB),
('L2-20m-at-the-stage',[(ST,"apartScrapWidthCm: small.apartScrapWidthCm }","apartScrapWidthCm: small.scrapWidthCm }")],RB),
('L2-10m-at-the-wall',[(GR,"const least = meetsWall(d) ? width : (opts.apartScrapWidthCm ?? width);","const least = opts.apartScrapWidthCm ?? width;")],RB),
('L2-setback-is-the-wall',[(GR,"(g.ringBarriers[i] & BARRIER.WALL_LINE) !== 0","(g.ringBarriers[i] & BARRIER.WALL) !== 0")],RB),
('L2-lane-counted',[(GR,"least * d.faces.reduce((sum, i) => sum - spurCm(i), d.perimeterCm)","least * d.perimeterCm")],RB),
('L2-lane-counted-once',[(GR,"sum - spurCm(i)","sum - spurCm(i) / 2")],RB),
('L2-outline-inside-too',[(GR,"if (!isApart(d)) return 2 * d.areaCm2 < width * d.perimeterCm;","if (!isApart(d)) return 2 * d.areaCm2 < width * d.faces.reduce((sum, i) => sum - spurCm(i), d.perimeterCm);")],RB),
('L2-wards-of-the-whole',[(ST,"limit: wardLimit(law.n, cells) });","limit: wardLimit(countLaw(g.faces.reduce((sum, f, i) => sum + (claimable[i] ? f.areaCm2 : 0), 0) / HA_CM2, cells).n, cells) });")],RB),
('L2-first-wall',[(ST,"input.walls?.at(-1)?.line","input.walls?.at(0)?.line")],RB),
('L2-apart-without-a-wall',[(ST,"lastWall !== undefined && claimable[i] && !faceInRing(g, i, lastWall)","claimable[i] && (lastWall === undefined ? input.ribbon === true : !faceInRing(g, i, lastWall))")],RB),
('L2-apart-round-no-ribbon',[(ST,"input.ribbon === true ? input.walls?.at(-1)?.line : undefined","input.walls?.at(-1)?.line")],RB),
('L2-bridgehead-over-the-wall',[(ST,"input.features.filter((f) => !standsOutside(f, lastWall))","input.features")],RB),
('L2-bridgehead-on-the-line',[(ST," && ringDist2(wall, a.at) > SIDE_DECISIVE_CM * SIDE_DECISIVE_CM;",";")],RB),
('L2-bridgehead-not-named',[(ST,"!inside.includes(f) || placed.dropped.includes(f.id)","placed.dropped.includes(f.id)")],RB),
('L1-no-ring-returned',[(PE,"  if (offsetCm === 0 && !simpleCcw(b)) {","  if (offsetCm < 0) {")],RB),
('L1-no-region-reading',[(PE,"    const own = regionRing(b);","    const own = null as LatticePoint[] | null;")],RB),
('L1-one-lobe-kept',[(PE,"  if (own.length === 1) return own[0];","  if (own.length > 0) return own[0];")],RB),
('L1-crossing-lobes-pass',[(PE,"own.length === lobes.length && beside ?","own.length === lobes.length ?")],RB),
('L1-collinear-kept',[(PE,"  const b = mergeCollinear(boundary);\n  let ring","  const b = offsetCm === 0 ? boundary.slice() : mergeCollinear(boundary);\n  let ring")],RB),
]
part,of=int(sys.argv[1]),int(sys.argv[2]); names=set(sys.argv[3:])
for i,(name,eds,tests) in enumerate(MUT):
    if names and name not in names: continue
    if i%of!=part: continue
    if os.path.exists(OUT+name+'.rc') and not names: continue
    files=sorted({f for f,_,_ in eds})
    for f in files: shutil.copyfile(S+f,M+f)
    for f,a,b in eds:
        s=open(M+f).read(); assert s.count(a)==1,(name,f,s.count(a),a[:60]); open(M+f,'w').write(s.replace(a,b))
    with open(OUT+name+'.log','w') as L: rc=subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=1','--bail=1',*tests],cwd=M,stdout=L,stderr=subprocess.STDOUT).returncode
    for f in files:
        shutil.copyfile(S+f,M+f); assert filecmp.cmp(S+f,M+f,shallow=False)
    open(OUT+name+'.rc','w').write(str(rc))
    t=open(OUT+name+'.log',errors='replace').read()
    red=[l.strip()[:200] for l in t.splitlines() if l.strip().startswith(('×','AssertionError','Error:','TypeError','RangeError','ReferenceError','SyntaxError'))][:3]
    print(name,'RED' if rc else 'ALIVE',red,flush=True)
