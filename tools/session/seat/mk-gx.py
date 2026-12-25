"""python3 mk-gx.py <my commit> <trial j2 commit> -> gx-create.json: reads the ribbon's four texts on the trial of J2, then builds them (J895 (7), pattern mk-gw.py)"""
import json,sys
B,T=sys.argv[1:3]; assert len(B)==40==len(T)
d=json.load(open('/home/user/maps-scratch/gw-create.json',encoding='utf-8'))
FILE="/home/user/maps-architecture/workflows/lane-prompts/session-seats/children/launch-fresh.md"
d['title']="Maps child GX: the last main roads and the land outside the walls (M0-c-04 S11 with S10, then the quarters M0-e-04 S8): read fresh, then built"
d['prompt']=f"""You are child GX of the Maps programme's managing session. Your whole binding prompt is the file {FILE} in your clone of the branch claude/youthful-rubin-nvkvm0 (if the file is missing, fetch that branch and read it with git show). Read it WHOLE first; its setup and its rules bind you now, its launch steps when I name the bound entries. Values:

PARENT = session_01FE9mEvMuSm9X13Ukybgpbt
LETTER = GX
LEGS = M0-c-04 S10 (six lines: the former S11 and S10), then M0-e-04 S8 (two lines)
NEW = wip/child-c04s10
CHECKER = fable
BUILDONLY = yes for leg 1

STEP 0, BEFORE ANYTHING IS BOUND (ledger J869 (6): a final wording is read once more by someone who wrote none of it). Your brief for it is docs/validation/ribbon-switch-2026-12-25/brief.md at commit {B} of claude/youthful-rubin-nvkvm0; it binds you together with the file above. So the setup is: `git -C /home/user/maps-architecture fetch origin claude/youthful-rubin-nvkvm0 '+refs/heads/wip/trial-j2:refs/remotes/origin/wip/trial-j2' && git -C /home/user/maps-architecture checkout -q -B main {B}`; the reader's worktree stands on {T} (branch wip/trial-j2; `corepack pnpm install --offline --frozen-lockfile` and `corepack pnpm build` in its plat/ first; it never lands as it is). ONE agent (general-purpose, model opus) is the fresh reader; a second one at the same time only if you cut the work in two halves that do not touch (the four lines of the ribbon with the two of the roads; the two of the quarters). The reader may open the files of docs/validation/ the texts name, the folders docs/validation/read-wall-switch-2026-12-23/ and docs/validation/spec-river-towns-2026-12-23/{{E,K,L}}/, the notes under plat/docs/build/checks/, and docs/ARCHITECTURE.md; never research/, captures/, reference/. Push the folder to NEW after each finished piece and send me ONE message when the texts are ready: the hash, the verdict in five sentences, one round or two and why, what you need ruled. Then stop until I write.

THEN THE ROUNDS, when my message names two commits: J2 (your base for the build) and the commit whose specs.json holds your entries. Lane keys, NEXT numbers and ledger ids stand in that message. RELATED@1000 is not run in the chain; the entries say what stands in its place. The closing check of leg 1 runs in a session of its own.

FOR THE SEATS, then and now: the content scan over plat/ (`corepack pnpm scan` in plat/) must end with 0 unreviewed hits; the near tests are run with tools/session/near.sh. THE ALLOWANCE of the account until 1 January is short for what is left: no agent and no turn that can be spared. Your machine has 4 cores: at most three heavy runs at a time. From the first minute keep two loops running detached: the snapshot loop of your file, and `tools/session/push_runs.sh child-c04s10` (the results of long runs). A CONTAINER SLEEPS WHEN ITS SESSION IS IDLE, and detached runs sleep with it: a long run is a background task your session tracks, with an explicit timeout. Write paths out absolute and plain in every shell command, never `rm`, `mv` or `>` on a glob or a bare variable; a command that is held back is not sent again in the same form. After a restart of the container look first whether both loops still run."""
json.dump(d,open('/home/user/maps-scratch/gx-create.json','w',encoding='utf-8'),ensure_ascii=False,indent=1); print('ok',len(d['prompt']),{k:v for k,v in d.items() if k not in('prompt','append_system_prompt')})
