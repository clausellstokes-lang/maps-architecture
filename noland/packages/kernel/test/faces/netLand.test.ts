// M0-a-07, hardening round S3, LINE 2: a cut's end lands on a net where the insertion would put it (src/faces/netLand.ts).
// THIS PIN IS THE GUARD AGAINST TWO TEXTS OF ONE RULE: the oracle is `splitFace` in a rejected batch — and `connectHole`
// where that answers E_HOLE_CONTACT —, given the same rows; a later change of attraction, placement or contact in the
// insertion turns it red. PLAT_FUZZ_RUNS cuts at least (10⁴ in the PR tier) on the fuzz faces of netSupport.ts, twelve to
// a case, half of those that pass kept on both sides so the next one falls on faces already cut; then hand faces for each
// part of the rule: (a) the nearest of the whole net, (b) the placement and its fallback, (c) steps of 24 to 27 cm, (d)
// the contact rules.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import type { FaceId, Plat } from '../../src/arena/index.js';
import { splitFace } from '../../src/faces/index.js';
import { insertChain } from '../../src/insert/index.js';
import { ACROSS_TIP, OFF_RINGS, OUTSIDE_JOIN } from '../../src/faces/netLand.js';
import { cutNet, readNet, undoCut, type FaceNet, type NetCut } from '../../src/faces/net.js';
import type { KernelResult } from '../../src/num/index.js';
import { TIMEOUT } from '../insert/step3-5/support.js';
import { commit, faceAt, framed, isolate, pt, state } from './support.js';
import { arbCut, arbNetCase, arenaPair, arenaRings, askArena, buildNetCase, cutPoints, netFields, netPair, netRings, type ArenaAnswer, type Pt } from './netSupport.js';

const RUNS = fc.readConfigureGlobal().numRuns ?? 10_000;
const HARD = Math.max(TIMEOUT, RUNS * 60);
const PER_CASE = 12;
const lattice = (cut: readonly Pt[]) => cut.map(([x, y]) => pt(x, y));

/** The two answers told apart: 'same', one of the named differences, or what differs — a slip of the arena's too (hardening round S4, line 1). */
function compare(net: FaceNet, a: ArenaAnswer, n: KernelResult<NetCut>): string {
  if (a.slip) return `the arena slipped (${a.detail})`;
  // An end off the rings read: the arena may name a finer vertex there, or bring the end back along an edge.
  if (!n.ok && a.code !== n.code && (n.detail === OFF_RINGS || (a.code === 'E_LEVEL' && n.detail.includes('lies on no boundary')))) return 'offRings';
  if (!n.ok && n.detail === ACROSS_TIP && a.code === 'ok') return 'acrossTip';
  if (!n.ok && n.detail === OUTSIDE_JOIN && a.code === 'ok') return 'outsideJoin';
  const code = n.ok ? 'ok' : n.code;
  // A bent cut that would also come beside finer content farther on: the insertion goes on to the second fault.
  const faults = ['E_KEPT', 'E_NOT_TWO_CROSSINGS'];
  if (code !== a.code && faults.includes(code) && faults.includes(a.code)) return 'twoFaults';
  if (code !== a.code) return `arena ${a.code} (${a.detail}), net ${code} (${n.ok ? '' : n.detail})`;
  if (!n.ok) return 'same';
  if (n.value.kind !== a.kind) return `arena ${a.kind}, net ${n.value.kind}`;
  const parts = n.value.kind === 'join' ? [n.value.left] : [n.value.left, n.value.right];
  const rings = parts.map((g) => netRings(net, g).join(';'));
  return rings.join(' / ') === a.rings.join(' / ') ? 'same' : `arena ${a.rings.join(' / ')}, net ${rings.join(' / ')}`;
}

