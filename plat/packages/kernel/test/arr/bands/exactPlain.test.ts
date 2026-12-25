// M0-a-09's hardening round S24, LINE 1 (lane build/M0-a-09-fix-s24; J824, J827, J848): the exact region from a plain
// record (arr/exactPlain.ts `exactRegionOfRecord`), held to its ORACLE, the `region` of arr/kerb.ts
// `exactRegionOfRead(read, true)`: point for point, refusal for refusal.
//
// THE PIN. Random faces — PLAT_FUZZ_RUNS of them, 10⁴ at the PR size — of random L1 networks: bent ways, dead ends, ring
// ways (faces with holes), short stubs that leave a way at a rounded point of it (a vertex off its line by less than the
// hot pixel: the ring rule's case), ways that run along a stretch of an earlier one (coincident edges), one in six without
// a width. Each face is read by kerb.ts `readFace`, and the record is made from that read, field by field, with nothing
// else of it. Each read is compared where it stands and moved so that the origin falls inside the frame (a hot pixel is
// half-open by the sign of its centre). The oracle's `check`s throw: nothing here catches them, so a thrown check of
// either form fails the test and is never read as a refusal.
// THE SYNTHETIC READS. exactRegionOfRead reads a face record's rings, spines and `through` alone, so a second property
// hands both forms records no arena would hold: rings and spines on small coordinates round the origin, 45° ones among
// them (crossings at exact halves of either sign), dense enough that most vertices are within a pixel of another edge.
// THE REFUSALS. The same reads moved to the lattice's edge, where a part leaves the range: both refuse alike.
// THE COST (informative; never gated): the median and the worst read of both forms, printed as `EXACTPLAIN …` lines.
// Mutants: checks/M0-a-09-notes.md, 'Hardening round S24'.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import type { FaceId, Plat } from '../../../src/arena/index.js';
import { exactRegionOfRecord, roundedAlong, type RegionRecord, type RegionSpine } from '../../../src/arr/exactPlain.js';
import { exactKeyContentOfRead, exactRegionOfRead, readFace, type Spine, type SpineWidths } from '../../../src/arr/kerb.js';
import { insertChain } from '../../../src/insert/index.js';
import type { KernelResult } from '../../../src/num/index.js';
import { tx } from '../../../src/tx/index.js';
import type { LatticePoint } from '../../../src/types/index.js';
import { buildContact, buildDeadEnd, buildSmoke, contactFixtures, crossing, deadEndFixtures, framed, onFrame, P, profile, smokeFaces, spec, widthsOf, type ChordWidth } from './support.js';

type Read = ReturnType<typeof readFace>;

const RUNS = fc.readConfigureGlobal().numRuns ?? 10_000;
const HARD = 3_600_000;

// ---- both forms on one read --------------------------------------------------------------------------------------------

/** The record of a read: the fields the exact region is made of, copied one by one. */
function recordOf(f: Pick<Read, 'rings' | 'spines' | 'through'>): RegionRecord {
  const spine = (s: Spine): RegionSpine => ({
    key: s.key,
    ends: s.ends,
    runs: s.lines.map((l) => ({ points: l.points.map((q) => ({ x: q.x, y: q.y })), hw: [...l.hw], closed: l.closed, junction: [l.junction[0], l.junction[1]] })),
  });
  return { rings: f.rings.map((r) => r.map((q) => ({ x: q.x, y: q.y }))), spines: [...f.spines.values()].map(spine), through: f.through.map(spine) };
}

/** The read moved by (dx, dy): what both forms read of it, no more. */
function moved(f: Pick<Read, 'rings' | 'spines' | 'through'>, dx: number, dy: number): Read {
  const at = (q: LatticePoint): LatticePoint => ({ x: q.x + dx, y: q.y + dy }) as LatticePoint;
  const spine = (s: Spine): Spine => ({ ...s, lines: s.lines.map((l) => ({ ...l, points: l.points.map(at) })) });
  return { rings: f.rings.map((r) => r.map(at)), edges: [], spines: new Map([...f.spines].map(([k, s]) => [k, spine(s)])), through: f.through.map(spine), seeds: [] };
}

