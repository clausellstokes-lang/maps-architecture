// M0-c-02 hardening round S8, lines 7 and 9 (rows Q244 and Q280; C-0567) — by hand on a 400 m square wall.
// * ONE CORRIDOR A ROAD: stage 1 hands `layStrips` each main road twice, its window at the gate as a stop and its whole
//   route in `corridors`. Along the window the two corridors have one and the same edge, and rounding decided piece by
//   piece whether it counts as outside the other: a strip closed by a straight chord hundreds of metres long, by nothing (a
//   lawful road refused), or with a gap in its boundary, the setback line loose. The route now takes the window's place.
// * THE LINE THAT BOUNDS NOTHING: `StripsLaid.loose` names every run of the enceinte's setback line with one L1 face on
//   both sides, so such a gap is never kept in silence.
import { describe, expect, it } from 'vitest';
import { STAGES, type Kernel, type KernelTx, type LatticePoint, type StageId } from '@plat/kernel';
import type { Enceinte } from '@plat/model';
import type { Row } from '@plat/tables';
import { commitOuterRing, layStrips, type LayStripsOptions, type StripsLaid, type StripStop } from '../../src/index.js';
import { GROUND, kernelFor, P, smallSite } from './support.js';

type Pt = readonly [number, number];
type WayStop = Extract<StripStop, { kind: 'way' }>;

const L1_S5: KernelTx = { key: GROUND, level: 1, ops: [], expect: [], onFail: 'reject', batch: { kind: 'stage', stage: STAGES.S5 as StageId }, stage: STAGES.S5 as StageId, rederivesFrom: STAGES.S5 as StageId, workLimit: 10_000_000 };
const SQUARE: readonly Pt[] = [[-20000, -20000], [20000, -20000], [20000, 20000], [-20000, 20000]];

/** Everything turned by `rad` about the wall's centre. */
const turned = (rad: number) => (p: Pt): LatticePoint => P(Math.round(p[0] * Math.cos(rad) - p[1] * Math.sin(rad)), Math.round(p[0] * Math.sin(rad) + p[1] * Math.cos(rad)));

/** An enceinte whose trace is the ring given, laid as one closed L1 wall chain with no gate on it. */
function wall(k: Kernel, ring: readonly LatticePoint[], id = 'enceinte:1'): Enceinte {
  const r = k.tx(L1_S5, (o) => k.geom.insertChain(o, ring, [{ role: 'wall', entity: id }], 'mandatory', { closed: true }));
  if (!r.ok) throw new Error(`oneroad.test: ${r.code} ${r.detail}`);
  return { id, trace: { role: 'wall', entity: id }, gates: [], stage: 1 } as unknown as Enceinte;
}

function hand(rad = 0): { k: Kernel; e: Enceinte; row: Row; at: (p: Pt) => LatticePoint } {
  const site = smallSite(2);
  const { k } = kernelFor(site);
  expect(commitOuterRing(site, k).ok).toBe(true);
  const at = turned(rad);
  return { k, e: wall(k, SQUARE.map(at)), row: site.tables.table('walls').row('era.default'), at };
}

/** A road through the gate given, 14 m wide, along the points given. */
const road = (at: (p: Pt) => LatticePoint, gate: Pt, pts: readonly Pt[], id = 'gate:0'): WayStop => ({ kind: 'way', gate: id, at: at(gate), path: pts.map(at), halfWidthCm: 700 });

function strips(rad: number, opts: (at: (p: Pt) => LatticePoint) => LayStripsOptions): StripsLaid {
  const h = hand(rad);
  const r = layStrips(h.e, h.row, h.k, opts(h.at));
  if (!r.ok) throw new Error(`oneroad.test: refused: ${r.code} ${r.detail}`);
  return r.value;
}

const WEST: Pt = [-20000, 0];
/** Out of the west gate, then along the wall 12.5 m outside it. */
const TURNS: readonly Pt[] = [[-15000, 0], WEST, [-21250, 0], [-21250, 2500], [-21250, 15000]];
/** Weaving over the glacis line, 15 m out. */
const WEAVES: readonly Pt[] = [[-15000, 0], WEST, [-21250, 0], [-21300, 2500], [-20600, 5000], [-21400, 7500], [-20500, 10000], [-23000, 11000]];
const FAR_WEAVES: readonly Pt[] = [...WEAVES, [-30000, 11000]];

