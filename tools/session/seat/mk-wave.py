"""mk-wave.py <my full commit>: the launches of 2026-12-26 03:3xZ (J909 (6)): writes hj- to hr-create.json. The common parts stand once, at the top."""
import json,sys
C=sys.argv[1]; assert len(C)==40
O='/home/user/maps-scratch/'
J3='bd8386643b2285f2430ca7e1fd2539eec8fc2104'; AHEAD='260b53dd8926b94230e71494ab5ae3fd2fda1691'
PAT=json.load(open(O+'hi-create.json')); APP=PAT['append_system_prompt']; R='/home/user/maps-architecture'
RUNAPP=[d for t,d in json.load(open(O+'creates-all.json')) if 'maps-run-child' in str(d.get('tags'))][-1]['append_system_prompt']
def put(l,title,prompt,tools,model='opus',app=APP,tags=('maps-m0-child',),depth=200):
    d={'title':title,'source_url':PAT['source_url'],'source_revision':PAT['source_revision'],'clone_depth':depth,'model':model,'extra_allowed_tools':tools,'tags':[*tags,'wave-2026-12-26'],'append_system_prompt':app,'prompt':prompt}
    json.dump(d,open(O+l+'-create.json','w',encoding='utf-8'),ensure_ascii=False,indent=1); print(l,len(prompt))
W=['Workflow','mcp__claude-code-remote__send_message']; WA=['Workflow','Agent','mcp__claude-code-remote__send_message']
PARENT='session_01FE9mEvMuSm9X13Ukybgpbt'
SEATS=lambda child:(f"FOR THE SEATS: the content scan over plat/ (`corepack pnpm scan` in plat/) must end with 0 unreviewed hits (read every line with \"unreviewed\"); the near tests are run with tools/session/near.sh. "
"THE ALLOWANCE no longer holds a round back, but it may be spent within hours, and then ANOTHER ACCOUNT GOES ON FROM YOUR BRANCH ALONE and sees nothing of this session: so your branch holds at every quarter of an hour all that another seat needs (texts, figures, prototype, the results of long runs, lane lines), and nothing lies only in a scratch folder. "
f"Your machine has 4 cores: at most three heavy runs at a time. From the first minute keep two loops running detached: the snapshot loop of your file, and `tools/session/push_runs.sh {child}` (the results of long runs). A CONTAINER SLEEPS WHEN ITS SESSION IS IDLE, and detached runs sleep with it: a long run is a background task your session tracks, with an explicit timeout. "
"Write paths out absolute and plain in every shell command, never `rm`, `mv` or `>` on a glob or a bare variable; a command that is held back is not sent again in the same form. After a restart of the container look first whether both loops still run.")
def fresh(l,ID,tag,new,nxt,checker,title,base_branch,base,over,about,step0,add,reds):
    child=new.replace('wip/','')
    p=f"""You are child {l.upper()} of the Maps programme's managing session. Your whole binding prompt is the file {R}/workflows/lane-prompts/session-seats/children/launch-fresh.md in your clone of the branch claude/youthful-rubin-nvkvm0 (if the file is missing, fetch that branch and read it with git show). Read it WHOLE first, then do exactly what it says with these values, in the order given below:

PARENT = {PARENT}
LETTER = {l.upper()}
ID = {ID}
TAG = {tag}
NEW = {new}
CHECKER = {checker}
NEXT = {nxt}

ONE DIFFERENCE FROM THE FILE, and it rules over it wherever the file says "the design branch": THE BASE of this round is the branch {base_branch} at commit {base}. Step 1 is therefore: `git -C {R} fetch origin {base_branch} claude/youthful-rubin-nvkvm0 && git -C {R} checkout -q -B main {base}`. From my commit {C} lay over it, and nothing else: `git -C {R} checkout {C} -- workflows/lane-prompts/session-fix-cloud/specs.json {over} docs/M0-FIX-QUEUE.md tools/session/compose_entry.py tools/session/near.sh tools/session/push_runs.sh tools/session/seat`.

{about}

{step0}
YOU then hold the text against the code and the figures yourself: does every sentence force one behaviour, and is there an input on which a rule is wrong? Mend it. Append the entry to specs.json with tools/session/compose_entry.py, push to NEW, and send me ONE message: the hash, the figures in six sentences, what you want ruled. {add['wait']} Render {ID} with TAG {tag} and echo the two lane keys before the launch: build/{ID}-fix-{tag} and check/{ID}-close-{tag}.

THE ADDENDUM OF BOTH BRIEFS holds: (1) LEDGER IDS: CLEAN-ROOM rows {add['L']} on, choices rows {add['C']} on (look first that they are free on the base), notes of the round in the item's own form (N-{tag}-1 on). (2) THE OWNS of the round are {add['owns']}. NOT YOURS, changed in other sessions on the same tree: {add['not']}; a line needed there is told to me, not made. (3) RELATED@1000 IS NOT RUN in this round: the chain's last tree gets it whole in a gate of mine; in its place the builder runs {add['near']} ONCE at PLAT_FUZZ_RUNS=10 (tools/session/near.sh) and lists every red with its clause: what this round changed that makes it red, or that the base has it too. (4) A closing check that fails on A MISSING TEST ALONE opens no further round: its text stands in the check's notes and I lay it.

THIS IS A LINK OF A CHAIN: the round lands with the wall group and not without it. Send me the full hash at once when build/{ID}-fix-{tag} HAS LANDED, with the towns that moved, while the check goes on in your session.

REDS OF THE BASE BESIDE THE LIST IN THE BRIEF: {reds} A red beyond the lists is run on the base before it is charged.

{SEATS(child)}"""
    put(l,title,p,WA)
