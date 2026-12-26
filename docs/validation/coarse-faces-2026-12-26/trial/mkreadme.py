import json,re,collections,subprocess
T='/home/user/maps-scratch/waves/trial-s12/'; D='/home/user/maps-architecture/docs/validation/coarse-faces-2026-12-26/trial/'
S=json.load(open(T+'stats.json')); V=json.load(open(T+'texts.json')); R=json.load(open(T+'rows-both.json')); M=json.load(open(T+'moves.json'))
A,C,X,H,E=S['all'],S['coarse135'],S['gx425'],S['t300'],S['s11']
f=lambda x:format(x,',').replace(',',' '); nl=lambda n:re.sub(r'^relief ','relief-60 ',re.sub(r'^high ','relief-3000 ',n))
CH=V.get('CH')
def row(t,g): return f"| {t} | "+' | '.join(g(s) for s in (X,H,E,A)+((CH,) if CH else ()))+' |'
def L(k): return lambda s:f"{f(s[k][0])} ({s[k][2]}) > {f(s[k][1])} ({s[k][3]})"
med=lambda l:sorted(l)[len(l)//2]
q=lambda ns,i:None
co=[r for n,r in R.items() if r.get('join') and r['join'][0]]
base=json.load(open(T+'qbase.json')) # largest quarter inside the wall with S11 alone, on the towns with a coarse face
pairs=[(base[r['name']],r['q'],r['top']) for r in co if r['name'] in base and r.get('q')]
gx=subprocess.run(['python3',T+'gxmatch.py',T+'both'],capture_output=True,text=True).stdout.strip().split('\n'); gd=eval(gx[0])
t=f'''# M0-c-05 S12: the trial of the close of S5 (26 December 2026)

**Base.** Every figure is made on the tree on which S11 has landed (/home/user/maps-scratch/s11-landed), 'before' being that tree's S5 and 'after' the same S5 with the close, in one derivation a
town; exceptions are named. That 'before' is the tree's own: 52 of 52 towns laid on S11's prototype are digest-equal, and 135 towns laid from an untouched copy of the landed tree, 142 from S11's prototype and S11's own 176 runs equal it, all of them (same.py).
CAUSES.md and the choice of the passes were read on S11's prototype. **Sets.** GX's 425 whole towns, the fault sheet's 300, S11's 176 runs, 57 towns more of GX's one-face list (its hills and the 300's are two different sites: `relief60` is GX's, `relief-60` the 300's and S11's): {A['run']} different runs, S1 to S6 (S11's 45 of the item's own fixture: S5). Errors {len(A['errors'])}, bugs {len(A['bugs'])}.

**What it is.** ONE step, `closeStreets`, after the last stage's S5d, so nothing is redrawn. In order: of two streets that meet less than 12 m before both end one ends there; a dead end with a way open ahead
within 5 m is led on to it; a face inside the last wall above the count law's top and floor is parted by one street, again and again; land over 200 m from any street in pieces above 2 ha gets one.
No stream is drawn from. The managing session's picture stands but for two things: a dead end or a side asked on its straight heading alone
leaves 67 of the faces; on five headings (up to 30 degrees to either hand from a dead end, 15 from a side) 14; then with the clearance of a street within a block where that fails 5; then with refused steps turned 2 (vary.ts, 135 towns, S11's prototype).
And of the lawful streets the one is taken that halves the face best, not the first.

| bar, before > after (runs that show it) | GX's 425 | the 300 | S11's 176 | all | chain base, GX's 425 |
|---|---|---|---|---|---|
{row('faces inside the wall above top + floor; the bar: at most 15 of 149',lambda s:f"{s['coarseBefore']} ({s['coarseTowns']}) > {sum(len(x[1]) for x in s['coarseS6'])} ({len(s['coarseS6'])})")}
{row('of them left when the near ends alone are joined',lambda s:f"{s['coarseBefore']} > {s['coarseAfterJoin']}")}
{row('above twice the top, after',lambda s:f"{len(s['twice'])}")}
{row('ends with a way open ahead within 5 m',L('open5'))}
{row('the same within 10 m',L('open10'))}
{row('land over 200 m from a street (13n, exact), ha',lambda s:f"{f(s['far13n'][0])} ({s['far13n'][2]}) > {f(s['far13n'][1])} ({s['far13n'][3]})")}
{row('its pieces above 2 ha',lambda s:f"{s['farBig'][0]} ({s['farBig'][2]}) > {s['farBig'][1]} ({s['farBig'][3]})")}
{row('dead ends under 12 m from a fork (8c)',lambda s:f"{f(s['stub8c'][0])} ({s['stubTowns'][0]}) > {f(s['stub8c'][2])} ({s['stubTowns'][2]})")}
{row('of them two that share the fork',lambda s:f"{s['stub8c'][1]} ({s['stubTowns'][1]}) > {s['stub8c'][3]} ({s['stubTowns'][3]})")}
{row('whole dead ends under 12 m',L('stub12'))}
{row('dead ends whose tail is shorter than the corridor is wide',L('tailW'))}
{row('two streets on one piece; a pair no junction names; a loose arm; a `to` inside its line; a lane shorter than wide',lambda s:' '.join(f"{s[k][0]}>{s[k][1]}" for k in('shared','stand','arm','to','stubW')))}
{row('dead ends',lambda s:f"{f(s['dead'][0])} > {f(s['dead'][1])}")}
{row('length of the side streets, km; the bar: +2 %',lambda s:f"{f(s['km'][0])} > {f(s['km'][1])}, {100*(s['km'][1]/s['km'][0]-1):+.2f} %")}
{row('refusals of S5; of the close, by the kernel',lambda s:f"0 > {s['s5refused']}; {sum(s['kernel'].values())}")}
{row('runs that move',lambda s:f"{s['moved']} of {s['run']}")}

**Largest quarter inside the wall after S6** on the {len(pairs)} towns with a coarse face: median {med([p[0] for p in pairs]):.1f} > {med([p[1] for p in pairs]):.1f} ha, the largest {max(p[0] for p in pairs):.1f} > {max(p[1] for p in pairs):.1f} ha; quarters above top + floor are still made there by S6's own merges (M0-e-04's).
**S5's seconds** (the bar: +5 % on the middle town). {{TIME}}
**Streets.** {A['cuts'][0]} across faces ({A['cuts'][1]} dead ends led on), {A['cuts'][3]} km, the longest {A['cuts'][4]:.0f} m, by pass {'/'.join(str(A['cuts'][2].get(k,0)) for k in '012')}; {A['farStreets'][0]} to far land, {A['farStreets'][2]} km, by pass {'/'.join(str(A['farStreets'][2+0-1].get(k,0)) for k in '012')}; {A['joins']} joins, {A['joinKm']} km; {A['ended'][0]} dead ends ended.
The length grows most where the base has few streets: a run at the median {A['kmTown'][0]} %, nine of ten under {A['kmTown'][1]} %, the most {A['kmTown'][2]} % (a small town).

**GX's list of 212** (one-face-quarters.tsv) and the 149: the 149 are its rows inside the wall on the 425 towns; the other 63 lie on 55 towns beyond them, most the drawn-ring twins of towns in the list. The copy in gx/ holds 153 rows
(146 inside, 7 outside) and stops short: 83 inside rows on the 425 towns (66 of the 149 are missing), all 63 beyond. Row by row on that copy: inside {gd.get('inside gone',0)+gd.get('inside left',0)} > {gd.get('inside left',0)}; with the 66 from causes-s10.tsv, of which relief60 2 at the test size and river 2 at 400 ha stay: 212 > 5; outside {gd.get('outside gone',0)+gd.get('outside left',0)} > {gd.get('outside left',0)}.
Four of the copy's rows are gone on S11's own lines (flat 67 `rings=drawn`, two; relief3000 2 `rings=drawn`, with and without `coarse`). The nine outside rows that the copy lacks are, by this trial's own count, most likely the test-size rivers named here (not matched).

**The faces left inside, by name** (clauses with their counts): {V['LEFTALL']}.
**Faces outside the last wall** ({sum(len(x[1]) for x in A['out'])} on {len(A['out'])} runs, all left): not asked. Their outer side is S6's perimeter, no line of the arena when S5 closes, so S5 reads all open land as one face there; {V['OUTROAD']}. NOT MET: the brief asks those with a main road to be treated the same.
**Far pieces above 2 ha left**: {V['FARALL']}. Beside them the exact measure sees some of 2.0 to 2.5 ha that the code's grid reads as 2 or less.

**The towns that move**, with their signs: towns-that-move.txt. {A['run']-A['moved']} runs have none of the signs and are the same to the byte; no way moves in any run but those that the close's record names (moves.py: 0). {len(A['noSign'])} of the {A['moved']} move by their record alone, for a near end that the kernel refuses to lead on (0.3 to 0.4 m, `E_BELOW_MIN_EDGE`): {', '.join(nl(n) for n in A['noSign'])}.
**The two rows added later.** Q398 is LINE 4. The pairs (Q310) redraw nothing but the ends and are in as LINE 5: apart from the rest they take {f(H['stub8c'][0])} short ends to {f(H['stub8c'][2])} on the 300 towns and shorten the streets; the towns with that sign alone are marked so in the list.

**The item's tests** (packages/layout/test/growth/s5cd, runs 10, seed 20261226): {V['TESTS']}
**close.test.ts**: 25 pins, green. Mutants: 22; 19 red; three not killed by its made areas (a way crossed as S5c would; an end on a wall led on; any gain of far land taken for enough).
**S11's areas 36470, 44897, 96864** lose their stage as before: the close lays a line in one chain and never takes 'the next step' from a point asked for. A row of its own.

**Two causes looked up.** *River 2 at 400 ha*, 102.8 ha left: the face's outline is 2 681 m of setback line, 60 m of wall and 2 223 m of river bank, and no way at all; a street needs a way to start from. The town half beyond the river
has no road and no bridge there: river 47's cause, and that of relief60 23 and 38 and relief-60 38. A bridge or a gate road is wanted (growth/mainRoads.ts, backbone/), not a side street.
*The run whose streets grow by 75 %* is relief60 6 at the test size: 391 m of side streets in the whole town before, one street of 293 m added across its one coarse face. The next are relief60 1 and 38 at the test size (68 %, 37 %) and river 2 at 300 ha
(30 %, five streets where 91.5 ha had none). Among the 300 the most is {H['kmTown'][2]} %. *The one new tail shorter than its corridor*, flat 9 at 240 ha `way:12`, 4.9 m: a dead end joined to a street 5 m before that street reaches the wall; the last metres part two faces and stay.

## What each piece of the prototype does, and why (capacity.ts unless said)
* `capacityStep` is now `capacityOf` (what it was) and, for k = `stagesHa.length` alone, `closeStreets`; its record goes into `S5dRecord.cut`. Last, so that no later stage is redrawn. `keepRim` (proposals.ts) keeps the rims' records, for their streets have dead ends too.
* `read`: S6's `faceGraph` and `s6Takes`, the faces in the last wall's ring, their land A, `countLaw(A)`; bound = top + floor (Q391's measure), least = floor. S6's own A is up to 1 ha smaller (slivers its perimeter leaves out), so river 31 keeps a face of 26.17 ha.
* `dead`, `tailOf`, `meetings`, `ending`: the dead ends (an `end` with one arm, no other way on the tip) and the pairs under 12 m. Who goes on: one that ends on the wall's setback line (cutting it would open two faces to each other), then one that passes the fork, the longest tail, the lowest id. `endAt` cuts one back; one that starts at the fork is taken out whole.
* `joinOf` (legality.ts): the foot of the nearest way less than 5 m ahead, met at 30 degrees or more by every arm, nothing between. No clearance is asked: it is what stopped the street.
* `standingFeatures` (proposals.ts, cut out of `growthArea`, unchanged), `stand`, `originOf`: what stands, each street with its parent and side, as S5c read it, so that a street across a road is no neighbour.
* `partings(g, i, k, least, pass, why)`: every street that would part face i. `ask` walks from one place on one heading with `legal`, steps of 32.5 m, the matrix set to T (it ends on the first way it meets), no draw; `placeOn` finds where it comes in on the outline, `partsOf` the two areas. Places: every dead end of the face, headings 0, 15, 30 degrees to either hand; every 80 m of side along a way, 0, 7.5, 15 degrees; not within 12 m of a junction.
  Passes: 0 the regime's clearance (83 m); 1 that of a street within a block (33 m in the dense core); 2 so, and a refused step turned by up to 30 degrees. Sorted: dead ends before sides, then the smaller larger part.
* `lay`: one optional `insertChain` for the whole line, so a refusal leaves nothing. New streets are the stage's, with its next acceptance index.
* `farFrom`, `piecesOf`, `farLand`: a 20 m grid. The site's lattice (50 m) was tried and missed pieces of up to 3.1 ha. A street for far land may cut off a part of any size; it must take 2 ha off the piece or leave 2 ha or less. Read after the faces are parted.
* The short tails: a dead end that a street of the close leaves or meets less than 12 m before its open tip stops there. Then S11's `joinStanding` over the streets touched.
**What was tried and not taken** (vary.ts, 135 towns): dead ends and sides alike (15 left for 14 after the first pass, 6 % more length); places twice as dense (4 left for 5 after the second pass) and sides on up to 30 degrees (4 for 5): no gain worth it; refused steps turned from the first pass on (streets up to 2.1 km); the reach of 10.5 m for the joins (225 for 52 ends).

## Unfinished, and the next step
1. **prototype.patch** is against the five files of growth/ as S11 landed them; they are the same to the byte on wip/chain-base-1 (bd6f6f764), where it applies clean, type-checks, and close.test.ts is green. 2. The growth tests (s5cd, s5ab) on wip/chain-base-1, base and prototype: not run to an end. 3. The bars on wip/chain-base-1: 19 of GX's 425 towns only; the walls and roads there differ, so the named towns and the list of those
that move must be taken again. 4. S5's seconds on that tree. 5. The outside faces that a main road touches: not met, wants a ruling. 6. round-c05-s12.json is a full draft with the figures of this file; the ADDENDUM and the counts on the chain base are missing. 7. mutants.py was run on forms before the 20 m grid; it was not run again on the final form.
**Next:** `union.txt` with both.ts on the chain tree (about 35 minutes at three processes), stats.py, then the growth tests in both trees, then mktexts.py, mkround.py and mkreadme.py write the texts anew.

## The scripts
All in this folder; paths in them point to /home/user/maps-scratch/waves/trial-s12 and must be set anew. Lay them: copy town.ts, both.ts, vary.ts, time.ts and S11's faults.ts to packages/layout/census-s12/ of a tree with the patch, close.test.ts to packages/layout/test/growth/s5cd/.
both.ts, one derivation a town read before and after the close, needs the three lines marked TRIAL in capacity.ts: hooks.patch. `corepack pnpm exec tsx --conditions=plat-source packages/layout/census-s12/both.ts <out> <list> <from> <to> dump`; part.sh runs a list in resumable parts (`TOOL=both.ts part.sh <plat> <out> <list> <size> <from> <to> dump`).
town.ts: a town on any tree, S1 to S6 (the untouched base). stats.py <out> <json>: every bar, by set. far.py <out>: 13n exact (needs shapely). pairs.py <out>: ends under 12 m. gxmatch.py <out>: GX's list row by row. moves.py <out>: no way moved but those named. same.py: 'before' against other stores. spacing.py: how near the close's junctions stand to others.
causes.py <dumps> <list> with trace.patch: CAUSES.md. vary.ts: the choice of the passes (its switches are gone from the final code; vsum.py folds its records). time.sh <rounds> "<town>" ...: S5's milliseconds, two trees in turn. mutants.py: the mutants of close.test.ts. mkpins.py: how the pins' values were written. draw.py, draw2.py: pictures. mktexts.py, mkreadme.py, mkround.py: this file and the round's.

**Not run.** S7 and S8; S11's 100 000 made areas (the close is no part of them, and S5c's rules are untouched); the item's tests at full strength and the neighbours' tests; the nine outside rows of GX's list that the copy lacks.
'''
try: t=t.replace('{TIME}',open(T+'time.txt').read().strip())
except FileNotFoundError: pass
open(D+'README.md','w').write(t); print(len(t.split('\n')),len(t))
