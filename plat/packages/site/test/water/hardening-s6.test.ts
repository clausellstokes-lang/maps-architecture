// M0-e-03's hardening round S6, its pins (choices C-1060; checks/M0-e-03-notes.md, 'Hardening round S6'):
// * LINE 1 (Q205, L26): the stage reads the body the kernel refused from the refusal's `refused`, never from its text.
// * LINE 2 (N-s5c-1, N-s5c-2): `provedRings` keeps a hole of 4 m² exactly, and calls a ring a hole by how it was made.
// * LINE 3 (Q289 (b)): a barb of the bank — a short edge at a corner under 60° whose far end lies within the kernel's 26 cm of
//   the corner's other edge — goes in the clean, after the needles.
// * LINE 4 (Q289 (a)): a river along the arena's edge holds its side; the edge step's reach is 37 cm.
// * LINE 5 (Q313, N-s7c-8): a later body keeps its sound parts, never one that would end in dry land and never a stump.
// The water a test states beside a body is written out by hand; what the kernel does with a ring is asked of the kernel.
import { readFileSync } from 'node:fs';
import { err, type Frame, type Kernel, type LatticePoint, type RoleKey, type Ring } from '@plat/kernel';
import { describe, expect, it } from 'vitest';
import { cleanRing, clearRing, isSimple } from '../../src/water/offset.js';
import { edgeRings, mendedRings, mendStep, provedOnEdge, provedRings } from '../../src/water/polygons.js';
import { insideRings, outerRingBatch, reachOf, ringsDist2, runS1, waterFaces, waterPolygons } from '../../src/water/index.js';
import { ground, pt, siteContext, SMALL_ARENA, waterBody } from './support.js';
import { areaM2, FRAME_800, held, pts, REACH_800, riverOn, runOn } from './s7.js';
import { runRivers } from '../../src/hydro/index.js';
import { basin, SMALL, valleyWithCrater } from '../hydro/fixtures.js';
import { terrainFrom } from '../hydro/support.js';

type Pair = [number, number];
const { FRAME, REACH, OPTS } = SMALL_ARENA;

/** The ring as one river's only part, committed by the water batch: the refusal, or null. */
function commit(ring: Ring, seed: LatticePoint): { detail: string; refused?: RoleKey } | null {
  const { kernel } = ground(FRAME);
  if (!outerRingBatch(kernel, 'terrain:ground', REACH, OPTS).ok) throw new Error('the outer ring');
  const b = waterBody('water:river:0', 'river', [seed, pt(seed.x + 100, seed.y)], 100);
  const r = waterFaces([{ body: b, parts: [{ rings: [ring], seeds: [seed] }] }], kernel, { ...OPTS, sites: [], bridgeIds: [] });
  return r.ok ? null : r;
}

/** The four quarter turns, each with its mirror: every one keeps the lattice and a ring's distances. */
const TURNS: ((q: Pair) => Pair)[] = [([x, y]) => [x, y], ([x, y]) => [-y, x], ([x, y]) => [-x, -y], ([x, y]) => [y, -x], ([x, y]) => [-x, y], ([x, y]) => [y, x], ([x, y]) => [x, -y], ([x, y]) => [-y, -x]];
const counterClockwise = (r: LatticePoint[]): LatticePoint[] => (areaM2([r]) < 0 ? r.slice().reverse() : r);

