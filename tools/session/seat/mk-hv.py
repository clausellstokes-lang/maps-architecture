"""mk-hv.py: the launch of child HV (trial and text first: M0-c-04 S8, main roads along the map's edge and what is left of the last stage)"""
src=open('/home/user/maps-architecture/tools/session/seat/mk-wave.py',encoding='utf-8').read(); a=src.index("import json,sys"); b=src.index("# HJ: the near run on J3")
g={}; exec(compile(src[a:b].replace("C=sys.argv[1]; assert len(C)==40","C='0'*40"),'mk-wave','exec'),g)
R=g['R']
p=f"""You are child HV of the Maps programme's managing session. Your whole binding prompt is the file {R}/workflows/lane-prompts/session-seats/children/launch-spec.md in your clone of the branch claude/youthful-rubin-nvkvm0. Read it WHOLE first, then do exactly what it says with these values:

PARENT = {g['PARENT']}
LETTER = HV
NEW = wip/child-c04s8
FOLDER = docs/validation/last-stage-2026-12-26/
SUBJECT = THE LAST ROUND OF THE LATER WALLS AND MAIN ROADS: M0-c-04 S8 (tag s8; further rounds from number 28). A TRIAL COMES FIRST, for line 1 decides the round. Read each row whole in docs/M0-FIX-QUEUE.md.
 1. Q392, CLASS 1: MAIN ROADS THAT RUN ALONG THE MAP'S EDGE in 77 of 300 whole towns (93 runs, 74 of the later stages, 19 of the first gate roads; the longest 610 m). The list: docs/validation/whole-towns-2026-12-26/edge-roads.tsv on the branch wip/child-fault-sheet (fetch it). What must come out: a road that has come to the edge of the map ends there, with its bearing kept as far as the ground lets it; no road runs 60 m or more within 60 m of the edge and beside it; no road, no gate and no way out of the town is lost, and every town that has a map keeps it. Find the cause first, by town: the end it is sent to, the search, the smoothing, or the drawing after it. The first gate roads (S3, S4) may need their own line in another item's file: then say which, I give it to that item's round.
 2. Q381 with N-s8-3 of plat/docs/build/checks/M0-c-03-notes.md (on wip/child-c03s8-build): a later main road ends in the water at the map's edge although a dry place stands beside it.
 3. Q302: a later main road that passes itself within 26 cm is read as free.
 4. Q375, both halves; Q384; Q394. Child HS builds "ground outside the last wall that no road reaches is no land" (Q389, M0-c-04 S23, docs/validation/walls-at-rivers-2026-12-25/s23/): what falls away with it is written up as closed.
 5. Q135 with the two lines drafted on 22 December (docs/validation/a05-contracts-spec-2026-11-13/rebased-2026-12-22/round-M0-c-04-s8.json): the gate plan of S5a asks the kernel by its dry run and not by a batch that is always refused; hold them against today's source.

THREE DIFFERENCES FROM THE FILE, and they rule over it. (1) THE BASE of your trial: the integration tree wip/j3-ahead @ 260b53dd8926b94230e71494ab5ae3fd2fda1691 with the source of M0-c-04 S17 on top (child HG builds it since 05:08Z on just that commit: main roads that run side by side are joined; its text docs/validation/ribbon-switch-2026-12-25/round-c04-s17.json, its trial s17-trial/ beside it, both on the branch wip/child-c04s17; packages/layout/src/growth/mainRoads.ts there is the source as it grows, at 05:22Z already 400 lines changed: take the prototype first and the landed source when it comes). Many later roads end at a junction then and not at the edge, so count Q392's runs on that tree first: what is left is your work. For 3, 4 and 5 the integration tree wip/wall-joined-3 @ eb6b5101b8344358af6841219415a3b21c9278ca is as good. (2) Your clone is the branch claude/youthful-rubin-nvkvm0, not the design branch; push to NEW from it. (3) The round itself (step G) you run when I send BOUND together with the full hash of the tree that holds S17 and S23: build opus, check fable, NEXT 28, ledger rows CLEAN-ROOM L-2200 on, choices C-1260 on.
TOWNS TO COUNT ON: the 77 of the list and 40 towns more of each of the kinds flat, river, relief-60, relief-3000 (CITY, 500 ha frame) S1 to S5; a changed town is drawn before and after, and you look at ten of them yourself.
NOT YOURS TO WRITE IN: growth/mainRoads.ts and the later walls until S17 (HG) and S23 (HS) have landed, siting/ (HO), enceinte/ (HP), growth/ of the side streets (HN), districts/ (GX). A trial patch in your own copy may touch what it needs.

{g['SEATS']('child-c04s8')}"""
g['put']('hv',"Maps child HV: M0-c-04 S8 (trial first: main roads along the map's edge; what is left of the last stage)",p,g['WA'])
open(R+'/workflows/lane-prompts/session-seats/children/launches/hv.md','w',encoding='utf-8').write(p.rstrip('\n')+'\n')
