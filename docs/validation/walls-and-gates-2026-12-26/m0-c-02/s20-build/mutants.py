"""mutants.py [name part …]: each mutant of the round in the selfcheck mirror, its pins run there; one line a mutant in mutants.log (a finished one is skipped)"""
import subprocess,shutil,os,sys,filecmp,re,time
T='/home/user/maps-architecture/plat'; C='/home/user/maps-scratch/waves/selfcheck-build-M0-c-02-fix-s20/plat'; E='packages/layout/src/enceinte/'; X='packages/layout/test/enceinte/'; LOG='/home/user/maps-scratch/waves/s20/mutants.log'
shutil.copytree(f'{T}/{X}',f'{C}/{X}',dirs_exist_ok=True)
for f in os.listdir(f'{T}/{E}'): shutil.copy(f'{T}/{E}{f}',f'{C}/{E}{f}')
M=[
# LINE 1
('L1 7 ha made 0.7 ha','water.ts','const FAR_LAND_CM2 = 7e8;','const FAR_LAND_CM2 = 7e7;','farbank'),
('L1 the depth not asked','water.ts',' || (cm2 >= FAR_LAND_CM2 && deep())) continue;',' || cm2 >= FAR_LAND_CM2) continue;','farbank'),
('L1 the depth read at the corners alone','water.ts','const deep = (): boolean => piece.some((p, k) => k > 0 && sideDeparture(piece[k - 1], p, face.ring) >= FAR_DEEP_CM);','const deep = (): boolean => piece.some((p) => distToRing(p, face.ring) >= FAR_DEEP_CM);','farbank'),
('L1 the tenth left out','water.ts','if (cm2 >= FAR_SHARE * whole || (','if ((','farbank'),
('L1 the older wall not asked','course.ts','const lines = [...(input.apart ?? []), ...older.map((ring) => ({ ring, cm: input.wallsApartCm ?? 0 }))];','void older; const lines = [...(input.apart ?? [])];','farbank'),
("L1 the river's width not granted",'course.ts','nearnessOf(lines, FAR_CM, edge, overCm + APART_SLACK_CM)','nearnessOf(lines, FAR_CM, edge, overCm * 0 + APART_SLACK_CM)','farbank'),
('L1 a point free to jump the river','course.ts',' && !(g.fewer > 0 && wet.over(corners[q].entry, p));',';','farbank'),
('L1 the bank not in shores','water.ts','shores: [...made.shores, [...piece.bank]] };','shores: made.shores };','farbank'),
('L1 all or nothing','course.ts','  for (const g of kept.reverse()) {','  for (const g of kept.reverse().slice(0, 1)) {','farbank'),
('L1 the largest first','water.ts','out.sort((p, q) => p.cm2 - q.cm2 ||','out.sort((p, q) => q.cm2 - p.cm2 ||','farbank'),
('L1 the plaza not asked','water.ts','(home !== null && inside(land, home))','false','farbank'),
('L1 asked without wallsApartCm','course.ts','input.wallsApartCm === undefined || ground.found.length < 2','ground.found.length < 2','farbank'),
('L1 a course with a gate left taken','course.ts',"if (!('why' in course) && faultsOf(course).left === 0) return course;","if (!('why' in course)) return course;",'farbank gatesapart closer'),
# LINE 2
('L2 cuts at one place not merged','plane.ts','while (lo > 0 && dist(order[lo - 1].p, order[lo].p) < 1) lo -= 1;\n  while (hi + 1 < order.length && dist(order[hi].p, order[hi + 1].p) < 1) hi += 1;','','touch'),
('L2 (a) not asked','plane.ts','if (sideOf(street[from]) * sideOf(street[to]) >= 0) return true;','void sideOf;','touch'),
('L2 the touch taken as today','plane.ts','if (first === null || !touchesAt(street, bends, cuts, first)) return first;','if (first !== null || cuts.length < 0) return first;','touch'),
('L2 a touch by the length of street between','plane.ts','return way.every((p, i) => i === 0 || sideDeparture(way[i - 1], p, line, TOUCH_DEEP_CM) <= TOUCH_DEEP_CM);','return way.reduce((sum, p, i) => sum + (i === 0 ? 0 : dist(way[i - 1], p)), 0) <= 2 * TOUCH_DEEP_CM;','touch'),
('L2 60 cm made 0','plane.ts','export const TOUCH_DEEP_CM = OWN_CROSSING_CM;','export const TOUCH_DEEP_CM = 0;','touch'),
("L2 the way's corners alone",'plane.ts','const way = [a.p, ...street.slice(a.j + 1, b.j + 1), b.p];','const way = street.slice(a.j + 1, b.j + 1).flatMap((p) => [p, p]);','touch'),
('L2 the farthest cut taken','plane.ts','dist(c.p, old) >= dist(best.p, old)','dist(c.p, old) <= dist(best.p, old)','touch'),
('L2 the reach not asked','plane.ts','return through !== null && at.reach(through.p) ? through : first;','return through !== null ? through : first;','touch'),
('L2 a touch refused where there is no other cut','plane.ts','return through !== null && at.reach(through.p) ? through : first;','return through !== null && at.reach(through.p) ? through : null;','touch'),
# LINE 3
('L3 only 0.5','course.ts','const CLOSER = [0.5, 0.67] as const;','const CLOSER = [0.5] as const;','closer'),
('L3 0.67 alone','course.ts','const CLOSER = [0.5, 0.67] as const;','const CLOSER = [0.67] as const;','closer'),
('L3 0.67 first','course.ts','const CLOSER = [0.5, 0.67] as const;','const CLOSER = [0.67, 0.5] as const;','closer'),
('L3 (a) left out','course.ts','if ((180 - turn) * 100 < angle || street','void turn; if (street','closer'),
('L3 (b) left out','course.ts','return streetCrossings(street, line).some((p) => dist(p, g) <= OWN_CROSSING_CM);','return true;','closer'),
('L3 (c) left out','course.ts',' || Math.min(dist(street[0], g), dist(street[street.length - 1], g)) <= GATE_ROOM_CM) return false;',') return false;','closer'),
('L3 the second laying taken whatever its gates','course.ts',"return 'why' in c || !gatesHold(input, c) ? null : c;","return 'why' in c ? null : c;",'closer'),
('L3 every wall laid at 0.5','course.ts',"let held = 'why' in first || !gatesHold(input, first) ? null : first;",'let held: Course | null = null;','closer'),
# LINE 4
('L4 the frame asked as today','strips.ts','!onMap(q, opts.frame, border)) return','!onMap(q, opts.frame, null)) return','border'),
('L4 the attraction distance granted','strips.ts','const BORDER_TOL_CM = 1;','const BORDER_TOL_CM = 26;','border'),
('L4 the border as the frame','strips.ts','const border = opts.frame === undefined ? null : borderRing(k, key);','const border = opts.frame === undefined ? null : borderRing(k, key) === null ? null : [...opts.frame];','border'),
('L4 no rounding granted','strips.ts','const BORDER_TOL_CM = 1;','const BORDER_TOL_CM = 0;','border'),
('L4 foreign on the frame','strips.ts','border === null ? regions[frameAt] : [regions[frameAt][0], border];','regions[frameAt];','border'),
# LINE 5
('L5 the corridors not joined','strips.ts','if (own === undefined || also.length === 0) continue;','if (own !== undefined || also.length === 0) continue;','sharedroad'),
('L5 each joined to the first earlier one','strips.ts','    const met = groups.filter((g) => g.some((j) => linked(j, i)));\n','    const met = groups.filter((g) => linked(g[0], i)).slice(0, 1);\n','sharedroad'),
('L5 joined whatever the distance','strips.ts','some(([p, q]) => trace.some((t, k) => segD2(p, q, t, trace[k + 1 === trace.length ? 0 : k + 1]) <= r * r))','some(([p]) => p.x + r > -Infinity)','sharedroad'),
('L5 joined whatever the half width','strips.ts','if (a.halfWidthCm !== b.halfWidthCm) return false;','','sharedroad'),
('L5 one way round alone','strips.ts','[side(p, a[i + 1]), side(a[i + 1], p)]','[side(p, a[i + 1])]','sharedroad'),
("L5 two buffers' rings side by side",'strips.ts','const rings = b.value.map((r) => openRing(r));','const rings = [own, ...rest.map((i) => corridors.get(i))].flatMap((c) => c?.rings ?? []);','sharedroad'),
("L5 the joined gates' vertices not asked",'strips.ts','const own = [st, ...(c.also ?? [])].find(','const own = [st].find(','sharedroad'),
('L5 the first centreline asked for every end','strips.ts','const T = nearest(end, caps[on], pathNear(end, pathsOf(c)));','const T = nearest(end, caps[on], pathsOf(c)[0]);','sharedroad'),
# LINE 6
('L6 no spare','course.ts','const CUT_SPARE_CM = 25;','const CUT_SPARE_CM = 0;','spare'),
('L6 the spare on the pull too','course.ts','const tooNear = nearnessOf(input.apart ?? [], input.bandCm, edge);','const tooNear = nearnessOf(input.apart ?? [], input.bandCm, edge, APART_SLACK_CM, CUT_SPARE_CM);','spare'),
('L6 a spare of 5 m','course.ts','const CUT_SPARE_CM = 25;','const CUT_SPARE_CM = 500;','spare'),
('L6 the spare given to the water','course.ts','(!g.inBand(a, b) || water.over(a, b) || cutsCore(a, b)','(!g.inBand(a, b) || (water.over(a, b) && water.over({ x: a.x + 25, y: a.y }, { x: b.x + 25, y: b.y }) && water.over({ x: a.x - 25, y: a.y }, { x: b.x - 25, y: b.y })) || cutsCore(a, b)','spare course repair banks'),
('L6 the spare given to the core','course.ts','water.over(a, b) || cutsCore(a, b) || g.farTooNear','water.over(a, b) || (cutsCore(a, b) && cutsCore({ x: a.x + 25, y: a.y }, { x: b.x + 25, y: b.y }) && cutsCore({ x: a.x - 25, y: a.y }, { x: b.x - 25, y: b.y })) || g.farTooNear','spare course repair banks'),
# LINE 7
('L7 60 m made 20','course.ts','const GATES_APART_CM = 6000;','const GATES_APART_CM = 2000;','gatesapart'),
('L7 made 100','course.ts','const GATES_APART_CM = 6000;','const GATES_APART_CM = 10_000;','gatesapart'),
("L7 siting's own distance not granted",'course.ts','Math.min(GATES_APART_CM, dist(streets[i].at, streets[j].at)) - 2','GATES_APART_CM - 2','gatesapart'),
('L7 the earlier gives way','course.ts','const later = new Set([...near.map(([, j]) => j), ...cut]);','const later = new Set([...near.map(([i]) => i), ...cut]);','gatesapart'),
('L7 the earlier never','course.ts','near.length === 0 ? [later]','near.length >= 0 ? [later]','gatesapart'),
('L7 both at once','course.ts','near.length === 0 ? [later] : [later, new Set','near.length === 0 ? [later] : [new Set','gatesapart'),
('L7 a cut street not asked','course.ts','new Set([...near.map(([, j]) => j), ...cut]);','new Set([...near.map(([, j]) => j)]);','gatesapart'),
('L7 the part outside the town asked too','course.ts','const own = partFrom(street, gates[k], from.way);','const own = partFrom(street, gates[k], from.way) === null ? null : [...street];','gatesapart'),
('L7 more gates left allowed','course.ts','faultsOf(c).left <= left && ','left >= 0 && ','gatesapart'),
('L7 the own spacing alone','course.ts','    for (const share of [1, ...CLOSER]) {\n      const c = lay(share, giving);','    for (const share of [1]) {\n      const c = lay(share, giving);','gatesapart'),
('L7 the first laying whatever it is','course.ts',' && gatesTooNear(input, c).length === 0 && streetsCut(input, c).length === 0) return c;',') return c;','gatesapart'),
('L7 the points on one side alone','course.ts','...(beside.some((index) => g.still.has(index)) ?','...(g.still.has(gateAt((i + 1) % m) ?? -1) ?','gatesapart'),
('L7 the graze asked too','course.ts','distToRing(p, line) > TOUCH_DEEP_CM) ? [k] : [];','distToRing(p, line) > 0) ? [k] : [];','gatesapart'),
("L7 the edge's own crossing not excused",'course.ts','if (from === null || streetCrossings(from.part, edge).some((p) => dist(p, at) > OWN_CROSSING_CM)) return [];','if (from === null) return [];','gatesapart'),
('L7 the entries left out','course.ts','  return toldGates(held, near, cut);','  return held;','gatesapart'),
('L7 the entries put in before the choice','course.ts','return { ...course, held: [...course.held, ...told] };','return { ...course, held: [...told, ...course.held] };','gatesapart'),
('L7 cut told before near','course.ts',"...(near.some(([, later]) => later === index) ? [{ at: 'gate', index, why: 'near' } as const] : []),\n    ...(cut.includes(index) ? [{ at: 'gate', index, why: 'cut' } as const] : []),","...(cut.includes(index) ? [{ at: 'gate', index, why: 'cut' } as const] : []),\n    ...(near.some(([, later]) => later === index) ? [{ at: 'gate', index, why: 'near' } as const] : []),",'gatesapart'),
# LINE 8
("L8 W14: the walk's frame clearance",'water.ts','(!s.framed(a) || s.framed(b)) && ','','walkclear'),
('L8 W05: a crossing without a chord may be long','water.ts','c.chord &&','','walkclear'),
('L8 the second way returned without the loop','course.ts',"    course = layOn(ground, layings);\n    if ('why' in course) return { why };\n","    course = layOn(ground, layings);\n    if ('why' in course) return { why };\n    if (layings.length > 0) return course;\n",'slant walkclear'),
]
done=open(LOG).read() if os.path.exists(LOG) else ''
want=sys.argv[1:]
for n,f,a,b,ts in M:
    if want and not any(w in n for w in want): continue
    if '\n'+n+' | ' in '\n'+done and not want: continue
    src=open(f'{T}/{E}{f}').read(); k=src.count(a)
    if k!=1: print('NOT APPLIED',n,k); continue
    open(f'{C}/{E}{f}','w').write(src.replace(a,b)); t=time.time()
    r=subprocess.run('corepack pnpm exec vitest run --maxWorkers=1 --bail=1 '+' '.join(f'{X}{q}.test.ts' for q in ts.split()),shell=True,cwd=C,capture_output=True,text=True)
    o=re.sub(r'\x1b\[[0-9;]*m','',r.stdout+r.stderr); red=[re.sub(r'^\s*[×✗]\s*','',l).strip() for l in o.splitlines() if re.match(r'^\s*[×✗] ',l)]
    shutil.copy(f'{T}/{E}{f}',f'{C}/{E}{f}'); assert filecmp.cmp(f'{T}/{E}{f}',f'{C}/{E}{f}',False)
    line=f"{n} | {'RED: '+'; '.join(red)[:200] if r.returncode else 'green'} | {time.time()-t:.0f}s"
    if r.returncode and not red: line+=' ??? '+o[-300:].replace('\n',' ')
    open(LOG,'a').write(line+'\n'); print(line,flush=True)