TREE='Its worktree: `git -C '+R+' worktree add --detach /home/user/maps-scratch/trial-wt %s`, `corepack pnpm install --offline --frozen-lockfile` and `corepack pnpm build` in its plat/.'
REDS='docs/validation/ribbon-switch-2026-12-25/reds-j3d.txt on claude/youthful-rubin-nvkvm0 (six layout folders a few rounds earlier, PLAT_FUZZ_RUNS=10, seed 779804154), reds-j3t-testkit-bench-tables.txt and reds-j3t-site-kernel.txt beside it; reds-j3e.txt (wip/wall-joined-3 @ bd8386643) comes to the same folder within about two hours: fetch it before the build is launched.'
GO='DO NOT WAIT for an answer: go on with step 4 of the file at once, unless the trial found a ruled rule itself wrong.'
# HJ: the near run on J3
put('hj','Maps run: the six near folders on the integration tree bd8386643',f"""PARENT = {PARENT}. NAME = near-j3e. COMMIT = {J3}. RUNS = 10. SEED = 779804154.
PATHS = packages/layout/test/siting packages/layout/test/backbone packages/layout/test/enceinte packages/layout/test/growth packages/layout/test/pipeline packages/layout/test/districts

Your whole binding prompt is the file {R}/tools/session/gates/near-child.md in your clone of the branch claude/youthful-rubin-nvkvm0. Read it whole, then do exactly what it says with these values. The commit is on the branch wip/wall-joined-3 (fetch it by its hash, else by that branch).""",['mcp__claude-code-remote__send_message'],model='sonnet',app=RUNAPP,tags=('maps-run-child',))
# HK, HL: named towns
for l,n,L,CC,near in (('hk',1,'L-1720','C-1020','packages/layout/test/siting packages/layout/test/enceinte'),('hl',2,'L-1760','C-1040','packages/layout/test/siting packages/layout/test/enceinte packages/testkit/test/ladders')):
    p=f"""You are child {l.upper()} of the Maps programme's managing session. Your whole binding prompt is the file {R}/workflows/lane-prompts/session-seats/children/launch-batch.md in your clone of the branch claude/youthful-rubin-nvkvm0. Read it WHOLE first, its last section too, then do exactly what it says with these values:

PARENT = {PARENT}
LETTER = {l.upper()}
LANE = session/named-towns-{n}
BRIEF = {R}/docs/validation/named-towns-2026-12-26/batch-{n}.md with rules.md beside it (they are one brief; name both to the seats)
BASE = branch wip/wall-joined-3 at commit {J3}
NEW = wip/child-named-towns-{n}
NEAR = {near}
CHECKER = opus
WORKERS = 3

After step 2's checkout lay over the base from my commit {C}, and nothing else: `git -C {R} fetch -q origin claude/youthful-rubin-nvkvm0 && git -C {R} checkout {C} -- docs/validation/named-towns-2026-12-26 docs/validation/ribbon-switch-2026-12-25 docs/validation/read-wall-switch-2026-12-23 tools/session/near.sh tools/session/push_runs.sh tools/session/seat workflows/53-session-batch.js`.

TWO DIFFERENCES FROM THE FILE, and they rule over it. (1) The edits of this batch are not written yet: the brief gives the RULES and the list, the build seat finds each title's cause and kind and makes the edit. So the seat works file by file, one commit-worthy state after each file, and its report says for each title: kind, cause, old, new. It may use two helpers of its own for the seed searches; three processes at a time. (2) A title of kind F (the source does something no round declared) is sent to me AT ONCE in one message, with the town, the place in metres and the numbers; the batch goes on without it.

The ledger numbers stand in the brief: look first that they are free on the base. The known reds of the base: docs/validation/ribbon-switch-2026-12-25/reds-j3d.txt; reds-j3e.txt, the list of this very base, comes to my branch within about two hours: fetch it when the first file is done and hold your list against it.

{SEATS(f'child-named-towns-{n}')}"""
    put(l,f"Maps child {l.upper()}: named towns, batch {n} (the first wall's tests recorded anew on the integration tree)",p,W)
