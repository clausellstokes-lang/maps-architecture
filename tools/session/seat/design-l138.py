import sys
p='/home/user/maps-architecture/docs/ARCHITECTURE.md'; t=open(p,encoding='utf-8').read(); n0=len(t)
def one(a,b):
    global t
    assert t.count(a)==1,(t.count(a),a[:90]); t=t.replace(a,b)
one("""   left with degree 2 that carries the `split` flag, no vertex role and no pin, and whose two remaining edges carry
   identical role sets and one birth level.
""","""   left with degree 2 that carries the `split` flag, no vertex role and no pin, and whose two remaining edges carry
   identical role sets and one birth level, on a run it split (demotion (b), below). Where its rows alone name that run,
   it leaves only within 1.42 cm (twice the hot pixel) of the edge restored, and only if that edge comes within `minEdge`
   of no vertex of the run's level or coarser but its own two ends; else it stays, flag and all, and a later batch asks
   again. A finer vertex is never read there: the clearance row (§3.10) refuses a removal that would leave one too near
   an edge.
""")
one("""   removal that breaks the run it split (demotion (b)) or leaves""","""   removal that breaks every run it split (demotion (b)) or leaves""")
one("""   * (b) *flags:* a `split` vertex keeps its flag only while a run it split survives the batch whole — a pair of its
     incident edges of its lowest incident level that it lies on (within the hot pixel, 0.71 cm, of a segment joining a
     vertex of the run on one side of it to one on the other: the two edges of a chain's own corner are no such pair)
     and that carried identical rows of that level before the batch (the rows the batch strips left out) still exists
     after it, at one level, with identical rows (a crossing has two such pairs, a T-junction one); otherwise the
     flag is cleared (where a quay left the old shore stretch it shared, that point becomes a shape vertex of the quay; a
     quay that shared the whole stretch on both sides of a street end keeps that end restorable). A vertex from which
""","""   * (b) *flags:* a `split` vertex keeps its flag while a run it split survives the batch: while two of its incident
     edges of one level, on such a run, are after the batch two live edges of one level that carry a row of that level in
     common. Whatever else rides along, begins or ends on either side does not matter, and a row the batch itself wrote on
     both sides counts, so a rekey renames a run and does not break it. Pairs of every level are read; two edges of
     different levels, before or after the batch, are no pair. *A run it split* is one the vertex lies on, within the hot
     pixel (0.71 cm) of the segment between its two neighbours (the two edges of a chain's own corner are no such pair),
     or one its rows name: an entity with a row on both edges, on exactly two of the vertex's edges, without a `shape` row
     there, the vertex within 1.42 cm of that segment. Both are read on the arena as the batch found it, in the level
     view of the pair: its rows, its edges, and as neighbours the next vertices of that level or coarser along the run.
     Where no such run survives, the flag is cleared (where a quay left the old shore stretch it shared, that point becomes
     a shape vertex of the quay; a
     quay that shared the whole stretch on both sides of a street end keeps that end restorable). A vertex from which
""")
one("""     the dissolution rule; then **split restoration**: a `split` vertex whose incident edges""","""     the dissolution rule and **split restoration**, asked of each vertex in this one pass, so that a coarse level comes
     out the same whether or not a finer one is there: a `split` vertex whose incident edges""")
one("""     flag. The flag is the whole guard: it stands only while neither the vertex nor its neighbours on the run have
     moved since it split the run (clearing (b)), so restoring it gives the run's route before its promotion, changed
     only by the same-level vertices added or removed since, which move nothing.
""","""     flag, under the same bound and with the same clear edge as the dissolution. The flag stands only while neither the
     vertex nor its neighbours on the run have moved since it split the run (clearing (b)), so restoring it gives the
     run's route before its promotion, changed only by the same-level vertices added or removed since, which move
     nothing by more than that bound. Neither the dissolution rule nor split restoration takes a vertex out of a level
     coarser than the batch's (§3.3: no finer batch moves a coarser level): such a vertex, promoted by a coarser chain
     laid over a finer chain's point, stays as it is, flag and all, when that finer chain goes, and the next batch of its
     level that touches it asks again. Two kinds of vertex stay on a run for good, both lawful: a chain's own point that
     stood first, with another chain laid along it later; and a split that stood farther than 1.42 cm off what its
     neighbours left when they went.
""")
one("""`docs/validation/bench/fixall_kernel_r4_checks.out` A, and, with the flag as the whole guard, by construction for any""","""`docs/validation/bench/fixall_kernel_r4_checks.out` A, and, with the flag and the bound as the guard, by construction for any""")
one("""  nearest vertex of that level or coarser beside it along that run moves in the step (a re-seat or a slide included):
""","""  nearest vertex of that level or coarser beside it along that run moves in the step (a re-seat or a slide included;
  a run is here two edges of one level at the vertex that carry a row of that level in common, as in §2.2 rule 3 (b)):
""")
one("""  no two vertices may land on one lattice point; no held vertex moved; the clearance invariant holds; and the edit
""","""  no two vertices may land on one lattice point; no held vertex moved; every re-seated or sliding vertex that moves, or
  an end of whose route moves, stands within the placement bound of its route (§3.10); the clearance invariant holds; and the edit
""")
print(len(t)-n0)
if 'write' in sys.argv: open(p,'w',encoding='utf-8').write(t); print('written')
