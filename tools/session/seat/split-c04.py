"""M0-c-04 S9 split in two (J893): round-c04-s9.json keeps LINES 1 to 5, round-c04-s11.json gets LINES 6 and 7"""
import json,copy,sys
P='/home/user/maps-architecture/docs/validation/spec-river-towns-2026-12-23/'
d=json.load(open(P+'round-c04-s9.json',encoding='utf-8')); assert len(d['lines'])==7
def one(t,a,b):
    assert t.count(a)==1,(t.count(a),a[:90]); return t.replace(a,b)
a=copy.deepcopy(d); t=a['this']
t=one(t,"""WHAT THIS ROUND IS: THE LAST OF A CHAIN (J878), the later stages' part of THE ONE CHANGE of J848, built on the tree where the chain's two arms are joined (J889): on it stand M0-c-01 S9 ("leg 1"), S10 (LINE 6 calls its function) and S11 (LINE 6's price, LINE 7), M0-c-03 S7 (LINE 7 reads its record) and M0-c-02 S8, S9, S10 and S16 (LINE 5 calls what S9 and S10 made and hands on S16's `shores`). One of them missing: STOP AND REPORT.""",
"""WHAT THIS ROUND IS: A LINK OF A CHAIN (J878), the first part of the later stages' share in THE ONE CHANGE of J848: the later stages' edges, their walls, and where their main roads leave. THE BASE is the tree where the chain's two arms are joined (J889): on it stand M0-c-01 S9 ("leg 1") and S10, M0-c-03 S6 and M0-c-02 S8, S9 and S10 (LINE 5 calls what S9 and S10 made). One of them missing: STOP AND REPORT. ITS SECOND PART is M0-c-04 S11: a later road's way through the open land, and the field made of the roads that stand (older texts call the two LINES 6 and 7 of this round); it is built on this round's tree when M0-c-01 S11 and M0-c-03 S7 stand too. BUILT BESIDE THIS ROUND ON OTHER FILES and joined with it afterwards: M0-c-01 S11, M0-c-03 S7 and M0-c-02 S16. S16 mends three things in the course itself: a shore that curves between two banks, an edge that runs in the river and comes back to the same bank, and a gate that the course's halving leaves standing as a corner. So a later wall whose course is refused 'over water' for one of the first two, and a gate of a later wall on a corner that the halving made, are NAMED by town with that cause and are no failing line here.""")
t=one(t,"with LINES 3 and 6 the sum is to be no larger than before that round, and what stays above it is explained road by road.","with this round and its second part the sum is to be no larger than before that round. That bar is read on the second part's tree; here the figures are given, by reason, and a stage that leaves more roads unserved than the base does is explained road by road.")
t=one(t,"WHAT IT IS NOT: the trace is M0-c-02's; the squareness of a crossing over a river is M0-c-02 S9's.","WHAT IT IS NOT: the trace and the course are M0-c-02's, the squareness of a crossing over a river M0-c-02 S9's; the way of a later road through the open land is S11's, and until then the roads of an unwalled stage run as LINE 3 (a) lays them, along the wall too.")
a['this']=t
l=a['lines'][4]
l['required_change']=one(l['required_change'],"and with it the edge, the crossings and the `shores` the course returned (M0-c-02 S16: where the edge comes back to the same bank, that bank stands for it in the band).","and with it the edge and the crossings the course returned. (M0-c-02 S16, built beside this round, gives the course and the laid line one more field, `shores`, for the bank that stands for the edge in the band: hand on what the course returned in one place, so that the field is one more name there; the session adds it when the two are joined.)")
a['lines']=a['lines'][:5]
b=copy.deepcopy(d); b['tag']='s11'; b['lines']=copy.deepcopy(d['lines'][5:])
u=d['this']
i=u.index("COUNTED BESIDE IT (queue row Q321, class 1)"); j=u.index("Of the refusals: the count must not rise"); q321=u[i:j]
k=u.index("TESTS, and this rules over the brief:"); tests=u[k:]
b['this']=("""(M0-c-01 S10, as this text calls it, carries the number 15 in its lanes, its notes section and its verdict file.) WHAT THIS ROUND IS: THE LAST LINK OF THE CHAIN BEFORE THE RIBBON (J878), the second part of the later stages' share in THE ONE CHANGE of J848 (older texts call its two lines LINES 6 and 7 of M0-c-04 S9). THE BASE is the tree on which M0-c-04 S9, M0-c-01 S9, S10 (LINE 1 calls its function) and S11 (LINE 1's price, LINE 2), M0-c-03 S7 (LINE 2 reads its record) and M0-c-02 S16 stand. One of them missing: STOP AND REPORT. A DECLARED SHIFT: the later main roads of the last stage and, by the field, the later stages' edges move. Its owns are packages/layout/src/growth/mainRoads.ts, packages/layout/src/growth/boundary.ts and packages/layout/test/growth/s5ab/. THE CHAIN LANDS AS ONE PIECE; this round's closing check runs in a session of its own. """
 +one(q321,"with LINES 3 and 6 the sum is to be no larger","with S9's LINE 3 and this round's LINE 1 the sum is to be no larger")
 +"""THE REFUSAL CENSUS IS THIS LEG'S TOO: over CITY, over relief-60 at the test size (900 ha frame, 30 ha walled) and over the frames of 240, 300 and 400 ha, before and after; the count must not rise, and a town refused after and not before is listed with its reason. THE DESIGN'S SENTENCES CHANGE WITH THE CHAIN: docs/validation/spec-river-towns-2026-12-23/design-sentences.json has the new text by place, and the session lays it in docs/ARCHITECTURE.md when the chain lands; where today's text of the design and a line below differ, the line and that file stand. """
 +tests)
def ren(s): return s
b['lines'][0]['line']=one(b['lines'][0]['line'],"LINE 6 — ","LINE 1 — ")
b['lines'][1]['line']=one(b['lines'][1]['line'],"LINE 7 — ","LINE 2 — ")
for key in ('line','required_change'):
    s=b['lines'][0][key]; s=s.replace("LINE 3 (a)'s","S9's LINE 3 (a)'s").replace("LINE 3 (a)","LINE 3 (a)").replace("in LINE 3's rules","in S9's LINE 3's rules").replace("THE FIGURES OF LINE 3","THE FIGURES OF S9's LINE 3").replace("keeps LINE 3's checks","keeps S9's LINE 3's checks"); b['lines'][0][key]=s
json.dump(a,open(P+'round-c04-s9.json','w',encoding='utf-8'),ensure_ascii=False,indent=1); json.dump(b,open(P+'round-c04-s11.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
for x in (a,b): print(x['tag'],len(x['lines']),len(x['this']),[l['line'][:80] for l in x['lines']])
import re
print([m for m in re.findall(r"LINE \d[^.;:]{0,40}",b['lines'][0]['required_change'])][:40]); print(re.findall(r"LINE \d[^.;:]{0,40}",a['this'])); print(re.findall(r"LINES? [67][^.;:]{0,40}"," ".join(l['required_change'] for l in a['lines'])))
