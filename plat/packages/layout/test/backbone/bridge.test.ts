// M0-c-03 (a loan to M0-c-01's round S18, LINE 5; Q339): a gate that stands on the quay of a river, a few metres from its bridge. The
// approach to the deck is read back over the whole road, from the plaza through the gate, and no held stretch of it ends in mid-river: so
// the outward way holds its span, where the part beyond the gate alone, one node long before the deck, always read as too tight.
import { describe, expect, it } from 'vitest';
import type { LatticePoint } from '@plat/kernel';
import { flatFixture, RIVER_BLUEPRINT, ringIsSimple, type Site } from '../../src/index.js';
import { approachUsable, crossingsOf, routeGraph, routeLadder, type LadderOptions } from '../../src/backbone/route.js';
import type { RouteRung } from '../../src/backbone/types.js';
import { derived } from '../siting/support.js';
import { handBuildRiver, P, riverRing, runSite, type Run } from './support.js';

const HIGH = 152_000;
const SITE = (w: number): { id: string; a: LatticePoint; b: LatticePoint } => ({ id: 'bridge:0', a: P(15_000, 0), b: P(15_000 + w, 0) });
/** A town of 100 ha with one wall, a river `w` wide 150 m east of its centre and a deck due east: the wall stops at the river, its gate on the quay. */
function onQuay(seed: number, w: number): { site: Site; run: Run } {
  const ring = riverRing(15_000, 15_000 + w, -HIGH, HIGH);
  const site = flatFixture(seed, { frameAreaHa: 900, walledHa: 100, rings: { walls: 1, riverLimitM: 20 }, water: { faces: [ring], decks: [SITE(w)] } });
  return { site, run: runSite(site, { prepare: (k) => handBuildRiver(k, ring, [SITE(w)]) }) };
}

