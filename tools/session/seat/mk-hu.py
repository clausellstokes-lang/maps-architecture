"""mk-hu.py: the launch of child HU (a reader: M0-a-09 S23 with M0-a-08 S9, the kernel's joining of shapes)"""
import json
src=open('/home/user/maps-architecture/tools/session/seat/mk-wave.py',encoding='utf-8').read(); a=src.index("import json,sys"); b=src.index("# HJ: the near run on J3")
g={}; exec(compile(src[a:b].replace("C=sys.argv[1]; assert len(C)==40","C='0'*40"),'mk-wave','exec'),g)
R=g['R']
p=f"""You are child HU of the Maps programme's managing session. Your whole binding prompt is the file {R}/workflows/lane-prompts/session-seats/children/launch-spec.md in your clone of the branch claude/youthful-rubin-nvkvm0. Read it WHOLE first, then do exactly what it says with these values:

PARENT = {g['PARENT']}
LETTER = HU
NEW = wip/child-a09s23
FOLDER = docs/validation/spec-a09-s23-2026-12-26/
SUBJECT = THE LAST ROUND OF THE KERNEL'S JOINING OF SHAPES: M0-a-09 S23 (tag s23; further rounds from number 26) with M0-a-08 S9 (tag s9; look into docs/lane-events.log for the next free number) as two legs that one closing check reads together. In this order of weight:
 1. FIRST A DECISION, with its count: what of M0-a-09 S22 (the lay of a face's bands, the read ladder, the served edge) is used once the block cutter's switch stands. Read S9's commit and the drift check on wip/child-b03s13 @ ec282daf6b7fb3b042a51cb602062e4981f9ab55 (`git fetch origin wip/child-b03s13`; also laid together with every other piece on wip/whole-ahead @ 5c2905ac43b6132c4a72ba7ee92b32044977fa88, where whole towns run S1 to S8 and S9). What neither uses is deleted with its tests (J842 (6), J893 (8)); a row below that falls away with it is closed in those words. The older draft: docs/validation/2b-spec-2026-11-12/v4/spec-a09-s22.json, the part keyed S23.
 2. WHAT A MAP COULD SHOW (class 2): Q329 (a corridor's blocks refused for a loose end), Q336 (S9 refuses a district whose blocks are sound), Q335 (a block's served edge runs on into a tip), Q295 (the derived edge against its oracle), Q282 with its three fixed cases, Q353 (M0-a-08: the tiled rings refuse a lawful draw), Q90's three cases (seed 20261112 main 1940; seed 1012 networks 3340 and 6166), the thin bar's one face without a cause (main 7793 face 1), Q357 as a fixture. For each: does it still stand on the base; what is wrong, by statement; the least cure; or a proof that none is lawful (J264).
 3. LIMITS: A2-13 of docs/validation/m1-plan-review-2026-12-23/README.md (the first rung's own stop beside `workLimit`), Q251 (the kerb input 275 beyond the bar's 10 s).
 4. TESTS AND RECORDS (class 3): Q178 (d) with its rows 182, 184, 196; Q204 (a), (c), (e); Q223; Q224; L10 (ii); S9-c1 and S9-c3 of plat/docs/build/checks/M0-b-03-notes.md; the notes' rows 266 to 270 and 273; Q191's second form (roughly one full-size draw in 300). They go in where the round opens the file anyway; a row that would open a file for itself alone is named and left.
 The list with its sources: docs/validation/m0-remaining-2026-12-22/README.md, the paragraph on M0-a-09 S23; read each row whole in docs/M0-FIX-QUEUE.md.
 ALSO SAY, line by line: can it be built NOW on the working line (it moves no map of today and needs nothing of the switch), or does it need the tree of the one change? If the first kind is most of the round, cut the entry into two legs along that line: I would let the first be built at once.

THREE DIFFERENCES FROM THE FILE, and they rule over it. (1) THE BASE of your probes is the head of claude/youthful-rubin-nvkvm0 for packages/kernel (M0-a-05 S22 comes into it within hours: say in the README which commit you read), and wip/whole-ahead for what the block step uses. (2) Your clone is the branch claude/youthful-rubin-nvkvm0, not the design branch; push to NEW from it. (3) The round itself (step G) you run when I send BOUND: build opus, check fable, ledger rows CLEAN-ROOM L-2160 on, choices C-1240 on.
NOT YOURS: packages/kernel/src/insert/ and tx/ (children GN, HR, HH build there), packages/layout/src/infill/ (child HT); a change needed there is a seam you name.

{g['SEATS']('child-a09s23')}"""
g['put']('hu','Maps child HU: M0-a-09 S23 with M0-a-08 S9 (reader first: the kernel\'s joining of shapes, its last round)',p,g['WA'])
open(R+'/workflows/lane-prompts/session-seats/children/launches/hu.md','w',encoding='utf-8').write(p.rstrip('\n')+'\n')
