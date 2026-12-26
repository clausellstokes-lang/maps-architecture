# compose.py: notes.md with the census, the rows and the gates put in -> notes-final.md  (chord counts from argv)
import sys
D='/home/user/maps-scratch/waves/build-e04s8/'
CHORD_ROW,CHORD_BEND=open(D+'chord-row.txt').read().strip().split('\n')
census='''**The refusal census (J264): 425 towns, base → round: 3 refused → the same 3.** `flat` 8, `river` 1 and `river` 8 at 240 ha, S5's
`E_SELF_INTERSECT`, before S6 and on both trees: LAWFUL input, OUR OWN INTERMEDIATE of S5, MAKE-IT-SUCCEED, S5's owner's. S6 refuses none.
The towns: 265 CITY towns (flat, river, relief-60, relief-3000, `coarse` among them), 70 at the test size, 87 with a frame of their own.

| 422 towns that reach S6 | base | round |
|---|---|---|
| districts within one of N_d | 421 (all districts) | 421 (those inside the last wall) |
| the one off | `river` 2 at the test size | the same: 4 for 6 (N-s8-4) |
| inside the last wall at CITY, median | 14 | 16 |
| land of the districts outside ÷ the last stage's land, CITY: least, median, most | median 1.63, most 2.77 | 0.94, 0.98, 1.08 |
| a perimeter that needed a buffer rung (S6 warnings) | 6 | 0 |
| a district on two sides of the last wall; land with no district; work limit met | 0; 0; 0 | 0; 0; 0 |
| least district outside | 9 m² | 1 012 m² |
| scraps left to the hinterland a town (`leftOpen`), median and most | — | 3 and 31, 0.57 ha at most in a town |

**The wards (the builder's one measurement).** Flat and relief-60 CITY 41 to 80, seeds nobody fitted on, at the drawn share: the wards'
median is below the walled town's on **79 of 80** (base 78 of 80), 4.2 against 13.0 ha; the 80 are within one of N_d inside (32 one
below, 26 even, 22 one above), with 7 to 17 districts outside, 11 at the median. The one miss is N-s8-5. Over all CITY towns: flat 73 of 73, river 66 of 66,
relief-60 84 of 87, relief-3000 35 of 39. No town is without a gate ward.

**A bridgehead withheld costs no gate its ward** (the session's question): on the 80 towns with a dropped bridge end, 154 ends stand outside the last
wall (8 of them within 100 m of it) and the wards standing are the limit's full number on every one; the two gates beside such an end that have no
ward (`relief60` 38 at the test size, `river` 10 at 300 ha) lost it to the limit, which keeps the smallest seats. A gate stands on the line and is never withheld.

**The session's rulings on this round (2026-12-25):** N-s8-2's land is accepted as it is; an unlawful boundary at offset 0 stays refused; the loose ring's
main road that parts it without a street merge is lawful while no town hands loose rings on; the bridgehead dropped beside the wall is lawful.'''
rows='''| N-s8-2 | **Land inside the last wall and outside the perimeter is the hinterland's.** The ribbon's edge runs up to 38 m inside the wall's course, and no offset covers it now (base: 0 ha on every town). Median 0.24 ha a town (0.37 at CITY), at most 1.80; more than 1 ha on 24 of 422. **The three worst: `relief60` 58 with drawn rings (1.80 ha), `relief60` 67 with drawn rings (1.57), `relief60` 38 at the test size (1.50, with the largest single piece, 1.01 ha).** | Ruled: the perimeter becomes the outline of the union of the last stage's edge and the last wall's line, on the joined tree. | M0-c-04 S20 |
| N-s8-3 | **A district outside above the band's top and floor together: 30 of 422 towns**, 26 to 32 ha on 28 of them, 34.8 on `relief3000` 5 with drawn rings and 43.6 on `river` 5 at 400 ha (top 20.1). The grower stops at the top; then several small neighbours, each below the floor, go one after another to the one district with which they share the longest edge (six there). It is S7's merge rule, which reads no top; the text asks an apart district to merge 'as any small one'. | A top for the merge's taker, if the session wants one: a change of the law, not this round's. | M0 or later |
| N-s8-4 | **`river` 2 at the test size: four districts for the law's six.** The wall holds four coarse faces and S6 cuts none: N-s7c-4's kind. | None; ruled no failing line. | M4 |
| N-s8-5 | **`relief60` 67 with drawn rings: the wards' median equals the median inside (11.06 ha both)**, the one miss of the 80; five wards there. | None: a miss is no failing line. | — |
| N-s8-6 | **Q305: the perimeter still runs inside main roads' corridors, on all 22 towns.** 'None is expected' does not hold. Together 4 354 m for the base's 6 895; every town has some, for a ring that crosses a road is inside it for a road's width. What runs ALONG a road (no crossing, or longer than four widths): 1 507 m for 3 622, longest single run 96 m for 166. Metres, base → round, relief-3000 with drawn rings: @@Q305@@. More than on the base: 3, 4, 13, 14 and 49. S8 was run on 1, 3, 6, 8, 13, 49 and 100: no bug, nothing refused in its report. The two towns' uncut pieces (4.6 and 1.4 ha) were not looked for by place. | The queue row stays open with these figures; the ribbon's edge beside a road is M0-c-04's. | M0 |
| N-s8-7 | **Four reds of `run.test.ts` stand, all the base's and none in the loan:** the op forms of flat and river, `river` 5's bridge order, `river` from the north at seed 1. | M0-x-04's owner, on the chain's last tree. | M0 |
'''+CHORD_ROW
b={}
import json,glob
def load(d): return {json.load(open(f))['name']:json.load(open(f)) for f in glob.glob(D+d+'/*.json')}
B,T=load('q305-base'),load('q305-tree')
al=lambda r:sum(x[0] for x in r['q305']['runs'] if x[2]==0 or x[0]>4*x[1])
sb,st=round(sum(map(al,B.values()))),round(sum(map(al,T.values()))); assert (sum(r['q305']['inCorridorM'] for r in B.values()),sum(r['q305']['inCorridorM'] for r in T.values()))==(6895,4354)
print('along',sb,st)
rows=rows.replace('1 507 m for 3 622',f'{st:,} m for {sb:,}'.replace(',',' ')).replace('@@Q305@@','; '.join(f"{n.split()[1]}{' (coarse)' if 'coarse' in n else ''} {B[n]['q305']['inCorridorM']} → {T[n]['q305']['inCorridorM']}" for n in sorted(T,key=lambda n:int(n.split()[1]))))
gates='''**Gates, on the final files.** `install --frozen-lockfile`, lint (with its probe-red check), build and scan (0 unreviewed) exit 0. **NEAR at full strength**
(`test/districts`, `test/pipeline/base`, testkit's `test/layout/districts`; seed 228927640): 28 files, 261 passed, 4 red, N-s8-7's. **The scan tests**
(`stage`, `q133` at 1 000 runs): 37 passed.

**The six neighbour folders** at 10 runs (seed 779804154): 147 files, 1 560 passed, 60 red. 58 stand in the runs of M0-c-04 S10 or in the base's list, title for title:
`backbone` 22, `enceinte` 7 (`banks`, `corridor`, `laid` ×2, `strips` ×2, `water`), `growth/s5ab` 7 (`held` ×4, `held-coarse`, `later-course`, `later-towns`),
`growth/s5cd` 18 (`capacity`, `city` ×3, `draws` ×3, `prune`, `rim` ×4, `seeds` ×3, `trim` ×3), `pipeline/base` 4. S10's section names
that list and the clause of each red new against it (N-97). The other two were run alone at the same seed on both trees:
* `infill/plan/judge.test.ts` 'the inscribed circle …': red on the base too. Its counter wants more than ten splits and gets one from ten draws; at full strength it is green.
* '''+CHORD_BEND
s=open(D+'notes.md').read()
for k,v in (('@@CENSUS@@',census),('@@ROWS@@',rows),('@@GATES@@',gates)): assert s.count(k)==1; s=s.replace(k,v)
assert '@@' not in s
open(D+'notes-final.md','w').write(s); print(len(s))