describe('LINE 3 (Q289 (b)): a short edge at a sharp corner is dropped in the clean', () => {
  // town 683's place: the bank out to (0, 0) and back past the vertex (34, 23), 41 cm from the corner and 23 cm off the side
  const barb: Pair[] = [[4000, 0], [0, 0], [34, 23], [-1500, 5000], [6000, 5000]];

  it.each(TURNS.map((t, i) => [i, t] as const))('by hand, turn %i: the proofs pass the ring and the insertion refuses it; cleaned it is one vertex less, the corner, and commits', (_i, turn) => {
    const ring = counterClockwise(pts(barb.map(turn)));
    const [cx, cy] = turn([0, 0]);
    const [sx, sy] = turn([2500, 3000]);
    expect([isSimple(ring), clearRing(ring)]).toEqual([true, true]);
    expect(commit(ring, pt(sx, sy))?.refused).toEqual({ role: 'shore', entity: 'water:river:0', ordinal: 0 });
    const clean = cleanRing(ring) as LatticePoint[];
    expect([...clean].sort((a, b) => a.x - b.x || a.y - b.y)).toEqual(ring.filter((q) => q.x !== cx || q.y !== cy).sort((a, b) => a.x - b.x || a.y - b.y));
    expect(commit(clean, pt(sx, sy))).toBeNull();
  });

  it('by hand: the far vertex 26 cm off the side goes, 27 cm off it stays; a corner over 60° stays though its edge is under 26 cm; a corner on the arena\'s edge or a shore stays', () => {
    const at = (h: number): LatticePoint[] => pts([[4000, 0], [0, 0], [34, h], [-1500, 5000], [6000, 5000]]);
    expect(cleanRing(at(26))).toHaveLength(4);
    expect(cleanRing(at(27))).toEqual(at(27));
    const stub = pts([[4000, 0], [0, 0], [10, 24], [-1500, 5000], [6000, 5000]]);
    expect(cleanRing(stub, (q) => q.x === 10)).toEqual(stub);
    expect(cleanRing(at(23), (q) => q.x === 0 && q.y === 0)).toEqual(at(23));
  });

  it('by hand: the needles go first, so a ring without a barb once they are gone is the ring they leave', () => {
    const ring = pts([[4000, 0], [6, 23], [29, 43], [-14, 11], [-4000, 0], [-4000, 5000], [4000, 5000]]);
    expect(cleanRing(ring)).toEqual(ring.filter((q) => q.x !== 29));
  });

  it('by hand: a barb that goes leaves a needle, and the needle goes too; two barbs of one ring both go', () => {
    const wedge = pts([[4000, 0], [0, 0], [34, 23], [4000, 1500], [9000, 1500], [9000, -3000]]);
    expect(cleanRing(wedge)).toEqual(wedge.filter((q) => q.x >= 4000));
    const two = pts([[4000, -100], [0, 0], [34, 23], [-1500, 5000], [9500, 5000], [7966, 23], [8000, 0]]);
    expect(cleanRing(two)).toEqual(two.filter((q) => q.x % 8000 !== 0));
  });

  it('the slice of relief-3000 `default` 683 as its river ran on M0-e-03 S7\'s tree: the fast ring stands, S1 commits it on the first try', () => {
    const c = (JSON.parse(readFileSync(new URL('./fixtures/s6-barb.json', import.meta.url), 'utf8')) as Record<string, { course: Pair[]; widths: number[] }>)['relief-3000 default 683'];
    const { out, failed } = held(runOn([riverOn(c.course, c.widths)]));
    expect(failed).toEqual([]);
    expect(out.report.fallbacks).toEqual([]);
    expect(out.report.retried).toBe(false);
  });
});

describe('LINE 4 (Q289 (a)): a river along the arena\'s edge holds its side', () => {
  const E = -REACH_800.x;
  it('a river 8 m wide that leaves the west edge by 1.2 m in 200 m: the kernel\'s ring holds the edge on both sides of its inlet', () => {
    const b = riverOn([[E, -20_000], [E + 120, 0], [E + 6000, 20_000], [0, 30_000], [-E, 20_000]], 800);
    const p = waterPolygons([b], REACH_800, { slowOnly: true });
    if (!p.ok) throw new Error(p.detail);
    const ring = p.value.reaches[0].parts[0].rings[0];
    const side = ring.map((q, i): [LatticePoint, LatticePoint] => [q, ring[(i + 1) % ring.length]]).filter(([a, c]) => a.x === E && c.x === E);
    expect(side.some(([a, c]) => Math.min(a.y, c.y) < -20_000 && Math.max(a.y, c.y) > -20_000)).toBe(true);
  });

  it('by hand: the edge step moves a vertex 37 cm off the edge and leaves one 38 cm off it', () => {
    const ring = (g: number): LatticePoint[] => pts([[E + g, 3000], [E, -5000], [-60_000, -5000], [-60_000, 3000]]);
    expect(edgeRings([ring(37)], REACH_800)).toEqual([ring(0)]);
    const far = [ring(38)];
    expect(edgeRings(far, REACH_800)).toBe(far);
    expect('rings' in provedOnEdge(far, REACH_800, [])).toBe(true);
  });
});

