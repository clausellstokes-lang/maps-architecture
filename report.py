# Builds the notes section and build-report.json of the batch from the probes' and the mutants' stores.
import json,csv
B='/home/user/maps-scratch/batch/'; P='/home/user/maps-architecture/plat/'
tsv=lambda n:[l.split('\t') for l in open(B+n).read().splitlines()]
mut={}
for f in ('mutants-shore.tsv','mutants-clear.tsv'):
    for r in tsv(f):
        if len(r)==5 and r[1]=='': mut.setdefault(r[2],[]).append((r[0],r[3].replace('// Object.is equality','').strip(),f[8:13]+'.test.ts:'+r[4]))
TITLES=[]  # n, title, kind, cause, old, new, seeds, pin, done
RINGS="Q293: each town draws its walls (CLEAN-ROOM L-0994, C-0770; `drawRings`)"
def red(t,*ids):
    m=mut[t]; out=[x for i in ids for x in m if x[0]==i]; assert len(out)==len(ids),(t,ids,[x[0] for x in m])
    return 'green; '+'; '.join(f"{i}: red at {at}, {e}" for i,e,at in out)
def add(*a): TITLES.append((len(TITLES)+1,)+a)
# shore: the 23 digests
dg=tsv('digest-probe.tsv')[1:]; nb={r[0]:r for r in tsv('digest-probe-nobank.tsv')[1:]}
order=['river site 21, deck at 0','river site 21, deck at 200 m','river site 25','river site 3','river site 4']+[f'small flat frame {s}' for s in (1229,136,1484,1902,19818,2402,2466,2643,3529,3716,81)]+[f'small site {s}' for s in (1,11,13,2,3,7)]+['the capped site 4']
by={r[0]:r for r in dg}
for n in order:
    r=by[n]; riv=n.startswith('river'); lone=r[5].count('+')==1
    assert nb[n][3]=='true' and (riv or r[3]=='true')
    add(n,'D',RINGS+(' and C-0800 (2), the river bounds the town (`piece`)' if riv else ''),r[1],r[4],
        f"{'one wall' if lone else 'two walls'}, the first {r[9].split('/')[0]} → {r[9].split('/')[1]} ha; gates (m) {r[6]} → {r[7]}"+('; the same gates, the land outside the wall alone differs' if n.startswith('the capped') else ''),'its own seed',
        'green; no mutant (a digest). Proof of the cause: with two walls grown 1.6 times'+(' and no bounding river' if riv else '')+' the old digest comes back')
g=lambda o,w:f"gate {o}, the pond's shore leaving the road {w}: the nearest clear point, one point in every record, committed there"
C50="C-0650 (2): the course slides the gates and the commit hands on the slice that names their places"
POND=RINGS+"; C-0800 (2): a pond with no deck is wider than any limit and may bound the town; and "+C50
for (oo,ow,no,nw,m,why) in ((0,'outwards',0,'outwards','DIRIN','beside the pond its road leaves the stage by another edge now: gate 0 stands at (195.03, -20.01) for (194.27, 2.78)'),(1,'inwards',1,'inwards','DIROUT','only the committed place differs, (-186.16, 2.54) for (-219.93, 2.93)'),(1,'outwards',1,'outwards','DIRIN','only the committed place differs, (-186.86, 2.51) for (-217.90, 2.82)'),(2,'outwards',0,'inwards','DIROUT','the trace without the course touches itself there; with it the gate is committed at (-16.02, 183.67) for (-5.22, 209.29)')):
    add(g(oo,ow),'T and L',POND,f'small site 16, gate {oo}: {why}',f"small site 8, gate {no}, {nw}",'the commit is asked for twice: without the course (the gate at the slice\'s own point) and with it (at the point the slice handed on names, clear of the shore)','8 (293 looked at in all: on none do the four ponds of the old titles hold together'+('; by itself the one at gate 2, outwards, holds on 19 of them, first on small site 32; the rule knows no ordinal, and gate 2 is moved outwards and committed on small site 1, row 30)' if oo==2 else ')'),red(g(no,nw),'NEAR0',m,'OUT','HANDED'))
