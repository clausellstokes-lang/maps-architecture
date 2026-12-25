// M0-a-11, hardening round S9 (Q221, Q197 (a)): the engine's fourth and last reading, `fine`, and the step that undoes
// the crossings the validator's millimetre grid makes (uncross.ts). Two causes made `skeleton()` lose lawful faces:
//   * a town's river. Its banks are offsets of one course, so the ridge vertex between them runs 1 000 to 500 000 cm along
//     the channel per centimetre of offset time, and the three earlier readings' coincidence scale, 10⁻⁹ of the face's
//     extent, joins events that are different events there: one river in thirteen took its downgrade. The fine reading
//     joins only what coincides to the coordinates' precision (1e-7 cm), with no millimetre joins;
//   * small faces whose skeleton is right and whose node, rounded to the millimetre, lands across an arc it passes.
// The faces are `fine-class.json`'s (its `what` names the classes): each validates for every use the contract admits, its
// whole result byte for byte, and is read once more here from the definitions, without the validator's code. The reading's
// own three differences from the strict one are pinned where only they show: on `runEngine` called directly.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { coalesce, type RawGraph } from '../../src/skeleton/coalesce.js';
import { buildLines, runEngine, type EngineReading, type Lines } from '../../src/skeleton/engine.js';
import { prepareRings } from '../../src/skeleton/prepare.js';
import { skeleton, skeletonEventLimit, validateSkeleton, type SkeletonGraph, type SkeletonUse } from '../../src/skeleton/index.js';
import { uncross } from '../../src/skeleton/uncross.js';
import type { LatticePoint } from '../../src/types/index.js';
import { pt, TIMEOUT } from './support.js';

const USES: SkeletonUse[] = ['roof', 'spine', 'regions'];

interface Face {
  name: string;
  class: string;
  uses: SkeletonUse[];
  rings: number[][];
  digest: Partial<Record<SkeletonUse, string>>;
  events: number;
}

const FINE: { faces: Face[] } = JSON.parse(readFileSync(new URL('./fine-class.json', import.meta.url), 'utf8'));
const SPIKE: { fixed: Face[]; cured: Face[] } = JSON.parse(readFileSync(new URL('./spike-class.json', import.meta.url), 'utf8'));

function ringsOf(flat: readonly number[][]): LatticePoint[][] {
  return flat.map((r) => {
    const ring: LatticePoint[] = [];
    for (let k = 0; k < r.length; k += 2) ring.push(pt(r[k], r[k + 1]));
    return ring;
  });
}

function faceNamed(name: string): LatticePoint[][] {
  const f = [...FINE.faces, ...SPIKE.fixed, ...SPIKE.cured].find((x) => x.name === name);
  if (f === undefined) throw new Error(`no face ${name}`);
  return ringsOf(f.rings);
}

/** The result's JSON with −0 marked and its SHA-256's first 16 hex digits (golden.test.ts's digest). */
function digestOf(v: unknown): string {
  const text = JSON.stringify(v, (_k, x: unknown) => (typeof x === 'number' && Object.is(x, -0) ? '-0' : x));
  return createHash('sha256').update(text).digest('hex').slice(0, 16);
}

function graphOf(rings: LatticePoint[][], use: SkeletonUse, r = skeleton(rings, use)): SkeletonGraph {
  if (!r.ok || r.value.kind !== 'skeleton') throw new Error(`${use}: expected a validated skeleton, got ${JSON.stringify(r).slice(0, 300)}`);
  expect(r.warnings).toEqual([]);
  return r.value;
}

/**
 * A graph read from the definitions, in plain doubles: '' when it is connected with one independent cycle a hole and no
 * two of its arcs cross more than 0.5 cm from all four of their ends.
 */