const num = (v: number): string => (Object.is(v, -0) ? '-0' : String(v));

/** A result as text: its rings point for point and in order, or its refusal. */
function text(r: KernelResult<readonly (readonly LatticePoint[])[]>): string {
  return r.ok ? `ok ${String(r.warnings.length)} ${r.value.map((q) => q.map((v) => `${num(v.x)},${num(v.y)}`).join(' ')).join(' | ')}` : `refused ${r.code} ${r.detail}`;
}

/** Freezes a record through and through: the region's function writes nothing into it. */
function frozen(r: RegionRecord): RegionRecord {
  const deep = (v: unknown): void => {
    if (typeof v !== 'object' || v === null || Object.isFrozen(v)) return;
    Object.freeze(v);
    Object.values(v).forEach(deep);
  };
  deep(r);
  return r;
}

const cost = { plain: [] as number[], oracle: [] as number[] };

/** Both forms on one read: equal, and what it was. */
function same(f: Read, at: string): KernelResult<readonly (readonly LatticePoint[])[]> {
  const record = frozen(recordOf(f));
  const t0 = performance.now();
  const plain = exactRegionOfRecord(record);
  const t1 = performance.now();
  const oracle = exactRegionOfRead(f, true);
  const t2 = performance.now();
  cost.plain.push(t1 - t0);
  cost.oracle.push(t2 - t1);
  const a = text(plain);
  const b = text(oracle.ok ? { ...oracle, value: oracle.value.region } : { ok: false, code: oracle.code, detail: oracle.detail });
  if (a !== b) expect(a, `${at}: ${JSON.stringify(record)}`).toBe(b);
  return plain;
}

// ---- random networks ---------------------------------------------------------------------------------------------------

interface WayDraw {
  readonly kind: 'bent' | 'dead' | 'ring' | 'stub' | 'along';
  readonly a: number;
  readonly b: number;
  readonly bends: readonly (readonly [number, number])[];
  readonly w: number;
  readonly h: number;
  readonly of: number;
  readonly t: number;
  readonly hw: number;
  readonly knots: readonly [number, number] | null;
  readonly ends: 'round' | 'square';
  readonly widthless: boolean;
}

const inner = fc.integer({ min: 300, max: 3700 });
const wayArb: fc.Arbitrary<WayDraw> = fc.record({
  kind: fc.constantFrom<WayDraw['kind']>('bent', 'bent', 'dead', 'ring', 'stub', 'stub', 'along'),
  a: fc.integer({ min: 0, max: 15_999 }),
  b: fc.integer({ min: 0, max: 15_999 }),
  bends: fc.array(fc.tuple(inner, inner), { minLength: 1, maxLength: 3 }),
  w: fc.integer({ min: 200, max: 1800 }),
  h: fc.integer({ min: 200, max: 1800 }),
  of: fc.nat(1000),
  t: fc.integer({ min: 5, max: 95 }),
  hw: fc.oneof(fc.integer({ min: 1, max: 6 }), fc.integer({ min: 1, max: 60 }), fc.integer({ min: 60, max: 1000 }), fc.integer({ min: 60, max: 1000 })).map((x) => x / 2),
  knots: fc.option(fc.tuple(fc.integer({ min: 5, max: 500 }), fc.integer({ min: 5, max: 500 })), { freq: 5 }),
  ends: fc.constantFrom<'round' | 'square'>('round', 'square'),
  widthless: fc.integer({ min: 0, max: 5 }).map((x) => x === 0),
});

