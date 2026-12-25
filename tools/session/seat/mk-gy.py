"""python3 mk-gy.py <my commit> <trial j2 commit> -> gy-create.json: the spec child with the trial of walls at rivers (J896)"""
import json,sys
B,T=sys.argv[1:3]; assert len(B)==40==len(T)
d=json.load(open('/home/user/maps-scratch/gv-create.json',encoding='utf-8'))
d['title']="Maps child GY: town walls that stop at the river (a trial on whole towns, then the order for its builder)"
d['tags']=['maps-m0-child','spec','wave-2026-12-25']
d['append_system_prompt']=d['append_system_prompt'].replace('GV','GY')
d['prompt']=f"""You are child GY of the Maps programme's managing session, a SPEC CHILD with a trial. Your binding prompt is the file /home/user/maps-architecture/workflows/lane-prompts/session-seats/children/launch-spec.md in your clone of the branch claude/youthful-rubin-nvkvm0 (if the file is missing, fetch that branch and read it with git show): read it WHOLE first, for the setup (section A), the rules on what may be read, and the way of delivering. Sections C to E (diagnose, draft, refuter) are replaced by your brief. Values:

PARENT = session_01FE9mEvMuSm9X13Ukybgpbt
LETTER = GY
SUBJECT = town walls that stop at a real river instead of crossing it (queue row Q339, ruling J896 in docs/PROGRESS.md): the trial of the rule on whole towns, the raw lines of a picture for the owner, and the order for the builder. Your brief is docs/validation/walls-at-rivers-2026-12-25/brief.md in the same clone; it binds you together with the file above. Read it right after that file.
NEW = wip/child-river-walls
FOLDER = docs/validation/walls-at-rivers-2026-12-25/

ONE DIFFERENCE FROM THE FILE, and it rules over it wherever the file says "the design branch": YOUR BASE is the branch claude/youthful-rubin-nvkvm0 at commit {B}. So the setup is: `git -C /home/user/maps-architecture fetch origin claude/youthful-rubin-nvkvm0 '+refs/heads/wip/trial-j2:refs/remotes/origin/wip/trial-j2' '+refs/heads/wip/trial-joined:refs/remotes/origin/wip/trial-joined' && git -C /home/user/maps-architecture checkout -q -B main {B}`. Your worktree for probes stands on {T} (branch wip/trial-j2: a trial of the chain's next base, never landed as it is; `corepack pnpm install --offline --frozen-lockfile` and `corepack pnpm build` in its plat/ first).

HOW TO WORK. You may use up to two agents of your own at a time, and one fresh reader at the end who builds the lines from your text alone; give each the exact question and the exact files, and take the short answer, not the file. No agent that can be spared: the allowance of the account until 1 January is short for what is left. Your machine has 4 cores: at most three heavy runs at a time. A CONTAINER SLEEPS WHEN ITS SESSION IS IDLE, and detached runs sleep with it: a long run is a background task that your session tracks (with an explicit timeout, at most two hours a piece). Write paths out absolute and plain in every shell command, never `rm`, `mv` or `>` on a glob or a bare variable; a command that is held back is not sent again in the same form.

PUSH YOUR FOLDER after each finished piece, also a half one, with a line that says what is still open. Send me one short message at these four points and otherwise nothing: (1) when the rule stands in a working form on the first towns, with the path of the raw lines of two towns in both forms for the picture (the owner waits for it: this comes before the order); (2) when the counts of the brief's section 4 are in; (3) when the lines are written; (4) when a fresh reader has built them and the text is final. Then stop until I write."""
json.dump(d,open('/home/user/maps-scratch/gy-create.json','w',encoding='utf-8'),ensure_ascii=False,indent=1); print('ok',len(d['prompt']),{k:v for k,v in d.items() if k not in('prompt','append_system_prompt')}); print(d['append_system_prompt'])
