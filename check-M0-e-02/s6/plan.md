# check/M0-e-02-close-s6 — probe plan (written 2026-12-23 before reading the author's notes, choices row or self-check)

Disclosure: the grep of docs/lane-events.log for this lane's own lines also printed the builder's CHECKPOINT headlines
(15 mutants red, 339 of 400 move, sites 9 813 -> 9 813, three RELATED reds). Not used as a map: the plan below follows the
brief's LINE 1 and the source diff only.

Before-image: the hydro sources of /home/user/maps-scratch/waves/check-M0-e-03/s7/mA/plat (the sibling item's CHECKER
mirror, taken 2026-12-23 02:40 before this round; strategy.ts sha256 11da3ee6…, the hash the notes' S5 section records
for the round S5's final strategy.ts). Diff tree vs base: index.ts (two header comment lines), params.ts (+BANK_EASE_SHARE
with its comment), strategy.ts (import, easeWidths, widthProfile: law[], arcs once, easeWidths before the estuary),
test/hydro: support.ts (+RELIEF_60, RELIEF_3000, terrainOf moved from relief-bar.test.ts), relief-bar.test.ts (reads
them from support), widths.test.ts (new).

Mirrors (S = /home/user/maps-scratch/waves/check-M0-e-02/s6): m1 m2 m3 = the tree; mB = the tree with the three hydro
sources of the base. Pristine copies of the three sources in S/pristine.

## A. LINE 1, own evidence
A1 the source against the required change, clause by clause (read; diff).
A2 the pins (a)-(d) against the list (read), each title run.
A3 mutants, each killed by widths.test.ts or judged:
   the brief's eight: M1 an eighth on the full width; M2 the pass downstream (the lower width lowered); M3 the estuary
   before the easing; M4 stopped at the first vertex that needs nothing (M4a plain `else break`, M4b after the first
   raise); M5 the law's next width in place of the eased; M6 floor; M7 the carve the law's profile, the body the eased;
   M8 a tributary left out.
   own: M9 no easing (the before-image); M10 ceil; M11 the input written in place; M12 the share 0.25 / M12b 0.1;
   M13 the body the law's profile, the carve the eased; M14 the river left out, tributaries eased; M15 the pass starts
   one vertex short; M16 the course read to the vertex before, not the next; M17 the estuary multiplies the law's width,
   not the eased; M18 a course without a corridor left out.
A4 own census, 400 towns (relief-60 / relief-3000 x default / coarse, seeds 0-99, CITY, the spike's registry to S1)
   from two bundles (mB before, m1 after): steps > 1.3x and > 1.6x by the README's measure, before and after; the
   largest step left; the eased widths = my own easing of the before widths, vertex for vertex.
A5 the declared shift on the same towns: rivers that move, bank move max / median, water area (course x width and the
   committed faces' area), courses / controls / flowTo equal, river report (outcomes, ladder uses, requested, warnings)
   equal, crossing sites appear / go / change type, S1 refusals and dropped bodies, fallbacks (fast ring <-> kernel's)
   by name, S1 time on ten towns (informative).
A6 small fixtures through runRivers + runS1 (own harness): ten fixtures x 8 bearings x {no tributary, one, two} x
   {none, estuary} x both cells x seeds 1-3: refusals, throws, dropped, fallbacks, before and after; report equal but
   the widths; never-narrowing and the jump bar on every body after.
A7 Q281's 39 rivers (q281.list): fast ring against the kernel's buffer of the same chain, before and after, places
   over 5 m (own adaptation of gaps.mts on the bodies my own bundles derive).
A8 refusal census (J264): A5's and A6's refusal counts, before -> after, never rising.

## B. Gates
install --frozen-lockfile, build, lint (probe-red quoted); scan tests of packages/site/test at PLAT_FUZZ_RUNS=1000;
NEAR full strength = packages/site/test/hydro (6 files); RELATED@1000 over strategy.ts params.ts index.ts in chunks of
12 under one recorded seed; landed:verify -- flow-7 --item M0-e-02; corepack pnpm scan (if summaries/M0-k-07.json).

## C. Checklist
the record's paths under owns / appends, hashes = tree; the index's export lines unchanged; C-0556 (refines C-0173 (7),
the shift's before / after, the refusal counts); L-0939; notes section 'Hardening round S6'; the seam reported
(water/mouths.test.ts 48 -> 49: cause confirmed by running it on mB and m1); cross-runs: widths.test.ts on the base's
sources (red), the base's hydro tests on the round's sources (green).
