"""mk-gn.py <full base hash>: writes gn-create.json, the launch of child GN: M0-a-05 S21, then S22, one builder, two landings.
Run it after EV's M0-a-05 S18 has landed and both entries are appended to specs.json, committed and pushed."""
import json,sys,copy
B=sys.argv[1]; assert len(B)==40
c=[i for t,i in json.load(open('/home/user/maps-scratch/creates-all.json',encoding='utf-8')) if 'child GD' in (i.get('title') or '')][-1]
g=copy.deepcopy(c)
g['title']='Maps child GN: M0-a-05 S21, then S22 (the kernel marks a line\'s own points; walls and streets inserted with fewer searches)'
g['prompt']=f"""You are child GN of the Maps programme's managing session. Your whole binding prompt is the file /home/user/maps-architecture/workflows/lane-prompts/session-seats/children/launch-fresh.md in your clone of the branch claude/youthful-rubin-nvkvm0 (if the file is missing, fetch that branch and read it with git show). Read it WHOLE first, then do exactly what it says with these values:

PARENT = session_01FE9mEvMuSm9X13Ukybgpbt
LETTER = GN
NEW = wip/child-a05s21
LEGS (two rounds of one item on one tree, in this order, EACH LANDED BY ITSELF):
  leg 1: ID = M0-a-05, TAG = s21, CHECKER = fable, NEXT = 25
  leg 2: ID = M0-a-05, TAG = s22, CHECKER = fable, NEXT = 27; it DEPENDS on leg 1: launch it only when leg 1 has PASSED

TWO HAND-BACKS. When leg 1 has passed, push its final snapshot to wip/child-a05s21 AND to wip/child-a05s21-leg1 (the second name is never written again), send me the hand-back of leg 1 with that commit, and go on with leg 2 at once; I land leg 1 while you build. ALSO: as soon as leg 1's BUILD seat has returned ready-for-check, push that state to wip/child-a05s21-build (once, never again) and tell me its commit in one line: another child builds two rounds of the neighbouring items on it.

ONE DIFFERENCE FROM THE FILE, and it rules over it wherever the file says "the design branch": THE BASE of this round is the branch claude/youthful-rubin-nvkvm0 at commit {B}. Step 1 is therefore: `git -C /home/user/maps-architecture fetch origin claude/youthful-rubin-nvkvm0 && git -C /home/user/maps-architecture checkout -q -B main {B}`. The briefs are rendered from the specs.json of that commit (its last two entries, M0-a-05 S21 and S22, are YOURS). Render M0-a-05 with TAG s21 and with TAG s22 and echo the four lane keys before you launch: build/M0-a-05-fix-s21, check/M0-a-05-close-s21, build/M0-a-05-fix-s22, check/M0-a-05-close-s22. There is no OLD and no STATE.

NEXT (args.next): the numbers s23 and s24 of this item are spoken for. A failed check of leg 1 is repaired as round s25, then s26; of leg 2 as s27, then s28. Pass it as `"next": 25` and `"next": 27`.

ABOUT THE ITEM. (1) Leg 1 makes insertChain write the kernel-internal row that says whose a split vertex is; four test files are on loan from M0-a-07 and M0-a-06, named to the line in the entry. Round M0-a-07 S4 has landed since the entry was measured (a98ee63b): it changed test/faces/netRecord.test.ts and loadSubdivision.fuzz.test.ts, so find the borrowed places by their names, not by their lines. (2) Leg 2 changes how the arena is read and nothing that is written: every digest, refusal and work count of the item's families stays equal. (3) Child GF builds M0-a-06 S14 beside you (packages/kernel/src/tx/ and its tests): of test/tx you touch only the two borrowed files, at the places the entry names.

FOR THE SEATS, as your entries already say: they may open the files under docs/validation/ that the entries name, and disclose them in their CLEAN-ROOM rows; it is evidence and prototype, never the product's code. The content scan over plat/ (`corepack pnpm scan` in plat/) must end with 0 unreviewed hits; a hit of the round's own text is reworded. The near tests are run with tools/session/near.sh. The whole lint runs on every patch that touches packages/kernel (its rule on town nouns). THE ALLOWANCE of the account is the scarce good, not the hours: no agent that can be spared, no second opinion the brief does not ask for. Keep the snapshot loop of your file running from the first minute, so that nothing is lost if everything stops inside a turn; if it does, the parent writes to you after the reset and you go on from the snapshot."""
json.dump(g,open('/home/user/maps-scratch/gn-create.json','w'),ensure_ascii=False,indent=1); print('ok',len(g['prompt']),g['model'],g.get('extra_allowed_tools'),g.get('tags'),g.get('source_revision'),g.get('clone_depth'))
