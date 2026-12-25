"""python3 mk-gv.py <base hash of my branch> <hash of wip/trial-joined> -> gv-create.json: the spec child for the block cutter's switch and its cells (J893)"""
import json,sys
B,T=sys.argv[1:3]; assert len(B)==40==len(T)
x=json.load(open('/home/user/maps-scratch/creates-all.json',encoding='utf-8')); g=[i for t,i in x if 'child GH' in i.get('title','')][0]; d=dict(g)
d['title']="Maps child GV: the last two orders of the block cutter (the switch to the fast cutter, and the deeper blocks), made final on what is built"
d['tags']=['maps-m0-child','spec','wave-2026-12-25']
d['prompt']=f"""You are child GV of the Maps programme's managing session, a SPEC CHILD. Your binding prompt is the file /home/user/maps-architecture/workflows/lane-prompts/session-seats/children/launch-spec.md in your clone of the branch claude/youthful-rubin-nvkvm0 (if the file is missing, fetch that branch and read it with git show): read it WHOLE first, for the setup (section A), the rules on what may be read, and the way of delivering. Sections C to E (diagnose, draft, refuter) are replaced by your brief. Values:

PARENT = session_01FE9mEvMuSm9X13Ukybgpbt
LETTER = GV
SUBJECT = M0-b-03 S13 (the switch to the new block cutter) and M0-s-02 S2 (the cells that go with it): two drafts made final on the parts as they are built, with a working form that has laid whole towns, the list of tests that change, and a first reading of the comparison with the reference. Your brief is docs/validation/s8-switch-2026-12-25/brief.md in the same clone; it binds you together with the file above. Read it right after that file.
NEW = wip/child-s8-switch
FOLDER = docs/validation/s8-switch-2026-12-25/

ONE DIFFERENCE FROM THE FILE, and it rules over it wherever the file says "the design branch": YOUR BASE is the branch claude/youthful-rubin-nvkvm0 at commit {B}. So the setup is: `git -C /home/user/maps-architecture fetch origin claude/youthful-rubin-nvkvm0 '+refs/heads/wip/child-b03s12:refs/remotes/origin/wip/child-b03s12' '+refs/heads/wip/trial-joined:refs/remotes/origin/wip/trial-joined' && git -C /home/user/maps-architecture checkout -q -B main {B}`. Your worktrees for probes stand on da4a5653d9840d5c368bce38bbfa260a2dc59071 (the new cutter as built, branch wip/child-b03s12) and on {T} (branch wip/trial-joined, a trial tree that never lands). When you fetch a child's branch again, use the forced form with the plus sign: those branches are rewritten.

HOW TO WORK. You may use up to four agents of your own at a time for independent parts (reading the draft against the code, the red list, the comparison, the two fresh readers); give each the exact question and the exact files, and take the short answer, not the file. No agent that can be spared: the allowance of the account until 1 January is short for what is left. Your machine has 4 cores: at most three heavy runs at a time. A CONTAINER SLEEPS WHEN ITS SESSION IS IDLE, and detached runs sleep with it: a long run is a background task that your session tracks (with an explicit timeout, at most two hours a piece). Write paths out absolute and plain in every shell command, never `rm`, `mv` or `>` on a glob or a bare variable; a command that is held back is not sent again in the same form.

PUSH YOUR FOLDER after each finished piece, also a half one, with a line that says what is still open. Send me one short message at these four points and otherwise nothing: (1) when you know who holds what and whether the switch can be built before M0-a-05 S21, M0-a-07 S5 and M0-a-09 S23 (points 1, 2 and 7 of the brief; I plan the builder's arm by it); (2) when the working form has laid the towns; (3) when the comparison is read; (4) when both texts are final. Then stop until I write."""
json.dump(d,open('/home/user/maps-scratch/gv-create.json','w',encoding='utf-8'),ensure_ascii=False,indent=1); print('ok',len(d['prompt']),d['model'],d['extra_allowed_tools'],d['tags'],d['clone_depth'],d['source_revision'])
