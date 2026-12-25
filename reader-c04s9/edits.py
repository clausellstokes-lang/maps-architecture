import json
O='/home/user/maps-architecture/docs/validation/read-c04-s9-2026-12-25/edits.json'
d=json.load(open('/home/user/maps-scratch/order/round-c04-s9.json'))
B='blocks the builder';H='costs the builder an hour';S='small'
E=[]
def e(place,old,new,why,w): E.append(dict(place=place,old=old,new=new,why=why,weight=w))
L=lambda i,f='required_change': f'lines[{i}].{f}'
e(L(4),"The course is one such batch, the plain trace another.",
 "The course is one such batch, the plain trace another, and the plain trace's second try (C-0567: 74 cm inside the band, where the insertion alone moved the first past it) a third: inside one open batch the first try's refusal undoes nothing, and the second would be laid on the arena the first left. So where `traceStage` is handed the gate plan it makes ONE try, with the slack its caller gives it (a second optional argument), and `traceStep` asks `bandMoved` of the refused batch and opens the third, as `traceWithStrips` does; where that is refused too, the first refusal stands. Called without the plan, `traceStage` makes its two tries itself, as today.",
 "RUN: with the plain trace in one open batch and `traceStage`'s own second try left in, second-try.test.ts's first case is refused with the first try's words (2 calls, no wall edge), where today and with a third batch it commits. A town the base builds would be refused.",B)
e(L(0),"and the boundary carries its rounding, so that `withPins` lays the same set again.",
 "and the boundary carries its rounding, so that `withPins` lays the same set again: the reach as `roundReachCm`, and the held enclosure itself as one more field, `held`, the very array and no copy (`levelSet` knows a set again by its identity, and the union field does not tell a held node from another node at T = 0); `first` is read off `k`. `growthStart`'s boundary of stage 1 carries its reach too, with nothing held.",
 "`levelSet`'s `round` needs `keep`, and no field of `StageBoundary` holds it: the text names the two reaches only (LINE 2). checks.ts's `recountC` calls `levelSet(b.field, b.threshold.t)` and needs the same.",B)
e(L(2),"its `pick.at` is that outside node's point.",
 "its `pick.at` is that outside node's point, and its bearing is read there. The pick and each of its candidates say which kind they are (`outside`). Such a point is no contour vertex: `mainRoadsStep` and `courses` hand `withPins` the points of the first kind alone (`levelSet` throws on any other pin). The way to the frame is searched first, then the way from the standing road to the outside node off the nodes of the first, so that the road does not meet itself; the outside node stands once in `nodes` (`resettleT` throws on a node beside itself).",
 "As written a builder hands `pick.at` to `withPins` as today and gets `RangeError: the pin is not a contour vertex` on the first such road. Two searches over the same outside nodes may share nodes, and the text says neither which goes first nor what to do.",B)
e(L(2),"Either kind crosses the stage's edge at most once:",
 "Either kind crosses the stage's edge at most once, wherever that is (`roadFault`'s 'exactly once, at the destination' stays the walled stage's rule; an unwalled stage hands no outline today and hands it from now on):",
 "`roadFault(…, outline)` faults every road whose one crossing is not at `dest`; for an unwalled stage it is called with `outline` null. Read as 'the same test', every road of the second kind (no crossing) is refused.",H)
e(L(2),"one that was routed and failed keeps the reason of its first failure, as today.",
 "one that was routed and failed keeps the reason of its FIRST failure (today `courses` keeps the last one's); one of whose candidates every edge was shut by an earlier road, none twin, is 'invalid' with the fault 'way', as today.",
 "`miss = r` is overwritten by every later failure: today's reason is the last. The two halves of the sentence contradict each other, and the case of shut edges alone has no reason.",H)
e(L(2),"are used up tries again inside it, up to the same number.",
 "are used up, or that has no candidate left there, tries again inside it, up to the same number of re-draws (`GATE_REDRAWS`, 3; the pick itself is tried first, wherever it stands, and is no re-draw).",
 "'Up to the same number' is 3 or 4, and 'used up' leaves open the pick that finds fewer than three candidates outside the floor.",H)
e(L(2),"(d) A re-draw stands at least four lattice steps from every candidate of the same pick that failed,",
 "(d) A re-draw stands at least four lattice steps (four times `spacingCm`, in a straight line between the two candidates' points) from every candidate of the same pick that was ROUTED and failed (one passed over is none),",
 "Steps along the graph or a distance, between nodes or points, and whether a candidate passed over has 'failed': each choice moves other roads. My form took this one.",H)
e(L(2),"Where no lawful candidate is left, the road is `short`, reported, never the next one beside its neighbour; a pick whose re-draws are used up is `unserved`, as today.",
 "Where no lawful candidate is left when the picks are made, the road is `short`, reported, never the next one beside its neighbour; a pick once made is served or `unserved`, whether its re-draws are used up or no lawful candidate is left for one. `short` is no fault where the ground gives no more: with (c) a side of the town from which only a bridge leads to the frame has no candidate (relief-60 CITY `default` 1: no candidate between bearings 330 and 90, 3 short).",
 "A pick with no lawful re-draw left fits both words, and checks.ts adds the two up differently. RUN: README §3 gives short 0 over 15 relief-60 towns; the working form has 3 on seed 1 and 2 on seed 44, and a builder would look for a fault.",H)