t='every gate of the site beside a pond of its own: each moves, and the outline holds them all'
add(t,'L',C50,'small site 100, the vertices at the slice\'s points','small site 100 still: gate 0 at (-198.40, -65.44) without the course, at (-167.38, -64.56) with it','the slice itself is as before; the commit is asked for twice, as above','1',red(t,'NEAR0','OUT','HANDED'))
t='a dry gate on a deck edge, 20 cm short of the bank, moves away from the water, never across it'
add(t,'T',RINGS+'; C-0800 (2): the river bounds the town and the wall stays on its own bank','small site 4, x0 241.32 m, crossing (241.12, 44.45); gate 1 now at (-343.94, -76.41)','small site 17, x0 39.04 m, crossing (38.84, -153.96), the gate at (38.76, -153.96), 28 cm from the bank','the river under the plaza\'s corner leaves no room for a quay, so it does not bound the town. Either cause alone moves the old gate (deck-old.json)','17 of 75 (banks at 30 to 60 m, decks at 80 to 200 m)',red(t,'NEAR0','D25','DIROUT'))
for old,new,ms in (('small site 3, gate 1: the nearest clear point would carry a node across the outline, so the gate takes the next that holds','small site 1, gate 2: the nearest clear point would carry a node across the outline, so the gate takes the next that holds',('KEEPS','GUARD')),('small site 3, gate 1: with clear points on that side alone, none holds and the route leaves by another edge','small site 1, gate 2: with clear points on that side alone, none holds and the route leaves by another edge',('KEEPS','GUARD','FALL'))):
    add(old,'T',RINGS+('; C-0800 (2) (on the old walls the pond bounds the town; without either cause the old site holds)' if ms[-1]=='GUARD' else ' (on the old walls the old site holds)'),'small site 3, gate 1','small site 1, gate 2','the nearest clear point 318 cm off, '+('the next that holds 617 cm off' if ms[-1]=='GUARD' else 'none that holds'),'1',red(new,*ms))
# clear
old={r[0]+r[1]:r for r in tsv('clear-old.tsv')[1:]}
def was(k):
    a,b=old[k+'before'],old[k+'drawn']; return f"first wall {a[2]} → {b[2]} ha, T's set lacks {a[3]} → {b[3]}, contour points in the plaza {a[4]} → {b[4]}, outline points {a[5]} → {b[5]}"
new='the small river frame\'s seed 312: T\'s selection at t₁ lacks exactly one node near the plaza, which only a downward triangle brings (F1), the slice\'s none'
add("the bridge × frame family's index 39 (runBase(SMALL_RIVER, 1220771869)): T's selection at t₁ lacks exactly one node near the plaza, the slice's none",'T',RINGS,'1220771869: '+was('river 1220771869'),'small river 312','the test asks now that no upward triangle brings the node','312 of 5 000',red(new,'K11','MK1'))
new="the item's small flat frame (30 ha, 6 ha walled), seed 94: T's selection at t₁ lacks exactly two nodes near the plaza, one of which only the side gap brings (F2), the slice's none"
add("the item's small flat frame (30 ha, 6 ha walled), seed 19818: T's selection at t₁ lacks exactly two nodes near the plaza, the slice's none (F2)",'T',RINGS,'19818: '+was('flat 19818'),'small flat 94','the test asks now that the triangles which hold a corner bring one of the two only','94 of 8 000',red(new,'K12','MK1'))
F={('1',False):(1097,"one node","contour meets"),('2',False):(66,"two nodes","contour meets"),('1',True):(573,"one node","contour and outline meet"),('2',True):(98,"two nodes","contour and outline meet")}
def ft(seed,own,both): 
    s,n,m=F[(own,both)]; return f"seed {seed}: T's own {m} the plaza and its set lacks {n} near it; the slice's boundary keeps it clear"