# HM: M0-e-03 S6
fresh('hm','M0-e-03','s6','wip/child-e03s6',8,'fable','Maps child HM: M0-e-03 S6 (what is left of the rivers: the refusal read as a record, a river along the edge, a stub inside its receiver)','wip/wall-joined-3',J3,
 'docs/validation/a05-contracts-spec-2026-11-13/rebased-2026-12-22',
 """ABOUT THE ITEM. What the rivers still owe, class 2 and 3 in one round, because water is to move ONCE: queue rows Q289 and Q313 in docs/M0-FIX-QUEUE.md (read the whole rows), the round's older text docs/validation/a05-contracts-spec-2026-11-13/rebased-2026-12-22/round-M0-e-03-s6.json (LINE 1: `runS1` still takes a refusal apart by a pattern over its text, at packages/site/src/water/stage.ts:129 or near it, where the kernel hands the record `refused: { role, entity, ordinal }` since M0-a-06 S11; LINE 2: two pins, N-s5c-1 and N-s5c-2), and N-s7c-3, N-s7c-4, N-s7c-8 of plat/docs/build/checks/M0-e-03-notes.md, N-s6c-1 of M0-e-02-notes.md. With them the NINE red titles of packages/site/test/water on this base (mouths.test.ts 5, hardening-s7.test.ts 4): they speak of rings the kernel's older second engine made and of widths before M0-e-02 S6.""",
 f"""STEP 0, BEFORE THE ROUND IS BOUND: THE TRIAL AND THE TEXT. Start ONE agent (general-purpose, model opus) as THE TRIAL SEAT, in a worktree of its own on {J3}, at most two and a half hours. {TREE%J3} Its task:
 (a) THE COUNT FIRST, on this base, by S1 alone: the 4 000 rivers of the census of M0-e-03 S7 (its families stand in the notes of that round), three processes. For each: refusals; the rung the river stands on; rivers that run along the map's edge whose bank lies beside it or whose wedge of water is lost (Q289 (a): relief-60 `coarse` 420, 946; `default` 184, 982, 639, 409); edges under half a metre at a corner under 40 degrees (Q289 (b): relief-3000 `default` 683); tributaries left out, by reason (Q313: `valleyWithCrater`, default cells, river from 270 degrees, tributaries from 0 and 180, seed 1); the seconds of the slowest twenty. A fault met in more than one river of a hundred is told to me at once: it would be class 1.
 (b) A PROTOTYPE, the least form for each: Q289 (a): `edgeRings` may reach as far as the kernel's own fidelity bound (2 times the square root of 2 times `attractCm`) or `RING_CLEAR_CM`, so that the bank that should lie on the edge does; (b): `clearRing` reads the pair (short edge, sharp corner). Q313: read first where it is cured: at `inletOf` (no inlet inside the channel of a course already delivered; packages/site/src/hydro/ is M0-e-02's, then it is a loan I grant for that one function) or at the mend beside an eased receiver. The older text's two lines, brought up to this base. The nine red titles by the rules of docs/validation/named-towns-2026-12-26/rules.md on claude/youthful-rubin-nvkvm0 (kinds D, T, M, L, F).
 (c) The count of (a) again with the prototype; a river in which none of the faults stood is the same to the byte by S1.
 It writes docs/validation/rivers-2026-12-26/trial/ (README.md of at most two pages, prototype.patch, the figures small) and docs/validation/rivers-2026-12-26/round-e03-s6.json in the form compose_entry.py takes (pattern: the older text): one line a fault, each with its evidence, the change it asks, pins on made rivers and on named ones, bars over the count, mutants, the declared shift. It may open the folders laid over the base, the notes under plat/docs/build/checks/ and docs/ARCHITECTURE.md; never research/, captures/, reference/.""",
 {'wait':GO,'L':'L-1800','C':'C-1060','owns':'packages/site/src/water/ and packages/site/test/water/ (and, only if the trial shows the need, the function `inletOf` in packages/site/src/hydro/ with its test, as a loan)','not':'packages/layout and packages/kernel whole','near':'packages/site/test/water, packages/site/test/hydro and packages/layout/test/siting'},REDS)