/** The network's arena: each way inserted at L1 in its own batch (a refused one is left out), and the widths declared. */
function build(ways: readonly WayDraw[]): { p: Plat; widths: SpineWidths; along: number } {
  const p = framed();
  const table: Record<string, ChordWidth> = {};
  const laid: (readonly (readonly [number, number])[])[] = [];
  let along = 0;
  ways.forEach((c, i) => {
    const from = laid.length === 0 ? null : laid[c.of % laid.length];
    const k = from === null ? 0 : c.of % (from.length - 1);
    let pts: (readonly [number, number])[];
    if (c.kind === 'ring') {
      const [x, y] = c.bends[0];
      pts = [[x, y], [x + c.w, y], [x + c.w, y + c.h], [x, y + c.h]];
    } else if (c.kind === 'dead') pts = [onFrame(c.a), ...c.bends];
    else if (c.kind === 'stub' && from !== null) {
      const [p0, p1] = [from[k], from[k + 1]];
      const s: [number, number] = [Math.round(p0[0] + ((p1[0] - p0[0]) * c.t) / 100), Math.round(p0[1] + ((p1[1] - p0[1]) * c.t) / 100)];
      const turn = (c.a / 16_000) * 2 * Math.PI;
      const reach = 30 + (c.w % 400);
      pts = [s, [Math.round(s[0] + reach * Math.cos(turn)), Math.round(s[1] + reach * Math.sin(turn))]];
    } else if (c.kind === 'along' && from !== null) {
      pts = [c.bends[0], from[k], from[k + 1], ...c.bends.slice(1)];
      along += 1;
    } else pts = [onFrame(c.a), ...c.bends, onFrame(c.b)];
    if (pts.some(([x, y]) => x < 0 || y < 0 || x > 4000 || y > 4000)) return;
    const closed = c.kind === 'ring';
    const knots = c.knots !== null && !closed ? { knots: [{ index: 0, role: 'width_knot', ordinal: 0 }, { index: pts.length - 1, role: 'width_knot', ordinal: 1 }] } : {};
    const entity = `way:${String(i)}`;
    const r = tx(p, spec(1), (o) => insertChain(o, pts.map(([x, y]) => P(x, y)), [{ role: 'way', entity }], 'mandatory', { ...knots, ...(closed ? { closed: true } : {}) }));
    if (!r.ok) return;
    laid.push(closed ? [...pts, pts[0]] : pts);
    if (!c.widthless) table[entity] = c.knots !== null && !closed ? profile(c.knots) : { halfWidthCm: c.hw, ends: c.ends };
  });
  return { p, widths: widthsOf(table as Parameters<typeof widthsOf>[0]), along };
}

/** The live L1 faces (by slot). */
function liveL1(p: Plat): FaceId[] {
  const out: FaceId[] = [];
  for (let f = 0; f < p.slots.face[1].top; f += 1) if (p.faces[1].kind[f] !== 0xffff) out.push(f);
  return out;
}

/** One number of a sorted list, by share. */
const at = (sorted: readonly number[], share: number): string => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * share))].toFixed(3);

function printCost(label: string): void {
  for (const k of ['plain', 'oracle'] as const) {
    const s = cost[k].slice().sort((a, b) => a - b);
    console.log(`EXACTPLAIN ${label} ${k}: ${String(s.length)} reads, median ${at(s, 0.5)} ms, p95 ${at(s, 0.95)} ms, worst ${at(s, 1)} ms, sum ${s.reduce((a, b) => a + b, 0).toFixed(0)} ms (informative)`);
  }
  cost.plain.length = 0;
  cost.oracle.length = 0;
}

