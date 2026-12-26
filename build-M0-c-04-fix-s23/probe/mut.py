import subprocess,sys,shutil,os,re,json
SRC='/home/user/maps-architecture/plat/'; M='/home/user/maps-scratch/waves/selfcheck-build-M0-c-04-fix-s23/plat/'; OUT='/home/user/maps-scratch/waves/build-M0-c-04-fix-s23/mut/'
G='packages/layout/src/growth/'; T='packages/layout/test/growth/s5ab/'
mr,sh='mainRoads.ts','shared.ts'
one,ask,srv,frk='one-gate','asked-again','served','fork-foot'
MU=[
('L1-nothing-back',mr,"const ONE_GATE_ASKINGS = 2;","const ONE_GATE_ASKINGS = 0;",one,'at one end'),
('L1-one-asking',mr,"const ONE_GATE_ASKINGS = 2;","const ONE_GATE_ASKINGS = 1;",one,'one after the other'),
('L1-no-cap',mr,"const ONE_GATE_ASKINGS = 2;","const ONE_GATE_ASKINGS = 9;",one,'one after the other'),
('L1-no-gate-asked',mr,"return x === undefined || leaves === -1 ? null : { x, gate: older.mainIds[leaves] };","return x === undefined ? null : { x, gate: older.mainIds[Math.max(0, leaves)] };",one,'through no gate|whose gate lies'),
('L1-seats-not-asked',mr,"findIndex((g) => e.seats(g) && lines","findIndex((g) => lines",one,'whose gate lies'),
('L1-half-cured',mr,"if (back.includes(null)) break;","if (back.every((b) => b === null)) break;",one,'whose gate lies'),
('L1-end-twice',mr,"const x = cured.has(`${String(e.stretch)} ${e.end}`) ? undefined : mine()[e.next];","const x = mine()[e.next] as BoundaryCrossing | undefined;",one,'cured once'),
('L1-second-round',mr,"    c = ask();\n  }\n  return c.laid === null ?","    c = ask();\n    if (c.owed !== undefined) {\n      for (const x of xs) if (x.way === c.owed) own.add(x);\n      c = ask();\n    }\n  }\n  return c.laid === null ?",one,'owed its gate again'),
('L1-last-reason',mr,"why: refused.report.why","why: c.report.why",one,'one after the other|owed its gate again'),
('L1-not-told',mr,"...(oneGate.length === 0 ? {} : { oneGate })","",one,'at one end'),
('L1-shut-first-pass',sh,"dir, PASSES[PASSES.length - 1], ground) === null)","dir, PASSES[0], ground) === null)",one,None),
('L1-next-the-last',sh,"beyond.indexOf(Math.min(...beyond))","beyond.indexOf(Math.max(...beyond))",one,'the last end, the first'),
('L1-seats-stretch-alone',sh,"x.foot - SEAT_REACH_CM, x.foot + x.olderCm + SEAT_REACH_CM","x.foot, x.foot + x.olderCm",one,'which places'),
('L1-one-end-named',sh,"edge.at(at), ground.gates));","edge.at(at), ground.gates)).slice(0, 1);",one,'the last end, the first|both ends'),
('L2-no-form',mr,"const less = first === null ? null : joined(first());","const less = first === null ? null : null;",ask,'first edge, shared'),
('L2-before-two-lines',mr,"  const { r, course } = onCourse(stageCourse(state, edge, lines, xs, prev), []);\n  if (r !== null) return given(r, { why: both });\n  const less = first === null ? null : joined(first());\n  if (less !== null && typeof less !== 'string') return given(less.r, less.shared, true);","  const less = first === null ? null : joined(first());\n  if (less !== null && typeof less !== 'string') return given(less.r, less.shared, true);\n  const { r, course } = onCourse(stageCourse(state, edge, lines, xs, prev), []);\n  if (r !== null) return given(r, { why: both });",ask,'first edge, shared'),
('L2-larger-stays',mr,"      b = first;\n      rec.boundary = b;","      rec.boundary = first;",ask,'neither: the first edge'),
('L2-record-larger',mr,"      b = first;\n      rec.boundary = b;","      b = first;",ask,'neither: the first edge'),
('L2-added-stays',mr,"land: { ...rec.shared.land, addedCm2: 0 }","land: { ...rec.shared.land }",ask,'neither: the first edge'),
('L2-reason-lost',mr,"const why = less === null ? both : `${both === null ? '' : `${both}; `}on the edge asked first: ${less}`;","const why = both;",ask,'both reasons'),
('L2-first-kept',mr,"    delete rec.first;\n","",ask,'neither: the first edge'),
('L2-larger-reading',mr,"() => askedOn(first.set.outline, readNear(first.set.outline, older.line, wallsApartCm(site), older.mains))","() => ({ ...askedOn(b.set.outline, near), edge: first.set.outline })",ask,'neither: the first edge'),
('L3-no-third',mr,"edges.push(more(one.outsideCm2 * 0.5));","edges.slice();",ask,'half serves|CITY 8'),
('L3-all-again',mr,"more(one.outsideCm2 * 0.5)","more(one.outsideCm2)",ask,'half serves'),
('L3-last-stands',mr,"return edges.reduce((m, e) => (off(e) < off(m) ? e : m));","return edges[edges.length - 1];",ask,'the first stands'),
('L3-later-of-two',mr,"(off(e) < off(m) ? e : m)","(off(e) <= off(m) ? e : m)",ask,'the first stands'),
('L3-third-always',mr,"if (holds(one) < asked && holds(edges[1]) - asked > asked * ASKED_AGAIN_OFF)","if (holds(one) < asked)",ask,'right within|the first stands'),
('L3-third-from-8',mr,"const ASKED_AGAIN_OFF = 0.03;","const ASKED_AGAIN_OFF = 0.08;",ask,'half serves|the first stands'),
('L3-first-thrown-away',mr,"  const off = (e: EdgeRead): number => Math.abs(holds(e) - asked);\n  return","  if (Math.abs(holds(edges[edges.length - 1]) - asked) > asked * ASKED_AGAIN_OFF) return one;\n  const off = (e: EdgeRead): number => Math.abs(holds(e) - asked);\n  return",ask,'30 ha'),
('L4-foot-not-read',mr,"(foot === null ? null : forkedBy(pick, outline, foot)) ?? forkedBy(pick, outline, null)","forkedBy(pick, outline, null)",frk,None),
('L4-foot-alone',mr,"(foot === null ? null : forkedBy(pick, outline, foot)) ?? forkedBy(pick, outline, null)","(foot === null ? null : forkedBy(pick, outline, foot))",frk,None),
('L5-kept',mr,"  return gone ? out : held;\n}","  return gone ? held : held;\n}",srv,'without a gate there'),
('L5-rows-too',mr,"    held = along.nodes;\n","    held = along.nodes.slice(0, 0);\n",srv,'river CITY 62'),
('L5-hectares-lost',mr,"  const asked = { enclosure, spanReachCm: edgeReachCm(site) };","  const lostCm2 = landOf(ground, state.stages[state.lastWithLand - 1].boundary?.set.selected ?? enclosure) - landOf(ground, enclosure);\n  const asked = { enclosure, spanReachCm: edgeReachCm(site), lessCm2: lostCm2 };",srv,'without a gate there'),
('L5-by-distance',mr,"piece.some((u) => stoodOn.has(u))","piece.some((u) => standingCourses(state).some((c) => c.nodes.some((v) => d2(points[u], points[v]) < 6_000 * 6_000)))",srv,'relief-60 CITY 38'),
('L5-served-dropped',mr," || piece.some((u) => stoodOn.has(u))) continue;",") continue;",srv,'with a gate and its road|one node'),
('L5-from-5-ha',mr,"const LEAST_UNSERVED_CM2 = 0.5 * HA_CM2;","const LEAST_UNSERVED_CM2 = 5 * HA_CM2;",srv,'without a gate there'),
('L5-street-not-read',mr,", ...nodesNear(lattice, new Uint8Array(points.length).fill(1), streets)]","]",srv,'a street stands'),
('L5-street-within',mr,"r.points.filter((q) => !insideRing(wall, q, true))","r.points",srv,'street inside the wall'),
('L5-folded-loses',mr,"    if (made.boundary.folded) state.enclosure = whole;\n","",srv,'folded'),
('L5-record-of-before',mr,"  const out = held.slice();\n","  const out = held;\n",srv,'without a gate there'),
('L5-field-reads-all',mr,"    const made = outsideWall(state, ground, k, wall, weight);","    const served = state.enclosure;\n    state.enclosure = whole;\n    const made = outsideWall(state, ground, k, wall, weight);\n    state.enclosure = served;",srv,'without a gate there'),
]
only=sys.argv[1:]
res=OUT+'results.tsv'; done=set()
if os.path.exists(res): done={l.split('\t')[0] for l in open(res)}
for f in (mr,sh): shutil.copy(SRC+G+f,M+G+f)
for t in ('one-gate.test.ts','asked-again.test.ts','served.test.ts','fork-foot.test.ts','two-walls.ts'): shutil.copy(SRC+T+t,M+T+t)
for name,f,a,b,t,flt in MU:
    if (only and name not in only) or (not only and name in done): continue
    s=open(SRC+G+f).read()
    if s.count(a)!=1: print('NOT UNIQUE',name,s.count(a)); open(res,'a').write(f'{name}\tNOTUNIQUE\n'); continue
    open(M+G+f,'w').write(s.replace(a,b))
    cmd=['corepack','pnpm','exec','vitest','run','--maxWorkers=1','--bail=1',T+t+'.test.ts']+(['-t',flt] if flt else [])
    r=subprocess.run(cmd,cwd=M,capture_output=True,text=True); o=r.stdout+r.stderr
    open(OUT+name+'.log','w').write(o)
    shutil.copy(SRC+G+f,M+G+f); assert open(M+G+f).read()==s
    m=re.search(r'Tests .*',o); e=re.search(r'(AssertionError|TypeError|Error|RangeError):.*',o)
    line=f"{name}\t{'RED' if r.returncode else 'SURVIVED'}\t{m[0] if m else '?'}\t{(e[0] if e else '')[:140]}"
    print(line,flush=True); open(res,'a').write(line+'\n')