describe('LINE 2: the net and the insertion speak of the same cuts', () => {
  it('PLAT_FUZZ_RUNS cuts on fuzz faces: the same refusal, or the same vertices and rings', () => {
    const seen = new Map<string, number>();
    const count = (k: string): void => {
      seen.set(k, (seen.get(k) ?? 0) + 1);
    };
    fc.assert(
      fc.property(arbNetCase, fc.array(fc.tuple(arbCut, fc.boolean()), { minLength: PER_CASE, maxLength: PER_CASE }), (c, draws) => {
        const b = buildNetCase(c);
        if (b === null) return;
        count('built');
        const net = readNet(b.p, 1, b.faces);
        const records = [...net.faceRef];
        draws.forEach(([d, keep], j) => {
          const g = j % net.faces.length;
          const f = records[g];
          const cut = cutPoints(b.p, f, d);
          const rows = [{ role: j % 2 === 0 ? 'district_bound' as const : 'way' as const, entity: `cut:${j}` }];
          const before = netFields(net);
          const n = cutNet(net, g, lattice(cut), rows);
          const a = askArena(b.p, f, cut, rows);
          const said = compare(net, a, n);
          expect(['same', 'offRings', 'acrossTip', 'outsideJoin', 'twoFaults'], `${JSON.stringify(cut)}: ${said}`).toContain(said);
          count('cuts');
          count(said);
          count(a.code);
          if (!n.ok) {
            expect(netFields(net), 'a refusal changed the net').toBe(before);
            return;
          }
          if (a.kind === 'join') count('join');
          else {
            // C-0192: the record stays with the part of the smaller canonical key, on every split.
            count('keeper');
            expect(n.value.left === g, `${JSON.stringify(cut)}: the part that keeps the face`).toBe(a.leftKeeps);
          }
          if (!keep) {
            undoCut(net, n.value);
            return;
          }
          count('kept');
          const k = askArena(b.p, f, cut, rows, true);
          records[n.value.left] = k.faces[0];
          if (k.kind === 'split') records[n.value.right] = k.faces[1];
        });
        // What the net holds after its cuts is what a fresh reading of the arena they were made on gives: the rings, the
        // pairs on them with their levels and rows.
        const fresh = readNet(b.p, 1, records);
        const at = new Map(fresh.faceRef.map((f, i) => [f, i]));
        const onRings = (w: FaceNet): string[] => w.pairLevel.flatMap((_, e) => (w.side[2 * e] >= 0 || w.side[2 * e + 1] >= 0 ? [netPair(w, e)] : [])).sort();
        expect(onRings(net)).toEqual(onRings(fresh));
        records.forEach((f, g) => {
          const h = at.get(f) as number;
          expect(netRings(net, g)).toEqual(netRings(fresh, h));
          const loose = (w: FaceNet, i: number): string[] => w.faces[i].loose.map((v) => `${w.x[v]},${w.y[v]}`).sort();
          expect(loose(net, g)).toEqual(loose(fresh, h));
        });
        for (const [e, h] of fresh.pairRef.entries()) expect(netPair(fresh, e)).toBe(arenaPair(b.p, h));
      }),
      { numRuns: Math.ceil(RUNS / 10) },
    );
    const of = (k: string): number => seen.get(k) ?? 0;
    console.log(`netLand: ${JSON.stringify([...seen].sort((x, y) => (x[0] < y[0] ? -1 : 1)))}`);
    expect(of('cuts')).toBeGreaterThanOrEqual(RUNS);
    // The named differences are rare: 13 cuts of 140 196 over twelve seeds (checks/M0-a-07-notes.md, S3-2).
    expect(of('offRings') + of('acrossTip') + of('outsideJoin') + of('twoFaults')).toBeLessThanOrEqual(Math.max(3, of('cuts') / 1000));
    // The families were met.
    expect(of('ok')).toBeGreaterThan(of('cuts') / 10);
    for (const k of ['join', 'kept', 'keeper', 'E_NOT_TWO_CROSSINGS']) expect(of(k), k).toBeGreaterThan(0);
    if (RUNS >= 10_000) for (const k of ['E_HOLE_CONTACT', 'E_KEPT']) expect(of(k), k).toBeGreaterThan(0);
  }, HARD);
});

// ---- the hand faces -------------------------------------------------------------------------------------------------------------

const DB = [{ role: 'district_bound' as const, entity: 'q:1' }];
const SQUARE: readonly Pt[] = [[1000, 500], [3000, 500], [3000, 1800], [1000, 1800]];

