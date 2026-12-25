// Q173's four seeds, read from the growth stage's side (M0-c-04 hardening rounds S6 and S7; Q173 with Q187 (a); N-54,
// N-58): relief-60 seed 118 and relief-3000 seeds 32, 81 and 188 at CITY, each in the default and the coarse
// configuration. On all eight runs the boundary S5a hands the stage-2 trace is clean — simple, touching itself nowhere at
// the attraction distance, holding stage 1's wall, each gate squared to its way — and that is THIS item's share, pinned
// here as (i).
// WHAT MOVED, AND WHY: round S6 pinned beside it, on two of the seeds, the refusal the trace then made verbatim
// (`E_INVARIANT (wall, enceinte:2) branches: …` on 118 and 81, `E_INVARIANT trace: gate gate:7 | gate:9 is not on the
// committed trace at its point …` on 32 and 188). The refusals were the enceinte's: its pull closed the line into a V of
// 12 – 43 degrees at a pinned gate and the insertion routed both legs through the way's vertex 55 – 91 cm beside it. M0-c-02's
// round S7 (C-0505) holds each gate's floor in the pull, the smoothing and the simplify, so the same boundary's trace now
// COMMITS: a declared move of this file's pins (ii), widened to the four seeds in both configurations. The angle at the
// gates and the one closed wall chain are that item's pins (test/enceinte/q173sites.test.ts), not repeated here; (ii)
// reads what this item asks of the trace: every gate of the boundary it handed — one per crossing, S5b's picks among
// them — stands on the committed trace at its point, on its way. SINCE ROUND S9 the wall is the line its course lays about
// that boundary: a gate stands where that line crosses its road, at most 120 m (three bands) from where the road crosses the
// boundary, and is measured to the line.
// Each case runs the base registration through S4, S5's growth start, stage 2's S5a / S5b (`mainRoadsStep`) and its trace
// (`traceStep`). THE COST (named): eight derivations through stage 2's trace, 0.7 – 3 min each at one worker on the cloud
// machine, about 18 min in all. At full strength (PLAT_FUZZ_RUNS unset: NEAR and the PR size) all eight run, by cell where
// a run is to stay short (-t 'relief-3000 coarse seed 81 '); at reduced strength (RELATED) the two round S6 pinned, one
// per message: relief-60 default 118 and relief-3000 default 32.
import { describe, expect, it } from 'vitest';
import { boundaryCrossings, defectOf, mainRoadsStep, mainRoadStream, traceStep, wayLines, type BaseBlueprint } from '../../../src/index.js';
import { selfTouches } from '../../../src/enceinte/plane.js';
import { deriveToS5, insideOf, RELIEF_3000, RELIEF_60 } from './sitefix.js';
import { GROUND, roleEdges, verticesWith } from './support.js';

type XY = { x: number; y: number };
const at = (q: XY): string => `${String(q.x)},${String(q.y)}`;

const FULL = process.env.PLAT_FUZZ_RUNS === undefined;

const BRANCHES = 'E_INVARIANT (wall, enceinte:2) branches';
const RUNS: readonly [string, BaseBlueprint, number, string][] = [
  ['relief-60', RELIEF_60, 118, BRANCHES],
  ['relief-3000', RELIEF_3000, 32, 'E_INVARIANT trace: gate gate:7 is not on the committed trace'],
  ['relief-3000', RELIEF_3000, 81, BRANCHES],
  ['relief-3000', RELIEF_3000, 188, 'E_INVARIANT trace: gate gate:9 is not on the committed trace'],
];

describe('Q173: the boundary S5a hands the stage-2 trace is clean, and the trace commits with every gate of it at its point', () => {
  for (const config of ['default', 'coarse'] as const) {
    for (const [name, bp, seed, was] of RUNS) {
      const always = config === 'default' && (seed === 118 || seed === 32);
      it.runIf(FULL || always)(`${name} ${config} seed ${String(seed)} (was ${was}): the boundary handed clean, the trace committed, every gate of it on the trace at its point`, { timeout: 900_000 }, () => {
        const state = deriveToS5(bp, seed, config);
        const wall1 = state.stages[0].wall ?? [];
        const m = mainRoadsStep(state, 2, mainRoadStream(state.slice));
        expect(m.ok ? 'ok' : `${m.code} ${m.detail}`).toBe('ok');
        if (!m.ok || m.value.boundary === null) throw new Error('q173.test: stage 2 has no boundary');
        const outline = m.value.boundary.set.outline;
        // (i) The item's share: the stage's boundary (the outline the trace's input is made from) simple, touching itself
        // nowhere at the attraction distance, holding stage 1's wall (no point outside, no crossing: the trace's own
        // `defectOf` with that wall as its core).
        expect(outline.length).toBeGreaterThan(3);
        expect(selfTouches(outline)).toBe(false);
        expect(wall1.length).toBeGreaterThan(3);
        expect(wall1.filter((p) => !insideOf(outline, p))).toEqual([]);
        expect(defectOf(outline, [wall1])).toBeNull();
        // The gates that boundary asks for, read before the trace: one per crossing of a standing way with it, S5b's roads
        // among them at their destinations.
        const asked = boundaryCrossings(outline, wayLines(state.kernel, state.ways.map((w) => w.id), GROUND), state.slice.site.centre);
        const first = state.nextGateOrdinal;
        expect(asked.length).toBeGreaterThan(0);

        // (ii) The trace commits, every gate asked for on the committed trace at its point, on its way.
        const t = traceStep(state, 2);
        expect(t.ok ? 'ok' : `${t.code} ${t.detail}`).toBe('ok');
        if (!t.ok) return;
        // The ring the strategy was handed — the course's line, its gates' vertices in it — as clean, and laid.
        expect(t.value.trace?.traced.report.course).toMatchObject({ laid: true, why: null });
        const handed = t.value.trace?.boundary ?? [];
        expect(handed.length).toBeGreaterThan(3);
        expect(selfTouches(handed)).toBe(false);
        expect(defectOf(handed, [wall1])).toBeNull();
        const plat = state.kernel.plat(GROUND);
        const waysNow = roleEdges(plat, 'way');
        const onWall = new Set((roleEdges(plat, 'wall').get('enceinte:2') ?? []).flat().map(at));
        const onLine = new Set((t.value.wall ?? []).map(at));
        const placed: { way: string; p: XY }[] = [];
        asked.forEach((c, i) => {
          const id = `gate:${String(first + i)}`;
          expect(t.value.gates.find((g) => g.id === id)?.way, id).toBe(c.way);
          const vs = verticesWith(plat, 'gate', id);
          expect(vs.length, id).toBe(1);
          // On the laid line and its own road, by lattice equality, no farther than a gate may move along it.
          expect(handed.map(at), id).toContain(at(vs[0]));
          expect((waysNow.get(c.way) ?? []).flat().map(at), id).toContain(at(vs[0]));
          expect(Math.hypot(vs[0].x - c.at.x, vs[0].y - c.at.y), `${id} at ${at(vs[0])}, crossing ${at(c.at)}`).toBeLessThanOrEqual(12_000);
          expect(onWall.has(at(vs[0])), `${id} on the committed wall`).toBe(true);
          expect(onLine.has(at(vs[0])), `${id} on the trace's line`).toBe(true);
          placed.push({ way: c.way, p: vs[0] });
        });
        // Every destination S5b picked and served has one of them, on its own road.
        for (const r of m.value.roads) expect(placed.filter((g) => g.way === r.way.id).length, `${r.way.id}'s destination ${at(r.pick.at)}`).toBe(1);
      });
    }
  }
});