# HN: M0-c-05 S11
fresh('hn','M0-c-05','s11','wip/child-c05s11',12,'fable','Maps child HN: M0-c-05 S11 (what is left of the side streets: shared pieces, a crossing that names a way beside it, legs that come back)','wip/wall-joined-3',J3,
 'docs/validation/spec-a06-s12-2026-12-22',
 """ABOUT THE ITEM. What the side streets still owe, class 2, in one round, because streets are to move ONCE: queue rows Q363, Q310 and Q372 in docs/M0-FIX-QUEUE.md (read the whole rows), with S9-2, N-s9c-1, N-s9c-2, N-s9c-3, R10-1, S10-1, S10-2, N-s10c-1 to N-s10c-4 and N-s10c-6 of plat/docs/build/checks/M0-c-05-notes.md. RULED on N-s10c-2: the foot of a leg lies ACROSS the way crossed; where the turn would bring it back to the near side the step keeps its own line. RULED on N-s10c-4 (b): a step whose moved end the clearance refuses falls back to its own line before it is rejected.""",
 f"""STEP 0, BEFORE THE ROUND IS BOUND: THE TRIAL AND THE TEXT. Start ONE agent (general-purpose, model opus) as THE TRIAL SEAT, in a worktree of its own on {J3}, at most two and a half hours. {TREE%J3} Its task:
 (a) THE COUNT FIRST, on this base, S1 to S5, three processes at most: flat CITY 1 to 60, river CITY 1 to 40, relief-60 CITY `default` 1 to 30, the 44 registered runs of M0-c-05, and flat CITY 37, 51, 53, 149, plain 43. For each town: two ways that share a piece no junction names; a junction whose arm does not pass its vertex; a street's line on the tip of a way it does not meet; a `to` that stands inside its street's line; a street that turns by more than 90 degrees over less than a metre; dead ends shorter than their own corridor is wide or than 12 m; dead ends beside a way they could have joined; the kernel's refusals inside S5c by reason (N-s9c-3, R10-1). The same on 100 000 crowded hand areas (the generator of M0-c-05 S10's notes). A fault met in more than one town of a hundred is told to me at once: it would be class 1.
 (b) A PROTOTYPE, the least form for each: the reading at the close of the streets' batch, beside `falseCrossings`: a vertex of a street on which another way stands, joined to it by no junction, takes a T or an X; a junction goes to the vertex its ways share, or gives the arm up; the `to` is read in the arena when a T ends a street, as `deadEnd` reads it; the prune takes a stub shorter than its corridor is wide; the two rulings above. A row that shows no fault any more is closed with its count.
 (c) The count of (a) again with the prototype; a town in which none of the faults stood is the same to the byte by S5.
 It writes docs/validation/side-streets-2026-12-26/trial/ (README.md of at most two pages, prototype.patch, the figures small) and docs/validation/side-streets-2026-12-26/round-c05-s11.json in the form compose_entry.py takes (pattern: docs/validation/spec-a06-s12-2026-12-22/c05-s9/round-c05-s9.json): one line a fault, each with its evidence, the change it asks, pins on made areas and on named towns, bars over the count, mutants, the declared shift. It may open the folders laid over the base, the notes under plat/docs/build/checks/ and docs/ARCHITECTURE.md; never research/, captures/, reference/.""",
 {'wait':GO,'L':'L-1840','C':'C-1080','owns':'packages/layout/src/growth/{capacity,proposals,prune,legality,heading}.ts and packages/layout/test/growth/s5cd/','not':'growth/{boundary,mainRoads,clusters,shared,wallside}.ts and test/growth/s5ab/ (three sessions), enceinte/, siting/, backbone/, districts/, pipeline/base.ts','near':'packages/layout/test/{growth,districts,pipeline} and packages/testkit/test/layout'},REDS)