/** The façade that refuses water batches: those `applies` picks (by the shores seen and the batch's number), with `planted` as what `tx` returns. */
function planting(applies: (shores: ReadonlySet<string>, n: number) => boolean, planted: { detail: string; refused?: RoleKey }): (k: Kernel) => Kernel {
  return (k) => {
    let shores = new Set<string>();
    let n = 0;
    const geom = { ...k.geom, insertChain: ((o, q, rows, cls, opts) => {
      for (const r of rows) if (r.role === 'shore') shores.add(r.entity);
      return k.geom.insertChain(o, q, rows, cls, opts);
    }) as Kernel['geom']['insertChain'] };
    const tx = ((spec: never, fn?: (o: never) => { ok: boolean }) => {
      if (fn === undefined) return k.tx(spec);
      shores = new Set();
      let hit = false;
      const r = k.tx(spec, ((o: never) => {
        const made = fn(o);
        if (!made.ok || shores.size === 0) return made;
        n += 1;
        hit = applies(shores, n);
        return hit ? err('E_INVARIANT', 'the plant') : made;
      }) as never);
      return hit ? { ok: false, code: 'E_INVARIANT', ...planted } : r;
    }) as unknown as Kernel['tx'];
    return { ...k, geom, tx };
  };
}

describe('LINE 1 (Q205, L26): the stage reads the refused body from the kernel\'s field', () => {
  const river = riverOn([[-80_000, 0], [-20_000, 0], [20_000, 600], [80_000, 0]], 2000);
  const tributary = waterBody('water:tributary:0', 'tributary', [[-3000, 80_000], [-3000, 30_000], [0, 2500]].map(([x, y]) => pt(x, y)), 600, { flowTo: 'water:river:0' });
  const key = (role: RoleKey['role'], entity: string): RoleKey => ({ role, entity, ordinal: 0 });
  const holding = (id: string) => (s: ReadonlySet<string>): boolean => s.has(id);
  const firstTwo = (_s: ReadonlySet<string>, n: number): boolean => n <= 2;

  it('P1: a refusal whose field names the tributary\'s shore, its text naming none: the tributary is left out `refused`, the river commits', () => {
    const { out, failed } = held(runOn([river, tributary], { refuse: planting(holding('water:tributary:0'), { detail: 'planted: this text names no body', refused: key('shore', 'water:tributary:0') }) }));
    expect(failed).toEqual([]);
    expect(out.report.dropped).toEqual([{ id: 'water:tributary:0', reason: 'refused' }]);
    expect(out.water.bodies.map((b) => b.id)).toEqual(['water:river:0']);
    expect(out.report.retried).toBe(false);
  });
  it('P2: the field naming the river: the stage refuses, no further rung', () => {
    const { r, plat } = runOn([river, tributary], { refuse: planting(holding('water:river:0'), { detail: 'planted: this text names no body', refused: key('shore', 'water:river:0') }) });
    expect(r.ok ? 'ok' : [r.code, r.detail]).toEqual(['E_INVARIANT', "S1 water: the river's ring was refused on the kernel's polygons (the fast ring: inserted, refused at commit); no further rung — S1 water: planted: this text names no body"]);
    expect(plat.version).toBe(1);
  });
  it('P3: the field naming the estuary: the river stands whole, no estuary', () => {
    const { out, failed } = held(runOn([river], { mouth: 'estuary', refuse: planting(firstTwo, { detail: 'planted: this text names no body', refused: key('shore', 'water:estuary:0') }) }));
    expect(failed).toEqual([]);
    expect(out.report.dropped).toEqual([{ id: 'water:estuary:0', reason: 'refused' }]);
    expect(out.water.bodies.map((b) => b.id)).toEqual(['water:river:0']);
    expect(out.report.retried).toBe(false);
  });
  it.each([
    ['P4: a text naming the tributary and no field', { detail: '(shore, water:tributary:0) branches (planted)' }, 'none'],
    ['P5: a field of another role', { detail: 'planted', refused: key('bank', 'water:tributary:0') }, 'none'],
    ['P6: a text naming the estuary and no field', { detail: 'water:estuary:0 ring 0.0: arena: the element already carries (shore, water:estuary:0, 0)' }, 'estuary'],
  ] as const)('%s: the stage stops with that text', (_n, planted, mouth) => {
    const { r } = runOn(mouth === 'none' ? [river, tributary] : [river], { mouth, refuse: planting(mouth === 'none' ? holding('water:tributary:0') : firstTwo, planted) });
    expect(r.ok ? 'ok' : [r.code, r.detail]).toEqual(['E_INVARIANT', `S1 water: ${planted.detail}`]);
  });

  it('the kernel\'s own refusals: on the four rings of Q20 the old expression, read off the text, names what the field names', () => {
    const q20 = (JSON.parse(readFileSync(new URL('./fixtures/q20-slow-rings.json', import.meta.url), 'utf8')) as { rings: { frame: Frame; ring: Pair[] }[] }).rings;
    expect(q20).toHaveLength(4);
    for (const q of q20) {
      const ring = pts(q.ring);
      const { kernel } = ground(q.frame);
      const reach = reachOf(q.frame);
      if (!outerRingBatch(kernel, 'terrain:ground', reach, OPTS).ok) throw new Error('the outer ring');
      const seeds: LatticePoint[] = [];
      for (let x = -reach.x; x < reach.x; x += 2000) for (let y = -reach.y; y < reach.y; y += 2000) if (insideRings([ring], pt(x, y)) && ringsDist2([ring], pt(x, y)) >= 10_000) seeds.push(pt(x, y));
      const r = waterFaces([{ body: waterBody('water:river:0', 'river', [pt(0, 0), pt(1000, 0)], 2000), parts: [{ rings: [ring], seeds }] }], kernel, { ...OPTS, sites: [], bridgeIds: [] });
      if (r.ok) throw new Error('committed');
      expect(r.refused).toEqual(key('shore', 'water:river:0'));
      expect(/\(shore, ([^)]+)\)/.exec(r.detail)?.[1]).toBe(r.refused?.entity);
    }
  });
});

