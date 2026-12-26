// The named towns of M0-c-04 S17 (§4.4 S5b; Q369, Q361, Q300, Q330), each derived through S5 of the base registration as it is shipped,
// its rings drawn: what a town's later main roads keep, and the digests of those that do not move from the base (260b53dd). 8 to 30 s a town.
import { expect, it } from 'vitest';
import { FLAT_BLUEPRINT, RIVER_BLUEPRINT, type BaseBlueprint, type GrowthStage, type GrowthState } from '../../../src/index.js';
import { angleAtEnd, beyondGate, off, roadsDigest, runM, sampled, stoodBefore } from './beside.js';
import { deriveThroughS5, RELIEF_3000, RELIEF_60 } from './sitefix.js';
import { GROUND, insideRing, ringDist, verticesWith } from './support.js';
import { throughS6 } from './towns.js';

export const FIXTURES = { flat: FLAT_BLUEPRINT, river: RIVER_BLUEPRINT, 'relief-60': RELIEF_60, 'relief-3000': RELIEF_3000 } as const satisfies Record<string, BaseBlueprint>;

export interface Kept {
  /** The digest of its later roads, all stages: the base's own. */
  readonly same?: string;
  /** The digest of its later roads, all stages, as this round laid them. */
  readonly whole?: string;
  /** The digest of its second wall's roads as this round laid them. */
  readonly second?: string;
  /** No later road runs beside main roads that stood for more than 400 m: of every stage, or of the walled ones alone. */
  readonly clear?: 'all' | 'walled';
  /** How many roads of the second wall end on another; at least so many where it is an array's one number. */
  readonly ends?: number | readonly [number];
  /** The second wall's own gates: every pick served, none short. */
  readonly gates?: number;
  /** The last stage's roads. */
  readonly last?: number;
  /** The most metres of the later walled roads within 45 m outside their own wall, farther than 80 m from its gates. */
  readonly footM?: number;
  /** Through S6: none refused. */
  readonly six?: true;
}

const mainGates = (g: GrowthState, st: GrowthStage): { x: number; y: number }[] => st.gates.filter((q) => q.kind === 'main').flatMap((q) => verticesWith(g.kernel.plat(GROUND), 'gate', q.id));

/** One named town, its own test. */
export function town(name: keyof typeof FIXTURES, seed: number, what: string, kept: Kept): void {
  it(`${name} CITY ${String(seed)}: ${what}`, { timeout: 300_000 }, () => {
    const bp: BaseBlueprint = { ...FIXTURES[name], rings: 'drawn' };
    let growth: GrowthState | undefined;
    if (kept.six === true) {
      const t = throughS6(bp, seed);
      expect(t.refused).toEqual([]);
      growth = t.state;
    } else {
      const r = deriveThroughS5(bp, seed, 'default');
      expect(r.bugs).toEqual([]);
      growth = r.growth;
    }
    if (growth === undefined) throw new Error('beside-towns: no growth state');
    const g = growth;
    const later = g.stages.slice(1);
    const second = later[0];
    // What every town keeps: no two later roads of a stage share a vertex, starts and ends together; a road that ends on another meets it at 30 degrees or more, 60 m or more from its edge and 100 m from its stage's gates.
    for (const st of later) {
      const places = st.roads.flatMap((r) => [r.points[0], ...(r.to === undefined ? [] : [r.to.at])]).map((p) => `${String(p.x)},${String(p.y)}`);
      expect(new Set(places).size).toBe(places.length);
      for (const r of st.roads) {
        if (r.to === undefined) continue;
        expect(r.forked).toBe(false);
        expect(angleAtEnd(r, stoodBefore(g, st, r))).toBeGreaterThanOrEqual(30);
        // Asked of the outline before the roads: a re-drawn place turns it about itself by a hand's breadth or two afterwards.
        expect(ringDist(r.to.at, st.boundary?.set.outline ?? [])).toBeGreaterThanOrEqual(5_900);
        const at = r.to.at;
        expect(Math.min(...[...st.crossings, ...st.roads.slice(0, st.roads.indexOf(r) + 1).map((x) => x.pick)].map((c) => off(c.at, at)))).toBeGreaterThan(9_990);
      }
    }
    if (kept.same !== undefined) expect(roadsDigest(g)).toBe(kept.same);
    if (kept.whole !== undefined) expect(roadsDigest(g)).toBe(kept.whole);
    if (kept.second !== undefined) expect(roadsDigest({ ...g, stages: g.stages.slice(0, 2) })).toBe(kept.second);
    if (kept.clear !== undefined) for (const st of later) if (st.walled || kept.clear === 'all') for (const r of st.roads) expect(runM(r, stoodBefore(g, st, r)), r.way.id).toBeLessThanOrEqual(410);
    const ends = second.roads.filter((r) => r.to !== undefined).length;
    if (typeof kept.ends === 'number') expect(ends).toBe(kept.ends);
    else if (kept.ends !== undefined) expect(ends).toBeGreaterThanOrEqual(kept.ends[0]);
    if (kept.gates !== undefined) {
      expect([second.walled, second.unserved, second.short]).toEqual([true, [], 0]);
      expect(second.crossings.length + second.roads.length).toBe(kept.gates);
      const gates = mainGates(g, second);
      for (const r of second.roads) expect(Math.min(...gates.map((q) => off(q, r.pick.at))), r.way.id).toBeLessThan(5_000);
    }
    const last = later[later.length - 1];
    if (kept.last !== undefined) expect([last.unserved, last.roads.length]).toEqual([[], kept.last]);
    if (kept.footM !== undefined) {
      let cm = 0;
      for (const st of later) {
        const { wall } = st;
        if (wall === null) continue;
        const gates = g.stages.flatMap((s) => mainGates(g, s));
        for (const r of st.roads) for (const s of sampled(beyondGate(r))) if (ringDist(s.at, wall) < 4_500 && !insideRing(wall, s.at) && gates.every((q) => off(q, s.at) > 8_000)) cm += s.cm;
      }
      expect(cm / 100).toBeLessThanOrEqual(kept.footM);
    }
  });
}
