import json,re,collections,subprocess
T='/home/user/maps-scratch/waves/trial-s12/'; D='/home/user/maps-architecture/docs/validation/coarse-faces-2026-12-26/trial/'
S=json.load(open(T+'stats.json')); V=json.load(open(T+'texts.json')); R=json.load(open(T+'rows-both.json')); M=json.load(open(T+'moves.json'))
A,C,X,H,E=S['all'],S['coarse135'],S['gx425'],S['t300'],S['s11']
f=lambda x:format(x,',').replace(',',' '); nl=lambda n:re.sub(r'^relief ','relief-60 ',re.sub(r'^high ','relief-3000 ',n))
def row(t,g): return f"| {t} | "+' | '.join(g(s) for s in (X,H,E,A))+' |'
def L(k): return lambda s:f"{f(s[k][0])} ({s[k][2]}) > {f(s[k][1])} ({s[k][3]})"
med=lambda l:sorted(l)[len(l)//2]
q=lambda ns,i:None
co=[r for n,r in R.items() if r.get('join') and r['join'][0]]
base=json.load(open(T+'qbase.json')) # largest quarter inside the wall with S11 alone, on the towns with a coarse face
pairs=[(base[r['name']],r['q'],r['top']) for r in co if r['name'] in base and r.get('q')]
gx=subprocess.run(['python3',T+'gxmatch.py',T+'both'],capture_output=True,text=True).stdout.strip().split('\n'); gd=eval(gx[0])
t=f'''# M0-c-05 S12: the trial of the close of S5 (26 December 2026)

**Base.** Every figure is made on the tree on which S11 has landed (/home/user/maps-scratch/s11-landed), 'before' being that tree's S5 and 'after' the same S5 with the close, in one derivation a
town; exceptions are named. That 'before' is the tree's own: 52 of 52 towns laid on S11's prototype are digest-equal, and 142 towns laid from an untouched copy of S11's prototype equal it (same.py).
CAUSES.md and the choice of the passes were read on S11's prototype. **Sets.** GX's 425 whole towns, the fault sheet's 300, S11's 176 runs, 57 towns more of GX's one-face list: {A['run']} different runs, S1 to S6 (S11's 45 of the item's own fixture: S5). Errors {len(A['errors'])}, bugs {len(A['bugs'])}.

**What it is.** ONE step, `closeStreets`, after the last stage's S5d, so nothing is redrawn. In order: of two streets that meet less than 12 m before both end one ends there; a dead end with a way open ahead
within 5 m is led on to it; a face inside the last wall above the count law's top and floor is parted by one street, again and again; land over 200 m from any street in pieces above 2 ha gets one.
No stream is drawn from. The managing session's picture stands but for one thing: 'from the dead end, else from the middle of the longest side' gave a lawful street in 82 of 149 faces; asking every dead end
and every 80 m of side, on five headings, gives one in 135; with the clearance of a street within a block where that fails, and a last pass that turns a refused step, all but those named below (vary.ts, on S11's prototype).

| bar (runs that show it) | GX's 425 | the 300 | S11's 176 | all |
|---|---|---|---|---|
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
(146 inside, 7 outside) and stops short: 83 inside rows on the 425 towns (66 of the 149 are missing), all 63 beyond. Row by row on that copy: inside {gd.get('inside gone',0)+gd.get('inside left',0)} > {gd.get('inside left',0)}; with the 66 from causes-s10.tsv: 212 > {gd.get('inside left',0)+0} + those of the 66 named below; outside {gd.get('outside gone',0)+gd.get('outside left',0)} > {gd.get('outside left',0)}.
Two of the 212 are gone on S11's own lines (flat 67 `rings=drawn`).

**The faces left inside, by name** (clauses with their counts): {V['LEFTALL']}.
**Faces outside the last wall** ({sum(len(x[1]) for x in A['out'])} on {len(A['out'])} runs, all left): not asked. Their outer side is S6's perimeter, no line of the arena when S5 closes, so S5 reads all open land as one face there; {V['OUTROAD']}
**Far pieces above 2 ha left**: {V['FARALL']}. Those the exact measure sees and the code's grid does not are pieces of 2.0 to 2.2 ha.

**The towns that move**, with their signs: towns-that-move.txt. {A['run']-A['moved']} runs have none of the signs and are the same to the byte; no way moves in any run but those that the close's record names (moves.py: 0).
**The two rows added later.** Q398 is LINE 4. The pairs (Q310) redraw nothing but the ends and are in as LINE 5: apart from the rest they take {f(H['stub8c'][0])} short ends to {f(H['stub8c'][2])} on the 300 towns and shorten the streets; the towns with that sign alone are marked so in the list.

**The item's tests** (packages/layout/test/growth/s5cd, runs 10, seed 20261226): {V['TESTS']}
**close.test.ts**: 25 pins, green. Mutants: 22; 20 red; two not killed by its made areas (a way crossed as S5c would; an end on a wall led on).
**S11's areas 36470, 44897, 96864** lose their stage as before: the close lays a line in one chain and never takes 'the next step' from a point asked for. A row of its own.

**To rerun.** Apply prototype.patch to a copy of the landed tree, copy town.ts, both.ts, S11's faults.ts to packages/layout/census-s12/, close.test.ts to test/growth/s5cd/. both.ts needs three marked hooks in capacity.ts (rebase.py writes them).
`corepack pnpm exec tsx --conditions=plat-source packages/layout/census-s12/both.ts <out> union.txt 0 25 dump`, then stats.py, far.py (shapely), gxmatch.py, moves.py; time.sh; mutants.py.

**Not run.** S7 and S8; S11's 100 000 made areas (the close is no part of them, and S5c's rules are untouched); the item's tests at full strength and the neighbours' tests; the 57 towns of GX's list beyond the 425 are in, its nine outside rows that the copy lacks are not.
'''
try: t=t.replace('{TIME}',open(T+'time.txt').read().strip())
except FileNotFoundError: pass
open(D+'README.md','w').write(t); print(len(t.split('\n')),len(t))
