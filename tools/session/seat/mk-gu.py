"""python3 mk-gu.py <base hash of wip/wall-group-b> -> gu-create.json: M0-c-02 S16, a river town gets its wall (two lines), built on the walls' arm beside S10's closing check (J892)"""
import json,sys
B=sys.argv[1]; assert len(B)==40
g=json.load(open('/home/user/maps-scratch/gm-create.json',encoding='utf-8')); d=dict(g)
FILE="/home/user/maps-architecture/workflows/lane-prompts/session-seats/children/launch-fresh.md"
d['title']="Maps child GU: M0-c-02 S16 (a town beside a river gets its wall: the course follows a curved shore, and the shore stands for the edge that runs in the river)"
allow="THE ALLOWANCE of the account until 1 January is short for what is left: no agent and no turn that can be spared. From the first minute keep two loops running detached: the snapshot loop of your file, and `tools/session/push_runs.sh child-c02s16` (the results of long runs). A CONTAINER SLEEPS WHEN ITS SESSION IS IDLE, and detached runs sleep with it: a long run is a background task your session tracks (the round script's waiter does that). After a restart of the container look first whether both loops still run."
d['prompt']=f"""You are child GU of the Maps programme's managing session. Your whole binding prompt is the file {FILE} in your clone of the branch claude/youthful-rubin-nvkvm0 (if the file is missing, fetch that branch and read it with git show). Read it WHOLE first, then do exactly what it says with these values:

PARENT = session_01FE9mEvMuSm9X13Ukybgpbt
LETTER = GU
ID = M0-c-02
TAG = s16
NEW = wip/child-c02s16
CHECKER = fable
NEXT = 17
BUILDONLY = yes

ONE DIFFERENCE FROM THE FILE, and it rules over it wherever the file says "the design branch": THE BASE of this round is the branch wip/wall-group-b at commit {B} (my branch, plus the rivers' round M0-e-03 S7, M0-c-01 S7 and S9, the source and tests of M0-c-02 S8 as its build seat left them, the dark M0-c-02 S9, and M0-c-02 S10 with my seam of the walls' switch; S10's closing check runs beside you in another session). Step 1 is therefore: `git -C /home/user/maps-architecture fetch origin wip/wall-group-b && git -C /home/user/maps-architecture checkout -q -B main {B}`. The brief is rendered from the specs.json of that commit: its LAST entry, 239, is M0-c-02 S16 (YOURS). Render M0-c-02 with TAG s16 and echo the two lane keys before the launch: `build/M0-c-02-fix-s16` and `check/M0-c-02-close-s16`. LEDGER IDS: the chain has blocks of its own; tell the seat in the addendum that this round's CLEAN-ROOM rows are L-1230 on and its choices rows C-0700 on, whatever "the next free" would be on this base.

THIS IS A LINK OF A CHAIN OF SESSIONS (ledger J878, J889, J892). You run the BUILD SEAT ONLY. When it returns, hand back as the file says for BUILDONLY; the closing check runs in a session of its own. The hand-back commit must hold everything the builder landed, records included, and the message to me names it with its full hash. What S10's closing check mends in src/enceinte/ while you build I join myself.

ABOUT THE ITEM. (1) Two lines on plat/packages/layout/src/enceinte/ and test/enceinte/. A town that meets no water keeps every byte. (2) A working form of both lines in the course has been tried on every failing input (docs/validation/spec-river-towns-2026-12-23/M/course-clean.diff, written on S9's tree): the seat reads it as a sketch, not as the code to land; the proofs in trace.ts and what commit.ts hands on it writes itself. (3) No file outside enceinte/ is changed. A test elsewhere that no longer compiles, or a caller that needs the new field, is named to me in the hand-back with file and line. (4) THE SEAT MAY OPEN, in docs/validation/spec-river-towns-2026-12-23/M/, the files the entry names and nothing else there, and its CLEAN-ROOM row says so.

REDS OF THIS BASE BESIDE THE LIST IN THE BRIEF. The branch wip/wall-group-b-reds holds two lists: base-reds.txt (test/backbone, test/enceinte, test/growth/s5ab and test/pipeline of packages/layout at PLAT_FUZZ_RUNS=10 on the commit before S10) and seam-reds.txt (packages/testkit and pipeline/base after S10 and the seam). The notes of M0-c-02 S10, N-97 in plat/docs/build/checks/M0-c-02-notes.md on your base, list what S10 added in the four folders, each with its cause; test/enceinte/ whole at full strength has seven reds there (s5seeds, the corridor's seed 3980833922). Fetch both files in your first minute and lay them beside the seat: `git -C /home/user/maps-architecture fetch -q origin wip/wall-group-b-reds`, then `git -C /home/user/maps-architecture show FETCH_HEAD:base-reds.txt > /home/user/maps-scratch/base-reds.txt`, and the same for seam-reds.txt. A red of these lists is the base's; a red beyond them is run on the base before it is charged. Seeds of named towns are chosen for good on the chain's last tree (J878).

FOR THE SEAT: the content scan over plat/ (`corepack pnpm scan` in plat/) must end with 0 unreviewed hits; the near tests are run with tools/session/near.sh; RELATED@1000 is not run in this round (the entry says what stands in its place). """+allow
json.dump(d,open('/home/user/maps-scratch/gu-create.json','w',encoding='utf-8'),ensure_ascii=False,indent=1); print('ok',len(d['prompt']))