describe('a gate on the quay and its bridge (c-01 S18; Q339)', { timeout: 120_000 }, () => {
  for (const [seed, w] of [[1, 4_500], [5, 4_500], [1, 11_000], [5, 11_000]] as const) {
    it(`seed ${String(seed)}, a deck of ${String(w / 100)} m: the outward way holds the span, the bridge is built, no part is given up`, () => {
      const { run } = onQuay(seed, w);
      const { slice, s4 } = run;
      expect(slice.report.river?.gates?.bridge).toBe('bridge:0');
      const gate = slice.gates.find((g) => g.ordinal === 0);
      expect(gate).toBeDefined();
      expect((gate?.at.x ?? 0) > 11_000 && (gate?.at.x ?? 0) < 14_000).toBe(true);
      expect(s4.report.unserved).toEqual([]);
      expect(s4.report.rungs).toEqual([]);
      const out = s4.routes.find((r) => r.id === 'gate:0/out');
      expect(out?.spans.map((x) => x.bridge)).toEqual(['bridge:0']);
      const at = out?.spans[0].at ?? -1;
      expect([out?.points[at].at, out?.points[at + 1].at]).toEqual([SITE(w).a, SITE(w).b]);
      expect(out?.points.at(-1)?.pin).toBe('frame');
      expect(s4.bridges[0].state).toBe('built');
      expect(ringIsSimple(run.commit.traced.line)).toBe(true);
    });
  }

  it('the approach is that of the whole road: a part that begins a node before the deck is refused alone, and taken with the road that leads to it', () => {
    const { run } = onQuay(5, 4_500);
    const { lattice, routes, gates } = run.slice;
    const rg = routeGraph(lattice);
    const road = routes.find((r) => r.ordinal === 0)?.nodes ?? [];
    const [over] = crossingsOf(rg, road);
    const opts: LadderOptions = { class: 'through', radiusCm: () => 6_000, searchBandCm: 40_000, route: 'gate:0/out' };
    const lay = (from: number, lead?: readonly number[]): RouteRung[] => {
      const rungs: RouteRung[] = [];
      const part = road.slice(from);
      const r = routeLadder(rg, [part[0]], [part[part.length - 1]], { ...opts, ...(lead === undefined ? {} : { lead }) }, rungs, { n: 0 }, part);
      expect(r.ok).toBe(true);
      return rungs;
    };
    expect(approachUsable(rg, road, over, 6_000)).toBe(true);
    expect(lay(over.before).some((r) => r.rung === 'another_site')).toBe(true);
    expect(lay(over.before, road.slice(0, over.before))).toEqual([]);
    // The road read without the last nodes before the part, its gate's own, would come to the deck from the wrong side.
    expect(gates.find((g) => g.ordinal === 0)?.routeIndex).toBeLessThan(over.before + 1);
  });

  it('a road that comes to the deck along the quay, at a right angle to it, is refused with the whole road too', () => {
    const { run } = onQuay(5, 4_500);
    const { lattice, routes } = run.slice;
    const rg = routeGraph(lattice);
    const road = routes.find((r) => r.ordinal === 0)?.nodes ?? [];
    const [over] = crossingsOf(rg, road);
    // 300 m up the quay from the dry node before the deck, node by node.
    const lead: number[] = [];
    let v = road[over.before];
    for (let k = 0; k < 12; k += 1) {
      const next = [0, 1, 2, 3, 4, 5].map((d) => lattice.adjacency[6 * v + d]).filter((u) => u !== -1 && lattice.water[u] === 0 && lattice.points[u].x < 15_000);
      v = next.reduce((a, b) => (lattice.points[b].y > lattice.points[a].y ? b : a));
      lead.unshift(v);
    }
    const nodes = [...lead, ...road.slice(over.before)];
    const [c] = crossingsOf(rg, nodes);
    expect(c.before).toBe(lead.length);
    expect(approachUsable(rg, nodes, c, 6_000)).toBe(false);
    const rungs: RouteRung[] = [];
    routeLadder(rg, [road[over.before]], [road[road.length - 1]], { class: 'through', radiusCm: () => 6_000, searchBandCm: 40_000, route: 'gate:0/out', lead }, rungs, { n: 0 }, road.slice(over.before));
    expect(rungs[0]).toMatchObject({ rung: 'another_site', from: 'bridge:0' });
  });

  it('river CITY 1 to 10 in M0\'s own place: every part of every road is committed, as before this reading', { timeout: 300_000 }, () => {
    for (let seed = 1; seed <= 10; seed += 1) {
      const { slice, s4 } = derived(RIVER_BLUEPRINT, seed, { s4: true });
      expect(s4?.report.unserved, String(seed)).toEqual([]);
      expect(s4?.routes, String(seed)).toHaveLength(2 * (slice?.gates.length ?? 0));
    }
  });

  it('a gate the wall\'s course has slid onto the lattice edge the deck begins on: the road goes from the gate to the deck\'s end and over', () => {
    // River CITY 25 with its centre 60 m or so from the bank: the wall stands 15 m from it, the last dry node of the bridge's road inside the wall.
    const { slice, s4 } = derived(RIVER_BLUEPRINT, 25, { s4: true, site: (site) => ({ ...site, centre: P(-136_677, 48_538), land: { ...site.land, riverLimitM: 15 } }) });
    if (slice === undefined || s4 === undefined) throw new Error('no town');
    const road = slice.routes.find((r) => r.ordinal === 0);
    const gate = slice.gates.find((g) => g.ordinal === 0);
    const [over] = crossingsOf(routeGraph(slice.lattice), road?.nodes ?? []);
    expect(over.before).toBe(gate?.routeIndex);
    expect(s4.report.unserved).toEqual([]);
    const out = s4.routes.find((r) => r.id === 'gate:0/out');
    expect(out?.spans).toEqual([{ at: 1, bridge: over.deck.id }]);
    expect(out?.points.slice(0, 3).map((p) => p.at)).toEqual([gate?.at, over.entry, over.exit]);
    expect(out?.points[3].at).toEqual(slice.lattice.points[(road?.nodes ?? [])[over.after]]);
  });
});