keep={1484:('1',False),1603:('1',True),1635:('2',True),1902:('2',False)}
forms={1484:('1',False),1603:('1',True),1635:('2',True),1785:('1',False),1902:('2',False),2126:('1',True),2402:('1',True),2466:('1',False),2689:('1',False),2931:('1',False),324:('1',False)}
for seed,k in forms.items():
    s=F[k][0]; nt=ft(s,*k)
    if seed in keep: add(ft(seed,*k),'T',RINGS,f'{seed}: '+was(f'flat {seed}'),f'small flat {s}','the first of its form that the rounding alone would leave a node out on, T\'s set without a pocket, the land t₁\'s',f'{s} of 3 000',red(nt,'MK1','CAP1'))
    else: add(ft(seed,*k),'T, the title goes (C-1022)',RINGS,f'{seed}: '+was(f'flat {seed}'),f'none of its own: its form is small flat {s}\'s','one town a form, as the brief asks',f'{s} of 3 000','gone; its form: '+red(nt,'MK1'))
n1="the small river frame's seed 2170, the river beside its plaza: the stage's own boundary would cross the plaza; S3 commits, its boundary clear of it"
n2="the small river frame's seed 145, the river under its plaza: T's own outline crosses the plaza, a node between the plaza's side and the river lies beyond t₁; the boundary is clear"
add("Q52 E's cell 1918289972 (bridge × frame on the small river frame): S3 commits, its boundary clear of the plaza",'T',RINGS,'1918289972: '+was('river 1918289972'),'two towns: small river 2170 (S3 refused without the clearing; T\'s set lacks three) and 145 (the river under the plaza; lacks two)','no town of 5 000 shows both at once','2170 and 145 of 5 000','2170 '+red(n1,'MK1','HOLD')+' (S3 refuses E_SELF_INTERSECT); 145 '+red(n2,'MK1','K13'))
nt="the item's small flat frame (30 ha, 6 ha walled), seeds 195 and 1183: T's own contour cuts a plaza corner; the boundary keeps it clear"
add("the item's small flat frame (30 ha, 6 ha walled), seeds 81 and 118: T's own contour cuts a plaza corner; the boundary keeps it clear",'T',RINGS,'81: '+was('flat 81')+'; 118: '+was('flat 118'),'small flat 195 and 1183','the test asks too that the rounding alone would leave a node out','1 183 of 8 000',red(nt,'MK1','K12'))
assert len(TITLES)==46
nt="every slice of the item's small sites keeps its plaza inside and clear, holds the triangles near it and has t₁'s land, or theirs where that is more"
add("NOT ON THE LIST: every slice of the item's small sites keeps its plaza inside and clear, holds the triangles near it and has t₁'s land",'L (C-1020)',RINGS+', meeting C-0602 (1): the nodes near the plaza are held, whatever the land','land = t₁\'s; red at full strength on the base (counterexample [1992177, 6]: 1.41 ha for 1.19)','land = the greater of t₁\'s and the held nodes\' own, to the bit','395 of 8 000 small flat towns and 250 of 4 999 small river towns have the held nodes\' land, every other t₁\'s; none any other figure; the town of seed 1992177 is asked in every run','12,999'.replace(',',' '),red(nt,'MK1','HOLD'))
nt='the same gate with a second shore along the dry part of its edge: never set in the water, its route solved again off the edge'
add('NOT ON THE LIST (green on the base): '+nt,'T',RINGS+'; C-0800 (2)','small site 4, whose gate 1 no longer stood on a deck edge','small site 17, the same gate as the title before it','the title speaks of the same gate; without this it held on a gate far from the river','17 of 75',red(nt,'WET','FALL'))
nt='small site 16, gate 0: the gate stands on another edge, no gate is lost, T and the boundary keep the route as (5) solved it'
add('NOT ON THE LIST (green on the base): '+nt,'no change of town','C-0650 (4): the course touches itself there and is not taken','the commit','the commit, asked for twice; the report\'s reason is held','the helper `expectCommits` is shared','1',red(nt,'NEAR0','FALL','HANDED'))
nt="the bridge × frame family's index 72 (runBase(SMALL_RIVER, 2973157694)): T's selection at t₁ lacks exactly one node near the plaza, which only the side gap brings (F2), the slice's none"
add('NOT ON THE LIST (green on the base): '+nt.replace(', which only the side gap brings (F2)',''),'premise added','none','2973157694','2973157694','that only the side gap brings the node is asked now, not only told; the rounding holds that node by itself, so K12 is red on small flat 94 and two pins at the interface, not here','1','green')
def notes():
    o=['','## Named towns, batch 1 (lane `session/named-towns-1`, 2026-12-26) — the builder\'s table','',
'Tests that hold a named town, a digest or a site made by hand, put right against the tree as the wall group left it: `shore.test.ts` (31 titles) and `clear.test.ts` (15), and one property of the latter that was red at full strength.',
'No source file changed. Choices rows C-1020 to C-1022, ledger row L-1720. The probes, their stores and `mutants.py` lie in `/home/user/maps-scratch/batch/`: `digest-probe*`, `pond-probe*`, `shore-search*`, `deck-*`, `clear-probe.test.ts` with',
'`clear-head.tsv` (its columns), `clear-flat*.tsv`, `clear-river*.tsv` and `clear-pick.py`, `clear-old*`, `mutants-shore.tsv`, `mutants-clear.tsv`; `report.py` makes this table from them.','',
'**The one cause of nearly all of it is the switch of the rings (Q293):** a town draws one wall or two by its key, where every town had two grown 1.6 times. The first wall of the small site is 6 to 15 ha or 30 for 18.75, that of the small frames 1.2 to 3 ha or 6 for 3.75.',
'It is proved, not read off: with the walls of before given by hand (`rings: { walls: 2, growth: 1.6 }`) the 18 dry digests of `shore.test.ts` come back to the byte, and all 23 where besides no river bounds the town (C-0800); and each of the 17 old towns of',
'`clear.test.ts` has its old numbers again. No title is of kind F; one town met by the way is refused and reported (N-nt1-5).','',
'| n | title | kind | cause | before | now | how and where | seeds looked at |','|---|---|---|---|---|---|---|---|']
    esc=lambda x:str(x).replace('|','\\|')
    for n,t,k,c,a,b,h,s,p in TITLES: o.append('| '+' | '.join(esc(x) for x in (n,t,k,c,a,b,h,s))+' |')
    o+=['','### The mutants (in mirrors of the tree alone; each source put back and compared; `mutants.py`)','','| id | file | the fault | red in the file |','|---|---|---|---|']
    what={'NEAR0':('slice.ts','`pinGates` moves no gate'),'D25':('gates.ts','the distance 25 cm for 27'),'DIRIN':('gates.ts','the inward direction only'),'DIROUT':('gates.ts','the outward direction only'),'OUT':('slice.ts','the outline\'s vertex left behind'),'KEEPS':('slice.ts','the outline\'s check dropped at the caller'),'GUARD':('levelset.ts','`movedOutline` asks for the plaza alone'),'WET':('gates.ts','the point may stand in the water'),'FALL':('slice.ts','no re-solve where no point holds'),'OLDSLICE':('commit.ts','the course\'s wall laid with the slice of before'),'HANDED':('commit.ts','the slice handed on names other places'),'MK1':('slice.ts','no ring kept clear'),'K11':('levelset.ts','no downward triangle in `clearNodes`'),'K13':('levelset.ts','no upward triangle in `clearNodes`'),'K12':('levelset.ts','the side gap 0'),'CAP1':('levelset.ts','the clearing adds one node at most'),'HOLD':('rounded.ts','a held node keeps its own share'),'NOCOURSE':('commit.ts','the course worked out and reported as laid, the wall built as the trace'),'ROLE':('bank.ts','a wide river far from the town reported as crossed')}
    for f in ('mutants-shore.tsv','mutants-clear.tsv'):
        for r in tsv(f):
            if len(r)==2: o.append(f"| {r[0]} | {what[r[0]][0]} | {what[r[0]][1]} | {f[8:13]}.test.ts: {r[1].replace(' red','')} |")
    o+=['','### Notes','',
'* N-nt1-1: **the rounding holds most of the plaza\'s nodes by itself** (C-0602), so a town on which T\'s own set lacks a node need not be one on which the clearing is needed: on the first towns that had the old numbers (small flat 15, 32, 25, 19, 102, 17, 12, small river 23) their titles were green with no ring kept clear at all. Every town newly named is one where the rounding alone leaves a node out, the test asks for that first, and MK1 is red on each. Index 72 (2973157694), a town kept, is not: there the rounding holds the node, and the title is green under MK1 (row 50).',
'* N-nt1-2: **a first wall can be smaller than the ground about its plaza.** Where the nodes held near the plaza are more than t₁\'s land, the land is theirs: 5 in 100 of the small frames\' towns, up to 1.7 ha for 1.2. The rule is C-0602 (1)\'s and rounded.ts says so (nodes that tie come together); the property asked for t₁\'s land alone, and about two full runs in three met such a town. C-1020 states it. Whether a first wall of 1.2 ha is wanted at all is the session\'s question (6 ha walled and a growth of 5; no CITY town comes near it).',
'* N-nt1-3: a pond of a few square metres beside a gate counts as a river wider than any limit (no deck leads over it, C-0800 (2)); on some small sites it bounds the town and a gate goes elsewhere (small site 16 with its old walls, gate 2). Declared, and seen on made water alone.',
'* N-nt1-4: on small site 16 the trace WITHOUT the course refuses `E_SELF_INTERSECT` beside the pond of gate 2 (and, on its old walls, of the inward one of gate 1), where S7\'s trace held (C-0650 (5) took its retries away). The town commits on its course; the form is met only where the course is not taken.',
'* N-nt1-5, **for the session: small river 4008 is refused at S3** (`E_SELF_INTERSECT`, the trace crosses the core; a first wall of 1.26 ha), one of seeds 1 to 5 000, met by the search and behind no title. The slice is sound; with the walls of before the town commits. The place and the numbers: `/home/user/maps-scratch/batch/finding-F-1.md`.','']
    o+=["### The batch's gates (this machine, three workers)",'',
"`lint` 0; `build` 0; `scan` 121 hits, 121 allowed, 0 unreviewed. The two files: 57 of 57, at full strength three times (15 to 20 s each file alone) and at ten draws with seed 779804154. NEAR (`packages/layout/test/siting` and `packages/layout/test/enceinte`, `tools/session/near.sh`, full strength,",
"seed 952043932): 56 files, 761 green, 57 red, none of them in the two files. 54 stand on `reds-j3d.txt`. Three do not, and are red on a copy of the base with the same words: `siting/bank.test.ts` 'flat CITY 1, 3, 7 and river CITY 1 to 5 and 8 …' (a recorded slice), `siting/selection.test.ts` 'no write to a field's T …'",
"and 'it finds each planted write …' (one write found that the list does not name). `enceinte/bend.test.ts`'s title has another figure than on the list (h 2598 for 2990), on the base too.","After that run three asks were added to the two files and to nothing else: every gate slid where the course is laid (NOCOURSE), the pond's role 'far' in the report (ROLE), the example of the land property. The two files again: 57 of 57 at full strength and at ten draws; every mutant above run again on them.",'']
    return '\n'.join(o)
if __name__=='__main__':
    p=P+'docs/build/checks/M0-c-01-notes.md'; s=open(p).read(); i=s.find('\n## Named towns, batch 1')
    s=(s[:i] if i>=0 else s.rstrip('\n')+'\n')+notes(); open(p,'w').write(s)
    json.dump([{'n':n,'done':True,'what':f"[{t}] kind {k}; cause: {c}; before: {a}; now: {b}; {h}; seeds looked at: {q}",'pin_and_mutant':p} for n,t,k,c,a,b,h,q,p in TITLES],open(B+'edits.json','w'),ensure_ascii=False,indent=1)
    print(len(TITLES))