e(L(2),"FOR AN UNWALLED STAGE, (a) and (b).",
 "`spawnPrimaries` takes the floor's mode as an option (binding, preferred, or none) and the outside nodes reached from outside as another; `mainRoadsStep` hands both by `stageWalled`. Called without them (spawn.test.ts, EP-04) it knows neither. With a floor the picks of a smaller count are no longer the first of a larger one's, for the floor hangs on N_k: spawn.test.ts's 'nested' case and the module comment say so. FOR AN UNWALLED STAGE, (a) and (b).",
 "`spawnPrimaries(boundary, n, crossings, stream, opts)` is not told whether the stage is walled, and seams-3's rows.ts and spawn.test.ts call it with no options. The nested promise in its comment breaks and the text is silent on it.",H)
e(L(2),"the candidates inside it are ranked after all others, by gap and slope,",
 "the candidates inside it are ranked after all others, by the same score (gap, slope and the draw),",
 "Read literally the draw leaves the score for these candidates only.",S)
e(L(2),"with `rings: { walls: 2, growth: 1.6 }` river CITY 16's second wall has 8 gates, and on relief-3000 CITY 1 every spawned gate stands at least the floor from every other (four are spawned on the joint tree, the nearest 44 degrees from another);",
 "with `rings: { walls: 2, growth: 1.6 }` river CITY 16's second wall has 8 gates, and on relief-3000 CITY 1 every spawned gate stands at least the floor (22.5 degrees) from every other gate and crossing (read on a working form of this round: five crossings, three spawned at 26, 153 and 206, the nearest 23 degrees from another);",
 "RUN: 5 crossings and 3 spawned gates, 26, 153 and 206, crossings at 129, 229, 252, 264 and 328. The numbers in the text are of another tree; a builder would hunt for a fault of his own.",H)
e(L(2),"no two gates of the second wall nearer than 60 m (red without the rule: 19 and 38 m);",
 "no two gates of the second wall nearer than 60 m (both hold on a working form of this round with the rule and without it, 308 and 385 m: the rule's own pin is a made case, a pick whose best candidates stand within 100 m of a crossing);",
 "RUN on both towns, rule on and rule off: the same wall, 308 and 385 m; on the base 103 and 378 m. The pin as written cannot go red, and so the mutants on the 100 m rule have nothing to bite on.",H)
e(L(0),"MUTANTS: the enclosure not held; the water not held; `withPins` without the rounding.",
 "THE TOWNS: relief-60 CITY `default` 156 is red without the water (its course is refused 'over water') and with the selection alone held; `coarse` 242 builds with the water and without it on this tree. MUTANTS: the enclosure not held; the water not held; `withPins` without the rounding.",
 "RUN: 242, the evidence's town, is the same bytes in every figure I read with the dry nodes alone held; 156 is not. The enclosure not held at all moved none of three towns: that mutant needs checks.ts's nesting line on a town where T rises, or the made case of boundary.test.ts.",H)
e(L(4),"A street that crosses the line once more, away from its gate, is counted and reported and is no gate (`N_k` does not count it).",
 "A street that crosses the line once more, away from its gate, is counted and reported and is no gate (`N_k` does not count it); every standing way is read for this, one with no gate on this wall too. checks.ts's lines 'a way meets the wall off its gates' and 'way meetings with the wall' (one a gate) are re-stated with it: the meetings off a gate are as many as the report's `furtherCrossings`.",
 "checks.ts today makes each such crossing two violations and the text re-states only its 53 cm. relief-3000 CITY 1's second wall has one with the working form. A road that runs in the band without crossing the edge can cross the line and has no gate: 'its gate' does not cover it.",H)
e(L(4),"a vertex lies farther than 60 cm, or `layStrips` refuses its strips",
 "two gates find one crossing, the gate plan is refused on the line, a vertex lies farther than 60 cm, or the batch refuses the trace or the strips (a gate the course held 'far' and left as a spike is one: `laidLine` asks 100 degrees, and relief-60 CITY `coarse` 197 falls back for it)",
 "The seam's (iv) says 'for whatever reason', this list reads as complete and leaves out the commonest refusal seen: of 96 runs of a later wall one fell back in `laidLine`, one for two gates on one crossing, none for a cause in this list.",H)
e(L(4),"commit on the edge, the arena equal, digest for digest, to the one built with the course switched off.",
 "commit on the edge, the arena equal, digest for digest, to the one built with the course switched off (in the test, by a mock of `layCourse` that answers `why`: the code gets no switch).",
 "No switch exists or is ordered; a builder would ask whether to add one.",S)
e(L(4),"near the band's limit at the first call and `BAND_SLACK_CM` farther in at the second,",
 "near the band's limit at the first call and `BAND_SLACK_CM` nearer the edge at the second (each with its gate no sharper than 100 degrees, or `laidLine` refuses it),",
 "'Farther in' reads as nearer the town's middle, which is OUT of the band: I built it so first and the second try was refused. A line that leaves the gate too steeply is refused before the batch.",H)