describe('LINE 1: exactRegionOfRecord is the region of exactRegionOfRead(read, true)', () => {
  it(`THE PIN: ${String(RUNS)} random faces, point for point`, { timeout: HARD }, () => {
    let faces = 0;
    const seen = { empty: 0, holes: 0, several: 0, through: 0, reached: 0, ringRule: 0, flatEnd: 0, noPart: 0, along: 0, closed: 0 };
    let nth = 0;
    fc.assert(
      fc.property(fc.array(wayArb, { minLength: 2, maxLength: 7 }), fc.integer({ min: 1, max: 3999 }), fc.integer({ min: 1, max: 3999 }), (ways, dx, dy) => {
        const net = build(ways);
        if (net.along > 0) seen.along += 1;
        for (const f of liveL1(net.p)) {
          const read = readFace(net.p, f, net.widths, new Map(), true);
          const r = same(read, `face ${String(f)}`);
          same(moved(read, -dx, -dy), `face ${String(f)} moved by (−${String(dx)}, −${String(dy)})`);
          faces += 1;
          if (r.ok && r.value.length === 0) seen.empty += 1;
          if (r.ok && r.value.length > 1) seen.several += 1;
          if (read.rings.length > 1) seen.holes += 1;
          if (read.through.length > 0) seen.through += 1;
          const runs = [...read.spines.values()].flatMap((s) => s.lines);
          if (runs.some((l) => l.closed)) seen.closed += 1;
          if (runs.some((l) => l.junction[0] || l.junction[1])) seen.flatEnd += 1;
          if (runs.length === 0) seen.noPart += 1;
          nth += 1;
          if (nth % 10 === 0) {
            const c = exactKeyContentOfRead(read, true);
            if (c.ok && c.value.reaching.length > 0) seen.reached += 1;
            if (c.ok && c.value.rings.some((q, i) => q.length < read.rings[i].length)) seen.ringRule += 1;
          }
        }
      }),
      { numRuns: Math.ceil(RUNS / 4) },
    );
    console.log(`EXACTPLAIN the pin: ${String(faces)} faces, each at two places; ${JSON.stringify(seen)} (reached and ringRule: one face in ten asked)`);
    printCost('the pin');
    expect(faces).toBeGreaterThanOrEqual(RUNS);
    // the pin is not vacuous: at its stated size every kind the line names was met (a reduced run only prints them)
    if (RUNS >= 10_000) for (const [k, v] of Object.entries(seen)) expect(v, `the draw met: ${k}`).toBeGreaterThan(0);
  });

  it('the recorded faces of derived towns: the crossing, the contact, dead-end and smoke fixtures', { timeout: HARD }, () => {
    const cross = crossing();
    const reads: [string, Read][] = [];
    const every = (name: string, p: Plat, widths: SpineWidths): void => {
      for (const f of liveL1(p)) reads.push([`${name} face ${String(f)}`, readFace(p, f, widths, new Map(), true)]);
    };
    every('crossing', cross.p, widthsOf({ 'way:1': 300, 'way:2': 212.5 }));
    contactFixtures().forEach((fx, i) => {
      const b = buildContact(fx);
      every(`contact ${String(i)}`, b.p, b.widths);
    });
    deadEndFixtures().forEach((fx, i) => {
      const b = buildDeadEnd(fx);
      every(`dead end ${String(i)}`, b.p, b.widths);
    });
    for (const [name, fx] of smokeFaces()) {
      const b = buildSmoke(fx);
      every(`smoke ${name}`, b.p, b.widths);
    }
    for (const [name, f] of reads) {
      same(f, name);
      const q = f.rings[0][0];
      same(moved(f, -q.x, -q.y), `${name}, its first vertex the origin`);
    }
    expect(reads.length).toBeGreaterThan(50);
    printCost(`${String(reads.length)} recorded faces`);
  });

  it('synthetic reads round the origin: 45° strips, exact halves, near contacts', { timeout: HARD }, () => {
    const c = fc.integer({ min: -120, max: 120 });
    const point = fc.tuple(c, c);
    const diagonal = fc.tuple(c, c, fc.integer({ min: 1, max: 150 }), fc.constantFrom<readonly [number, number]>([1, 1], [1, -1], [-1, 1], [-1, -1])).map(([x, y, l, [sx, sy]]) => [[x, y], [x + sx * l, y + sy * l]] as [number, number][]);
    const runArb = fc.record({
      points: fc.oneof(fc.array(point, { minLength: 2, maxLength: 5 }), diagonal),
      hw: fc.array(fc.integer({ min: 0, max: 80 }).map((x) => x / 2), { minLength: 5, maxLength: 5 }),
      even: fc.boolean(),
      closed: fc.integer({ min: 0, max: 4 }).map((x) => x === 0),
      junction: fc.tuple(fc.boolean(), fc.boolean()),
    });
    const spineArb = fc.record({ ends: fc.constantFrom<'round' | 'square'>('round', 'square'), runs: fc.array(runArb, { minLength: 1, maxLength: 2 }) });
    const boxArb = fc.tuple(fc.integer({ min: -140, max: -20 }), fc.integer({ min: -140, max: -20 }), fc.integer({ min: 20, max: 140 }), fc.integer({ min: 20, max: 140 }), fc.array(fc.integer({ min: 1, max: 9 }), { maxLength: 3 }), fc.boolean(), fc.integer({ min: -30, max: 30 }), fc.integer({ min: 0, max: 8 }));
    const toSpine = (key: string, s: { ends: 'round' | 'square'; runs: { points: [number, number][]; hw: number[]; even: boolean; closed: boolean; junction: [boolean, boolean] }[] }): Spine => ({
      key,
      chain: { role: 'way', entity: key },
      ends: s.ends,
      hwAt: new Map(),
      lines: s.runs.map((r) => {
        const points = r.points.filter((q, i) => i === 0 || q[0] !== r.points[i - 1][0] || q[1] !== r.points[i - 1][1]).map(([x, y]) => P(x, y));
        const closed = r.closed && points.length >= 3 && (points[0].x !== points[points.length - 1].x || points[0].y !== points[points.length - 1].y);
        return { points, hw: points.map((_, i) => (r.even ? r.hw[0] : r.hw[i])), closed, junction: closed ? [false, false] : r.junction };
      }),
    });
    const met = { kept: 0, empty: 0, hole: 0 };
    fc.assert(
      fc.property(boxArb, fc.array(spineArb, { maxLength: 3 }), fc.array(spineArb, { maxLength: 2 }), ([x0, y0, x1, y1, stops, hole, slope, narrow], spines, through) => {
        // the box, its lower side slanted, with vertices rounded onto it (straight-through ones: the ring rule's), some a
        // centimetre off; at times a narrow spine along that side, which holds them near its edge; at times a hole
        const on = (s: number): LatticePoint => P(x0 + Math.round(((x1 - x0) * s) / 10), y0 + Math.round((slope * s) / 10) + (s % 4 === 0 ? 1 : 0));
        const lower = [...new Set(stops)].sort((a, b) => a - b).map(on);
        const side = [P(x0, y0), P(x1, y0 + slope)];
        const rings = [[side[0], ...lower, side[1], P(x1, y1 + 50), P(x0, y1 + 50)]];
        if (hole) rings.push([P(-7, -5), P(-5, 9), P(8, 6), P(6, -8)]);
        const edge = new Map(spines.map((s, i) => [`way:s${String(i)}`, toSpine(`way:s${String(i)}`, s)]));
        if (narrow > 0) edge.set('way:low', { key: 'way:low', chain: { role: 'way', entity: 'way:low' }, ends: 'round', hwAt: new Map(), lines: [{ points: side, hw: [narrow / 2, narrow / 2], closed: false, junction: [false, false] }] });
        const r = same(
          { rings, edges: [], seeds: [], spines: edge, through: through.map((s, i) => toSpine(`way:t${String(i)}`, s)) },
          'synthetic',
        );
        if (r.ok) met[r.value.length === 0 ? 'empty' : 'kept'] += 1;
        if (r.ok && r.value.length > 0 && hole) met.hole += 1;
      }),
      { numRuns: RUNS },
    );
    console.log(`EXACTPLAIN synthetic: ${JSON.stringify(met)}`);
    printCost('synthetic');
    if (RUNS >= 10_000) for (const k of ['kept', 'hole'] as const) expect(met[k], k).toBeGreaterThan(0);
  });
});

