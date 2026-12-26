import sys,json,re
R='/home/user/maps-architecture/'; OUT=[]; J3='1a18eb3a2'
def one(t,a,b):
    assert t.count(a)==1,(t.count(a),a[:100]); return t.replace(a,b)
p=R+'docs/validation/ribbon-switch-2026-12-25/round-c04-s20.json'; raw=open(p,encoding='utf-8').read(); r=json.loads(raw); assert len(r['lines'])==2
r['this']=one(r['this'],"Its owns are packages/layout/src/growth/mainRoads.ts, boundary.ts and packages/layout/test/growth/s5ab/.","Its owns are packages/layout/src/growth/mainRoads.ts, boundary.ts and packages/layout/test/growth/s5ab/; LOAN of M0-e-04 for LINE 3: packages/layout/src/districts/{stage,perimeter}.ts and a test file of its own in packages/layout/test/districts/.")
r['this']=one(r['this'],"A DECLARED SHIFT of the last, unwalled stage of every town whose last wall is bounded by a river.","A DECLARED SHIFT of the last, unwalled stage of every town whose last wall is bounded by a river, and (LINE 3) of the districts of every town whose last edge runs inside its last wall somewhere.")
r['lines'].append({'line':"LINE 3 — ALL THE LAND INSIDE THE LAST WALL BELONGS TO THE TOWN.",
 'evidence':"M0-e-04 S8's builder (N-s8-2 of its notes): since the perimeter of a town with land outside its wall is the last stage's own edge, with no offset, the land between that edge and the wall falls to the open land wherever the edge runs inside the wall's course: 0.24 ha a city at the middle, 1.8 ha at most, the largest single piece 1.0 ha, an empty field inside the wall. The edge is a smoothed level set and the wall a course laid beside it, so neither is wrong; the 50 m of offset hid it before. The notes name the three worst towns.",
 'required_change':"In a town with a wall and land outside it the perimeter S6 takes is the outline of the UNION of the last stage's edge and the last wall's own line, made by the kernel's exact union before the ring is inserted; where the edge lies outside the wall all round, the ring is the edge itself, byte for byte. One simple ring, else a refusal by name; the pieces the union closes off between the two lines (a pocket that is neither) stay the open land's. What reads the edge as the town's outline beside S6 (`landLeftUnder` in pipeline/base.ts) reads the same ring. PINS: a made town whose edge runs 20 m inside its wall over 200 m: that land stands in the district inside, none of it in the open land; an edge outside the wall everywhere: byte-identical; an edge that crosses the wall four times: one ring; the three towns of the notes: under 0.05 ha of land inside the last wall held by the open land, strips and reservations apart. MUTANTS: the union left out; the first wall's line for the last one's; the ring made again where nothing changes (a digest)."})
OUT.append((p,json.dumps(r,ensure_ascii=False,indent=1 if raw.startswith('{\n "') else 2)+('\n' if raw.endswith('\n') else '')))
p=R+'docs/PROGRESS.md'; L=open(p,encoding='utf-8').read().split('\n')
row=("| J905 | **THE FIRST OF THE THREE RIVER ROUNDS IS BUILT AND IN ITS CHECK (M0-c-01 S18: child GY built, child HC checks); THE LAND OUTSIDE THE WALLS GOES ON IN A SESSION OF ITS OWN (M0-c-04 S15, child HB) ON THE INTEGRATION TREE, WHICH HOLDS M0-e-04 S8 AS BUILT (`wip/wall-joined-3` @ "+J3+").** "
"**(1)** S18 (c00534558): 860 towns, S1 to S4: 10 refused before, 1 now; 172 bounded by a river; no wall, edge or road of the first stage over it but at the bridge; the 688 others the same to the byte. RULED: 100 m from the river front is a rule of the picks, the finished wall may slide a gate to 90 m; a bridge whose approach, read over the whole road, lies inside a turning circle is given up in towns without a bounding river too (eight of 688); the six of 49 bounded towns without a gate to their bridge are read again when S14 and S16 stand, six front nodes a deck being the cure if more than one in twenty has no road over the river. "
"**(2)** The check's first finding, 20 minutes in: the bridge's gate is looked for from a point in the river, a sign the wrong way round, up to 26 m beside the bridge's line; mended in its session (round S20 of M0-c-01), laid under GY's S16. "
"**(3)** M0-e-04 S8's long test chain runs until about 01:20Z; its code is final by its seat's word and has been laid with this seat's part for M0-e-06 (L-1207), so that S15 need not wait: 71 of 71 of its own tests and 78 of 82 beside them (the four are known). This turns (4) of J904 round once more: GX checks S8 in its own session, HB builds S15. "
"**(4)** RULED: all the land inside the last wall belongs to the town; the perimeter of a town with land outside its wall is the outline of the union of the last edge and the wall's line (0.24 ha a city fell to the open land, 1.8 at most): LINE 3 of M0-c-04 S20. "
"**(5)** Read on the integration tree with the new roads outside the walls (bdad0996c): 160 red tests in six folders, 178 before; 24 green again, six new, each with its cause (reds-j3b.txt). "
"| (3) spends one launch and saves about three hours on the chain that everything waits for. "
"| For (4) say that the town may end at its last edge even inside the wall: LINE 3 of S20 falls out. |")
k=max(i for i,l in enumerate(L) if l.startswith('| J904 |')); assert row.count(' | ')==L[k].rstrip().count(' | '),(row.count(' | '),L[k].rstrip().count(' | ')); L.insert(k+1,row); OUT.append((p,'\n'.join(L)))
p=R+'docs/HANDOFF.md'; t=open(p,encoding='utf-8').read(); t,n=re.subn(r'2026-12-25 22:25Z \(J904\)','2026-12-25 22:55Z (J905)',t); assert n>=1
m=set(re.findall(r'wip/wall-joined-3` @ [0-9a-f]{7,40}',t)); assert len(m)==1,m
for x in m: t=t.replace(x,'wip/wall-joined-3` @ '+J3)
t=one(t,"+ M0-c-05 S9, PASSED;","+ M0-c-05 S9, PASSED, + M0-e-04 S8 as built (aabcd91ab) with the part of M0-e-06;")
t=one(t,"STILL TO JOIN on J3: GX's legs 2 (M0-e-04 S8, checked by a session of its own, HB) and 3 (and what HA's check of S10 asks for),","STILL TO JOIN on J3: what GX's S8 still changes (its notes, C-0791, L-1331, its check), HB's M0-c-04 S15, what HA's check of S10 asks for,")
OUT.append((p,t))
p=R+'workflows/lane-prompts/session-seats/children/live.json'; d=json.load(open(p,encoding='utf-8'))
for c in d['children']:
    if c['letter']=='GX': c['round']='M0-e-04 S8 (districts inside and outside the walls): long test chain, then its closing check, next 10; S15 went to HB'
    if c['letter']=='GP': c['round']='M0-s-02 S2 PASS (30a9fa043); M0-b-03 S13 (the block cutter\'s switch) builds, next 17'
OUT.append((p,json.dumps(d,ensure_ascii=False,indent=1)))
print('dry ok')
if 'write' in sys.argv:
    for p,t in OUT: open(p,'w',encoding='utf-8').write(t)
    print('written')
