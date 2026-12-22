# M0-a-08 S6 — what the managing seat measured before the draft (J820, 2026-12-22)

The tree of every figure here is the design head 170fbd55 with the router round's files over it (the branch wip/seed-router
holds that tree on today's head). Probes: `probes/*.mts`, run from a plat/ folder with
`corepack pnpm exec tsx --conditions=plat-source <file>`.

1. **N-s5c-4, the register.** At PLAT_FUZZ_SEED=8611 with 1 000 runs the trio, the register and the pins are 96 tests, all
   green, with 83 refusals (buffer 42, offsetFace 41); before the router round 88. `register.json` holds pending 9, refused
   73, oracleHang 1: the rows that now commit leave it — a declared change of the register, stated.
2. **B2 is a labelling defect, and it survives the router round** (the ruling R12 of the contracts file and Q133's B2: "fix it if it survives"). The
   overlay's inputs meet; attraction moves one edge across another; the walk of §3.7 (faces labelled breadth-first by winding from the
   unbounded face) then gives a sliver the wrong label, and the traced ring carries it as a spike. Three towns:
   - integrated 253: face (-88421,11549) (-88391,11319) (-88292,11110), 0.825 m²;
   - integrated 476: face (87384,-27053) (87472,-27162) (87627,-27274) (87554,-27188), 0.590 m²;
   - edge seed 3009257304: face (18327,2776) (18223,2468) (18243,2432) (18266,2512), 0.555 m².
   Each is labelled [0,0] while the inputs' exact winding at a point inside it is [0,1]; the spikes' tips lie 106.8, 106.2 and
   116.6 cm inside the offset, against the 104 cm the caller allows. A CENSUS of thin faces (area ÷ perimeter ≤ 52 cm) whose
   in/out label differs from the exact winding: integrated 195 — 3 of 130; 253 — 3 of 180; 476 — 3 of 178; relief-60 172 — 5 of 160
   (one of them the other way); the edge seed — 1 of 43. Nothing is refused today: M0-e-04's buffer rung recovers at about five
   overlays' cost.
   The fix shape the managing seat proposes: for a face thinner than the attraction, read the label from the OPERANDS' exact winding at a witness point
   inside it; any set of kept faces still traces to closed rings (`traceKept`, arr/winding.ts), and the change is bounded by the
   attraction distance. It changes how §3.7's walk is applied, so it is a DECLARED SHIFT with the session's ruling, and possibly one sentence of
   design text (the session's). packages/layout/test/districts/q133.test.ts pins the seeds that take the buffer rung
   ([73 243 253 310 476 751 999]): 253 and 476 would leave — M0-e-04's file, a seam for the session.
3. **Q211 is not a buffer defect.** On the shrunk chain (0,1926) (10415,0) (0,2579) (8393,3), half-width 1994, `buffer`
   REFUSES with the router's own text ("insert: no route from (10338, -413) to (10415, 0) keeps clearance (§3.10) within the
   fidelity bound (N-43); class E …") on both trees. The router's residual round takes the chain as a case; what is left here is how
   the PROPERTY treats a router refusal it meets on a random chain.
4. **Q212, the cap.** buffer's insertChain refusals at 1 000 runs on the router's tree: 21 at PLAT_FUZZ_SEED=1186406395 (22 before; the
   cap is 17: the test is RED), 7 at the family's own seed 1944718479 (green). The cap is the 99.9 % Poisson point of
   `REFUSAL_MEASURE` (830 over 12 seeds at 10⁴ runs) in packages/testkit/test/kernel/arr-booleans-buffers/support.ts, and
   the count is over-dispersed between seeds. Either the assertion holds on the family's own draw only (the test sets that seed itself) and the rate is
   REPORTED at any other, or a rate bound with its derivation for an over-dispersed count — never just a bigger number.
5. **N-s5c-2**: one line in the trio's headers on how to read the seed line of a green run (`--reporter=verbose`, or PLAT_FUZZ_COUNTS).