describe('LINE 1: the refusals and the small cases', () => {
  /** A square outline of 1 000 cm at (x, y), a spine along its lower side with a junction flag at either end as told, and one leaving its upper right corner. */
  const atEdge = (x: number, y: number, hw: number, junction: [boolean, boolean], out: number): Read => {
    const line = (points: LatticePoint[], j: [boolean, boolean]): Spine['lines'][number] => ({ points, hw: points.map(() => hw), closed: false, junction: j });
    const s = (key: string, l: Spine['lines'][number]): Spine => ({ key, chain: { role: 'way', entity: key }, ends: 'round', lines: [l], hwAt: new Map() });
    return {
      rings: [[P(x, y), P(x + 1000, y), P(x + 1000, y + 1000), P(x, y + 1000)]],
      edges: [],
      seeds: [],
      spines: new Map([['way:1', s('way:1', line([P(x, y), P(x + 1000, y)], junction))]]),
      through: out === 0 ? [] : [s('way:2', line([P(x + 1000, y + 1000), P(x + 1000 + out, y + 1000)], [true, false]))],
    };
  };
  const EDGE = 8_388_607;

  it('a part off the lattice refuses alike, whichever spine it is of, and also where the only part off it is a cap neither end keeps', () => {
    const range = { ok: false, code: 'E_OUT_OF_RANGE', detail: 'buffer' };
    // the strip itself below the range
    expect(same(atEdge(0, -EDGE + 100, 200, [false, false], 0), 'strip')).toMatchObject(range);
    // the strip inside, the end's round cap beyond it; then the same with both ends flat: the declared caps are still built
    expect(same(atEdge(EDGE - 1100, 0, 200, [false, false], 0), 'cap')).toMatchObject(range);
    expect(same(atEdge(EDGE - 1100, 0, 200, [true, true], 0), 'cap not kept')).toMatchObject(range);
    // the edge spine inside, the spine through the corner beyond it
    expect(same(atEdge(EDGE - 1300, 0, 200, [false, false], 250), 'through')).toMatchObject(range);
    // a hand's breadth further in, no refusal
    expect(same(atEdge(EDGE - 1700, 0, 200, [false, false], 250), 'inside').ok).toBe(true);
  });

  it('no spine: the rings verbatim, straight-through vertices kept, holes after the outer ring; no ring: nothing', () => {
    const outer = [P(100, 0), P(100, 100), P(0, 100), P(0, 0), P(50, 0)];
    const hole = [P(60, 60), P(60, 40), P(40, 40), P(40, 60)];
    const r = same({ rings: [outer, hole], edges: [], seeds: [], spines: new Map(), through: [] }, 'no spine');
    expect(r).toMatchObject({ ok: true, value: [[P(0, 0), P(50, 0), P(100, 0), P(100, 100), P(0, 100)], [P(40, 40), P(40, 60), P(60, 60), P(60, 40)]] });
    // two holes, the later one in the kernel's order given first
    const low = [P(20, 20), P(20, 10), P(10, 10), P(10, 20)];
    const two = same({ rings: [outer, hole, low], edges: [], seeds: [], spines: new Map(), through: [] }, 'no spine, two holes');
    expect(two).toMatchObject({ ok: true, value: [[P(0, 0), P(50, 0), P(100, 0), P(100, 100), P(0, 100)], [P(10, 10), P(10, 20), P(20, 20), P(20, 10)], [P(40, 40), P(40, 60), P(60, 60), P(60, 40)]] });
    expect(exactRegionOfRecord({ rings: [], spines: [], through: [] })).toMatchObject({ ok: true, value: [] });
  });

  it('by hand: a strip of half-width 30 along the lower side of a square, and the order of the spines is no matter', () => {
    const square = [P(0, 0), P(1000, 0), P(1000, 1000), P(0, 1000)];
    const run = (points: LatticePoint[], hw: number): RegionSpine['runs'][number] => ({ points, hw: points.map(() => hw), closed: false, junction: [true, true] });
    const low: RegionSpine = { key: 'way:1', ends: 'round', runs: [run([P(0, 0), P(1000, 0)], 30)] };
    const right: RegionSpine = { key: 'way:2', ends: 'round', runs: [run([P(1000, 0), P(1000, 1000)], 40)] };
    expect(exactRegionOfRecord({ rings: [square], spines: [low], through: [] })).toMatchObject({ ok: true, value: [[P(0, 30), P(1000, 30), P(1000, 1000), P(0, 1000)]] });
    const both = [[P(0, 30), P(960, 30), P(960, 1000), P(0, 1000)]];
    expect(exactRegionOfRecord({ rings: [square], spines: [low, right], through: [] })).toMatchObject({ ok: true, value: both });
    expect(exactRegionOfRecord({ rings: [square], spines: [right, low], through: [] })).toMatchObject({ ok: true, value: both });
  });

  it('where the region meets itself a ring keeps the vertex, though it runs straight on there', () => {
    const top: Spine = { key: 'way:1', chain: { role: 'way', entity: 'way:1' }, ends: 'round', hwAt: new Map(), lines: [{ points: [P(1000, 1000), P(0, 1000)], hw: [100, 100], closed: false, junction: [true, true] }] };
    const rings = [[P(0, 0), P(1000, 0), P(1000, 1000), P(0, 1000)], [P(500, 0), P(400, 200), P(600, 200)]];
    expect(same({ rings, edges: [], seeds: [], spines: new Map([['way:1', top]]), through: [] }, 'a hole on the side')).toMatchObject({
      ok: true,
      value: [[P(0, 0), P(500, 0), P(1000, 0), P(1000, 900), P(0, 900)], [P(500, 0), P(400, 200), P(600, 200)]],
    });
  });

  it('a straight-through vertex a narrow part holds is no vertex of the arrangement: it bends no edge of the region', () => {
    // the side (0, 1000) – (4000, 3333) with a vertex rounded onto it, a spine of half-width 0.9 along it: by the ring rule
    // the vertex goes, and the part's upper edge, which passes through its pixel, stays straight
    const side = [P(0, 1000), P(4000, 3333)];
    const f = (vertex: LatticePoint[]): Read => ({
      rings: [[side[0], ...vertex, side[1], P(4000, 4000), P(0, 4000)]],
      edges: [],
      seeds: [],
      spines: new Map([['way:1', { key: 'way:1', chain: { role: 'way', entity: 'way:1' }, ends: 'round', hwAt: new Map(), lines: [{ points: side, hw: [0.9, 0.9], closed: false, junction: [true, true] }] }]]),
      through: [],
    });
    const bare = same(f([]), 'no vertex');
    expect(bare.ok && bare.value).toEqual([[P(0, 1001), P(4000, 3334), P(4000, 4000), P(0, 4000)]]);
    for (let x = 200; x < 4000; x += 200) expect(same(f([P(x, Math.round(1000 + (x * 2333) / 4000))]), `vertex at ${String(x)}`)).toEqual(bare);
    // the same with the ring given from that vertex on: the rule walks from the first vertex that cannot go
    for (let x = 200; x < 4000; x += 200) {
      const g = f([P(x, Math.round(1000 + (x * 2333) / 4000))]);
      const r = g.rings[0];
      expect(same({ ...g, rings: [[...r.slice(1), r[0]]] }, `from the vertex at ${String(x)}`)).toEqual(bare);
    }
  });

  /** N ÷ D (D > 0) to the nearest whole number, a half away from zero, in whole numbers. */
  const halfAway = (N: bigint, D: bigint): bigint => (N < 0n ? -((2n * -N + D) / (2n * D)) : (2n * N + D) / (2n * D));

  it('roundedAlong: a half goes away from zero on either side, a hair next to it does not, and it is the quotient in whole numbers', () => {
    expect([roundedAlong(0, 5, 1, 2), roundedAlong(0, -5, 1, 2), roundedAlong(-3, 5, 1, 2), roundedAlong(3, -7, 1, 2)]).toEqual([3, -3, -1, -1]);
    // 2²³ − 1 along 2²⁴ − 2 at a share next to a half: 0.5 ∓ 1⁄(2q)
    const q = 1_000_000_007;
    for (const [n, want] of [[q - 1, 0], [q + 1, 1]] as const) expect(roundedAlong(0, 1, n, 2 * q)).toBe(want);
    expect(Object.is(roundedAlong(-1, 1, 3, 4), 0)).toBe(true);
    const big = fc.integer({ min: -8_388_607, max: 8_388_607 });
    fc.assert(
      fc.property(big, big, fc.oneof(fc.integer({ min: 1, max: 2_000 }), fc.integer({ min: 1, max: 562_949_953_421_311 })), fc.double({ min: 0, max: 1, noNaN: true }), fc.boolean(), (c, e, den, share, minus) => {
        const n = Math.min(den, Math.round(share * den));
        const sign = minus ? -1 : 1;
        expect(roundedAlong(c, e - c, sign * n, sign * den)).toBe(Number(halfAway(BigInt(c) * BigInt(den) + BigInt(e - c) * BigInt(n), BigInt(den))));
      }),
      { numRuns: RUNS },
    );
  });
});