/** The frame, a closed ring, and chains in batches of their own; the face at a point inside. */
function arena(ring: readonly Pt[], at: Pt, chains: readonly (readonly Pt[])[] = [], holes: readonly (readonly Pt[])[] = [], level: 0 | 1 = 1): { p: Plat; f: FaceId } {
  const p = framed();
  commit(p, level, (o) => insertChain(o, lattice(ring), [{ role: level === 0 ? 'shore' : 'district_bound', entity: 'r:1' }], 'mandatory', { closed: true }));
  holes.forEach((h, i) => commit(p, 1, (o) => insertChain(o, lattice(h), [{ role: 'district_bound', entity: `h:${i}` }], 'mandatory', { closed: true })));
  chains.forEach((c, i) => commit(p, 1, (o) => insertChain(o, lattice(c), [{ role: 'way', entity: `c:${i}` }], 'mandatory')));
  return { p, f: faceAt(p, 1, ...at) };
}

/** The cut on both, either way round; the net's answer to the cut as given: 'ok' with the points it landed on, or the refusal. */
function both({ p, f }: { p: Plat; f: FaceId }, cut: readonly Pt[], expected: 'same' | 'offRings' | 'acrossTip' | 'outsideJoin' = 'same'): { code: string; detail: string; at: Pt[]; parts: string[] } {
  const before = state(p);
  let first: { code: string; detail: string; at: Pt[]; parts: string[] } | null = null;
  for (const c of [cut, [...cut].reverse()]) {
    const net = readNet(p, 1, [f]);
    const n = cutNet(net, 0, lattice(c), DB);
    const said = compare(net, askArena(p, f, c, DB), n);
    expect(expected === 'same' ? ['same'] : ['same', expected], `${JSON.stringify(c)}: ${said}`).toContain(said);
    first ??= n.ok
      ? { code: said === 'same' ? 'ok' : said, detail: '', at: n.value.vertices.map((v): Pt => [net.x[v], net.y[v]]), parts: [...new Set([n.value.left, n.value.right])].map((g) => netRings(net, g).join(';')) }
      : { code: said === 'same' ? n.code : said, detail: n.detail, at: [], parts: [] };
  }
  expect(state(p)).toBe(before);
  return first as NonNullable<typeof first>;
}

const TWO = 'E_NOT_TWO_CROSSINGS';

describe('(a) an end takes the nearest vertex, else the nearest edge, of the whole net', () => {
  it('within attractCm of the outline it is drawn onto it; a centimetre farther it is on no boundary', () => {
    const a = arena(SQUARE, [2000, 1000]);
    expect(both(a, [[974, 1100], [3026, 1100]]).at).toEqual([[1000, 1100], [3000, 1100]]);
    expect(both(a, [[973, 1100], [3000, 1100]]).code).toBe(TWO);
    expect(both(a, [[1026, 1100], [3000, 1100]]).at[0]).toEqual([1000, 1100]);
  });

  it('a vertex within attractCm wins over a nearer edge', () => {
    const a = arena(SQUARE, [2000, 1000]);
    expect(both(a, [[1000, 526], [3000, 1100]]).at[0]).toEqual([1000, 500]);
    expect(both(a, [[1000, 527], [3000, 1100]]).at[0]).toEqual([1000, 527]);
  });

  it('of two edges equally near it takes the one whose ends come first by position', () => {
    // On the bisector of a corner with arms along (1, 0) and (7, 24) / 25: 24 cm from both, 40 cm from the corner.
    const a = arena([[1000, 500], [3500, 500], [1700, 2900]], [2000, 1200]);
    expect(both(a, [[1032, 524], [2600, 1700]]).at).toEqual([[1032, 500], [2600, 1700]]);
  });

  it('beside another face\'s edge it lands there, and the cut is refused — by the nearer of the two, not by the rings', () => {
    const a = arena(SQUARE, [2000, 1000], [[[970, 900], [970, 1400]]]);
    const r = both(a, [[984, 1100], [3000, 1100]]);
    expect([r.code, r.detail]).toEqual([TWO, OFF_RINGS]);
    expect(both(a, [[986, 1100], [3000, 1100]]).at[0]).toEqual([1000, 1100]);
  });

  it('a vertex of another face 40 cm from the outline takes an end 20 cm from both: what is read reaches past attractCm', () => {
    const a = arena(SQUARE, [2000, 1000], [[[960, 900], [700, 900]]]);
    expect(both(a, [[980, 905], [3000, 1100]]).code).toBe(TWO);
    expect(both(a, [[980, 930], [3000, 1100]]).at[0]).toEqual([1000, 930]);
  });

  it('an end on an edge that leaves the outline at an acute angle: refused by name where the arena goes along it to the corner', () => {
    const a = arena(SQUARE, [2000, 1000], [[[1000, 500], [1160, 470]]]);
    const s = askArena(a.p, a.f, [[1060, 500], [2900, 1800]], DB, true);
    expect(s.code).toBe('ok');
    const left = { p: a.p, f: faceAt(a.p, 1, 1200, 1500) };
    const rows = [{ role: 'district_bound' as const, entity: 'q:2' }];
    const cut: Pt[] = [[1072, 476], [1700, 1800]];
    const arenaSays = askArena(left.p, left.f, cut, rows);
    expect([arenaSays.code, arenaSays.rings.every((r) => r.includes('1000,500'))]).toEqual(['ok', true]);
    expect(both(left, cut, 'offRings')).toMatchObject({ code: 'offRings', detail: OFF_RINGS });
  });
});

