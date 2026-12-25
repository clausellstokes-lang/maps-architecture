"""python3 mk-gt.py <full hash of wip/wall-group with S11 joined> -> gt-create.json: the closing check of M0-c-01 S11 (CHECKONLY) on the roads' arm; pattern gs-create.json. The lines marked ??? are filled at the link."""
import json,sys
H=sys.argv[1]; assert len(H)==40
d=json.load(open('/home/user/maps-scratch/gs-create.json',encoding='utf-8'))
d['title']='Maps child GT: closing check of M0-c-01 S11 (roads that follow the land; a town on both banks keeps its river)'
p='''You are child GT of the Maps programme's managing session. Your whole binding prompt is the file /home/user/maps-architecture/workflows/lane-prompts/session-seats/children/launch-fresh.md in your clone of the branch claude/youthful-rubin-nvkvm0 (if the file is missing, fetch that branch and read it with git show). Read it WHOLE first, then do exactly what it says with these values:

PARENT = session_01FE9mEvMuSm9X13Ukybgpbt
LETTER = GT
ID = M0-c-01
TAG = s11
NEW = wip/child-c01s11-check
CHECKER = fable
NEXT = 17
CHECKONLY = yes
FROMDISK = yes

ONE DIFFERENCE FROM THE FILE, and it rules over it wherever the file says "the design branch": THE BASE of this round is the branch wip/wall-group at commit %(H)s (my branch, plus the rivers' round M0-e-03 S7, M0-c-01 S7, S9 and S15, M0-c-03 S6, and M0-c-01 S11, the build you check, as child GJ handed it back). Step 1 is therefore: `git -C /home/user/maps-architecture fetch origin wip/wall-group && git -C /home/user/maps-architecture checkout -q -B main %(H)s`. The brief is rendered from the specs.json of that commit: M0-c-01 S11 is entry 234 (the round with id M0-c-01 and `from` 11): set `"fromDisk": true` on that one. Render M0-c-01 with TAG s11 and echo the two lane keys before you launch: build/M0-c-01-fix-s11 and check/M0-c-01-close-s11. The brief rendered from specs.json does not hold what stands below: append it as an addendum to the check text of your rendered copy (and to the texts of a further round); specs.json itself stays as it is. There is no OLD, no STATE and no other leg.

THIS IS A LINK OF A CHAIN OF SESSIONS (ledger J878, J889, J890, J891, J893). The build stands; you run its CLOSING CHECK. If the check passes, hand back the verdict. If what fails is A MISSING TEST ALONE (a mutant of the checker's own lives through the folder and the source is right), the verdict stands as written and NO further round is run (J890): stop the workflow by its task id once the check has LANDED and hand back. If a line fails in the SOURCE, the workflow's further round (S17) mends it in your session, touching as few files as the finding needs and saying so in its notes, and I join it by a three-way merge: M0-c-03 S7 is being built on the same tree meanwhile, in src/backbone/ alone. A finding that would change what the next rounds build on (`S3Slice`, `solvedRoutes`, the travel-time field, `layCourses`, `meetAgain`) you send me by message at once, not only at the end. Nothing of the chain lands on my branch before its last round.

ABOUT THE ITEM. (1) Five lines on plat/packages/layout/src/siting/ and its tests, a DECLARED SHIFT: the roads of every town move. ??? the builder's rows, its named towns, what is ruled. (2) RELATED@1000 is not run in the chain; the entry's `this` says what stands in its place. (3) The builder's stores come back with `tools/session/push_runs.sh restore child-c01s11`; the files lie straight under /home/user/maps-scratch/waves/ afterwards, tell the first seat the path. (4) NEW LEDGER IDS OF YOUR SESSION: ??? L-1290 on and C-0760 on, a block of its own beside the chain's.

REDS OF THIS BASE BESIDE THE LIST IN THE BRIEF: ???

FOR THE SEAT, as the entry already says: it may open what the entry names under docs/validation/, disclosed in its CLEAN-ROOM row; nothing else there. The content scan over plat/ (`corepack pnpm scan` in plat/) must end with 0 unreviewed hits. The near tests are run with tools/session/near.sh. THE ALLOWANCE of the account until 1 January is short for what is left: no agent and no turn that can be spared; the refusal census is read on a sample of a third of the builder's towns and at 40 towns of your own, not on all of them again. From the first minute keep two loops running detached: the snapshot loop of your file, and `tools/session/push_runs.sh child-c01s11-check` (the results of long runs). A CONTAINER SLEEPS WHEN ITS SESSION IS IDLE, and detached runs sleep with it: a long run is a background task your session tracks (the round script's waiter does that).''' % {'H':H}
assert '--draft' in sys.argv or '???' not in p,'fill the ??? first'
d['prompt']=p; json.dump(d,open('/home/user/maps-scratch/gt-create.json','w',encoding='utf-8'),ensure_ascii=False,indent=1); print('ok',len(p),d['title'],d.get('tags'))
