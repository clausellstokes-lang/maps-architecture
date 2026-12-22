# Brief for child FE: the small rounds that follow the role registry's new row, and Q181's round (2026-12-22, J839)

Read docs/validation/q181-ruling-2026-11-12/ (README.md, ruling-draft.md, reach.md, review/review.md) and
docs/validation/rq2-spec-2026-11-11/ (rulings-final.md, review/review.md, spec-a06-s10.json) whole, and the queue rows Q181, Q182, Q183, Q184, Q194, Q195, Q196, Q213, Q215, Q223 by grep.

THE TREE TO MEASURE ON is `origin/wip/child-a02s4b`: it holds M0-a-02 S4 (the role row `shape`, registry version 2; its check passed) and M0-a-06 S10 (tx keeps
and strips the row; in its closing check). Nothing you bind may start before the parent says that both have landed. Say in the README which commit you measured on; at the
binding the parent tells you the landed one, and you re-anchor.

THREE PARTS, drafted in this order, each handed back as soon as it is ready (do not wait for the next one):

**Part 1: five small rounds with no order among them and no shared file**, all of which need EJ's landing and nothing else. One entry each, one or two lines each:
- M0-a-15 S3: Q182 (a), which is also Q215 (a)'s first half: `decode` refuses a chunk whose rows name a role newer than the registry version the chunk states, as a corrupt cache (typed, never a throw), pinned on
  a chunk patched to version 1 that names the new row.
- M0-a-02 S5: Q183's message in arena/resolve.ts (the stale-slot refusal names a wrong cause on a copied arena: a second sentence for a copy, pinned verbatim); Q215 (c), the version field read on an arena that
  has been through a whole lifecycle, with the mutants DEC-EQ, DEC-NONE, DEC-PLUS1 and ENC-1; Q215 (b) if the parent's seam at the landing has not taken it (the header sentences in test/arena/; import the one generator where the four folders hold a copy only if their items' owns allow it, else pin the copies from test/arena/).
- M0-a-16 S5: Q183's message in facade/stamp.ts, the same shape, and the header sentence there.
- M0-a-14 S4: Q184 (a): the converse reading of the new row as a whole-arena invariant (such a row stands only on a split-flagged vertex through which its entity passes once, and never on a degree-2 vertex without another entity's row beside it); it must hold on every arena the
  kernel's own tests, the fuzzer and the CITY derivations make: count before you write it.
- M0-a-04 S9: Q184 (b): `splitThrough`'s `row` refuses the new role as a programming error, pinned.

**Part 2: M0-a-06 S12, no shift of any output**, after the contracts round's leg M0-a-06 S11 (docs/validation/a05-contracts-spec-2026-11-13/) and after M0-a-09 S22 (child EW, wip/child-a09s22) have landed:
- Q194: `removeEdges` and a rekey of a stretch that ends at a finer vertex throw on lawful input; 136 of 3 000 fuzzed sequences; make it succeed (the finer end is promoted before the lines are planned, or counted as a route vertex), the throw count 136 to 0.
- Q223: the read-only transaction view that M0-a-09 S22 makes in arr/bandUnion.ts gets its constructor in tx/state.ts, from an explicit field list, with the compiled key-list pin moved with it; docs/validation/2b-spec-2026-11-12/v4/amendment-draft.md section 5 (1). Its arr/ half is M0-a-09's file: name it as the seam it is, or show that one item can do both.

**Part 3: Q181's rule**, two legs landed together, only after RQ2's third leg (insertChain writes the new row): M0-a-06 S13 (the amended rule 3 (b), with the review's R1 to R7, the choice LOWEST against EVERY decided and pinned, a ruling and a pin for a rekey that joins two chains of one entity, Q195 decided on a count at CITY, the declared shift shown by a flag-masked comparison) and M0-a-13 S4 (Q196: warp's
`sameRun` reads the same run; Q213 (a): the vertical route as the pin of the hot-pixel band's steep branch, tests only). Draft it with the old draft docs/validation/q181-ruling-2026-11-12/spec-a06-s11.json as its base; leave open what only the third leg's tree can show, and say what that is.

Who checks: a kernel source line is closed by a fable seat, a tests-only round by an opus seat. The interface is frozen (J263). Work the parts in this order; a part that is ready is one message to the parent.
