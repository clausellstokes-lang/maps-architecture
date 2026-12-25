"""python3 mk-gm.py <base hash of wip/wall-group-b> <first chain L number of this session> <first C number> -> gm-create.json: the wall's switch, M0-c-02 S10, built beside the road rounds (J889)"""
import json,sys
B,NL,NC=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); assert len(B)==40
REDS=' '+open('/home/user/maps-scratch/armb-reds.txt',encoding='utf-8').read().strip()
g=json.load(open('/home/user/maps-scratch/gl-create.json',encoding='utf-8')); d=dict(g)
FILE="/home/user/maps-architecture/workflows/lane-prompts/session-seats/children/launch-fresh.md"
d['title']="Maps child GM: M0-c-02 S10 (the wall is laid by one function on the rounded edge, and what it no longer needs goes; the walls' switch of the wall chain)"
allow="THE ALLOWANCE of the account until 1 January is short for what is left: no agent and no turn that can be spared. From the first minute keep two loops running detached: the snapshot loop of your file, and `tools/session/push_runs.sh child-c02s10` (the results of long runs). A CONTAINER SLEEPS WHEN ITS SESSION IS IDLE, and detached runs sleep with it: a long run is a background task your session tracks (the round script's waiter does that)."
d['prompt']=f"""You are child GM of the Maps programme's managing session. Your whole binding prompt is the file {FILE} in your clone of the branch claude/youthful-rubin-nvkvm0 (if the file is missing, fetch that branch and read it with git show). Read it WHOLE first, then do exactly what it says with these values:

PARENT = session_01FE9mEvMuSm9X13Ukybgpbt
LETTER = GM
ID = M0-c-02
TAG = s10
NEW = wip/child-c02s10
CHECKER = fable
NEXT = 15
BUILDONLY = yes

ONE DIFFERENCE FROM THE FILE, and it rules over it wherever the file says "the design branch": THE BASE of this round is the branch wip/wall-group-b at commit {B} (my branch, plus the rivers' round M0-e-03 S7, M0-c-01 S7 and S9, the source and tests of M0-c-02 S8 as its build seat left them, and the dark M0-c-02 S9; the closing checks of M0-c-01 S9 and M0-c-02 S9 and the last census of M0-c-02 S8 run beside you; S8's notes, choices row and records come later, its nine lines are read in the brief of its round and in the source's own comments). Step 1 is therefore: `git -C /home/user/maps-architecture fetch origin wip/wall-group-b && git -C /home/user/maps-architecture checkout -q -B main {B}`. The brief is rendered from the specs.json of that commit: its entry 236 is M0-c-02 S10 (YOURS; the one after it, 237, is another item's). Render M0-c-02 with TAG s10 and echo the two lane keys before you launch: build/M0-c-02-fix-s10 and check/M0-c-02-close-s10. There is no OLD, no STATE and no other leg.

THIS IS A LINK OF A CHAIN OF SESSIONS (ledger J878, J889). You run the BUILD SEAT ONLY. When it returns, hand back as the file says for BUILDONLY; the closing check runs in a session of its own. The rounds of the roads' shape (M0-c-01 S15 and S11, M0-c-03 S7: src/siting/ and backbone/stage.ts) are built beside you by child GJ, and I join the two trees; so your seat touches neither folder. The hand-back commit must hold everything the builder landed, records included, and the message to me names it with its full hash. What a closing check mends in M0-c-01 S9, M0-c-02 S8 or M0-c-02 S9 while you build I join myself, too.

ABOUT THE ITEM. (1) Five lines on plat/packages/layout/src/enceinte/ and test/enceinte/, a DECLARED SHIFT: every walled town's walls, strips and gates move. (2) THE SEAMS THE ENTRY NAMES ARE MINE AND ARE NOT ON THIS BASE: docs/validation/read-wall-switch-2026-12-23/seams-2.diff (testkit's planted wall and ladders, the `ladder` of pipeline/base.ts, growth/mainRoads.ts's list, the denylist's allow file) is laid in one commit with this round after your hand-back; I have tried it on this base and it applies. So the tests of packages/testkit and of pipeline/base/run.test.ts that the entry names there are red between your build and my commit: the notes list them by name with their clause and nothing is bent to make them green. A test the deletions of LINE 4 stop from compiling outside enceinte/ is named to me in the hand-back with file and line. (3) growth/boundary.ts's call of the trace (the later walls) keeps the options it has: M0-c-04 S9 hands it the course. (4) NEW LEDGER IDS OF THIS SESSION: L-{NL} on and C-{NC:04d} on, a block of its own.

REDS OF THIS BASE BESIDE THE LIST IN THE BRIEF: M0-c-01 S9 moved every town's gates and first wall, so 49 tests in backbone, enceinte, growth and pipeline that hold a named town by its numbers are red on the base itself (run at PLAT_FUZZ_RUNS=10; the notes of M0-c-01 S9 list them one by one with their clause).{REDS} A red of that list is the base's, unless it stands in test/enceinte/ and your own lines re-state it; a red beyond the list is looked at before it is charged. Seeds of named towns are chosen for good on the chain's last tree (J878).

FOR THE SEAT, as the entry already says: it may open docs/validation/spec-c02-s9-2026-12-22/README.md and, in the same folder, line5/course.ts, line5/prototype.diff, line5/fixtures/ and pictures/, disclosed in its CLEAN-ROOM row; nothing else there. The content scan over plat/ (`corepack pnpm scan` in plat/) must end with 0 unreviewed hits; a hit of the round's own text is reworded. The near tests are run with tools/session/near.sh. RELATED@1000 is not run in this round: test/enceinte whole at full strength, and the neighbour folders growth, backbone, pipeline once at PLAT_FUZZ_RUNS=10, with every red named by its clause. """+allow
json.dump(d,open('/home/user/maps-scratch/gm-create.json','w',encoding='utf-8'),ensure_ascii=False,indent=1); print('ok',len(d['prompt']))
