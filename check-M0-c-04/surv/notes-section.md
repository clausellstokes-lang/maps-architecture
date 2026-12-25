
## Closing check of hardening round S10 (lane `check/M0-c-04-close-s10`, 2026-12-25)

Verdict FAIL BY A MISSING TEST ALONE (`checks/M0-c-04-s10.md`): the source of the four lines and of the loan is right, the gates are
green, the census did not rise; one mutant of the checker's own on a stated promise of LINE 2 lives through NEAR (N-99). By the session's
order for this chain (J890) no further round is run for it: the test's text stands below, ready to be laid. Every other row is a note
with its handling. The lane's evidence is in the verdict file's tables; its scratch (`/home/user/maps-scratch/waves/check-M0-c-04/`:
`near/`, `mut/`, `switch/`, `census-third/`, `census-own/`, `surv/`, `findings.md`) is not under `plat/`.

99. **N-99 THE MISSING TEST (LINE 2): a road that parts out in the open is laid again by `calmCourse`, and no test of NEAR holds it.**
    The line: 'FOR EVERY STAGE the course, in its inner and its outer part, is then passed through M0-c-01 S10 LINE 2's function'.
    The source does so (`mainRoads.ts`, `forked`: `atEdge(calmed(atEdge(course, 1), outside, -1, -1), 1)`). The checker's mutant
    `L2s-forked-not-calmed` (`atEdge(course, 1)` alone) is green in every file of NEAR: `later-fork`, `growth`, `later-roads`, `ribbon`,
    `later-towns` whole, the five bars and the eighteen other files (the same seven reds as the tree, no other). It is no equivalent:
    of 12 relief-3000 towns of CITY 10 have other last roads with it (seed 2: `way:77` 1 080 m for 1 120, `way:78` 931 m for 1 050;
    seed 21 with drawn rings: `way:74` 749 m for 1 767), 19 relief-60, river and flat towns none; under counters `calmCourse` changes
    1 of 468 such courses on the bars' 100 towns and 22 of 354 in the other files. The one test of the kind, 'relief-3000 CITY 1,
    the second wall's first road', is a walled stage's. **The text, for `test/growth/s5ab/later-fork.test.ts`** (the import of
    `../../../src/index.js` gains `traceStep`; the case goes last into 'a later road that doubles back is laid again, its gate kept';
    run by the checker in a mirror: red on the mutant at its first `expect`, green on the tree):

    ```ts
      it('relief-3000 CITY 2, the last stage: a road that parts out in the open is laid again too, whole, and comes less near itself', { timeout: 300_000 }, () => {
        const [laid, first] = [true, false].map((on) => {
          const state = deriveToS5(RELIEF_3000, 2, 'default');
          const stream = mainRoadStream(state.slice);
          for (const r of [mainRoadsStep(state, 2, stream), traceStep(state, 2)]) expect(r.ok).toBe(true);
          // The second wall stands as the town has it; the switch is thrown for the last stage's roads alone.
          calm.on = on;
          calm.asked = [];
          const m = mainRoadsStep(state, 3, stream);
          if (!m.ok) throw new Error(`later-fork.test: ${m.code} ${m.detail}`);
          const near = state.slice.site.tables.table('ways').num('primary', 'separationM') * 100;
          const forked = m.value.roads.filter((r) => r.forked);
          // Each course was handed to `calmCourse` from its first node on, no neighbour held at either end.
          for (const r of forked) expect(calm.asked.some((q) => q.after === -1 && q.nodes[0] === r.nodes[0])).toBe(true);
          const bends = forked.map((r) => bendsOf(r.nodes.map((v) => state.slice.lattice.points[v]), near));
          return { forked, measure: bends.reduce((s, b) => s + b.nearCm + 10_000 * b.turnBacks, 0) };
        });
        expect(laid.forked.length).toBeGreaterThan(0);
        expect(laid.forked.map((r) => r.nodes)).not.toEqual(first.forked.map((r) => r.nodes));
        expect(laid.measure).toBeLessThan(first.measure);
      });
    ```
    Handling: the session lays it with the chain's last tree (J890); no round S17 for it.
