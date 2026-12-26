"""mut.py: each mutant of the prototype against meet.test.ts and graph.test.ts, in a mirror of the worktree; a mutant that lives is printed so"""
import subprocess,shutil,os,sys
W='/home/user/maps-scratch/trial-wt/plat'; M='/home/user/maps-scratch/trial-mut/plat'; B='packages/layout/src/backbone/'
if not os.path.isdir(M): shutil.copytree(W,M,symlinks=True)
for d in('packages/layout/src/backbone','packages/layout/test/backbone'): shutil.rmtree(f'{M}/{d}'); shutil.copytree(f'{W}/{d}',f'{M}/{d}')
G,S,C=B+'graph.ts',B+'stage.ts',B+'commit.ts'
mut=[
('M1 routes not joined',C,'arterialGraph(joinMeetings(folded.routes), mergeCm, avoid)','arterialGraph(folded.routes, mergeCm, avoid)'),
('M2 pins not read, crossings alone',G,'.filter((e) => e.d2 <= TOUCH2)\n','.filter(() => false)\n'),
('M3 reach 27',G,'.filter((e) => e.d2 <= TOUCH2)\n','.filter((e) => e.d2 <= 27 * 27)\n'),
('M26 reach 25',G,'.filter((e) => e.d2 <= TOUCH2)\n','.filter((e) => e.d2 <= 25 * 25)\n'),
('M27 a place twice',G,'  if (r.points.some((x) => samePoint(x.at, p.at))) return null;\n',''),
('M28 the span cut whole or not, free first',C,'withoutCrossings(left, clear, [], whole) ?? withoutCrossings(left, clear) ?? ',''),
('M29 the ground counted in edges',S,'weights[e] = length[e]','weights[e] = 1'),
('M30 decks open to the measure',S,'&& rg.deckOf[e] === -1) weights','&& true) weights'),
('M31 the frame foot alone asked',S,'frameEnds(points[nodes[Math.max(0, i - 1)]], last, ring, spacingCm)','frameEnds(last, last, ring, spacingCm)'),
('M33 the cut has no bound',S,'i < nodes.length && i <= cut + BESIDE_NODES','i < nodes.length'),
('M34 the first keep nodes cut',S,'const cut = Math.max(at, keep - 1);','const cut = at;'),
('M35 the factor at 1.2',S,'const ROUND_WAY = 2;','const ROUND_WAY = 1.2;'),
('M36 the factor at 8',S,'const ROUND_WAY = 2;','const ROUND_WAY = 8;'),
('M37 the joins round a held point not asked for clear',G,'&& through.every((p, m) => m === 0 || clear(through[m - 1], p))',''),
('M38 the join of a turn not asked for clear',G,'.d2 <= TOUCH2 && clear(points[b - 1], points[b + 1])) return b','.d2 <= TOUCH2) return b'),
('M39 joined before the first graph alone',C,'    g = arterialGraph(joinMeetings(folded.routes), mergeCm, avoid);\n    classes','    g = arterialGraph(folded.routes, mergeCm, avoid);\n    classes'),
('M40 joined before the second graph alone',C,'let g = arterialGraph(joinMeetings(folded.routes)','let g = arterialGraph((folded.routes)'),
('M32 the nearer end not taken',G,'a <= b ? i : i + 1','i'),
('M4 a held point never gives way',G,"|| (r.points[e].held === true && p.pin === undefined))","|| r.points[e].held === true)"),
('M5 a pin gives way',G,"(r.points[e].pin !== undefined || (r.points[e].held","(false || (r.points[e].held"),
('M6 the pin not copied',G,"return { at: p.at, ...(p.pin === undefined ? {} : { pin: p.pin })","return { at: p.at, ...(true ? {} : { pin: p.pin })"),
('M7 spans read',G,"if (spanOf(p, i) || spanOf(q, j) || segD2","if (segD2"),
('M8 the spans places not moved',G,"spans: r.spans.map((s) => (s.at > i ? { ...s, at: s.at + 1 } : s))","spans: r.spans"),
('M9 a shared end ends the reading',G,"      const ends = [\n","      if (shared) continue;\n      const ends = [\n"),
('M10 one meeting a pair',G,"for (let guard = out[i].points.length + out[j].points.length; guard > 0; guard -= 1)","for (let guard = 1; guard > 0; guard -= 1)"),
('M11 the loop whole or not at all',G,"if (stay.length < loop.length && loop.some(isKept)","if (false && loop.some(isKept)"),
('M12 free not asked in the loop',G,"loop.filter((p) => isKept(p) || !free(p))","loop.filter((p) => isKept(p))"),
('M13 only the point before',G,"    [j + 1, j - 1],\n",""),
('M14 only the point after',G,"    [j - 1, j + 1],\n",""),
('M15 an end may go',G,"if (b < 1 || b + 1 >= points.length || isKept(points[b])","if (isKept(points[b])"),
('M16 the way round not asked',S,"const ROUND_WAY = 2;","const ROUND_WAY = Infinity;"),
('M17 dry before the way round',S,"? 2 : 0) + (dry(u) ? 1 : 0)","? 1 : 0) + (dry(u) ? 2 : 0)"),
('M18 the cut does not go on',S,"i <= cut + BESIDE_NODES; i += 1)","i <= cut; i += 1)"),
('M19 the cut goes on for one node',S,"i <= cut + BESIDE_NODES; i += 1)","i <= cut + 1; i += 1)"),
('M20 where none is dry the whole course',S,"  return nodes.slice(0, cut + 1);","  return [...nodes];"),
('M21 not only beside the frame',S,"(i === cut || beside(nodes[i])) && dry(i)","dry(i)"),
('M22 the end that lies farther first',G,".sort((e, f) => e.d2 - f.d2 ||",".sort((e, f) => f.d2 - e.d2 ||"),
('M23 others ignored by the spur cut',C,"const free = (p: RoutePoint): boolean => !others.has(pointKey(p.at));","const free = (): boolean => true;"),
('M24 no point goes at the spur cut',C,"const free = (p: RoutePoint): boolean => !others.has(pointKey(p.at));","const free = (): boolean => false;"),
('K1 step 1 at 26 cm',G,"p) < MIN2)","p) <= TOUCH2)"),
('K2 no point laid on a vertex of its own course',G,"(i === course.length - 1 ? null : nearestOf(laid.map((o) => o.at), p, TOUCH2))","null"),
('K3 the last point laid like any other',G,"(i === course.length - 1 ? null : nearestOf(laid.map((o) => o.at), p, TOUCH2))","nearestOf(laid.map((o) => o.at), p, TOUCH2)"),
('K4 the first vertex within reach, not the nearest',G,"(best === null || (d2(v, p) - d2(best, p) || lowerLeft(v, best)) < 0)","best === null"),
('K5 of two as near the upper',G,"d2(best, p) || lowerLeft(v, best)","d2(best, p) || lowerLeft(best, v)"),
('K6 between two chains of one way 26 cm',G,"nearestOf(onto, p, 2 * TOUCH2)","nearestOf(onto, p, TOUCH2)"),
('K7 one order of the two alone',G,"([[p, q], [q, p]] as const)","([[p, q]] as const)"),
('K8 the vertices the later lies on not counted',G,"on.filter((v) => was.some((o) => samePoint(o.at, v.at))).length > ends.length || meet","meet"),
('K9 the reach asked of every two chains',G,"if (!street) return meet(laidCourse(p), laidCourse(q));",""),
('M25 the rounding down',G,"Math.round(a.at.x + x.t","Math.floor(a.at.x + x.t"),
]
env={**os.environ,'PATH':'/root/.local/bin:/opt/node24/bin:'+os.environ['PATH'],'PLAT_FUZZ_RUNS':'10','PLAT_FUZZ_SEED':'1'}
only=sys.argv[1:]; assert not only or not subprocess.run(['pgrep','-f','later.sh'],capture_output=True).stdout, 'one at a time'
for n,f,a,b in mut:
    if only and n.split()[0] not in only: continue
    t=open(f'{W}/{f}').read()
    if t.count(a)<1: print(n,'NOT FOUND'); continue
    t2=t.replace(a,b); t2=t2.replace('d.at) > TOUCH2) continue','d.at) > 27 * 27) continue') if n.startswith('M3 ') else t2; open(f'{M}/{f}','w').write(t2)
    try: r=subprocess.run(['node','node_modules/vitest/vitest.mjs','run','packages/layout/test/backbone/'+('graph' if n[0]=='K' else 'meet')+'.test.ts',*(['-t','reads (the course|two courses)'] if n[0]=='K' else []),'--maxWorkers=1'],cwd=M,env=env,capture_output=True,text=True,timeout=120).returncode
    except subprocess.TimeoutExpired: r='timeout'
    open(f'{M}/{f}','w').write(t); print(n,'LIVES' if r==0 else 'dies',flush=True)