# HO, HP: walls and gates in two rounds
WAITB='Then WAIT for the hash of the build\'s base before step 4: the text and the count do not wait, the build does (M0-c-04 S20 and M0-c-02 S18 are to land on wip/wall-joined-3 within hours; I send the hash and its list of reds; you then fetch it, `git checkout -q -B main <hash>`, lay your folder and specs.json over it, and count the towns of your lines once more before the launch). If no hash has come an hour after your message, launch on the trial\'s base: I join.'
for l,ID,tag,new,nxt,rnd,L,CC,owns,nots,near,what,lists,title in (
 ('ho','M0-c-01','s21','wip/child-c01s21',22,'Round A','L-1880','C-1100','packages/layout/src/siting/ and packages/layout/test/siting/ (new test files; a title of a standing file that moves is listed in the notes, not edited: two other sessions record those files anew)','enceinte/ (M0-c-02 S20, child HP, side by side with you), growth/ (three sessions), backbone/ (one), districts/, pipeline/base.ts, packages/site','packages/layout/test/{siting,backbone,enceinte,growth,pipeline,districts}',
  'THE GROUND, THE SQUARE, GATES AND FIRST ROADS. Its first line is CLASS 1: in 4 of 160 river and hill cities the market square stands partly in the river, and in 7 of 520 towns up to four gates have no street to it.',
  'flat CITY 1 to 40, river CITY 1 to 100, relief-60 CITY `default` and `coarse` 1 to 60, relief-3000 CITY 1 to 40, the small river frame (30 ha, 6 ha walled) 1 to 100 and 386, 670, river 127, 151, 208, the 72 made sites with the river turned; S1 to S4 for all of them, S5 for the towns that move','Maps child HO: M0-c-01 S21 (the market square on dry ground, a road over every bounding river, gates), trial first'),
 ('hp','M0-c-02','s20','wip/child-c02s20',21,'Round B','L-1920','C-1120','packages/layout/src/enceinte/ and packages/layout/test/enceinte/','siting/ (M0-c-01 S21, child HO, side by side with you), growth/ (three sessions), backbone/ (one), districts/, pipeline/base.ts','packages/layout/test/{enceinte,siting,growth,pipeline}',
  "THE WALL'S OWN LINE: a wall that crosses a small river back and forth, a course given up for the trace, strips at the map's frame.",
  'river CITY 1 to 100, relief-60 CITY `default` 1 to 60 and `coarse` 1 to 60, relief-3000 CITY 1 to 40, flat CITY 1 to 20, the small river frame (30 ha, 6 ha walled) 1 to 60; S1 to S5 (first and later walls)','Maps child HP: M0-c-02 S20 (walls that weave over a small river, courses given up for the trace), trial first')):
  fresh(l,ID,tag,new,nxt,'fable',title,'wip/j3-ahead',AHEAD,'docs/validation/walls-and-gates-2026-12-26 docs/validation/walls-at-rivers-2026-12-25 docs/validation/slanted-crossings-2026-12-25 docs/validation/spec-river-towns-2026-12-23',
  f"""ABOUT THE ITEM. {what} THE ORDER is docs/validation/walls-and-gates-2026-12-26/orders.md, {rnd}: read the file whole, then the queue rows it names in docs/M0-FIX-QUEUE.md, whole. The base wip/j3-ahead is a trial tree that never lands: the integration tree with the sources of M0-c-04 S20 and M0-c-02 S18 laid ahead of their landings.""",
  f"""STEP 0, BEFORE THE ROUND IS BOUND: THE TRIAL AND THE TEXT. Start ONE agent (general-purpose, model opus) as THE TRIAL SEAT, in a worktree of its own on {AHEAD}, at most three hours. {TREE%AHEAD} Its task:
 (a) THE COUNT FIRST, every row of your table, three processes at most, on: {lists}. Rings drawn. The readers of tools/session/seat/ (README there) count most of it: bridgegate.py, oblique.py, riverside.py, watergates.py, joints.py, town.mts. A fault met in more than one town of a hundred that is not yet called class 1 is told to me at once.
 (b) A PROTOTYPE, the least form for each row that still shows, in the table's order; a row whose cure is not found within the hour goes back into the queue with what was seen.
 (c) The count of (a) again with the prototype; a town in which none of the faults stood is the same to the byte. LOOK at the maps of the moved towns yourself (tools/session/seat/wholedraw.py or netdraw.py): a picture shows what no count asks for.
 It writes docs/validation/walls-and-gates-2026-12-26/{ID.lower()}/ (README.md of at most two pages, prototype.patch, the figures small, four pictures) and docs/validation/walls-and-gates-2026-12-26/round-{ID[3:].replace('-','')}-{tag}.json in the form compose_entry.py takes (pattern: docs/validation/spec-river-towns-2026-12-23/round-c02-s16.json): one line a fault, each with its evidence, the change it asks, pins on made sites and on named towns, bars over the count, mutants, the declared shift. It may open the folders laid over the base, the notes under plat/docs/build/checks/ and docs/ARCHITECTURE.md; never research/, captures/, reference/.""",
  {'wait':WAITB,'L':L,'C':CC,'owns':owns,'not':nots,'near':near},REDS)
