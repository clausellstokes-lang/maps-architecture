"""python3 mk-gl-gm.py <base hash of wip/wall-group> <next free chain L number> <next free chain C number>  -> gl-create.json, gm-create.json"""
import json,sys
B,NL,NC=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); assert len(B)==40
g=json.load(open('/home/user/maps-scratch/gj-create.json'))
FILE="/home/user/maps-architecture/workflows/lane-prompts/session-seats/children/launch-fresh.md"
head=lambda X:f"You are child {X} of the Maps programme's managing session. Your whole binding prompt is the file {FILE} in your clone of the branch claude/youthful-rubin-nvkvm0 (if the file is missing, fetch that branch and read it with git show). Read it WHOLE first, then do exactly what it says with these values:\n\nPARENT = session_01FE9mEvMuSm9X13Ukybgpbt\n"
base=lambda what:f"ONE DIFFERENCE FROM THE FILE, and it rules over it wherever the file says \"the design branch\": THE BASE of this round is the branch wip/wall-group at commit {B} ({what}). Step 1 is therefore: `git -C /home/user/maps-architecture fetch origin wip/wall-group && git -C /home/user/maps-architecture checkout -q -B main {B}`. "
allow="The weekly allowance of the account is nearly used and resets on 2026-12-25 at 09:00Z: keep the snapshot loop of your file running from the first minute, so that nothing is lost if everything stops inside a turn; after the reset the parent writes to you and you go on from the snapshot."
what="my branch, plus the rivers' round M0-e-03 S7 and M0-c-01 S7, both built and passed, plus M0-c-01 S9, built by child GJ, its closing check running beside you" 
gl=dict(g); gl['title']='Maps child GL: closing check of M0-c-01 S9 (the edge under the wall rounded, gates where their roads cross it; first link of the wall chain)'
gl['prompt']=head('GL')+"""LETTER = GL
ID = M0-c-01
TAG = s9
NEW = wip/child-c01s9-check
CHECKER = fable
NEXT = 14
CHECKONLY = yes
FROMDISK = yes

"""+base("my branch, plus the rivers' round M0-e-03 S7 and M0-c-01 S7, both built and passed, plus M0-c-01 S9, the build you check, as child GJ handed it back")+f"""The brief is rendered from the specs.json of that commit: M0-c-01 S9 is entry 231 of 233 (rounds with id M0-c-01 and tag s9), NOT the last one: set `"fromDisk": true` on that one. Render M0-c-01 with TAG s9 and echo the two lane keys before you launch: build/M0-c-01-fix-s9 and check/M0-c-01-close-s9. There is no OLD, no STATE and no other leg.

THIS IS A LINK OF A CHAIN OF SESSIONS (ledger J878). The build stands; you run its CLOSING CHECK, while child GM builds the next round (M0-c-01 S10 of the chain, number 15 in its lanes) on the same commit. If the check passes, hand back the verdict. If it fails a line, the workflow's further round (S14) mends it in your session, and I join it into the chain by a three-way merge: so a further round touches as few files as the finding needs and says so in its notes. A finding that would change what the next round builds on (the shape of the slice, the picks, `solvedRoutes`) you send me by message at once, not only at the end. Nothing of the chain lands on my branch before its last round.

ABOUT THE ITEM. (1) Four lines on plat/packages/layout/src/siting/ and their tests, a DECLARED SHIFT: every town's gates and first wall move. (2) A REFUSAL THAT TODAY'S TRACE MAKES ON THE NEW EDGE IS A NAMED NOTE AND NO FAILING LINE where M0-c-02 S10 removes it: the builder found the river frame of 900 ha, seeds 149 and 280, newly refused at S3 (a chord of today's trace grazes the inner bank of a bend) and seed 2 with a tooth of 72 degrees at a bank (N-s8-1's kind). `layCourse`, which M0-c-02 S10 calls in the trace's place, is not on this base; look at whether the new edge itself is right there. (3) Known and open, not to be charged: Q309 (docs/M0-FIX-QUEUE.md's row: a gate moved clear of a pond leaves a side of the edge within 26 cm of the pond's corner on 7 of 132 made sites); the two tests S7's check asks for (N-s7c-3, N-s7c-5) stand in M0-c-01 S11 LINE 4. (4) RELATED@1000 is not run in the chain; the entry's `this` says what stands in its place. (5) NEW LEDGER IDS OF YOUR SESSION: L-1150 on and C-0630 on, a block of its own beside the chain's.

REDS OF THIS BASE BESIDE THE LIST IN THE BRIEF: none in enceinte (207 tests), backbone (139) and pipeline (153) on the tree before this round, and in growth (281) the two trims of Q296, which are in the list. What the round itself turns red in other items' folders, by a named town, stands in the builder's notes.

FOR THE SEAT, as the entry already says: it may open docs/validation/spec-river-towns-2026-12-23/README.md and, in the same folder, design-sentences.json and probe/prototype.diff, disclosed in its CLEAN-ROOM row; nothing else there. The content scan over plat/ (`corepack pnpm scan` in plat/) must end with 0 unreviewed hits. The near tests are run with tools/session/near.sh. """+allow
gm=dict(g); gm['title']='Maps child GM: M0-c-01 S15, called S10 in the chain (a road leaves the town along its own radius, a street that doubles back is laid again; second link of the wall chain)'
gm['prompt']=head('GM')+"""LETTER = GM
ID = M0-c-01
TAG = s15
NEW = wip/child-c01s15
CHECKER = fable
NEXT = 16
BUILDONLY = yes

"""+base(what)+f"""The brief is rendered from the specs.json of that commit: its last entry (233) is M0-c-01 S15 (YOURS). Render M0-c-01 with TAG s15 and echo the two lane keys before you launch: build/M0-c-01-fix-s15 and check/M0-c-01-close-s15. (The chain's orders call this round M0-c-01 S10; the lane with the number 10 is an older fix round of this item, landed on 23 December, and is not yours.) There is no OLD, no STATE and no other leg.

THIS IS THE SECOND LINK OF A CHAIN OF SESSIONS (ledger J878). You run the BUILD SEAT ONLY. When it returns, hand back as the file says for BUILDONLY; the closing check runs in a session of its own, and the next round (M0-c-01 S11) is built on your commit. So the hand-back commit must hold everything the builder landed, records included, and the message to me names it with its full hash. Child GL checks the round before yours (S9) on the same base while you build: should it mend something there, I join it into the chain myself; your seat changes nothing of S9's lines beyond what its own two lines need.

ABOUT THE ITEM. (1) Two lines on plat/packages/layout/src/siting/ (gates.ts, slice.ts, types.ts and a new file course.ts) and their tests; the seat writes in src/siting/, src/fixtures/ and test/siting/ of the layout package only, beside its records. (2) A DECLARED SHIFT: every town's main streets move, and with them its edge. What must NOT change is named line by line. (3) The cells `gateLaw.apartM` 100 and `gateLaw.joinM` 60 stand in walls.json on the base; the second is read by the round after yours. (4) C/prototype-courses.diff was written on an older tree: it shows the form, it does not apply. (5) The refusal census (before and after) is the long step: start it early, one process a town, three at a time, resumable; GJ's before-numbers of the same sites are in the notes of S9. (6) NEW LEDGER IDS: the chain's block, the next free ones on this base are L-{NL} and C-{NC:04d}.

REDS OF THIS BASE BESIDE THE LIST IN THE BRIEF: M0-c-01 S9 moves every town's gates and first wall, so tests of other folders that hold a named town by its numbers are red on the base itself: the notes of S9 list them, run at PLAT_FUZZ_RUNS=10. A red of that list is the base's; a red beyond it is looked at before it is charged.

FOR THE SEAT, as the entry already says: it may open docs/validation/spec-river-towns-2026-12-23/C/README.md, ../design-sentences.json and, in the same folder, prototype-courses.diff, disclosed in its CLEAN-ROOM row; nothing else there. The content scan over plat/ (`corepack pnpm scan` in plat/) must end with 0 unreviewed hits; a hit of the round's own text is reworded. The near tests are run with tools/session/near.sh. RELATED@1000 is not run in this round (the entry's `this` says why and what stands in its place). """+allow
json.dump(gl,open('/home/user/maps-scratch/gl-create.json','w'),ensure_ascii=False,indent=1); json.dump(gm,open('/home/user/maps-scratch/gm-create.json','w'),ensure_ascii=False,indent=1)
print('ok',len(gl['prompt']),len(gm['prompt']))
