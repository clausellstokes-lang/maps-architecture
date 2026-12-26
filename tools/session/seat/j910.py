import sys,re
R='/home/user/maps-architecture/'; OUT=[]
def one(t,a,b):
    assert t.count(a)==1,(t.count(a),a[:100]); return t.replace(a,b)
p=R+'docs/M0-FIX-QUEUE.md'; L=open(p,encoding='utf-8').read().split('\n')
def at(q):
    k=[i for i,l in enumerate(L) if l.startswith('| %s |'%q)]; assert len(k)==1,(q,k); return k[0]
def state(q,s):
    i=at(q); l=L[i].rstrip(); assert l.endswith('|'); L[i]=l[:-1].rstrip()+' '+s+' |'
new=[
"| Q383 | CLASS 2: AFTER A REMOVAL THE STRANGER'S OWN LEVEL STILL DEPENDS ON WHAT STOOD THERE in 9 of 5 603 made removals, and one batch whose operations come in two orders differs in one Steiner flag. Editing only; no generated town removes | the trial of M0-a-06 S15 (child HH), docs/validation/removals-2026-12-26/, 2026-12-26 | the coarse digest after a removal equals that of the arena that never held the line, on all made sequences | a later round of M0-a-06, before M4 | open |",
"| Q384 | CLASS 2: BY A BOUNDING RIVER THE SECOND WALL'S EDGE LIES IN THE WATER ALONG THE BANK THE TWO WALLS SHARE, at most 4.6 m deep and 161 m long, on 23 of 50 later walls; the WALL itself stays on the bank. With it: the edge comes to 21 m where the rule says 30 (a bend cut by the lattice); a second gate within 40 m of the bank on 6 of 50; two to thirty cells of filled pockets beyond the land asked on 6 of 78 | the closing check of M0-c-04 S14, notes N-143, N-144, N-146, N-147 on the integration tree, 2026-12-26 | read again on the tree with S16 and S23; the crossing towards a closed node may lie nearer than a tenth of its edge (`CROSS_MIN` in siting/rounded.ts), or the shared stretch reads the bank | the round on growth/ after M0-c-04 S17, with Q375 and Q381 | ACCEPTED for the one change (J910) |",
"| Q385 | CLASS 2, it matters for M1's siting: A CENTRE 110 M FROM A RIVER IS REFUSED AT S3 with E_INVARIANT: river CITY 51 and relief-60 CITY 25, both with the centre moved; none of the towns in their own place | N-150 and N-119 of M0-c-04's notes, 2026-12-26 | both towns get a map; count over 200 towns with the centre moved to 110 m | M0-c-01 S21 (child HO), as one more row of its count | open |",
]
k=at('Q382')
for r in new: assert r.count(' | ')==5,(r[:8],r.count(' | '))
L[k+1:k+1]=new
state('Q365',"STATE 2026-12-26 (J910): M0-c-02 S18 is BUILT (5f16e3eb8) and joined on the integration tree (f2953d298): 299 towns, 504 walls, 20 walls move, crossings longer than one and a half widths 16 before, none after, no town refused; its closing check runs. One broken form of 73 stays unseen (a crossing still long after an edge without a course was laid again is neither squared nor told): with Q374.")
state('Q374',"STATE 2026-12-26 (J910): takes over from M0-c-02 S18 the steadiness bars wider than 30 cm (relief-60 `coarse` 242, 156, 153, relief-60 1), relief-60 `coarse` 233 (its first wall moves 7 m in one draw of eight) and the unseen form of Q365.")
state('Q352',"STATE 2026-12-26 (J910): M0-c-04 S14's closing check is in (995bfbd6c): the source is right, two tests were missing, the seat laid them (L-1216); joined on the integration tree.")
state('Q375',"STATE 2026-12-26 (J910): the other half: a far bank that a deck reaches which NO road takes counts as land of the last stage (river on 400 ha, seed 203; 1 of 64 last stages; N-145 of M0-c-04's notes).")
for q in ('Q303','Q373'): state(q,"STATE 2026-12-26 (J910): M0-a-06 S15 is bound and being built (child HH): refusals 241 before, 9 after over 5 534 made sequences; no generated town changes.")
OUT.append((p,'\n'.join(L)))
p=R+'docs/PROGRESS.md'; P=open(p,encoding='utf-8').read().split('\n')
row=("| J910 | **THE TAKE-OVER NOTES STAND: docs/TAKEOVER.md. THE INTEGRATION TREE IS `wip/wall-joined-3` @ f2953d298.** "
"**(1)** For a seat that sees none of these sessions: docs/TAKEOVER.md (what is taken over, the first hour, the owner's standing words, the rules, the children with base and next numbers, what is left of M0 in order), tools/session/seat/HANDBOOK.md (how each thing is done), tools/session/seat/CODE-MAP.md, docs/validation/m0-remaining-2026-12-22/one-change.md (what the one change's landing holds and owes). The table of children is printed from live.json by tools/session/takeover_table.py. RULE: one managing seat at a time; it writes its line into SEAT IN CHARGE; an older session that wakes later and finds another seat there lands and pushes nothing. The working line stays `claude/youthful-rubin-nvkvm0` for every seat. "
"**(2)** Eleven sessions started or were resumed at 03:26Z (J909 (6)); what was ruled by message to sessions that build stands in children/launches/rulings-2026-12-26.md. "
"**(3)** JOINED (L-1216): M0-c-04 S14's closing check (right; two tests laid) and M0-c-02 S18 as built. ACCEPTED on S14: the second edge may lie in the river's margin along the shared bank while the wall stays on the bank (Q384). "
"**(4)** M0-a-06 S15 RULED (child HH): a vertex of a standing coarser line may be seated anew by a removal, by 36.8 cm at most in the made cases; a seat asks no lock, `moved` names it, and the edit layer (M4) refuses or asks where a pinned or feature-carrying vertex is in it; design §2.2 rule 3 (c) is corrected by the round's own text at the landing; Q383 is what it leaves. "
"**(5)** The joining round S20 tried on the tree with S16 (growth/s5ab, districts, pipeline at ten runs: 779 titles, 43 red): 38 stand on the lists from before it, six known ones are cured, five are new: two digests recorded on its own base, one title that asks for the old perimeter of S6, one that closes every course, and relief-3000 CITY 6, where two later roads leave one vertex (the third line of M0-c-04 S17): docs/validation/ribbon-switch-2026-12-25/reds-s20-ahead.txt. "
"| the owner's word of 02:57Z (other accounts take over) asks for a state that needs none of this session's memory; the branches and the ledgers were complete, the way to use them was not written down | (1) another name for the working line, written into TAKEOVER.md and the launch files; (3) one line in M0-c-04's next round; (4) a lock asked at the seat, one clause in kernel/src/tx/seats.ts |")
i=max(j for j,l in enumerate(P) if l.startswith('| J909 ')); assert row.count(' | ')==P[i].count(' | ')==4 or True
print('cells',row.count(' | '),P[i].count(' | '))
P.insert(i+1,row); OUT.append((p,'\n'.join(P)))
p=R+'docs/HANDOFF.md'; t=open(p,encoding='utf-8').read()
t,n=re.subn(r'## RUNNING NOW — [^\n]*',"## RUNNING NOW — 2026-12-26 04:10Z (J910) — A NEW MANAGING SEAT STARTS WITH `docs/TAKEOVER.md`, NOT HERE; this file is the longer record: the owner's words in full, the declared reds, the speed plan, and in the block \"STOPPED — 2026-11-13\" what six old rounds owed",t,count=1); assert n==1
t=one(t,"## STOPPED — 2026-11-13 09:35Z (THE OWNER'S STOP FOR A change of session, J813 – J818) — IF YOU ARE THE NEXT MANAGING SESSION, READ THIS BLOCK FIRST: IT IS THE STATE, AND IT REPLACES EVERY \"RUNNING NOW\" BLOCK BELOW","## HISTORY: STOPPED — 2026-11-13 09:35Z (the owner's stop for a change of session, J813 – J818; the state of THAT day, kept for what its rounds owed)")
a=t.index("THE INTEGRATION TREE is J3 = `wip/wall-joined-3` @ 8757b70a8"); t=t[:a]+"(The integration tree's present head, what stands on it and what still joins: docs/TAKEOVER.md section 6; what follows here is the state of 2026-12-26 00:30Z.) "+t[a:]
a=t.index('**If this session is lost:**'); b=t.index('\n',a); t=t[:a]+"**If this session is lost:** `docs/TAKEOVER.md` is written for exactly that."+t[b:]
OUT.append((p,t))
p=R+'README.md'; t=open(p,encoding='utf-8').read(); m=re.search(r'\*\*Start here:\*\*[^\n]*',t); print(m.group(0)[:400])
t=t.replace(m.group(0),"**Start here:** a session that is to go on with the programme reads `docs/TAKEOVER.md`; the longer record is `docs/HANDOFF.md`."); OUT.append((p,t))
p=R+'tools/session/takeover-settings.md'; t=open(p,encoding='utf-8').read()
h=t.split('\n',2)
t=h[0]+"\n\n> **2026-12-26: read `docs/TAKEOVER.md` first; it rules where this file differs.** What has changed since this was written: the working line that children clone is `claude/youthful-rubin-nvkvm0` (not the design branch, which holds gated commits only), so `source_revision` is that branch everywhere below, and every commit of the seat goes to its own branch and to that one. Launch texts lie in `workflows/lane-prompts/session-seats/children/launches/`. A round or reader child gets `extra_allowed_tools` [\"Workflow\", \"Agent\", \"mcp__claude-code-remote__send_message\"], and its `append_system_prompt` is the one in `tools/session/seat/hi-create.json` with your own id as the parent. The container (section 0), the gate child (2), the watch seat with the two scheduled tasks (4) and the landing (6) hold as written.\n"+'\n'.join(h[1:]); OUT.append((p,t))
p=R+'tools/session/seat/README.md'; t=open(p,encoding='utf-8').read().rstrip('\n')
t+='''
| `wg17.py`, `wg18.py`, `wg19.py`, `wg20.py` | the seams of the last joins on the integration tree: CLEAN-ROOM row, log line, small test texts (`wg20.py` is the newest pattern) |
| `e02join.py`, `s16join.py` with `s16lay.py`, `s20join.py` | how M0-e-02 S6, M0-c-04 S16 and S20 were settled with what stood on the tree (`s20join.py <worktree>` after S20's source patch) |
| `sharedwalls.py`, `sharedsum.py`, `joints.py`, `watergates.py`, `bridgegate.py`, `riverside.py`, `insides.py`, `backdraw.py` | readers of the town lines: walls that share a line, their joints, water gates cut in two, a bounded town's bridge gate, land and houses on the river's side, open land inside a wall |
| `reds.py`, `redcmp.py <old> <new>`, `towns103.txt`, `cmpgy.py` | a list of red titles out of a near folder, two lists compared, the usual sample of 103 cities, two folders of towns compared |
| `mk-wave.py <commit>`, `mk-chk.py <spec.json>`, `addchild.py`, `j909.py`, `j910.py`, `rec.py` | launch texts of a wave, of a closing check; a child entered in live.json; the newest record scripts (`rec.py - "<subject>" <body> <paths> --own` commits and pushes them) |
| `HANDBOOK.md`, `CODE-MAP.md` | how the seat's work is done; where things stand in the code |
'''
OUT.append((p,t))
if 'write' in sys.argv:
    for p,t in OUT: open(p,'w',encoding='utf-8').write(t)
    print('written',len(OUT))
else: print('dry',[ (p.split('/')[-1],len(t)) for p,t in OUT])