# HQ: the fault sheet and the lookers
put('hq','Maps child HQ: the fault sheet and the lookers (what is still wrong on 300 whole towns)',f"""You are child HQ of the Maps programme's managing session, a READER: you make a measuring tool, run it, let fresh eyes look at drawn towns, and report. PARENT = {PARENT}. NEW = wip/child-fault-sheet (your one branch). R = {R}, your clone of the branch claude/youthful-rubin-nvkvm0.

1. READ first: {R}/tools/session/child-recipe.md (its Rules and Setup) and {R}/tools/session/child-resume-2026-10-20.md, then YOUR ORDER, whole: {R}/docs/validation/whole-towns-2026-12-26/brief.md, and {R}/tools/session/seat/README.md. Where the recipe differs from this prompt, this prompt rules: nothing under plat/ is ever changed, no round is rendered, no landed record is made, no ledger is touched.
2. THE TREE: Node 24.12.0 (the recipe's step). `git -C {R} fetch origin wip/j3-ahead claude/youthful-rubin-nvkvm0 && git -C {R} worktree add --detach /home/user/maps-scratch/town-wt {AHEAD}`; `corepack pnpm install --offline --frozen-lockfile || corepack pnpm install --frozen-lockfile` and `corepack pnpm build` in its plat/. Your own files lie in {R} on a branch wip/child-fault-sheet started from my commit {C}. Copy tools/session/seat/town.mts and cmp.ts to plat/bench/fr/ of the worktree: a town by S1 to S5 is laid by tools/session/seat/j2towns.sh, whole towns by whole3.sh.
3. THE WORK, one Workflow of your own (or a few in a row), at most nine agents in all, model opus for the builder, the lookers and the sorter: (a) one builder makes the sheet (section 1 of the order) and proves each measure on a town that has the fault and on one that has not; (b) one fresh checker reads each measure's code against its sentence and tries it on three towns by hand, and what it finds is mended; (c) you start the 300 towns as background tasks your session tracks (three processes, explicit timeouts, resumable); (d) when they are through, the forty towns to S8, and the sixty pictures; (e) three lookers, each with twenty pictures and WITHOUT the sheet's list; (f) one sorter with the lookers' findings, the sheet and docs/M0-FIX-QUEUE.md; a new kind gets a measure and a count.
   Send me ONE message as soon as the first table of the 300 towns stands (the table itself, short), for the rounds in work want it, and a second at the end. A fault that looks like class 1 and has no queue row is told at once.
4. THE HAND-BACK: docs/validation/whole-towns-2026-12-26/README.md and tools/session/towns/ on NEW; one message of at most 3 000 characters: the commit, the table's headline figures, what is new by class with three towns each, what the sheet cannot see, what you want ruled. Then stop until I write.

{SEATS('child-fault-sheet')}""",WA,tags=('maps-m0-child','spec'))
# HR: the text of M0-a-05 S24
put('hr','Maps child HR: the text of M0-a-05 S24 (the last lines the core refuses; one key at two levels; one row for two roles)',f"""You are child HR of the Maps programme's managing session. Your whole binding prompt is the file {R}/workflows/lane-prompts/session-seats/children/launch-spec.md in your clone of the branch claude/youthful-rubin-nvkvm0. Read it WHOLE first, then do exactly what it says with these values:

PARENT = {PARENT}
LETTER = HR
NEW = wip/child-a05s24
FOLDER = docs/validation/spec-a05-s24-2026-12-26/
SUBJECT = ONE round of the kernel's insertion, M0-a-05 S24 (tag s24; further rounds from number 28), class 2 throughout, to be built after M0-a-05 S22 has landed. What it holds:
 1. Q216's open cases: TWELVE lawful inputs that are still refused (one run). Read docs/validation/m0-remaining-2026-12-22/README.md, the two rows on Q216, and the study on the branch origin/wip/child-a05residual @ ce134dd0 (fetch it), folder open-cases: −7817 constructive 223 way:2; 6301 constructive 9792 way:5; −7817 constructive 9463 way:5; 7703 mandatory 9354 way:m; −5203 constructive 7689 way:6; −5801 constructive 5498 way:5; −6803 constructive 1466 way:5 (may commit by now); 5101 constructive 528 way:6; integrated-73; integrated-243; site relief-3000 default 77; flat-9. FIRST count which of them still refuse on the base; for each that does: a route within §3.10's clearance, or a proof that none exists (J264: a refusal on lawful input is a defect; it is carried only with such a proof). The other 79 of the census touch or cross themselves: one run that shows the commit refusing them.
 2. Q297 with the rest of Q233 and N-s14-1: one key at two levels. RULED: unlawful input, refused by name at the door before the first write, for an insertion, a rekey and a stretch alike.
 3. Q304 with Q331: one `shape` row serves all roles of an entity at a vertex. The rows of the two tell what goes wrong; propose the cheaper of the two cures named there (a row for each role; or the row settled once at the end of a change of name) and count what it moves.
 4. Q327: `portSearch` orders two seats at one lattice point by the order the index returns them: the host's end coordinates are the last key.
 5. Q328: one refused chain costs a hundred times the worst before: a cap on what the second attempt may spend, so chosen that no chain that commits today is refused (count over the census).
 Read each row whole in docs/M0-FIX-QUEUE.md, and N-s18c-6, N-s18c-8, N-s21-c2 in plat/docs/build/checks/M0-a-05-notes.md. The final wordings of the rounds before, as patterns: docs/validation/read-a05-rounds-2026-12-23/round-a05-s22.json; the entry is composed with tools/session/compose_entry.py.

THREE DIFFERENCES FROM THE FILE, and they rule over it. (1) THE BASE of your probes is not the design branch: M0-a-05 S22 (five lines) is built and in its last test chain on the branch wip/child-a05s21; take that branch's newest commit (`git ls-remote origin refs/heads/wip/child-a05s21`), read only what stands under plat/packages/kernel there, and say in the README which commit it was. When S22 has landed I send the hash and you run your evidence once more. (2) Your clone is the branch claude/youthful-rubin-nvkvm0, not the design branch; push to NEW from it. (3) The round itself (step G) you run when I send BOUND: build opus, check fable, NEXT 28, ledger rows CLEAN-ROOM L-1960 on, choices C-1140 on.
NOT YOURS: packages/kernel/src/arr/ and faces/ (other rounds), packages/kernel/src/tx/ beyond reading (M0-a-06 S15 is being built by child HH: name what you need there as a seam).

{SEATS('child-a05s24')}""",WA,tags=('maps-m0-child','spec'))
