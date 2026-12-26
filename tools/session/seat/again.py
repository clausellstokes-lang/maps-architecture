#!/usr/bin/env python3
"""again.py <letter> <own session id> [<out.json>] : the create_session input that starts a child of docs/TAKEOVER.md's table again in a new session, from its branch.

It reads the child's row in live.json (`launch`, `branch`, `base`, `ids`, `again`, `class`). Where the child left a page (children/resume/<letter>.md) the new session reads that first; else its first
order is wrapped in the rules for going on from a branch (HANDBOOK section 3). It writes all fields of create_session to <out.json> (default: <letter>-again.json beside this script). Nothing is started."""
import json,os,re,sys
R='/home/user/maps-architecture'; C=R+'/workflows/lane-prompts/session-seats/children/'
l,me=sys.argv[1].upper(),sys.argv[2]; assert me.startswith('session_'),'your own session id (get_session prints it)'
out=sys.argv[3] if len(sys.argv)>3 else os.path.join(os.path.dirname(os.path.abspath(__file__)),l.lower()+'-again.json')
d=json.load(open(C+'live.json',encoding='utf-8')); c=[x for x in d['children'] if x['letter']==l][-1]; assert 'state' not in c,(l,c.get('state'))
if c.get('nosession'): sys.exit(l+' needs no session: '+c['nosession'])
OLD=c['branch']; name=OLD.replace('wip/',''); base=(re.match(r'[0-9a-f]{9,40}',c['base'] or '') or re.match('','')).group(0); f=c['launch']
pat=json.load(open(R+'/tools/session/seat/hi-create.json',encoding='utf-8')); old=re.search(r'session_\w+',pat['append_system_prompt']).group(0)
if f.endswith('.json'): order='the text that follows below under YOUR FIRST ORDER'; tail='\n\nYOUR FIRST ORDER, word for word:\n\n'+json.load(open(f'{R}/{f}',encoding='utf-8'))['prompt'].replace(old,me)
else: order=f'the file {R}/{f} in your clone of the branch claude/youthful-rubin-nvkvm0'; tail=''
page=f'{C}resume/{l.lower()}.md'
if os.path.exists(page):
    # the child was paused and wrote a page of its own: the page rules over the first order, the table's rulings over the page
    p=f"""You are child {l} of the Maps programme's managing session, PARENT = {me}; this id rules wherever a file names another.

THIS WORK WAS PAUSED AND SAVED, AND YOU GO ON WITH IT.
(1) Read WHOLE first, before you touch the tree: {page} (it stands on claude/youthful-rubin-nvkvm0, which your clone shows). BEFORE YOU CHECK OUT ANY OTHER TREE put the folder aside: `mkdir -p /home/user/maps-scratch/resume && cp -r {C}resume/. /home/user/maps-scratch/resume/`. The seat has corrected the pages and the files beside them after the pause, so this copy rules over the one on your old branch, for you and for the seats of your workflow. As soon as the tree that the page describes is checked out, and before any seat starts, lay it back: `cp -r /home/user/maps-scratch/resume/. {C}resume/` (lines of the lane log send the seats to that path). It says what is done, what is half done, what need not be run again, and under its NEXT STEP the commands of the set-up and the arguments of the workflow. It rules over your first order, which is {order}: that one still says what the work is for, which files are yours, which seats do it and how you report.
(2) WHAT THE SEAT RULED WHEN THE WORK WAS PAUSED; this rules over the page: {c['again']}
(3) You push to {OLD}-b and {OLD}-b-runs, to no other branch, wherever the page or the order names one; {OLD} and {OLD}-runs stay as they are: you read them. Your two loops, detached, from the first minute: `WIP_BRANCH={OLD}-b bash {R}/tools/wip_snapshot.sh` every ten minutes, and `bash {R}/tools/session/push_runs.sh {name}-b`. Before the first of them runs, the tree must be the one the page describes.
(4) A figure or a run that the page names as done is kept. What is missing is done once. If `corepack pnpm landed:verify -- flow-7 --item <the item>` disagrees with what the page foresees, stop and say so.
(5) THE FINISH LINE OF THE PHASE (ledger row J922; {R}/docs/validation/m0-remaining-2026-12-22/leftovers.md): repaired is what shows on ordinary maps, what later phases stand on, and what is built already. Another find is a note with the words ON THE LIST; it opens no line and no round. A line that turns out wrong as written gets one more try, then it goes on the list: so the workflow runs with `"maxRounds": 2`, one further round under the number NEXT and no second one (the numbers after it belong to other rounds). A second check that fails comes back to me.
(6) NUMBERS: {c['ids'] or 'none'}.
(7) Rulings made since the first order: {R}/workflows/lane-prompts/session-seats/children/launches/rulings-2026-12-26.md on claude/youthful-rubin-nvkvm0.
(8) Your first message to me: what you found and what you do next, in three sentences; then go on without waiting for an answer. When a build has landed: its full hash at once. At the end: hand back as {R}/workflows/lane-prompts/session-seats/children/launch-fresh.md step 7 says.{tail}"""
else:
    p=f"""You are child {l} of the Maps programme's managing session, PARENT = {me}; this id rules wherever a file names another. Your order is {order}. Read it WHOLE first, before you touch the tree. Then do what it says, with these differences, which rule over it:

THIS WORK WAS BEGUN BY A SESSION THAT IS GONE. All of it stands on the branch {OLD}, the results of its long runs on {OLD}-runs.
(1) In place of the order's first step and of ALL that it lays over the base: `git -C {R} fetch origin +refs/heads/{OLD}:refs/remotes/origin/{OLD} +refs/heads/claude/youthful-rubin-nvkvm0:refs/remotes/origin/claude/youthful-rubin-nvkvm0 && git -C {R} checkout -q -B main origin/{OLD} && git -C {R} reset -q {base}`. HEAD is then the base and the working tree is the last snapshot, with everything that was laid over the base: lay nothing again, it would take the round's entry out of specs.json. A file that is not in that tree you read with `git -C {R} show origin/claude/youthful-rubin-nvkvm0:<path>`.
(2) You push to {OLD}-b and {OLD}-b-runs, to no other branch: where the order names a branch to push to, it is {OLD}-b; {OLD} and {OLD}-runs stay as they are. Your two loops are the snapshot loop of the order with {OLD}-b, and `{R}/tools/session/push_runs.sh {name}-b`.
(3) `bash {R}/tools/session/push_runs.sh restore {name}` brings the results of its long runs back (it says so when there are none).
(4) Read the last lines of the order's lane keys in {R}/docs/lane-events.log before you launch anything. If specs.json of this tree holds the round, its STEP 0 and its binding are over. A trial that had begun goes on from its folder; its figures are kept, not counted again. If the build has its LANDED line and `corepack pnpm landed:verify -- flow-7 --item <the item>` in {R}/plat prints ok, the closing check begins at once (FROMDISK = yes); what an earlier check has written is read, not taken on trust. Else the build seat goes on from what stands.
(5) WHERE IT STOOD when the last seat wrote it down: {c['again']}
(6) NUMBERS: {c['ids'] or 'none'}.
(7) Rulings made since the first order: {R}/workflows/lane-prompts/session-seats/children/launches/rulings-2026-12-26.md on claude/youthful-rubin-nvkvm0.
(8) Your first message to me: what you found, in three sentences; then go on without waiting for an answer.{tail}"""
j={'title':f"Maps child {l}: {c['round']} (second session)"[:180],'source_url':pat['source_url'],'source_revision':'claude/youthful-rubin-nvkvm0','clone_depth':200,'model':c.get('model','opus'),'extra_allowed_tools':['Workflow','Agent','mcp__claude-code-remote__send_message'],'tags':['maps-m0-child','again'],'append_system_prompt':pat['append_system_prompt'].replace(old,me),'prompt':p}
json.dump(j,open(out,'w',encoding='utf-8'),ensure_ascii=False,indent=1); print(l,c.get('class'),OLD,base,len(p),'->',out)
