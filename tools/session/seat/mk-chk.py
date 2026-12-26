"""python3 mk-chk.py <spec.json> -> <letter>-create.json: a CHECKONLY child of the chain. spec: {letter, id, tag, entry, plain, base_branch, base (full hash), contains, next, L, C, item, reds, near, extra?}
The words every such launch shares stand here once (J870, J878, J890, J891, J899); what is the round's own comes from the spec."""
import json,sys
s=json.load(open(sys.argv[1],encoding='utf-8')); H=s['base']; assert len(H)==40; X=s['letter']; ID=s['id']; TAG=s['tag']; N=TAG[1:]; it=ID.lower().replace('m0-','').replace('-',''); NEW=f'child-{it}{TAG}-check'
d=json.load(open('/home/user/maps-scratch/gt-create.json',encoding='utf-8'))
d['title']=f'Maps child {X}: closing check of {ID} {TAG.upper()} ({s["plain"]})'
p=f'''You are child {X} of the Maps programme's managing session. Your whole binding prompt is the file /home/user/maps-architecture/workflows/lane-prompts/session-seats/children/launch-fresh.md in your clone of the branch claude/youthful-rubin-nvkvm0 (if the file is missing, fetch that branch and read it with git show). Read it WHOLE first, then do exactly what it says with these values:

PARENT = session_01FE9mEvMuSm9X13Ukybgpbt
LETTER = {X}
ID = {ID}
TAG = {TAG}
NEW = wip/{NEW}
CHECKER = fable
NEXT = {s['next']}
CHECKONLY = yes
FROMDISK = yes

ONE DIFFERENCE FROM THE FILE, and it rules over it wherever the file says "the design branch": THE BASE of this round is the branch {s['base_branch']} at commit {H} ({s['contains']}). Step 1 is therefore: `git -C /home/user/maps-architecture fetch origin {s['base_branch']} && git -C /home/user/maps-architecture checkout -q -B main {H}`. The brief is rendered from the specs.json of that commit: {ID} {TAG.upper()} is entry {s['entry']} (the round with id {ID} and `from` {N}): set `"fromDisk": true` on that one. Render {ID} with TAG {TAG} and echo the two lane keys before you launch: build/{ID}-fix-{TAG} and check/{ID}-close-{TAG}. The brief rendered from specs.json does not hold what stands below: append it as an addendum to the check text of your rendered copy (and to the texts of a further round); specs.json itself stays as it is. There is no OLD, no STATE and no other leg.

THIS IS A LINK OF A CHAIN OF SESSIONS (ledger J878, J889, J890, J891, J899). The build stands; you run its CLOSING CHECK. If the check passes, hand back the verdict. If what fails is A MISSING TEST ALONE (a mutant of the checker's own lives through the folder and the source is right), the verdict stands as written and NO further round is run (J890): the check's notes hold the missing test's text, ready to be laid; stop the workflow by its task id once the check has LANDED and hand back. If a line fails in the SOURCE, the workflow's further round (S{s['next']}) mends it in your session, touching as few files as the finding needs and saying so in its notes, and I join it by a three-way merge: the builder's session goes on with the next round on the same files meanwhile. A finding that would change what the next rounds build on ({s['watch']}) you send me by message at once, not only at the end. Nothing of the chain lands on my branch before its last round.

ABOUT THE ITEM. {s['item']} RELATED@1000 is not run in the chain; the entry's `this` says what stands in its place. The builder's stores come back with `tools/session/push_runs.sh restore {s['stores']}`; the files lie straight under /home/user/maps-scratch/waves/ afterwards, tell the first seat the path. NEW LEDGER IDS OF YOUR SESSION: {s['L']} on and {s['C']} on, a block of its own beside the chain's; these ids and the rule on RELATED go into the addendum too.

REDS OF THIS BASE BESIDE THE LIST IN THE BRIEF: {s['reds']}

FOR THE SEAT, as the entry already says: it may open what the entry names under docs/validation/, disclosed in its CLEAN-ROOM row; nothing else there. The content scan over plat/ (`corepack pnpm scan` in plat/) must end with 0 unreviewed hits (read every line with "unreviewed"). The near tests are run with tools/session/near.sh: {s['near']} THE ALLOWANCE of the account until 1 January is short for what is left: no agent and no turn that can be spared; the refusal census is read on a sample of a third of the builder's towns and at 40 towns of your own, not on all of them again. From the first minute keep two loops running detached: the snapshot loop of your file, and `tools/session/push_runs.sh {NEW}` (the results of long runs). A CONTAINER SLEEPS WHEN ITS SESSION IS IDLE, and detached runs sleep with it: a long run is a background task your session tracks, with an explicit timeout (the round script's waiter does that). Commands name plain absolute paths: no `..`, no rm or > on a variable or a glob alone.{(' '+s['extra']) if s.get('extra') else ''}'''
assert '???' not in p or '--draft' in sys.argv,'fill the ??? first'
d['prompt']=p; o=f'/home/user/maps-scratch/{X.lower()}-create.json'; json.dump(d,open(o,'w',encoding='utf-8'),ensure_ascii=False,indent=1); print('ok',len(p),d['title'],o)