e(L(4),"`traceStep` calls `layCourse` with the stage's edge, the streets at `boundaryCrossings` of that edge (each with its road's line for at least 150 m to either side: a gate may move 120 m),",
 "`traceStep` calls `layCourse` with the stage's edge, the streets at `boundaryCrossings` of that edge (each with its road's line for at least 150 m to either side: a gate may move 120 m; `streetAbout` of enceinte/commit.ts, as `streetCrossings` and `OWN_CROSSING_CM` there serve the count and the 60 cm),",
 "The three helpers stand as file exports; without their names a builder writes them again.",S)
e(L(4),"The F-WALL `ladder`'s rung 'reoffset' in mainRoads.ts and the option `costField` in boundary.ts are taken out by the session's patches seams-1 and seams-2 (a stated exception to J263), not by this leg.",
 "The F-WALL `ladder`'s rung 'reoffset' and the option `costField` are gone from mainRoads.ts and boundary.ts already, and `commitS3ThenStage1` hands on the moved slice already (seams-1 and seams-2 are laid on the base): nothing is left to do for either.",
 "grep on 60930ffb: neither word stands in packages/layout/src; `traceStage1` returns `slice` and `commitS3ThenStage1` hands it on.",S)
e("this","`coarse` 1, 88, 178, 196, 197 and 239, and on river CITY 239; on the small river frame, seed 9, it crosses the core (its notes, N-92).",
 "`coarse` 1, 178, 196, 197 and 239, and on river CITY 239 (`coarse` 88, on N-92's list, builds on the joined tree); on the small river frame (CITY, 30 ha frame, 6 ha walled), seed 9, it crosses the core (its notes, N-92).",
 "RUN on the base: 88 commits S5, in my run and in held-coarse.test.ts; the other fourteen are refused as stated. 'The small river frame' has no size in the text.",S)
e(L(2),"held-coarse.test.ts (seeds 88, 178, 196 and 197 are red on the base,",
 "held-coarse.test.ts (seeds 178, 196 and 197 are red on the base,",
 "held-coarse.test.ts, seed 88, is green on 60930ffb (run).",S)
e(L(0),"and 'the last wall lies inside the edge';",
 "and, for a WALLED stage, 'the last wall lies inside the edge' (an unwalled stage holds the selection alone, and the wall stands up to a band outside that: relief-60 CITY `coarse` 1 and 88, 7 points of the second wall outside the last edge);",
 "RUN: read on every stage the check is red on those two towns by the text's own rules.",S)
e(L(4),"nearest to the course's point and at most 60 cm from it (its bearing is that place's;",
 "nearest to the course's point and at most 60 cm from it, one crossing for one gate: where two gates of one road that crosses the edge more than once find the same crossing (relief-3000 CITY 11, `way:1`), the course is not taken, by that name (its bearing is that place's;",
 "RUN: on relief-3000 CITY 11 two gates of `way:1` (three crossings of the edge) stand 72 m apart on the base; read as written, gate:7 and gate:8 commit on ONE vertex, two gate rows, nothing refuses it, and 'as many gates as crossings' stays green. The other reading, one gate for both, keeps the course and breaks that pin: the session's to choose.",B)
e(L(0),"no town is refused (8 of 52 are today).",
 "no town is refused (none is on the base either, S1 to S5: the 8 of 52 are README section 7's of 2026-12-23, an older tree, so this pin guards and is not red today).",
 "RUN: flat, 240 ha frame, seeds 1 to 30 on 60930ffb: 30 of 30 pass S5; with the working form too, all 30 walls on their course.",S)
e(L(2),"q173.test.ts (its two refused towns now build: new cases are owed),",
 "q173.test.ts (all eight of its runs build on the base and go red with LINE 5: it measures each gate at 53 cm from its crossing of the EDGE; measure it to the laid line), ways.test.ts (LINE 5: the wall of its hand state leaves the straight east side it probes by 2 m; its probes are read off the wall),",
 "RUN: both files are green on 60930ffb and red with the working form for these reasons; ways.test.ts is on no list of the text, and no town of q173 is refused on the base.",H)
json.dump(E,open(O,'w'),indent=1,ensure_ascii=False)
rank=[B,H,S]
E.sort(key=lambda x:rank.index(x['weight'])); json.dump(E,open(O,'w'),indent=1,ensure_ascii=False)
def txt(p):
    if p=='this': return d['this']
    i=int(p[6]); return d['lines'][i][p.split('.')[1]]
sp={}
ok=True
for x in E:
    t=txt(x['place']); n=t.count(x['old'])
    if n!=1: ok=False; print('BAD',n,x['place'],x['old'][:80])
    a=t.find(x['old']); 
    for (b,c) in sp.get(x['place'],[]):
        if a<c and b<a+len(x['old']): ok=False; print('OVERLAP',x['old'][:80])
    sp.setdefault(x['place'],[]).append((a,a+len(x['old'])))
print(len(E),'edits', 'ok' if ok else 'NOT OK')