100. **N-100 hardening (M4): what `courses` asks of a forked road's line (`meets`: `nowhere`) has no test of its own.** The checker's
    mutant `L2n-forked-may-cross` (a forked road allowed one meeting, as a road by its pick is) lives through NEAR. Read as an
    equivalent on every line but a graze: a forked line starts and ends outside a closed outline, so it meets it an even number of
    times, and two meetings are refused by both; one meeting needs a touch at a single point, or a corner cut by less than 1 cm
    (`boundaryCrossings` counts two meetings within 1 cm once). Under counters no forked candidate of NEAR's towns meets its edge at
    all (0 of 470 on the bars, 0 of 345 elsewhere); `guards.test.ts` holds `roadFault` with `nowhere` on a line of one meeting, and
    `checks.ts` would say so of any forked road that met its edge. Suggested: a made town whose forked course grazes the edge at a
    vertex, or `meets` as a file export with three cases.
101. **N-101 an equivalent: `L2u-side-streets-start`** (the filter `main.has` dropped from the fork starts' map). A side street's vertex
    has no distance in `beyondEdge`, which reads the main ways alone, so it is no start with or without the filter; the map held no
    side street on any of 212 calls of NEAR (a side street stands inside its stage's edge or within the wall's clearance). Only the
    price beside such a vertex could differ. No test needed.
102. **N-102 hardening (M4), test helper: `checks.ts` calls a town without any wall wrong.** `(b.ribbon === true) === st.walled` says
    a fault of an unwalled stage that is no ribbon; the bars and `growth` run walled towns alone. Suggested: `b.ribbon === true` exactly
    where the stage is unwalled and a wall stands before it (`ribbon.test.ts` holds the wall-less case by hand).
103. **N-103 hardening (M4), test helper: the eased clause of `checks.ts` on a course's end lets more through than `toEdge` gives**
    (the session's question on its FORM). It holds: no rim node before the end, the end within two spacings of the frame and 1.5 km
    of the rim node at its bearing. `toEdge` ends a course at its first rim node, or at the FIRST node of a closing run of more than
    eight nodes beside the frame; the clause lets a course stop anywhere along such a run. The sharper clause:

    ```ts
      const beside = (i: number): boolean => { const q = lattice.points[i]; return Math.min(q.x - minX, maxX - q.x, q.y - minY, maxY - q.y) <= 2 * lattice.spacingCm; };
      const firstRim = r.nodes.findIndex((i) => lattice.rim[i] === 1);
      const atFirstRim = firstRim === r.nodes.length - 1;
      const atRunStart = firstRim === -1 && beside(rimEnd) && r.nodes.length >= 2 && !beside(r.nodes[r.nodes.length - 2]);
      const cut = (atFirstRim || atRunStart) && Math.hypot(endAt.x - lattice.points[atBearing].x, endAt.y - lattice.points[atBearing].y) <= 150_000;
    ```
    Not run by the checker (it edits no file of the item): to be tried on the bars before it is laid.
104. **N-104 KI, for the session: a later road ends short of the map's edge where water lies before it.** Relief-60 at the test size,
    seed 11, `way:6` of the second wall ends 9.01 m inside the frame at its rim node: both ends `frameEnds` offers meet the water
    face, and `mainRoads.ts` drops them as `backbone/stage.ts` does for S4's roads (the line: 'by the functions S4 ends its own roads
    with'). One road of 130 towns. S4 picks a rim node whose last metres are dry where it can (`rimByGround`); S5b's search does
    not. Suggested (M4): the same preference in S5b, or the case named in `checks.ts`.
105. **N-105 for the session: the reds this round leaves, read again.** NEAR at full strength (seed 932209890): seven, each in the
    base's list title for title; two with other values (`held` relief-60 156: 601.7 m for 602.4; `later-course` relief-3000 11: the
    course is refused for another reason, the base laid it). `later-towns`, the 240 ha town at seed 1, is the base's own broken
    promise (N-81's kind) and no doing of this round. `s5cd/seeds` 2, 3 and 6 count the draws of the growth stage's streams (59, 48,
    59): LINE 3 alone raises them (all lines off: 27, 2, 21, the base's). `s5cd/city` seed 2 at 400 ha and `s5cd/prune` seed 2 are
    cuts 0.04 to 0.52 cm and 4.55 cm off the ribbon's edge. On seven towns of the city test's own measure no street point stands
    more than 17.9 cm outside its stage as landed, 17.4 cm with the four lines off: under §3.6's 26 cm on both, so no street runs
    outside its stage that did not; M0-c-05's tests, which allow 2 cm, take it over.
106. **N-106 for the session: the roads left out on the towns that fill their frame.** Flat on 240 ha: 11 `unserved` on the base, 17
    with this round (N-93 names it); typed, no refusal. The refusal census itself: 3 before, 3 after, the same three towns.