describe('LINE 5 (Q313, N-s7c-8): what a later body loses beside an earlier one', () => {
  /** The river from `bearing` with tributaries at the angles given from it, traced on `height`, through S1. */
  function family(height: (x: number, y: number) => number, bearing: number, offs: number[], seed: number, mouth: 'none' | 'estuary' = 'none', coarse = false): ReturnType<typeof held> {
    const terrain = terrainFrom(SMALL, height);
    const ctx = siteContext(seed);
    const at = (d: number): { inflowBearingCdeg: number } => ({ inflowBearingCdeg: ((bearing + d + 360) % 360) * 100 });
    const w = runRivers({ size: SMALL, site: { river: { ...at(0), tributaries: offs.map(at), mouth } } }, terrain, { bodies: [], bridges: [] }, ctx, coarse ? { hydroCoarsen: true } : {});
    if (!w.ok) throw new Error(w.detail);
    const { plat, kernel } = ground(FRAME_800);
    return held({ r: runS1({ terrain, water: w.value.water, kernel, mouth }, ctx), plat });
  }

  it.each(['none', 'estuary'] as const)('Q313: `valleyWithCrater`, river from 270°, tributaries from 0° and 180°, seed 1, mouth %s: the 64 m tributary beside the other\'s exit stands', (mouth) => {
    const { out, failed } = family(valleyWithCrater, 270, [90, -90], 1, mouth);
    expect(failed).toEqual([]);
    expect(out.report.dropped).toEqual([]);
    expect(out.water.bodies.map((b) => b.id)).toContain('water:tributary:1');
  });

  it('`basin`, river from 240°, two tributaries, seed 1: the kernel\'s ring of the second, refused `not simple`, is mended beside the first', () => {
    const { out, failed } = family(basin, 240, [90, -90], 1);
    expect(failed).toEqual([]);
    expect(out.report.dropped).toEqual([]);
    expect(out.report.fallbacks.filter((f) => f.id === 'water:tributary:1').map((f) => f.why)).toEqual(['meets an earlier body', "mended on the kernel's rings: its banks drawn onto the shore they lie beside"]);
  });

  it('`basin`, river from 120°, three tributaries, seed 1: of the third, cut into parts by the others, one part of 719 m² is left out and named; the rest stands', () => {
    const { out, failed } = family(basin, 120, [90, -90, 180], 1);
    expect(failed).toEqual([]);
    expect(out.report.dropped).toEqual([]);
    expect(out.report.fallbacks.filter((f) => f.id === 'water:tributary:2').map((f) => f.why)[1]).toMatch(/, a part of 719 m² at \(-32969, -70512\) left out$/);
  });

  it('`basin`, river from 160°, three tributaries, seed 1: the third ends at another river\'s shore and stands; the piece beyond is named, where its course goes on', () => {
    const { out, failed } = family(basin, 160, [90, -90, 180], 1);
    expect(failed).toEqual([]);
    expect(out.report.dropped).toEqual([]);
    const why = out.report.fallbacks.filter((f) => f.id === 'water:tributary:2').map((f) => f.why)[1];
    expect(why).toContain('a part of 1555 m² at (66861, -72511) left out, where its course goes on');
    expect(why).toMatch(/a part of 1186 m² at \(71310, 19268\) left out$/);
  });

  it('`basin`, coarse, river from 80°, three tributaries, seed 1: the third would end in dry land, no part of it left out: refused by name', () => {
    const { out, failed } = family(basin, 80, [90, -90, 180], 1, 'none', true);
    expect(failed).toEqual([]);
    expect(out.report.dropped).toEqual([{ id: 'water:tributary:2', reason: 'refused' }]);
    expect(out.report.fallbacks.filter((f) => f.id === 'water:tributary:2').map((f) => f.why)).toEqual(["meets an earlier body; the kernel's ring: not clear (rings meet); its sound parts end in dry land"]);
  });

  // a river along y = 0, its water south of it; a later body in parts north of it
  const shore = [pts([[-40_000, -2000], [40_000, -2000], [40_000, 0], [-40_000, 0]])];
  const box = (x: number, w: number, h: number): LatticePoint[] => pts([[x, 0], [x + w, 0], [x + w, h], [x, h]]);
  const frame = [pts([[-80_000, -80_000], [80_000, -80_000], [80_000, 80_000], [-80_000, 80_000]])];
  const simple = { pts: pts([[500, 9000], [500, -1000]]), half: [500, 500] };
  /** A part whose bank runs 45 cm off the shore for 19 m: refused `near-touch`, no jog and no neck of land. */
  const film = (x: number): LatticePoint[] => pts([[x, 0], [x + 4000, 0], [x + 4000, 1000], [x + 2000, 1000], [x + 2000, 45], [x + 100, 45], [x + 100, 1000], [x, 1000]]);

  it('by hand: a shard of 0.5 m² beside a later body\'s part goes and the part stands; for a first body the same two rings stay refused `rings meet`', () => {
    const rings = [box(0, 1000, 9000), pts([[1040, 0], [1140, 0], [1140, 100]])];
    expect(provedRings(rings, REACH_800, shore)).toBe('not clear (rings meet)');
    expect(mendedRings([{ rings, cause: 'not clear (rings meet)' }], simple, frame, REACH_800, shore)).toEqual({ rings: [rings[0]], how: ['shards dropped'], warnings: [] });
    expect(provedRings(rings, REACH_800, [])).toBe('not clear (rings meet)');
    for (const cause of ['not clear (rings meet)', 'not clear (not simple)']) expect(mendedRings([{ rings, cause }], simple, frame, REACH_800, [])).toBeNull();
  });

  it('by hand: a part in a film along the shore is left out with its area, the larger part stands; where the film is the larger, or the body is the first, the refusal stands', () => {
    const f = film(5000);
    expect(mendStep([f], REACH_800, shore).left).toBe('near-touch');
    expect(Math.round(areaM2([f]))).toBe(219);
    const m = mendedRings([{ rings: [box(0, 1000, 9000), f], cause: 'not clear (near-touch)' }], simple, frame, REACH_800, shore);
    expect(m).toEqual({ rings: [box(0, 1000, 9000)], how: ['a part of 219 m² at (5000, 0) left out'], warnings: [] });
    expect(mendedRings([{ rings: [box(0, 1000, 2100), f], cause: 'not clear (near-touch)' }], simple, frame, REACH_800, shore)).toBeNull();
    expect(mendedRings([{ rings: [box(0, 1000, 9000), f], cause: 'not clear (near-touch)' }], simple, frame, REACH_800, [])).toBeNull();
  });

  it('by hand: the parts kept are the larger by area, never the equal', () => {
    // the film part measures 2 185 500 cm², as a part 5 m x 43.71 m does
    const beside = (h: number): ReturnType<typeof mendedRings> => mendedRings([{ rings: [box(250, 500, h), film(5000)], cause: 'not clear (near-touch)' }], { ...simple, half: [250, 250] }, frame, REACH_800, shore);
    expect(beside(4371)).toBeNull();
    expect(beside(4372)).toMatchObject({ rings: [box(250, 500, 4372)] });
  });

  it('by hand: two parts that pass one by one and stand 40 cm apart stay refused; a part whose side runs through the earlier body\'s water is left out', () => {
    expect(mendedRings([{ rings: [box(0, 1000, 9000), box(1040, 1000, 300)], cause: 'not clear (rings meet)' }], simple, frame, REACH_800, shore)).toBeNull();
    const bulge = [pts([[-40_000, -2000], [40_000, -2000], [40_000, 0], [5900, 0], [5500, 300], [5100, 0], [-40_000, 0]])];
    const through = mendedRings([{ rings: [box(0, 1000, 9000), box(5000, 1000, 5000)], cause: 'not clear (not simple)' }], simple, frame, REACH_800, bulge);
    expect(through).toEqual({ rings: [box(0, 1000, 9000)], how: ['a part of 500 m² at (5000, 0) left out'], warnings: [] });
  });
});

