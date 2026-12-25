import subprocess,sys,json,os,re
SRC='/home/user/maps-architecture/plat/'; M='/home/user/maps-scratch/waves/selfcheck-build-M0-b-03-fix-s11/plat/'
OUT='/home/user/maps-scratch/waves/b03-s11-work/mut/'; os.makedirs(OUT,exist_ok=True)
L='packages/layout/src/infill/plan/'; T='packages/layout/test/infill/plan/'; B='bench/test/plan-first/'
def m(id,f,a,b,*tests,what=''): return dict(id=id,file=L+f,a=a,b=b,tests=tests,what=what)
MU=[
m('L1-1','ladder.ts','this.how.ownCount ? this.face.stand','this.how.ownCount ? this.face.laid',T+'ladder.test.ts',what='a try counted as a kernel call with the argument on'),
m('L1-2','ladder.ts','const pk = planCut(kf, { ...this.planBase, attempt, stop','const pk = planCut(kf, { ...this.planBase, attempt: attempt + 1, stop',B+'ladder-fusion.test.ts',what='a draw keyed by attempt + 1'),
m('L1-3','ladder.ts',"    if (tapers !== null) return","    if (tapers !== null) this.charge('kernelCalls');\n    if (tapers !== null) return",T+'ladder.test.ts',what='the needle refusal charged'),
m('L1-4','ladder.ts','export function planDistrict(town: Town, input: PlanInput, parts: PlanParts, how: PlanHow, entry: PlanEntry = readEntry(town, parts, input)): DistrictPlan {','let ONCE: PlanEntry | null = null;\nexport function planDistrict(town: Town, input: PlanInput, parts: PlanParts, how: PlanHow, entry: PlanEntry = (ONCE ??= readEntry(town, parts, input))): DistrictPlan {',T+'groups.test.ts',what='L_ref read once for all districts'),
m('L1-5','ladder.ts',"    const forget = (why: string): Tried => {\n","    const portalsBefore = this.portalIndex;\n    const forget = (why: string): Tried => {\n      this.portalIndex = portalsBefore;\n",B+'ladder-integrated.test.ts',B+'ladder-integrated-river.test.ts',what='the count of portals taken back with a refused lane'),
m('L1-6','ladder.ts',"      this.counters[item.cell] = counter;\n","",T+'ladder.test.ts',what='the running count not taken back'),
m('L1-7','town.ts',"const points = Object.freeze([...r.points.slice(0, i), q, ...r.points.slice(i)]);","const points = [...r.points.slice(0, i), q, ...r.points.slice(i)];",T+'town.test.ts',what='a lengthened line left open to an edit'),
m('L1-8','ladder.ts',"for (const { cand, k } of [...squarable, ...planned.map((c) => ({ cand: c, k: 0 }))])","for (const { cand, k } of squarable)",T+'ladder.test.ts',what="S9's squared cuts of rungs (b) and (a) not tried"),
m('L1-9','ladder.ts',"if (!r.ok) return 'kerb-unread';","if (!r.ok) continue;",T+'ladder.test.ts',what='an unread edge taken for no needle'),
m('K4b','town.ts','return [...count.values()].some((n) => n >= 2)','return [...count.values()].some((n) => n >= 1)',T+'town.test.ts',what='a wall that ends makes a junction'),
m('K8i','town.ts','.filter((q) => l.runs.some((r) => r.points.some((z) => same(z, q.at))))','',T+'town.test.ts',what="another street's portal"),
m('L2-1','groups.ts','parts, how, entries[i]));','parts, how));',T+'groups.test.ts',what='L_ref read at the group'),
m('L2-2','groups.ts','  const { side, origin, vertexRef } = town.net;','  const { side, pairRef } = town.net;\n  const origin = side.map((_, h) => h >> 1);\n  const vertexRef = pairRef;',T+'groups.test.ts',what='sharing tested by edge alone'),
m('L2-3','groups.ts','compareLineage(a.lineage, b.lineage) || compareKeys(a.district, b.district)','0 * compareLineage(a.lineage, b.lineage) * compareKeys(a.district, b.district)',T+'groups.test.ts',what='the order handed in'),
m('L3-1','groups.ts','  if (how.settled) for (const x of planned)','  if (!how.settled) for (const x of planned)',T+'groups.test.ts',what="the reading at the stage's end dropped"),
m('L3-2','ladder.ts','    if (how.settled) this.settle();','',T+'groups.test.ts',what="the reading at the district's end dropped"),
m('L3-3','ladder.ts','const land = this.how.settled && split !== null ? split.map','const land = !this.how.settled && split !== null ? split.map',T+'refused.test.ts',what="the halves' edges not recorded"),
m('L4-1','judge.ts',"  const ex = px - (ax + dx * t);\n  const ey = py - (ay + dy * t);\n  return ex * ex + ey * ey;\n}\n\n/** The signed","  const ex = px - ax - dx * t;\n  const ey = py - (ay + dy * t);\n  return ex * ex + ey * ey;\n}\n\n/** The signed",T+'judge.test.ts',what="one sum's order swapped"),
m('L4-1b','judge.ts','const reach = Math.abs(d) + 4 * step + HAIR;','const reach = Math.abs(d) + HAIR;',T+'judge.test.ts',what='an edge left out that can be nearest'),
m('L4-2','judge.ts','if (!(orient2d(a.x, a.y, b.x, b.y, q.x, q.y) < 0)) return at;','if (!(orient2d(a.x, a.y, b.x, b.y, q.x, q.y) > 0)) return at;',T+'judge.test.ts',what='the walk with the cut on its right'),
m('L4-3','judge.ts','if (holds < 0 && cornerHolds(ring[(i + m - 1) % m], ring[i], ring[(i + 1) % m], q)) holds = i;','if (holds < 0) holds = i;',T+'judge.test.ts',what='the first visit of a doubled vertex'),
m('L5-1','ladder.ts','this.next(item, PLACE.children + i)','this.next(item, PLACE.children)',T+'ladder.test.ts',what='the place dropped from the key'),
m('L5-2','ladder.ts','if (this.how.byTree) return { unit: item.key, index: place };','if (this.how.byTree) return { unit: item.key, index: place + 100 * (this.counters[item.cell]++) };',T+'ladder.test.ts',what='the count mixed in'),
m('L5-3','ladder.ts','this.how.byTree ? { unit: item.key, index: PLACE.portals + e } : {','false ? { unit: item.key, index: PLACE.portals + e } : {',T+'ladder.test.ts',what="the portal left on the district's count"),
m('L5-4','ladder.ts','junctions: 3, portals: 5','junctions: 1, portals: 5',T+'ladder.test.ts',what='a junction given index 1'),
m('L6-1','ladder.ts',"land: [...b.land, { kind: 'further', seed, kerb: rings[0] }] };","land: [...b.land] };",T+'ladder.test.ts',what="the second part's seed dropped"),
m('L6-2','ladder.ts','const free = recorded.length === 0 ? all : all.filter((x) => !recorded.some((s) => insidePart(x, s.seed)));','const free = all;',T+'ladder.test.ts',what='the block judged a second time in the child that holds it'),
m('L6-3','ladder.ts','      if (areaOf(part[0]) < this.eLo * this.eLo) {','      if (areaOf(part[0]) < areaOf(view.kf.rings[0])) {',T+'ladder.test.ts',what='the bound taken from the largest part'),
m('L6-4','ladder.ts',"    if (this.recordedIn(view.rings1).some((s) => crossesPart(cand.chain, s.rings))) return no('part');\n",'',T+'ladder.test.ts',what='a cut across recorded land let through'),
m('L7-1','refused.ts','return [...today.map((l) => ({ ...l, origin: box.value.centre })), ...today];','return [...today, ...today.map((l) => ({ ...l, origin: box.value.centre }))];',T+'refused.test.ts',what="the order of an alley's two lines"),
m('L7-2','refused.ts','if (!box.ok || !insideFace([block.rings[0]], box.value.centre)) return today;','if (!box.ok) return today;',T+'refused.test.ts',what='the inside test dropped'),
m('L7-3','refused.ts'," || refused.why !== 'width'",'',T+'refused.test.ts',what='the exchange for any cause'),
m('L7-4','refused.ts','      exchanged = true;\n','',T+'refused.test.ts',what='the exchange tried twice'),
m('L7-5','refused.ts',' || !block.laneFallsToAlley','',T+'refused.test.ts',what='the flag ignored'),
m('L7-6','ladder.ts','return { as: line.as, parts: halves };','return { as: drawn, parts: halves };',T+'refused.test.ts',what='the record left `back_lane`'),
m('L7-7','ladder.ts',"{ cls: line.as === 'back_lane' ? 'lane' : 'alley', lands","{ cls: drawn === 'back_lane' ? 'lane' : 'alley', lands",T+'refused.test.ts',what="the width left a lane's"),
m('L7-8','refused.ts','lands: (face, cand, halfWidthCm) => !besideWiderEnd(face, cand, halfWidthCm)','lands: () => true',T+'refused.test.ts',what='rule 4 dropped'),
m('L7-9','refused.ts','const reach = s.halfWidthCm + halfWidthCm;','const reach = on + halfWidthCm;',T+'refused.test.ts',what="rule 4 on the landed street's width"),
m('L7-10','ladder.ts','r.ok ? partsWithin(r.value, rings).map((x) => ({ ...x, face })) : []','r.ok ? partsWithin(r.value, rings).slice(0, 1).map((x) => ({ ...x, face })) : []',T+'refused.test.ts',what='one seed a half'),
m('L7-11','refused.ts',"    refused: 'rear_plots',","    refused: 'court',",T+'refused.test.ts',what='a court at the end'),
]
only=sys.argv[1:]
for x in MU:
    if only and x['id'] not in only: continue
    rec=OUT+x['id']+'.json'
    if os.path.exists(rec) and not only: continue
    s=open(SRC+x['file']).read(); n=s.count(x['a'])
    if n!=1: print(x['id'],'PATTERN',n); continue
    open(M+x['file'],'w').write(s.replace(x['a'],x['b']))
    env=dict(os.environ,PLAT_FUZZ_RUNS='1000',PLAT_FUZZ_SEED='2026122311')
    r=subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=1','--bail=1',*x['tests']],cwd=M,env=env,capture_output=True,text=True)
    open(OUT+x['id']+'.log','w').write(r.stdout+r.stderr)
    subprocess.run(['cp',SRC+x['file'],M+x['file']],check=True); assert subprocess.run(['cmp','-s',SRC+x['file'],M+x['file']]).returncode==0
    t=re.sub(r'\x1b\[[0-9;]*m','',r.stdout); red=re.findall(r'(?:FAIL|×) +(.*)',t); why=re.findall(r'(?:AssertionError|TypeError|RangeError|Error): (.*)',t)
    json.dump(dict(id=x['id'],what=x['what'],rc=r.returncode,red=red[:1],why=why[:1]),open(rec,'w'))
    print(x['id'],'KILLED' if r.returncode else 'SURVIVED',x['what'],'|',(red or [''])[0][-90:],'|',(why or [''])[0][:110],flush=True)