function wrong(g: SkeletonGraph): string {
  const group = g.nodes.map((_, i) => i);
  const find = (i: number): number => {
    let r = i;
    while (group[r] !== r) r = group[r];
    return r;
  };
  let parts = g.nodes.length;
  for (const e of g.arcs) {
    const a = find(e.a);
    const b = find(e.b);
    if (a === b) continue;
    group[a] = b;
    parts -= 1;
  }
  if (parts !== 1) return `${parts} parts`;
  if (g.arcs.length - g.nodes.length + 1 !== g.rings.length - 1) return `${g.arcs.length - g.nodes.length + 1} cycles`;
  const side = (i: number, j: number, k: number): number => {
    const [p, q, r] = [g.nodes[i], g.nodes[j], g.nodes[k]];
    return (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
  };
  for (let i = 0; i < g.arcs.length; i += 1) {
    for (let j = i + 1; j < g.arcs.length; j += 1) {
      const { a, b } = g.arcs[i];
      const { a: c, b: d } = g.arcs[j];
      const sc = side(a, b, c);
      const sd = side(a, b, d);
      if (!(sc * sd < 0 && side(c, d, a) * side(c, d, b) < 0)) continue;
      const w = sc / (sc - sd);
      const x = g.nodes[c].x + w * (g.nodes[d].x - g.nodes[c].x);
      const y = g.nodes[c].y + w * (g.nodes[d].y - g.nodes[c].y);
      const far = Math.min(...[a, b, c, d].map((v) => Math.hypot(g.nodes[v].x - x, g.nodes[v].y - y)));
      if (far > 0.5) return `arcs ${i} and ${j} cross ${far} cm from their ends`;
    }
  }
  return '';
}

/** One reading of the rings run alone, as skeleton.ts sets it up, and a graph of it judged by the validator. */
function readAlone(rings: LatticePoint[][], reading: EngineReading): { status: string; raw: RawGraph; n: number; ringStart: Int32Array; lines: Lines; valid: (g: RawGraph) => boolean } {
  const prep = prepareRings(rings, 'spine');
  if (!prep.ok) throw new Error(`refused: ${prep.refusal}`);
  const { rings: clean, edges, n, r } = prep.value;
  const all = clean.flat();
  const ox = Math.min(...all.map((p) => p.x));
  const oy = Math.min(...all.map((p) => p.y));
  const ringStart = Int32Array.from([0, ...clean.map((_, k) => clean.slice(0, k + 1).reduce((a, q) => a + q.length, 0))]);
  const input = { xs: Float64Array.from(all, (p) => p.x - ox), ys: Float64Array.from(all, (p) => p.y - oy), ringStart };
  const run = runEngine(input, skeletonEventLimit(n, r), {}, reading);
  const valid = (g: RawGraph): boolean =>
    validateSkeleton({ kind: 'skeleton', use: 'spine', rings: clean, edges, nodes: g.nodes.map((q) => ({ x: q.x + ox, y: q.y + oy, t: q.t })), arcs: g.arcs, faces: [], events: run.events }).ok;
  return { status: run.status, raw: { nodes: run.nodes, arcs: run.arcs }, n, ringStart, lines: buildLines(input), valid };
}

describe('faces the three earlier readings lose and the fine reading validates (§3.8; Q221, Q197 (a), hardening round S9)', () => {
  it('the fixture holds the diagnosed faces: five rivers, fourteen stress faces, sixteen converging ones', () => {
    const by = FINE.faces.reduce<Record<string, number>>((a, f) => ({ ...a, [f.class]: (a[f.class] ?? 0) + 1 }), {});
    expect(by).toEqual({ '(5)': 3, '(6)': 1, '(8)': 1, '(2)-(3)': 14, '(7)': 16 });
  });

  it.each(FINE.faces.map((f) => [f.name, f.class, f] as const))('%s %s: validates for every use the contract admits, byte for byte', { timeout: TIMEOUT }, (_name, _cls, f) => {
    const rings = ringsOf(f.rings);
    const spine = graphOf(rings, 'spine');
    expect(wrong(spine)).toBe('');
    expect(validateSkeleton(spine).ok).toBe(true);
    for (const use of USES) {
      const r = skeleton(rings, use);
      if (!f.uses.includes(use)) {
        // a face whose sharpest corner lies in [1°, 5°) is still refused for roof without running (§3.8's 5°)
        expect(use).toBe('roof');
        expect(r.ok && r.value.kind === 'downgrade' && r.value.cause).toMatchObject({ code: 'contract', refusal: 'sharpCorner' });
        continue;
      }
      const g = graphOf(rings, use, r);
      expect(g.events).toBe(f.events);
      expect({ ...g, use: 'spine' }).toEqual(spine);
      expect(digestOf(r)).toBe(f.digest[use]);
    }
  });
});

describe('the fine reading alone: what it does not join', () => {
  it('the fusion harness’s river of seed 7: its graph, coalesced within 1 cm, validates with no crossing undone', () => {
    // through the service the crossings' step would rescue this face even at the extent's scale
    const river = SPIKE.cured.find((f) => f.class === '(4)');
    if (river === undefined) throw new Error('spike-class.json: no class (4)');
    const r = readAlone(ringsOf(river.rings), 'fine');
    expect(r.status).toBe('ok');
    expect(r.valid(coalesce(r.raw, r.n, r.lines) ?? r.raw)).toBe(true);
  });

  it.each([['spike-2#1510'], ['holed-slab-2#1318'], ['spike-1#249']])('%s: a fold takes both neighbours only where they coincide', (name) => {
    const r = readAlone(faceNamed(name), 'fine');
    expect(r.status).toBe('ok');
    const merged = coalesce(r.raw, r.n, r.lines);
    const graphs = [coalesce(r.raw, r.n, r.lines, 0.5) ?? r.raw, merged ?? r.raw, r.raw];
    expect([merged ?? r.raw, r.raw, ...graphs.map((g) => uncross(g, r.n, r.ringStart) ?? g)].some((g) => r.valid(g))).toBe(true);
  });
});

describe('the step that undoes the grid’s crossings, on the graphs that need its reach (uncross.ts)', () => {
  it('regstar-16920#2928, coalesced within 5 mm: more than eight sweeps', () => {
    const r = readAlone(faceNamed('regstar-16920#2928'), 'fine');
    const g = coalesce(r.raw, r.n, r.lines, 0.5) ?? r.raw;
    expect(r.valid(g)).toBe(false);
    const u = uncross(g, r.n, r.ringStart);
    expect(u !== null && r.valid(u)).toBe(true);
  });

  it('conv-2#25861 coalesced within 5 mm and conv-2#12776 as the engine left it: crossings beside arcs under 1 cm', () => {
    const p = readAlone(faceNamed('conv-2#25861'), 'fine');
    const q = readAlone(faceNamed('conv-2#12776'), 'fine');
    for (const [r, g] of [[p, coalesce(p.raw, p.n, p.lines, 0.5) ?? p.raw], [q, q.raw]] as const) {
      expect(r.valid(g)).toBe(false);
      const u = uncross(g, r.n, r.ringStart);
      expect(u !== null && r.valid(u)).toBe(true);
    }
  });
});

describe('a rescued river’s place and form (§3.8 *Decision*: derived again from the same rings, identically)', { timeout: TIMEOUT }, () => {
  const RIVER = faceNamed('relief-60/coarse/280/S3');
  let made: SkeletonGraph | undefined;
  const base = (): SkeletonGraph => (made ??= graphOf(RIVER, 'spine'));
  const xs = RIVER.flat().map((p) => p.x);
  const ys = RIVER.flat().map((p) => p.y);
  const RANGE = 8_388_607;

  it.each([
    ['the origin', -Math.min(...xs), -Math.min(...ys)],
    ['40 km away', 4_000_000, -4_000_000],
    ['the lattice’s far corner', RANGE - Math.max(...xs), RANGE - Math.max(...ys)],
  ])('moved to %s: the same arcs, faces, edges and events, its nodes and times within 1e-8 cm', (_where, dx, dy) => {
    const g = graphOf(RIVER.map((r) => r.map((p) => pt(p.x + dx, p.y + dy))), 'spine');
    const { nodes, arcs, faces, edges, events } = base();
    expect(g.arcs).toEqual(arcs);
    expect(g.faces).toEqual(faces);
    expect(g.edges).toEqual(edges);
    expect(g.events).toBe(events);
    expect(g.nodes.length).toBe(nodes.length);
    let far = 0;
    g.nodes.forEach((q, i) => {
      far = Math.max(far, Math.abs(q.x - dx - nodes[i].x), Math.abs(q.y - dy - nodes[i].y), Math.abs(q.t - nodes[i].t));
    });
    expect(far).toBeLessThan(1e-8);
  });

  it('started at another vertex, or reversed: the same graph byte for byte (its edges name the caller’s own indices)', () => {
    const { edges: _e, ...graph } = base();
    for (const form of [RIVER.map((r) => [...r.slice(151), ...r.slice(0, 151)]), RIVER.map((r) => [...r].reverse())]) {
      const { edges: _f, ...g } = graphOf(form, 'spine');
      expect(digestOf(g)).toBe(digestOf(graph));
    }
  });

  it('mirrored and turned a quarter, it validates', () => {
    expect(wrong(graphOf(RIVER.map((r) => r.map((p) => pt(-p.x, p.y))), 'spine'))).toBe('');
    expect(wrong(graphOf(RIVER.map((r) => r.map((p) => pt(-p.y, p.x))), 'spine'))).toBe('');
  });
});