describe('one corridor a road: the whole route in the place of its window (Q244; C-0567)', () => {
  // The window, then the turn: the tree before the round closed a strip by a chord or not at all in each of these.
  for (const [name, rad, pts, window] of [
    ['turns along the wall, its window up to the turn', 0, TURNS, 3],
    ['turns along the wall, all turned by 0.37 rad, its window beyond the turn', 0.37, TURNS, 4],
    ['weaves over the glacis line, a window of four points', 0, WEAVES, 4],
    ['weaves over the glacis line, a window of five', 0, WEAVES, 5],
    ['weaves over the glacis line, all turned by 0.37 rad, a window of five', 0.37, WEAVES, 5],
  ] as const) {
    it(`P2 a road that ${name}: the lines of the whole route given as the stop alone`, () => {
      const twice = strips(rad, (at) => ({ stops: [road(at, WEST, pts.slice(0, window))], corridors: [road(at, WEST, pts)] }));
      const once = strips(rad, (at) => ({ stops: [road(at, WEST, pts)] }));
      expect(twice.lines).toEqual(once.lines);
      expect(twice.faces).toEqual(once.faces);
      expect(twice.loose).toEqual(once.loose);
    }, 60_000);
  }

  it('P3 a road straight out of its gate: its route runs in no strip beyond the window, and the lines are the window\'s', () => {
    const pts: readonly Pt[] = [[-11000, 0], WEST, [-29000, 0], [-60000, 0]];
    const both = strips(0, (at) => ({ stops: [road(at, WEST, pts.slice(0, 3))], corridors: [road(at, WEST, pts)] }));
    const alone = strips(0, (at) => ({ stops: [road(at, WEST, pts.slice(0, 3))] }));
    expect(both).toEqual(alone);
  }, 60_000);

  it('P4 two gates, one road straight, the other along the wall: the route stands for its own gate\'s window, never another\'s', () => {
    const SOUTH: Pt = [0, -20000];
    const straight: readonly Pt[] = [[0, -11000], SOUTH, [0, -29000]];
    const both = strips(0, (at) => ({ stops: [road(at, SOUTH, straight, 'gate:1'), road(at, WEST, TURNS.slice(0, 3))], corridors: [road(at, WEST, TURNS)] }));
    const once = strips(0, (at) => ({ stops: [road(at, SOUTH, straight, 'gate:1'), road(at, WEST, TURNS)] }));
    expect(both.lines).toEqual(once.lines);
    expect(both.faces).toEqual(once.faces);
  }, 60_000);

  // Two gates whose roads join outside the wall and share the rest, 12 to 14 m outside it for 100 m.
  const SOUTHWEST: Pt = [-20000, -6000];
  const SHARED: readonly Pt[] = [[-21300, 2500], [-20900, 5000], [-21400, 7500], [-21300, 10000], [-23000, 11000], [-30000, 11000]];
  const A: readonly Pt[] = [[-15000, 0], WEST, [-21250, 0], ...SHARED];
  const B: readonly Pt[] = [[-15000, -6000], SOUTHWEST, [-21300, -5000], [-21250, 0], ...SHARED];
  const joined = (at: (p: Pt) => LatticePoint): LayStripsOptions => ({
    stops: [road(at, WEST, A.slice(0, 5)), road(at, SOUTHWEST, B.slice(0, 5), 'gate:1')],
    corridors: [road(at, WEST, A), road(at, SOUTHWEST, B, 'gate:1')],
  });
  for (const rad of [0, 0.37, 0.8, 1.2]) {
    it(`P4, P6 two gates on one shared road, turned by ${String(rad)} rad: both sides typed, no line loose`, () => {
      // At 0.37 and 0.8 rad the tree before the round refused it; at 1.2 rad it kept 1 653 m of line loose.
      const s = strips(rad, joined);
      expect(s.faces.inner).toBeGreaterThan(0);
      expect(s.faces.outer).toBeGreaterThan(0);
      expect(s.loose).toEqual([]);
    }, 60_000);
  }
});

describe('the setback line that bounds nothing (`StripsLaid.loose`; Q280; C-0567)', () => {
  /** The strips of the weaving road, each chain in `cut` (the n-th inserted) laid without its last two points. */
  function planted(cut: readonly number[]): { k: Kernel; row: Row; s: StripsLaid } {
    const h = hand();
    let n = 0;
    const k = {
      ...h.k,
      geom: {
        ...h.k.geom,
        insertChain: (...a: Parameters<Kernel['geom']['insertChain']>) => {
          n += 1;
          return cut.includes(n) ? h.k.geom.insertChain(a[0], a[1].slice(0, -2), a[2], a[3], a[4]) : h.k.geom.insertChain(...a);
        },
      },
    } as Kernel;
    const r = layStrips(h.e, h.row, k, { stops: [road(h.at, WEST, FAR_WEAVES)] });
    if (!r.ok) throw new Error(`oneroad.test: refused: ${r.code} ${r.detail}`);
    return { k: h.k, row: h.row, s: r.value };
  }
  const length = (r: StripsLaid['loose'][number]): number => r.edges.reduce((m, [a, b]) => m + Math.hypot(b.x - a.x, b.y - a.y), 0);

  it('G1 a line laid with a gap: one run, more than a kilometre long, its edges joined; laid whole: none', () => {
    expect(planted([]).s.loose).toEqual([]);
    const { loose } = planted([4]).s;
    expect(loose).toHaveLength(1);
    expect(loose[0].lengthCm).toBeGreaterThan(100_000);
    expect(loose[0].edges.length).toBeGreaterThan(3);
    expect(length(loose[0])).toBeCloseTo(loose[0].lengthCm, 6);
  }, 60_000);

  it('G5 two gaps: two runs, the longest first', () => {
    const { loose } = planted([4, 7]).s;
    expect(loose).toHaveLength(2);
    expect(loose[0].lengthCm).toBeGreaterThan(100_000);
    expect(loose[1].lengthCm).toBeLessThan(1000);
  }, 60_000);

  it('G4 a clean wall round one with a gap: its own list is empty', () => {
    const { k, row, s } = planted([4]);
    expect(s.loose).toHaveLength(1);
    const outer = wall(k, SQUARE.map(([x, y]) => P(x * 3, y * 3)), 'enceinte:2');
    const r = layStrips(outer, row, k, { stops: [] });
    expect(r.ok ? 'ok' : r.detail).toBe('ok');
    if (r.ok) expect(r.value.loose).toEqual([]);
  }, 60_000);
});