describe('(b) on an edge it is placed by the placement rule', () => {
  it('on slanted edges, at every quarter of a metre', () => {
    const a = arena([[1000, 517], [2963, 430], [3131, 1702], [1177, 1851]], [2000, 1000]);
    const placed = new Set<string>();
    for (let i = 1; i < 40; i++) {
      const y = 700 + 25 * i;
      const x = Math.round(1000 + ((y - 517) * 177) / 1334);
      const r = both(a, [[x + (i % 5) - 2, y], [3050, 1000 + 7 * i]]);
      expect(r.code).toBe('ok');
      placed.add(r.at[0].join(','));
    }
    expect(placed.size).toBe(39);
  });

  it('on a coarser edge already split, it is placed on the run\'s own route', () => {
    // A star of level 0 with slanted edges; each cut of level 1 leaves a vertex up to 0.71 cm beside the run, the next
    // is placed on the run, not on the piece between two such vertices.
    const a = arena([[1000, 517], [2963, 430], [3131, 1702], [1177, 1851]], [2000, 1000], [[[1100, 1300], [600, 1350]], [[1057, 900], [500, 950]], [[1080, 1100], [500, 1150]]], [], 0);
    commit(a.p, 1, (o) => insertChain(o, lattice([[1950, 473], [2100, 1782]]), [{ role: 'way', entity: 'way:9' }], 'mandatory'));
    const f = faceAt(a.p, 1, 1400, 1000);
    const net = readNet(a.p, 1, [f]);
    expect(net.pairLevel.filter((l, e) => l === 0 && net.side[2 * e] + net.side[2 * e + 1] === -1).length).toBeGreaterThan(4);
    for (let y = 560; y < 1820; y += 13) both({ p: a.p, f }, [[Math.round(1000 + ((y - 517) * 177) / 1334), y], [2020, 1100]]);
  });

  it('where no point of the edge is clear it falls back onto the nearer end', () => {
    // The corner at (1000, 500) is 11° wide; a chain from outside splits its lower arm at (1100, 500), 20 cm from the
    // upper one: no point between the corner and that vertex may be split.
    const a = arena([[1000, 500], [3000, 500], [3000, 900]], [2500, 600], [[[1100, 500], [1100, 200]]]);
    expect(both(a, [[1060, 500], [3000, 740]]).at).toEqual([[1100, 500], [3000, 740]]);
    expect(both(a, [[1040, 500], [3000, 740]]).code).toBe(TWO);
    expect(both(a, [[1140, 500], [3000, 740]]).at[0]).toEqual([1140, 500]);
    // Past that vertex the arm splits again from where it stands 25 cm from the upper one: 127 cm from the corner is 24.9 off.
    expect(both(a, [[1127, 500], [3000, 740]]).at[0]).toEqual([1128, 500]);
  });

  it('two ends across the tip of an acute corner: refused by name where a later pass of the insertion seats the second', () => {
    const a = arena([[1924, 831], [2027, 1119], [1913, 892]], [1950, 930]);
    expect(askArena(a.p, a.f, [[1971, 1008], [1978, 981]], DB).code).toBe('ok');
    expect(both(a, [[1971, 1008], [1978, 981]], 'acrossTip')).toMatchObject({ code: 'acrossTip', detail: ACROSS_TIP });
  });
});

