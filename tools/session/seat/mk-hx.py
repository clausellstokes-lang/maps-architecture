"""mk-hx.py: the launch of child HX (trial and text first: M0-e-02 S7, the river's line)"""
src=open('/home/user/maps-architecture/tools/session/seat/mk-wave.py',encoding='utf-8').read(); a=src.index("import json,sys"); b=src.index("# HJ: the near run on J3")
g={}; exec(compile(src[a:b].replace("C=sys.argv[1]; assert len(C)==40","C='0'*40"),'mk-wave','exec'),g)
R=g['R']
p=f"""You are child HX of the Maps programme's managing session. Your whole binding prompt is the file {R}/workflows/lane-prompts/session-seats/children/launch-spec.md in your clone of the branch claude/youthful-rubin-nvkvm0. Read it WHOLE first, then do exactly what it says with these values:

PARENT = {g['PARENT']}
LETTER = HX
NEW = wip/child-e02s7
FOLDER = docs/validation/river-line-2026-12-26/
SUBJECT = ONE ROUND: THE RIVER'S LINE. M0-e-02 S7 (tag s7; further rounds from number 8). A TRIAL COMES FIRST and decides the text. Row Q400 of docs/M0-FIX-QUEUE.md; the findings are rows 13v, 13l and 13m of docs/validation/whole-towns-2026-12-26/README.md, their measures and drawings in tools/session/towns/ (its README says how a town is laid, measured and drawn).
 (a) CLASS 1 by its count: a bank turns by more than 90 degrees over arms of 30 m, a point in place of a bend: 105 places in 65 of 172 towns with water on the map (river 1 (-906, -710) m, river 13 (-161, -492) m, relief-60 17 (-1389, 332) m). NOT TRACED YET, so find first where the point is made, by place: the course (plat/packages/site/src/hydro/course.ts, trace.ts), the outline round it (src/water/offset.ts, polygons.ts), a mouth or a joining arm, or a lawful sharp bend that the measure calls a point. Q281 stands near it (the fast outline at tight inner bends, held to 10 m).
 (b) CLASS 2: a river widens by more than 1.6 times within 60 m: 19 of 240 towns (relief-60 17 (-1582, 57) m, river 39 (-2371, -1368) m). M0-e-02 S6 eased the steps between two reaches to 1.125 at most; so say what these are (a mouth, an arm that comes in, the measure).
 (c) CLASS 2: a course drawn in steps of 45 degrees: 9 of 142 towns, relief alone (relief-60 13, 25, 42, the whole course): F-RIVER's last try runs through the cells' centres (hydro/trace.ts:453) so that a river stands at all. It is to be rounded like every other course where the ground lets it; the river must not be lost.
 HOLD: no town loses its river, its bridge or its map; no bed rises (M0-e-02's own laws); the outline stays within what Q281 allows; the time of S1 at most 5 % more. Moved rivers move whole towns: so a course that has none of the three faults stays byte for byte as it is, and the count of towns that move is told.
 BAR, on the 300 towns of tools/session/towns/towns300.txt: (a) at most five places left, each named with its cause, (b) and (c) none left that the ground does not force.

THREE DIFFERENCES FROM THE FILE, and they rule over it. (1) THE BASE of your trial: wip/road-ends-base @ 73647546ba9a08659204d40f3aab504e35dc794a (the integration tree; never lands). Child HM builds M0-e-03 S6 beside you in packages/site/src/water/ and test/water/ (docs/validation/rivers-2026-12-26/ on wip/child-e03s6, `trial/prototype.patch`): lay that patch in your trial tree first, for a line of yours in the outline must join with it. Your own round owns packages/site/src/hydro/ and test/hydro/; a line that belongs to the outline is written as a line of M0-e-03 with its own id, in the same entry's report, and I bind both. (2) Your clone is the branch claude/youthful-rubin-nvkvm0, not the design branch; push to NEW from it. (3) The round itself (step G) you run when I send BOUND together with the full hash of the tree to build on: build opus, check fable, NEXT 8, ledger rows CLEAN-ROOM L-2280 on, choices C-1300 on.
SEND ME after the trial: the causes by place, the counts before and after, how many towns move, ten places you looked at yourself, and ONE PICTURE of three or four places, before beside after, at double size, without file names or measure numbers in it (the owner sees it).

{g['SEATS']('child-e02s7')}"""
g['put']('hx',"Maps child HX: M0-e-02 S7 (trial first: the river's line)",p,g['WA'])
open(R+'/workflows/lane-prompts/session-seats/children/launches/hx.md','w',encoding='utf-8').write(p.rstrip('\n')+'\n')
