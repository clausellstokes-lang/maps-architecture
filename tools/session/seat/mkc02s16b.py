"""python3 mkc02s16b.py <result.json of the gate-corner workflow> [write]
Builds the final text of M0-c-02 S16: LINE 3 from the workflow (its reader's edits folded in), LINE 4 (four missing tests), the edits of `this` and `rows`."""
import json,sys
P='/home/user/maps-architecture/docs/validation/spec-river-towns-2026-12-23/round-c02-s16.json'
r=json.load(open(P,encoding='utf-8')); W=json.load(open(sys.argv[1],encoding='utf-8')); cure,read=W['cure'],W.get('read')
def one(t,a,b,what):
    n=t.count(a); assert n==1,(what,n,a[:120]); return t.replace(a,b)
l3=dict(cure['line3']); te=[dict(e) for e in cure['this_edits']]
for i,e in enumerate((read or {}).get('edits',[])):
    pl=e['place']
    if pl.startswith('line3.'): k=pl.split('.',1)[1]; l3[k]=one(l3[k],e['old'],e['new'],(i,pl))
    elif pl.startswith('this_edits['): n=int(pl[len('this_edits['):pl.index(']')]); te[n]['new']=one(te[n]['new'],e['old'],e['new'],(i,pl))
    else: raise SystemExit('place? '+pl)
L4={"line":"LINE 4 — FOUR CLAUSES OF THE COURSE AND THE TRACE THAT NO TEST HOLDS YET (the source is right at all four; tests alone).",
"evidence":"The closing checks of M0-c-02 S9 and S10 (plat/docs/build/checks/M0-c-02-s9.md and M0-c-02-s10.md on this base) put 22 and 44 mutants of their own into the source; four left every test green. (a) course.ts `crossingsOf`, the count of the places where ways cross a side: two places nearer than 100 cm count once (`dist(z, p) < 100`, line 495); with `< 0` 5 of 400 made towns differ, by 0.9 cm to 5.92 m, and one of them 'touches itself' (N-109). (b) course.ts `gateOf`: a crossing within 2 % of either end of the side is no place for a gate (`x.u < 0.02 || x.u > 0.98`, line 864); with `< 0 || > 1` relief-3000 CITY 8 moves by 1.4 cm at most and nothing else is seen: the second laying centres the points on the gate and hides it (N-110). (c) course.ts `CORE_CLEAR_CM` = 200 (line 117): made 0, points moved by the pull come to stand 48.8 to 113.4 cm from the core in place of 199.5 to 200.0; no stored edge has a core that a point is drawn to (N-111). (d) trace.ts line 400, `why = un.detail === 'fixed' ? 'pin_lost' : 'empty'`: made `'empty'` always, the refusal names the wrong cause; no test in the package holds the word `pin_lost` (N-102).",
"required_change":"No line of source changes here. (a) A hand case in course.test.ts: two ways that meet within a metre of a gate's straight side, so that they cross it at two places nearer than a metre; the place of the line that the mutant moves is asked for by its coordinates. (b) A hand case in which the first laying's list tells it: a street that cuts its side within a metre of the side's end is `missed` there; or, where no such case stands up, the edge of relief-3000 CITY 8 stored as the other edges are, with the point that moves asked for. (c) A ring of 600 m radius on ground that rises inward by 30 %, a core 4, 6 or 9 m inside the edge, points 30 or 70 m apart: every point the pull has moved stands at least 199 cm from the core (the 2 m are read before the lattice's rounding). (d) In words.test.ts: a union whose outer line leaves out a pinned vertex gives the refusal with `(pin_lost)`, beside the case there that says `(empty)`.\nMUTANTS: the four above, each red by its own test.\nTIDIED IN THE SAME FILES, no behaviour changes: the comment above `traceWithStrips` in commit.ts loses its sentence on a fifth argument that is gone (note N-98); in words.test.ts, 'the strips: the engine's refusal of either line …', the unused `corridors`, `plan` and `void plan` go (N-99); course.test.ts takes the angle of a corner from the kernel's `dmath` in place of `Math.atan2` (N-113)."}
def L(x): return x
this=r['this']
for i,e in enumerate(te):
    assert e['place']=='this',(i,e['place']); this=one(this,e['old'],e['new'],('this_edits',i))
MINE=json.load(open('/home/user/maps-scratch/edits-c02-s16-this.json',encoding='utf-8'))
rows=r['rows']
for i,e in enumerate(MINE):
    if e['place']=='this': this=one(this,e['old'],e['new'],('mine',i))
    elif e['place']=='rows': rows=one(rows,e['old'],e['new'],('mine',i))
    elif e['place'].startswith('line3.'): k=e['place'].split('.',1)[1]; l3[k]=one(l3[k],e['old'],e['new'],('mine',i))
    else: raise SystemExit('place? '+e['place'])
assert len(r['lines'])==2,len(r['lines'])
out={**r,'rows':rows,'this':this,'lines':r['lines']+[l3,L4]}
s=json.dumps(out,ensure_ascii=False,indent=1); json.loads(s)
q=P if sys.argv[2:]==['write'] else '/home/user/maps-scratch/round-c02-s16-new.json'
open(q,'w',encoding='utf-8').write(s+('\n' if open(P,encoding='utf-8').read().endswith('\n') else '')); print('ok',q,len(s),{k:len(v) for k,v in l3.items()})