describe('(b) a thin triangle beside a split pair (checks/M0-a-07-notes.md, N-s3c-1, N-s3c-2)', () => {
  // The triangle's face is cut first, by (1100, 520) – (1150, 500): its part (1000, 500), (1150, 500), (1100, 520) has its
  // third vertex 20 cm from the edge (1000, 500) – (1150, 500), which a cut of the face round it then ends on.
  const build = (): { p: Plat; f: FaceId } => {
    const { p } = arena([[900, 100], [3200, 100], [3200, 1000], [900, 1000]], [950, 300], [[[1150, 500], [1150, 300]], [[1100, 520], [1100, 800]]], [[[1000, 500], [3000, 500], [3000, 900]]]);
    commit(p, 1, (o) => splitFace(o, faceAt(p, 1, 2500, 600), lattice([[1100, 520], [1150, 500]]), { rows: DB }));
    return { p, f: faceAt(p, 1, 950, 300) };
  };
  const a = build();
  const boundary = /touches or crosses the boundary edge \(1000, 500\)–\(1150, 500\)/;
  const bent = /the insertion would bend the judged cut/;
  it.each([
    [1100, 500, boundary], [1090, 500, boundary], [1110, 500, boundary], [1125, 500, /within attractCm of the boundary vertex \(1150, 300\)/],
    [1100, 474, bent], [1100, 476, bent], [1100, 480, bent], [1095, 475, bent], [1105, 475, bent], [1090, 474, bent],
  ] as const)('from (%i, %i) straight down: refused alike, both ways round', (x, y, why) => {
    const r = both(a, [[x, y], [x, 100]]);
    expect(r.code).toBe(TWO);
    expect(r.detail).toMatch(why);
  });

  it('from (1075, 500): cut alike, though the part beside the triangle\'s third vertex is joined to it by an edge of the triangle alone', () => {
    expect(both(a, [[1075, 500], [1075, 100]])).toMatchObject({ code: 'ok', at: [[1075, 500], [1075, 100]] });
  });
});

describe('where an end finds no clear place, both refuse (Q283; checks/M0-a-07-notes.md, N-s3-1)', () => {
  // Two edges 17° apart at (1650, 792). The cut's first end splits one, its second is judged on the other; with the
  // first in place the second falls back onto the corner, and the segment between them is the edge just split.
  const FELL = 'the insertion bent the judged cut between (1591, 856) and (1627, 835): an end found no clear place on its edge and fell back along the boundary (§3.6 (2); C-0214)';
  const cut: Pt[] = [[1591, 856], [1628, 836]];
  const spike: Pt[] = [[1650, 792], [1556, 965]];

  it.each([
    ['another face behind it', [[1650, 792], [1619, 299], [2600, 600], [2400, 1500], [1532, 1700], [1519, 932]], [spike]],
    ['the same face on both sides', [[1650, 792], [1619, 299], [2600, 600], [2400, 1500], [1100, 1700], [1100, 700]], [spike, [[1650, 792], [1519, 932]]]],
  ] as const)('the edge just split has %s: E_NOT_TWO_CROSSINGS, nothing written', (_, ring, chains) => {
    const a = arena(ring, [2000, 1000], chains);
    const stood = state(a.p);
    expect(askArena(a.p, a.f, cut, DB)).toMatchObject({ code: TWO, slip: false, detail: FELL });
    expect(state(a.p)).toBe(stood);
    expect(cutNet(readNet(a.p, 1, [a.f]), 0, lattice(cut), DB)).toMatchObject({ ok: false, code: TWO });
  });
});