describe('LINE 5: where a body that lost a part may end, and the stump', () => {
  const shore = [pts([[-40_000, -2000], [40_000, -2000], [40_000, 0], [-40_000, 0]])];
  const frame = [pts([[-80_000, -80_000], [80_000, -80_000], [80_000, 80_000], [-80_000, 80_000]])];
  const box = (x: number, w: number, h: number, y = 0): LatticePoint[] => pts([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
  const film = pts([[5000, 0], [9000, 0], [9000, 1000], [7000, 1000], [7000, 45], [5100, 45], [5100, 1000], [5000, 1000]]);
  const run = (rings: Ring[], line: Pair[]) => mendedRings([{ rings, cause: 'not clear (rings meet)' }], { pts: pts(line), half: line.map(() => 500) }, frame, REACH_800, shore);
  const text = 'a part of 219 m² at (5000, 0) left out';
  it('its last sound water at an earlier shore: it stands, the piece beyond named, where the course goes on; in dry land: refused by name', () => {
    const rings = [box(0, 1000, 9000), film];
    expect(run(rings, [[500, 8950], [500, -1000], [6000, -1000], [6000, 950]])).toMatchObject({ rings: [rings[0]], how: [`${text}, where its course goes on`] });
    expect(run(rings, [[500, 8950], [500, 500], [9000, 500]])).toBe('its sound parts end in dry land');
    // the course the other way round ends inside the sound part: the piece left out is its first
    expect(run(rings, [[6000, 950], [6000, -1000], [500, -1000], [500, 8950]])).toMatchObject({ rings: [rings[0]], how: [text] });
  });
  const shard = pts([[2040, 0], [2140, 0], [2140, 100]]);
  it('a metre of land before the shore stands, more does not; the edge of the arena ends a course too', () => {
    const line: Pair[] = [[500, 9050], [500, -950]];
    expect(run([box(0, 1000, 8000, 98), shard], line)).toMatchObject({ rings: [box(0, 1000, 8000, 98)] });
    // the last point in the part stands a centimetre in, and the shore's own line is no water: 99 cm of land are 101 along the chain
    expect(run([box(0, 1000, 8000, 99), shard], line)).toBe('its sound parts end in dry land');
    expect(run([box(0, 1000, 8000, 102), shard], line)).toBe('its sound parts end in dry land');
    expect(run([box(75_000, 5000, 1000, 2000), shard], [[75_050, 2500], [81_050, 2500]])).toMatchObject({ rings: [box(75_000, 5000, 1000, 2000)] });
  });
  it('a chain that ends in the part\'s water past its last whole metre stands, one that never enters it does not, though it starts at the arena\'s edge', () => {
    // 45.1 m of chain beside the part, its last 10 cm in it
    expect(run([box(0, 1000, 5000, 3000), shard], [[1500, 3000], [1500, 7000], [990, 7000]])).toMatchObject({ rings: [box(0, 1000, 5000, 3000)] });
    expect(run([box(0, 1000, 5000, 3000), shard], [[-80_100, 20_000], [500, 20_000]])).toBe('its sound parts end in dry land');
  });
  it('a kept part of twice the width stands, one a centimetre shorter is refused by name', () => {
    const line: Pair[] = [[500, 9000], [500, -1000]];
    expect(run([box(0, 1000, 2000), shard], line)).toMatchObject({ how: ['shards dropped'] });
    expect(run([box(0, 1000, 1999), shard], line)).toBe('no sound part as long as twice its width of 1000 cm');
  });
  it('the ring sets are read in order: the first that stands is taken, and where none does the first one\'s text is given', () => {
    const line: Pair[] = [[500, 9050], [500, -950]];
    const dry: Ring[] = [box(0, 1000, 8000, 102), shard];
    const stump: Ring[] = [box(0, 1000, 1999), shard];
    const stands: Ring[] = [box(0, 1000, 2000), shard];
    const both = (...sets: Ring[][]): ReturnType<typeof mendedRings> => mendedRings(sets.map((rings) => ({ rings, cause: 'not clear (rings meet)' })), { pts: pts(line), half: [500, 500] }, frame, REACH_800, shore);
    expect(both(dry, stump)).toBe('its sound parts end in dry land');
    expect(both(stump, dry)).toBe('no sound part as long as twice its width of 1000 cm');
    expect(both(dry, stands, [box(0, 1000, 5000), shard])).toMatchObject({ rings: [stands[0]] });
  });
});

describe('LINE 2 (N-s5c-1, N-s5c-2): `provedRings` at 4 m² exactly, and the hole as it was made', () => {
  const outer = pts([[-5000, -5000], [5000, -5000], [5000, 5000], [-5000, 5000]]);
  const hole = (h: number): LatticePoint[] => pts([[0, -4990], [0, -4990 + h], [250, -4990 + h], [250, -4990]]);
  const turnedOver: Pair[] = [[148, -4986], [35, -4995], [18, -4981], [117, -4982], [37, -4956]];
  it('a hole the clean leaves at 4 m² is kept and proved, one 1 cm lower is dropped', () => {
    expect([areaM2([hole(160)]), areaM2([hole(159)])]).toEqual([-4, -3.975]);
    expect(provedRings([outer, hole(160)], REACH, [])).toBe('not clear (rings meet)');
    expect(provedRings([outer, hole(159)], REACH, [])).toEqual([outer]);
  });
  it('a ring made a hole whose clean winds the other way is dropped as a hole; its mirror, made an outer ring, is proved', () => {
    const r = pts(turnedOver);
    const m = pts(turnedOver.map(([x, y]): Pair => [-x, y]));
    expect([areaM2([r]), areaM2([cleanRing(r) as Ring])].map(Math.sign)).toEqual([-1, 1]);
    expect(provedRings([outer, r], REACH, [])).toEqual([outer]);
    expect([areaM2([m]), areaM2([cleanRing(m) as Ring])].map(Math.sign)).toEqual([1, -1]);
    expect(provedRings([outer, m], REACH, [])).toBe('not clear (rings meet)');
  });
});
