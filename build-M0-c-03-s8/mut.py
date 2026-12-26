"""mut.py <worker i> <n>: the mutants of S8, each alone in a mirror of its own copy of the folder; one result file a mutant"""
import subprocess,shutil,os,sys,filecmp
i,n=int(sys.argv[1]),int(sys.argv[2]); only=sys.argv[3:]
W='/home/user/maps-architecture/plat'; D='/home/user/maps-scratch/waves/build-M0-c-03-s8'
M='/home/user/maps-scratch/waves/selfcheck-build-M0-c-03-fix-s8/plat' if i==0 else f'/home/user/maps-scratch/waves/selfcheck-build-M0-c-03-fix-s8/plat{i}'
if not os.path.isdir(M): shutil.copytree('/home/user/maps-scratch/waves/selfcheck-build-M0-c-03-fix-s8/plat',M,symlinks=True)
B='packages/layout/src/backbone/'; TB='packages/layout/test/backbone/'
for d in(B,TB):
    shutil.rmtree(f'{M}/{d}'); shutil.copytree(f'{W}/{d}',f'{M}/{d}')
G,S,C=B+'graph.ts',B+'stage.ts',B+'commit.ts'; os.makedirs(D+'/mutf',exist_ok=True)
L1=['meet','commit']; L2=['graph']; L3=['meet','commit','graph']; L4=['meet']
PT=".filter((e) => e.d2 <= TOUCH2)\n"
NEAR='''        .filter((e) => e.d2 <= TOUCH2)
'''
mut=[
('A1 routes not joined',L1,C,[('joinMeetings(folded.routes)','folded.routes')]),
('A2 crossings alone, no ends',L1,G,[(PT,".filter(() => false)\n")]),
('A3 reach 25',L1,G,[(PT,".filter((e) => e.d2 <= 25 * 25)\n")]),
('A4 reach 27, the three together',L1,G,[(PT,".filter((e) => e.d2 <= 27 * 27)\n"),('segD2(a.at, b.at, c.at, d.at) > TOUCH2','segD2(a.at, b.at, c.at, d.at) > 27 * 27'),('if (boxesApart(a.at, b.at, c.at, d.at) || isSpan','if (isSpan')]),
('A5 a held point never gives way',L1,G,[('(x.held === true && p.pin === undefined)','x.held === true')]),
('A6 a pin gives way',L1,G,[('(x.pin !== undefined || (x.held === true && p.pin === undefined))','(x.held === true && p.pin === undefined)')]),
('A7 the pin not copied',L1,G,[('...(p.pin === undefined ? {} : { pin: p.pin }), ...(p.pinId','...(p.pinId')]),
('A8 a span of a deck read',L1,G,[('|| isSpan(p, i) || isSpan(q, j) ','')]),
('A9 the places of the spans not moved',L1,G,[('spans: r.spans.map((s) => (s.at > i ? { ...s, at: s.at + 1 } : s))','spans: r.spans')]),
('A10 two with a shared end passed over',L1,G,[("      const ends = [\n","      if (isEnd(a, [c, d]) || isEnd(b, [c, d])) continue;\n      const ends = [\n")]),
('A11 one meeting a pair',L1,G,[('for (let m = meetingOf(out, i, j, gone); m !== null; m = meetingOf(out, i, j, gone))','for (let m = meetingOf(out, i, j, gone); m !== null; m = null)'),('          again = true;\n','')]),
('A12 the pairs read once',L1,G,[('          again = true;\n','')]),
('A13 gives way in one route alone',L1,G,[("return { routes: routes.map((r) => (holds(r, was) ? { ...r, points","return { routes: routes.map((r, m) => (m === k ? { ...r, points")]),
('A14 a place that gave way laid again',L1,G,[('if (gone.has(pointKey(p.at)) || holds','if (holds')]),
('A15 the first end, not the nearer',L1,G,[('(a <= b ? u : v).at','(a <= TOUCH2 ? u : v).at')]),
('A16 a place laid twice',L1,G,[(' || holds(routes[k], p.at)) return null',') return null')]),
('A17 the crossing rounded down',L1,G,[('Math.round(a.at.x + x.t','Math.floor(a.at.x + x.t'),('Math.round(a.at.y + x.t','Math.floor(a.at.y + x.t')]),
('A18 joined before the second graph alone',L1,C,[('let g = arterialGraph(joinMeetings(folded.routes)','let g = arterialGraph((folded.routes)')]),
('A19 joined before the first graph alone',L1,C,[('    g = arterialGraph(joinMeetings(folded.routes), mergeCm','    g = arterialGraph(folded.routes, mergeCm')]),
('A20 asked of the one route alone whether a point may give way',L1,G,[('if (routes.some((r) => holds(r, was) && (','if (routes.some((r, m) => m === k && holds(r, was) && (')]),
('A21 the farther of two ends first',L1,G,[('.sort((e, f) => e.d2 - f.d2 ||','.sort((e, f) => f.d2 - e.d2 ||')]),
('A22 the next end not tried',L1,G,[('for (const e of ends) {','for (const e of ends.slice(0, 1)) {')]),
('A23 a rounded crossing near an end not laid',L1,G,[('      if (one === null) continue;\n','      if (one === null || one.gone !== null) continue;\n')]),
('A26 nor where it is the second street\'s end',L1,G,[('      if (both === null) continue;\n','      if (both === null || both.gone !== null) continue;\n')]),
('A24 the hold copied',L1,G,[("return { at: p.at, ...(p.pin === undefined","return { at: p.at, ...(p.held === true ? { held: true } : {}), ...(p.pin === undefined")]),
('A25 as near, the upper end',L1,G,[('lowerLeft(e.x.at, f.x.at)','lowerLeft(f.x.at, e.x.at)')]),
('X1 the boxes of two chains without reach',['commit'],C,[('boxesMeet(boxes[i], boxes[j], 2 * TOUCH_CM)','boxesMeet(boxes[i], boxes[j], 0)')]),
('B1 step 1 at 26 cm',L2,G,[("p) < MIN2)","p) <= TOUCH2)")]),
('B2 no point on a vertex of its own course',L2,G,[("(i === course.length - 1 ? null : nearestOf(laid.map((o) => o.at), p, TOUCH2))","null")]),
('B3 the last point like any other',L2,G,[("(i === course.length - 1 ? null : nearestOf(laid.map((o) => o.at), p, TOUCH2))","nearestOf(laid.map((o) => o.at), p, TOUCH2)")]),
('B4 the first vertex within reach',L2,G,[("(best === null || (d2(v, p) - d2(best, p) || lowerLeft(v, best)) < 0)","best === null")]),
('B5 of two as near the upper',L2,G,[("d2(best, p) || lowerLeft(v, best)","d2(best, p) || lowerLeft(best, v)")]),
('B6 between two chains of one way 26 cm',L2,G,[("nearestOf(onto, p, 2 * TOUCH2)","nearestOf(onto, p, TOUCH2)")]),
('B7 one order of the two alone',L2,G,[("([[p, q], [q, p]] as const)","([[p, q]] as const)")]),
('B8 the vertices it lies on not counted',L2,G,[("on.filter((v) => was.some((o) => samePoint(o.at, v.at))).length > ends.length || meet","meet")]),
('B9 the reach asked of every two chains',L2,G,[("  if (!street) return meet(laidCourse(p), laidCourse(q));\n","")]),
('C1 the loop whole or not at all',L3,G,[("if (stay.length < loop.length && loop.some(isKept)","if (false && loop.some(isKept)")]),
('C2 free not asked',L3,G,[("loop.filter((p) => isKept(p) || !free(p))","loop.filter((p) => isKept(p))")]),
('C3 free always yes at the spur cut',L3,C,[("!others.has(pointKey(p.at));","!others.has(pointKey(p.at)) || true;")]),
('C4 free always no at the spur cut',L3,C,[("!others.has(pointKey(p.at));","!others.has(pointKey(p.at)) && false;")]),
('C5 only the point before',L3,G,[("    [j + 1, j - 1],\n","")]),
('C6 only the point after',L3,G,[("    [j - 1, j + 1],\n","")]),
('C7 an end may go',L3,G,[("if (b < 1 || b + 1 >= points.length || isKept(points[b])","if (isKept(points[b])")]),
('C8 free first',L3,C,[('withoutCrossings(left, clear, [], ends) ?? withoutCrossings(left, clear) ?? ','')]),
('C9 the joins round a held point not asked for clear',L3,G,[("&& through.every((p, m) => m === 0 || clear(through[m - 1], p))","")]),
('C10 the join past a neighbour not asked for clear',L3,G,[(".d2 <= TOUCH2 && clear(points[b - 1], points[b + 1])) return b",".d2 <= TOUCH2) return b")]),
('C11 a kept neighbour may go',L3,G,[("|| isKept(points[b]) || !free","|| !free")]),
('C12 free not asked of a neighbour',L3,G,[("|| isKept(points[b]) || !free(points[b])) continue","|| isKept(points[b])) continue")]),
('D1 the way round not asked',L4,S,[("const ROUND_WAY = 2;","const ROUND_WAY = Infinity;")]),
('D2 dry before the way round',L4,S,[("? 2 : 0) + (dry(u) ? 1 : 0)","? 1 : 0) + (dry(u) ? 2 : 0)")]),
('D3 the way counted in edges',L4,S,[("weights[e] = length[e]","weights[e] = 1")]),
('D4 decks open to the measure',L4,S,[("&& rg.deckOf[e] === -1) weights",") weights")]),
('D5 the factor at 8',L4,S,[("const ROUND_WAY = 2;","const ROUND_WAY = 8;")]),
('D6 the factor at 1.2',L4,S,[("const ROUND_WAY = 2;","const ROUND_WAY = 1.2;")]),
('E1 the cut does not move',L4,S,[("i <= cut + BESIDE_NODES; i += 1)","i <= cut; i += 1)")]),
('E2 it moves by one node',L4,S,[("i <= cut + BESIDE_NODES; i += 1)","i <= cut + 1; i += 1)")]),
('E3 no bound',L4,S,[("i < nodes.length && i <= cut + BESIDE_NODES","i < nodes.length")]),
('E4 the whole course where none is dry',L4,S,[("  return nodes.slice(0, cut + 1);","  return [...nodes];")]),
('E5 nodes far from the frame read',L4,S,[("(i === cut || beside(nodes[i])) && dry(i)","dry(i)")]),
('E6 the foot alone asked',L4,S,[("frameEnds(points[nodes[Math.max(0, i - 1)]], last, ring, spacingCm)","frameEnds(last, last, ring, spacingCm)")]),
('E7 the first keep nodes cut',L4,S,[("const cut = Math.max(at, keep - 1);","const cut = at;")]),
]
env={**os.environ,'PATH':'/root/.local/bin:/opt/node24/bin:'+os.environ['PATH'],'PLAT_FUZZ_RUNS':'10','PLAT_FUZZ_SEED':'1'}
def run(fs):
    r=subprocess.run(['node','node_modules/vitest/vitest.mjs','run',*[TB+f+'.test.ts' for f in fs],'--maxWorkers=1','--bail=1'],cwd=M,env=env,capture_output=True,text=True,timeout=300)
    red=[l.strip() for l in (r.stdout+r.stderr).splitlines() if l.strip().startswith('FAIL')]
    return r.returncode,(red[0] if red else '')[:230]
for q,(name,fs,f,ed) in enumerate(mut):
    key=name.split()[0]
    if (q%n!=i and not only) or (only and key not in only): continue
    out=f'{D}/mutf/{key}'
    if os.path.exists(out) and not only: continue
    t=open(f'{W}/{f}').read()
    bad=[a for a,_ in ed if a not in t]
    if bad: print(name,'NOT FOUND',bad,flush=True); continue
    for a,b in ed: t=t.replace(a,b)
    open(f'{M}/{f}','w').write(t)
    try: rc,red=run(fs)
    except subprocess.TimeoutExpired: rc,red='timeout',''
    shutil.copyfile(f'{W}/{f}',f'{M}/{f}'); assert filecmp.cmp(f'{W}/{f}',f'{M}/{f}',False)
    line=f"{name} | {'LIVES' if rc==0 else 'red'} {rc} | {red}"
    open(out,'w').write(line+'\n'); print(line,flush=True)