describe('(c) the points are thinned, and then two consecutive ones within attractCm refuse the cut', () => {
  const a = arena(SQUARE, [2000, 1000]);
  it.each([[24, 'ok', 3], [25, TWO, 0], [26, TWO, 0], [27, 'ok', 4]] as const)('a step of %i cm: %s', (d, code, points) => {
    for (const step of [[d, 0], [0, d]] as const) {
      const r = both(a, [[1000, 1000], [1500, 1100], [1500 + step[0], 1100 + step[1]], [3000, 1300]]);
      expect([r.code, r.at.length]).toEqual([code, points]);
      if (code === TWO) expect(r.detail).toMatch(/lie within attractCm: the insertion would join them/);
    }
  });

  it('points the thinning drops refuse nothing, though each stands within attractCm of the next', () => {
    const r = both(a, [[1000, 1000], [1500, 1100], [1512, 1100], [1524, 1100], [1530, 1100], [3000, 1300]]);
    expect(r.code).toBe('ok');
    expect(r.at).toEqual([[1000, 1000], [1500, 1100], [1530, 1100], [3000, 1300]]);
  });

  it('a cut of two points drawn into one is a chain of one vertex', () => {
    const c = arena([[1868, 1884], [1696, 1306], [2000, 600], [2210, 1397]], [1950, 1300]);
    expect(both(c, [[1892, 1864], [1861, 1857]]).code).toBe('E_DEGENERATE');
    expect(both(c, [[1900, 1840], [1855, 1840]]).code).toBe('ok');
  });
});

describe('a last segment of 25 to 26 cm between new vertices', () => {
  it.each([
    [[[2045, 829], [2040, 890], [1947, 947]], [[2008, 910], [1962, 891]]],
    [[[2530, 1165], [2636, 1183], [2622, 1213]], [[2598, 1201], [2591, 1163]]],
    [[[2463, 688], [2634, 690], [2523, 727], [2446, 739]], [[2564, 690], [2585, 707]]],
  ] as const)('two landings, each placed on its edge: the cut stands, as the insertion and the loader have it (%j)', (ring, cut) => {
    const mean = (i: 0 | 1): number => Math.round(ring.reduce((n, q) => n + q[i], 0) / ring.length);
    const r = both(arena(ring, [mean(0), mean(1)]), cut);
    expect(r.code).toBe('ok');
    expect(Math.hypot(r.at[0][0] - r.at[1][0], r.at[0][1] - r.at[1][1])).toBeLessThanOrEqual(26);
  });

  it('from a landing to the bend of an earlier cut: cut by both, for the loader\'s proof lets it stand (Q284; netRecord.test.ts loads it)', () => {
    const cuts: readonly (readonly Pt[])[] = [[[1000, 1500], [1527, 1066], [3000, 1700]], [[1000, 1000], [3000, 1150]], [[1527, 1035], [1527, 1066]]];
    const at: readonly Pt[] = [[2000, 1000], [2000, 900], [1100, 1200]];
    const a = arena(SQUARE, [2000, 1000]);
    const b = arena(SQUARE, [2000, 1000]);
    const net = readNet(b.p, 1, [b.f]);
    cuts.forEach((cut, k) => {
      const f = faceAt(a.p, 1, ...at[k]);
      const g = net.faces.findIndex((_, i) => netRings(net, i).join(';') === arenaRings(a.p, f).join(';'));
      const n = cutNet(net, g, lattice(cut), DB);
      expect(compare(net, askArena(a.p, f, cut, DB, true), n)).toBe('same');
      expect(n.ok, `cut ${k}`).toBe(true);
      if (k < 2 || !n.ok) return;
      const [u, v] = n.value.vertices;
      const length = Math.hypot(net.x[u] - net.x[v], net.y[u] - net.y[v]);
      expect(length >= 25 && length <= 26, `${length} cm`).toBe(true);
    });
  });
});

