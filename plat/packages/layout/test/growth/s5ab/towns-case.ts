// What every town of a family keeps of the four lines of M0-c-04's hardening round S15, ten towns a family (towns-flat, -river and
// -relief-60.test.ts): its earlier stages as they are without the lines, the land outside shared by the rule, the rows along the wall
// and the loose clusters where they may stand, and all of it in districts.
import { describe, expect, it } from 'vitest';
import type { BaseBlueprint } from '../../../src/index.js';
import { faceLine } from '../../../src/growth/wallside.js';
import { districtsInside, earlierApart, grownLast, lastEdge, lastWall, lineDist, ownerAt, shared, stepped, throughS5, throughS6, wallGates } from './towns.js';
import { area, EVEN_SHARES, insideRing, ringDist, roleEdges } from './support.js';

const HA = 100_000_000;
/** A new end or junction on an old road is laid on the lattice, and the road's line with it: a centimetre, twice where two fall on one piece. */
const OLD_CM = 2;

/** The towns 1 to 10 of a family; `even`: compared with the same town's land shared evenly too. */
export function familyOf(name: string, bp: BaseBlueprint, even: boolean): void {
  describe(`${name} CITY 1 to 10, their walls drawn, S1 to S6`, () => {
    let clusters = 0;
    let rows = 0;
    let gone = 0;
    const part: number[] = [];
    for (let seed = 1; seed <= 10; seed += 1) {
      it(`${name} ${String(seed)}`, { timeout: 300_000 }, () => {
        const t = throughS6({ ...bp, rings: 'drawn' }, seed);
        const { state } = t;
        expect(t.refused).toEqual([]);
        expect(t.warnings).toEqual({});
        const b = lastEdge(state);
        const cell = state.slice.lattice.cellAreaCm2;
        const wall = lastWall(state);
        const gates = wallGates(state);
        const out = shared(state);
        const asked = b.askedCm2 - b.enclosureCm2;

        // The earlier stages are those of the same town with neither rows nor clusters, and with its land shared evenly.
        const plain = throughS5({ ...bp, rings: 'drawn' }, seed, { lotsChance: [0, 0], looseCount: [0, 0] });
        expect(earlierApart(state, plain, OLD_CM)).toEqual([]);
        expect(['lanes', 'loose', 'looseCm2'].filter((x) => x in lastEdge(plain))).toEqual([]);
        if (even) expect(earlierApart(state, throughS5({ ...bp, rings: 'drawn' }, seed, EVEN_SHARES), OLD_CM)).toEqual([]);
        // The ranks, the weights and the bare gates are the same, and no gate with a weight is bare.
        expect(out.roads.map((r) => [r.place, r.weight, r.reachCm])).toEqual(shared(plain).roads.map((r) => [r.place, r.weight, r.reachCm]));
        for (const r of out.roads) expect(r.landHa > 0, `road ${String(r.place)}`).toBe(r.weight > 0);
        for (const r of out.roads) expect(r.farthestCm).toBeLessThanOrEqual(r.reachCm);

        // The land: what was asked, to a cell, with the clusters' in it; one a later road took away is lost.
        const lost = out.clusters.clusters.filter((c) => c.left !== null);
        gone += lost.length;
        const lostCm2 = lost.reduce((s, c) => s + c.landCm2, 0);
        expect(b.capped).toBe(false);
        expect(Math.abs(b.addedCm2 + (b.looseCm2 ?? 0) + lostCm2 - asked)).toBeLessThanOrEqual(cell);

        // The rows: every lane laid, along the edge's inside, at most their share, half the free face of the wall bare; no house farther out.
        const laid = out.rows.rows.filter((r) => r.dropped === null);
        rows += laid.length;
        const given = grownLast(state).given ?? [];
        expect(given.filter((g) => g.code !== null)).toEqual([]);
        expect(given.length).toBe((b.lanes ?? []).length);
        const lanes = (b.lanes ?? []).filter((l) => l.kind === 'row');
        expect(lanes.length).toBe(laid.length);
        // Each runs at the edge of the wall's clear ground, 15 m from its middle, half its own 3 m and a hand's breadth beyond; at an
        // outward corner of the wall a little farther.
        for (const l of lanes) expect(Math.abs(ringDist(l.line[l.line.length - 1], wall) - 1_660)).toBeLessThan(40);
        for (const l of lanes) for (const p of stepped(l.line, false, 500)) if (!insideRing(b.set.outline, p)) expect(ringDist(p, b.set.outline)).toBeLessThanOrEqual(state.slice.lattice.spacingCm);
        const rowLand = laid.reduce((s, r) => s + r.landCm2, 0);
        expect(rowLand).toBeLessThanOrEqual(0.08 * asked);
        const face = stepped(faceLine(wall, 1_660 + 1_500), true, 1_000);
        const free = face.filter((p) => !insideRing(lastEdge(plain).set.outline, p)).length;
        expect(laid.reduce((s, r) => s + r.lengthCm / 1_000, 0)).toBeLessThanOrEqual(0.5 * free);
        const farthest = (ring: readonly { x: number; y: number }[]): number => Math.max(...ring.filter((p) => !insideRing(wall, p)).map((p) => Math.min(...gates.map((g) => Math.hypot(p.x - g.x, p.y - g.y)))));
        expect(farthest(b.set.outline)).toBeLessThanOrEqual(farthest(lastEdge(plain).set.outline) + 1_000);

        // The clusters: two to eight asked, at most their share; no house farther than 1 500 m from a gate.
        const loose = b.loose ?? [];
        clusters += loose.length;
        part.push((b.looseCm2 ?? 0) / asked);
        expect(out.clusters.wanted).toBe(Math.max(2, Math.min(8, Math.round(asked / HA / 13.5))));
        expect(out.clusters.clusters.length).toBeLessThanOrEqual(out.clusters.wanted);
        expect(loose.reduce((s, r) => s + area(r), 0)).toBeCloseTo(b.looseCm2 ?? 0, 0);
        expect((b.looseCm2 ?? 0) / asked).toBeLessThanOrEqual(0.15);
        for (const r of loose) expect(farthest(r)).toBeLessThanOrEqual(150_000);

        // No street of the stage runs more than 5 m off its land and its lanes.
        const land = [b.set.outline, ...loose];
        const ways = roleEdges(state.kernel.plat(state.key), 'way');
        for (const s of grownLast(state).streets) {
          for (const p of (ways.get(s.way.id) ?? []).flat()) {
            if (land.some((r) => insideRing(r, p))) continue;
            expect(Math.min(...land.map((r) => ringDist(p, r)), ...(b.lanes ?? []).map((l) => lineDist(p, l.line))), s.way.id).toBeLessThanOrEqual(500);
          }
        }

        // S6: the law's number of districts inside the wall, give or take one; the rows' ground beyond the wall's strip is in them.
        expect(Math.abs(districtsInside(t) - t.s6.report.nd)).toBeLessThanOrEqual(1);
        const ids = new Set(t.s6.districts.map((d) => d.id));
        const owner = ownerAt(t.plat);
        const open: string[] = [];
        for (const l of lanes) {
          // Its land's first metres behind the lane, at every 10 m but its two ends.
          const at = stepped(l.line, false, 1_000).slice(2, -2);
          const behind = at.map((p) => {
            const near = stepped(wall, true, 200).reduce((m, q) => (Math.hypot(q.x - p.x, q.y - p.y) < Math.hypot(m.x - p.x, m.y - p.y) ? q : m));
            const d = Math.hypot(p.x - near.x, p.y - near.y);
            return { x: p.x + ((p.x - near.x) / d) * 1_000, y: p.y + ((p.y - near.y) / d) * 1_000 };
          });
          const held = behind.filter((q) => ids.has(owner(q))).length;
          if (held / behind.length < 0.95) open.push(l.way);
        }
        // Flat 9's third row, 65 m long: its ground touches the wall's line for a few metres beside the gate, so that S6 asks 20 m of
        // width of it and not 10, and at 19.5 m the wall's strip takes it (M0-e-04's rule; told in the item's notes).
        expect(open).toEqual(name === 'flat' && seed === 9 ? ['way:19'] : []);
        // So is every cluster's ground, but for the 3.5 m that its ring reaches over a main road to a side with no plots.
        for (const r of loose) {
          const inner = state.slice.lattice.points.filter((p) => insideRing(r, p) && ringDist(p, r) > 500);
          expect(inner.filter((p) => !ids.has(owner(p)))).toEqual([]);
        }
      });
    }

    it('together: rows on most, five or more clusters a town, 0.05 to 0.12 of the land outside at the middle', () => {
      expect(part.length).toBe(10);
      expect(rows).toBeGreaterThanOrEqual(15);
      expect(clusters).toBeGreaterThanOrEqual(50);
      const middle = [...part].sort((a, b) => a - b)[5];
      expect(middle).toBeGreaterThanOrEqual(0.05);
      expect(middle).toBeLessThanOrEqual(0.12);
      // A later main road takes away one here and there: its land is lost.
      expect(gone).toBeGreaterThanOrEqual(1);
      expect(gone).toBeLessThanOrEqual(15);
    });
  });
}