describe('(d) the contact rules of planCut on the face\'s rings', () => {
  const L: readonly Pt[] = [[1000, 500], [3000, 500], [3000, 1200], [2000, 1200], [2000, 1800], [1000, 1800]];
  const ell = arena(L, [1500, 1000]);
  it.each([[25, TWO], [26, TWO], [27, 'ok']] as const)('a reflex vertex %i cm from the cut: %s', (d, code) => {
    const r = both(ell, [[1000, 1200 - d], [3000, 1200 - d]]);
    expect(r.code).toBe(code);
    if (code === TWO) expect(r.detail).toMatch(/within attractCm of the boundary vertex \(2000, 1200\)/);
    expect(both(ell, [[2000 - d, 500], [2000 - d, 1800]]).code).toBe(code);
  });

  it.each([[25, TWO], [26, TWO], [27, 'ok']] as const)('a notch\'s tip %i cm from the cut, far from both its ends: %s', (d, code) => {
    const a = arena([[1000, 500], [3000, 500], [3000, 1800], [2100, 1800], [2000, 1200], [1900, 1800], [1000, 1800]], [1500, 1000]);
    const r = both(a, [[1000, 1200 - d], [3000, 1200 - d]]);
    expect(r.code).toBe(code);
    if (code === TWO) expect(r.detail).toMatch(/within attractCm of the boundary vertex \(2000, 1200\)/);
  });

  it('a cut outside, along an edge, on one edge, of one point, crossing or folding on itself, doubling back', () => {
    expect(both(ell, [[3000, 1000], [2000, 1600]]).code).toBe(TWO);
    expect(both(ell, [[1000, 500], [3000, 530]]).code).toBe(TWO);
    expect(both(ell, [[1000, 700], [1000, 900]]).code).toBe(TWO);
    expect(both(ell, [[1000, 700], [1000, 700]]).code).toBe(TWO);
    expect(both(ell, [[1000, 700], [1300, 900], [1300, 700], [1000, 900]]).code).toBe(TWO);
    expect(both(ell, [[1000, 700], [1500, 900], [1100, 750], [1500, 500]]).code).toBe(TWO);
    expect(both(ell, [[1000, 700], [1500, 700], [1500, 900], [1480, 720], [1480, 500]]).code).toBe(TWO);
    expect(both(ell, [[1000, 700], [1300, 700], [1300, 900], [1000, 900]]).code).toBe('ok');
  });

  it('an antenna is boundary: a cut ends on it, never crosses it', () => {
    const a = arena(SQUARE, [1200, 1000], [[[2000, 500], [2000, 1100]]]);
    expect(both(a, [[1000, 900], [3000, 900]]).code).toBe(TWO);
    expect(both(a, [[1000, 900], [2000, 900]]).code).toBe('ok');
    expect(both(a, [[2000, 1100], [2000, 1800]]).code).toBe('ok');
    expect(both(a, [[2000, 900], [2300, 1000], [2300, 700], [2000, 700]]).code).toBe('ok');
  });

  it('holes: a slit joins one to the outline, a cut between two is E_HOLE_CONTACT, a pocket is cut off one', () => {
    const hole = (x: number): Pt[] => [[x, 900], [x + 400, 900], [x + 400, 1300], [x + 200, 1000], [x, 1300]];
    const a = arena(SQUARE, [1100, 600], [], [hole(1400), hole(2200)]);
    expect(both(a, [[1000, 700], [1400, 900]])).toMatchObject({ code: 'ok', parts: [expect.stringContaining(';') as string] });
    expect(both(a, [[1800, 1000], [2200, 1000]]).code).toBe('E_HOLE_CONTACT');
    // The pocket under a hole's notch: the hole's ring is cut in two, the other hole stays with the rest.
    const pocket = both(a, [[1400, 1300], [1800, 1300]]);
    expect(pocket.code).toBe('ok');
    expect(pocket.parts.map((s) => s.split(';').length).sort()).toEqual([1, 3]);
    // A hole inside the notch goes to the pocket, the one outside it stays.
    const nested = arena(SQUARE, [1100, 600], [], [[[1400, 700], [2200, 700], [2200, 1500], [2000, 900], [1600, 900], [1400, 1500]], [[1750, 1100], [1850, 1100], [1800, 1200]], [[2600, 700], [2700, 700], [2650, 800]]]);
    const both2 = both(nested, [[1400, 1500], [2200, 1500]]);
    expect(both2.parts.map((s) => [s.includes('1750,1100'), s.includes('2600,700'), s.split(';').length]).sort()).toEqual([[false, true, 3], [true, false, 2]]);
    // A cut across: each hole goes to the part that holds it.
    const across = both(a, [[2000, 500], [2000, 1800]]);
    expect(across.parts.map((s) => s.split(';').length)).toEqual([2, 2]);
    expect(across.parts[0]).toContain('1400,900');
    expect(across.parts[1]).toContain('2200,900');
  });

  it.each([[0, TWO], [26, TWO], [27, 'ok']] as const)('a vertex on no ring %i cm from the cut: %s', (d, code) => {
    const a = arena(SQUARE, [2000, 1000]);
    expect(isolate(a.p, 2000, 1000 + d)).toBe(true);
    expect(both({ p: a.p, f: faceAt(a.p, 1, 1200, 600) }, [[1000, 1000], [3000, 1000]]).code).toBe(code);
  });
});
