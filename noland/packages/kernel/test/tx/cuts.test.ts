// M0-a-06, hardening round S11, lines 6 to 8: a chain cut by `removeEdges` or by `retypeEdges`' `rekey` (§3.4 *Stretches*;
// §2.2 rule 5 *Cutting and joining a profiled chain*) keeps what every remaining edge reads.
//   Line 6 (Q194): a cut at a vertex finer than its chain — the end counts as a route vertex in every route planned.
//   Line 7: a stretch that holds every knot leaves two parts at two constants, each with its own.
//   Line 8: a `step` profile, and a step of two ordinals of a `linear` one, on a part whose chain order turns round.
import { describe, expect, it } from 'vitest';
import { dest, type Plat } from '../../src/arena/index.js';
import { resolve } from '../../src/arena/resolve.js';
import { retypeEdges, sampleProfile, tx, type AnyProfile } from '../../src/tx/index.js';
import type { Level } from '../../src/types/index.js';
import { rng } from './fuzzgen.js';
import { changed, cut, inside, KEY, linear, put, rekey, route, step, stretch, valid, valuesOf, type XY } from './knots.js';
import { framed, pt, snapshot, spec, vertexAtPoint } from './support.js';

const TOL = 1e-9;

describe('S11 line 6: a stretch cut at a vertex finer than its chain', () => {
  // An L1 way along y = 2000 and an L2 kerb leaving it at (1000, 2000), where the way is cut; with an own-level vertex at
  // (600, 2000) between its end and the cut, or not; with width knots 400 and 800 at its ends, or none.
  const wayPoints = (mid: boolean): XY[] => (mid ? [[0, 2000], [600, 2000], [4000, 2000]] : [[0, 2000], [4000, 2000]]);
  const KERB: XY[] = [[1000, 2000], [1000, 3000]];
  const laid = (mid: boolean, profiled: boolean): Plat => {
    const p = framed();
    const pts = wayPoints(mid);
    put(p, 1, 'way', 'way:a', pts, profiled ? [0, pts.length - 1] : []);
    put(p, 2, 'kerb', 'k:1', KERB);
    expect(p.vertices.level[vertexAtPoint(p, 1000, 2000)]).toBe(2);
    return p;
  };
  const near = (mid: boolean): XY[] => (mid ? [[0, 2000], [600, 2000], [1000, 2000]] : [[0, 2000], [1000, 2000]]);
  const FAR: XY[] = [[1000, 2000], [4000, 2000]];
  const ends = (pts: readonly XY[], profiled: boolean): number[] => (profiled ? [0, pts.length - 1] : []);

  for (const how of ['removed', 'rekeyed'] as const) {
    for (const side of ['far', 'near'] as const) {
      for (const mid of [false, true]) {
        for (const profiled of [false, true]) {
          it(`the ${side} part ${how}${mid ? ', an own-level vertex between' : ''}${profiled ? ', width knots 400 and 800 at the ends' : ''}`, () => {
            const p = laid(mid, profiled);
            const v = vertexAtPoint(p, 1000, 2000);
            const ref = side === 'far' ? stretch('way', 'way:a', [1000, 2000], [4000, 2000]) : stretch('way', 'way:a', [0, 2000], [1000, 2000]);
            const prof = profiled ? linear(400, 800) : undefined;
            const r = how === 'removed' ? cut(p, 1, ref, prof) : rekey(p, 1, ref, 'way:b', prof === undefined ? {} : { from: prof });
            expect(p.vertices.level[v]).toBe(1);
            expect(r.record.promoted).toEqual([v]);
            expect(r.warnings).toEqual(['W_PROMOTED']);
            const kept = side === 'far' ? [400, 500] : [500, 800];
            const moved = side === 'far' ? [500, 800] : [400, 500];
            expect(r.from).toEqual(profiled ? linear(...kept) : undefined);
            expect(r.to).toEqual(profiled && how === 'rekeyed' ? linear(...moved) : undefined);
            // the arena is the parts and the kerb inserted fresh
            const q = framed();
            const rest = side === 'far' ? near(mid) : FAR;
            const gone = side === 'far' ? FAR : near(mid);
            put(q, 1, 'way', 'way:a', rest, ends(rest, profiled));
            if (how === 'rekeyed') put(q, 1, 'way', 'way:b', gone, ends(gone, profiled));
            put(q, 2, 'kerb', 'k:1', KERB);
            expect(snapshot(p)).toEqual(snapshot(q));
          });
        }
      }
    }
  }

  it('a ring cut at two finer vertices, the stretch between them removed or rekeyed', () => {
    const ring: XY[] = [[1000, 1000], [3000, 1000], [3000, 3000], [1000, 3000]];
    for (const how of ['removed', 'rekeyed'] as const) {
      const p = framed();
      put(p, 1, 'wall', 'enceinte:1', ring, [0, 2], true);
      put(p, 2, 'kerb', 'k:1', [[2000, 1000], [2000, 300]]);
      put(p, 2, 'kerb', 'k:2', [[3000, 2000], [3700, 2000]]);
      const prof = linear(100, 500); // by arc length: 200 at (2000, 1000), 400 at (3000, 2000)
      const ref = stretch('wall', 'enceinte:1', [2000, 1000], [3000, 2000]);
      const r = how === 'removed' ? cut(p, 1, ref, prof) : rekey(p, 1, ref, 'enceinte:2', { from: prof });
      expect(r.record.promoted).toHaveLength(2);
      expect(r.warnings).toEqual(['W_PROMOTED']);
      // the rest runs from its lower (y, x) end, (2000, 1000), backwards round the ring to (3000, 2000)
      expect(route(p, 'wall', 'enceinte:1')).toEqual([[[2000, 1000], [1000, 1000], [1000, 3000], [3000, 3000], [3000, 2000]]]);
      expect(r.from).toEqual(linear(200, 100, 500, 400));
      expect(r.to).toEqual(how === 'rekeyed' ? linear(200, 400) : undefined);
    }
  });

  it('a stretch with BOTH ends finer, removed or rekeyed', () => {
    for (const how of ['removed', 'rekeyed'] as const) {
      const p = framed();
      put(p, 1, 'invisible', 'e:a', [[0, 2000], [4000, 2000]], [0, 1]);
      put(p, 2, 'kerb', 'k:1', [[1000, 2000], [1000, 3000]]);
      put(p, 2, 'kerb', 'k:2', [[3000, 2000], [3000, 1000]]);
      const ref = stretch('invisible', 'e:a', [1000, 2000], [3000, 2000]);
      const r = how === 'removed' ? cut(p, 1, ref, linear(400, 800)) : rekey(p, 1, ref, 'e:b', { from: linear(400, 800) });
      expect(r.record.promoted).toHaveLength(2);
      expect(route(p, 'invisible', 'e:a')).toEqual([[[0, 2000], [1000, 2000]], [[3000, 2000], [4000, 2000]]]);
      expect(r.from).toEqual(linear(400, 500, 700, 800));
      expect(r.to).toEqual(how === 'rekeyed' ? linear(500, 700) : undefined);
    }
  });

  it('a cut vertex the lattice put off the chain\'s line: the cut knot is the sample at its arc length on the route through it', () => {
    // On the line from (0, 2000) to (4000, 2333) the point at x = 1000 is y = 2083.25; the vertex is (1000, 2083).
    const p = framed();
    put(p, 1, 'way', 'way:a', [[0, 2000], [4000, 2333]], [0, 1]);
    put(p, 2, 'kerb', 'k:1', [[1000, 2083], [1000, 3000]]);
    expect(p.vertices.level[vertexAtPoint(p, 1000, 2083)]).toBe(2);
    const a = Math.sqrt(1000 * 1000 + 83 * 83);
    const b = Math.sqrt(3000 * 3000 + 250 * 250);
    const r = cut(p, 1, stretch('way', 'way:a', [1000, 2083], [4000, 2333]), linear(400, 800));
    expect(r.from).toEqual(linear(400, 400 + 400 * (a / (a + b))));
    expect((valuesOf(r.from) as number[])[1]).toBe(499.9979351297774);
  });

  it('a linear profile cut at a finer vertex on the chain\'s line: the remaining part samples as before at every route vertex it keeps', () => {
    const p = framed();
    put(p, 1, 'way', 'way:a', [[0, 2000], [700, 2000], [1600, 2000], [2900, 2000], [4000, 2000]], [0, 2, 4]);
    put(p, 2, 'kerb', 'k:1', [[2300, 2000], [2300, 3000]]);
    const prof = linear(400, 910, 635);
    const before = sampleProfile(p, prof, 'way:a', KEY, 'perVertex') as number[];
    const r = cut(p, 1, stretch('way', 'way:a', [2300, 2000], [4000, 2000]), prof);
    const after = sampleProfile(p, r.from as AnyProfile, 'way:a', KEY, 'perVertex') as number[];
    expect(route(p, 'way', 'way:a')[0]).toHaveLength(4);
    for (let i = 0; i < 3; i++) expect(Math.abs(after[i] - before[i])).toBeLessThanOrEqual(TOL);
  });

  it('property: chains of L1 to L3 along one line, any stretch between two vertices of a chain rekeyed: no writer throws', () => {
    const seen = { cuts: 0, finer: 0, refused: [] as string[] };
    for (let s = 1; s <= 250; s++) {
      const r = rng(s * 7919);
      const int = (a: number, b: number): number => a + Math.floor(r() * (b - a + 1));
      const p = framed();
      const live = new Map<string, Level>();
      const levels = Array.from({ length: int(2, 5) }, () => int(1, 3) as Level).sort((a, b) => a - b);
      levels.forEach((level, i) => {
        const xs = [...new Set(Array.from({ length: int(2, 4) }, () => int(1, 39) * 100))].sort((a, b) => a - b);
        if (xs.length < 2) return;
        put(p, level, 'invisible', `e:${i}`, xs.map((x) => [x, 2000] as const));
        live.set(`e:${i}`, level);
      });
      for (let k = 0; k < 5; k++) {
        const names = [...live.keys()];
        if (names.length === 0) break;
        const from = names[int(0, names.length - 1)];
        const level = live.get(from) as Level;
        const view = resolve(p, { role: 'invisible', entity: from }, KEY);
        if (view.view !== 'edges' || view.runs.length === 0) break;
        const run = view.runs[int(0, view.runs.length - 1)];
        const vs = [p.halfEdges.origin[run[0]], ...run.map((h) => dest(p, h))];
        const i = int(0, vs.length - 2);
        const j = int(i + 1, vs.length - 1);
        const at = (v: number): ReturnType<typeof pt> => pt(p.vertices.x[v], p.vertices.y[v]);
        const finer = [vs[i], vs[j]].some((v) => p.vertices.level[v] > level);
        const to = `f:${s}:${k}`;
        const x = tx(p, spec(level, { rederivesFrom: 0 as never }), (o) => retypeEdges(o, { chain: { role: 'invisible', entity: from }, from: at(vs[i]), to: at(vs[j]) }, [], [], { from, to }));
        seen.cuts++;
        if (finer) seen.finer++;
        if (!x.ok) {
          seen.refused.push(`${x.code} ${x.detail}`);
          continue;
        }
        valid(p);
        live.set(to, level);
        if (resolve(p, { role: 'invisible', entity: from }, KEY).view !== 'edges' || route(p, 'invisible', from).length === 0) live.delete(from);
      }
    }
    // A refusal is of the one class the re-levelling leaves (Q181, a later round's), met at ends of any level: a finer batch
    // that dissolves a coarser vertex.
    for (const t of seen.refused) expect(t).toMatch(/^E_INVARIANT an L[23] batch wrote the L[12] index \(.*\) outside its promotions and demotions$/);
    expect(seen.refused.length).toBeLessThan(seen.cuts / 20);
    expect(seen.finer).toBeGreaterThan(100);
    expect(seen.cuts).toBeGreaterThan(seen.finer);
  }, 240_000);
});

describe('S11 line 7: a stretch that holds every knot leaves each part its own constant', () => {
  const XS = [500, 1000, 1600, 2600, 3000, 4000];
  const line = (xs: readonly number[]): XY[] => xs.map((x) => [x, 2000]);

  it('two constants: a cut knot on each part; every sample inside every remaining edge as before', () => {
    const p = framed();
    put(p, 1, 'invisible', 'e:a', line(XS), [2, 3]);
    const before = inside(p, 'invisible', 'e:a', linear(400, 800));
    const r = cut(p, 1, stretch('invisible', 'e:a', [1000, 2000], [3000, 2000]), linear(400, 800));
    expect(r.from).toEqual(linear(400, 800));
    const after = inside(p, 'invisible', 'e:a', r.from);
    expect(after.size).toBe(6);
    expect(changed(before, after)).toEqual([]);
  });

  it('one constant: the scalar, as before', () => {
    const p = framed();
    put(p, 1, 'invisible', 'e:a', line(XS), [2, 3]);
    expect(cut(p, 1, stretch('invisible', 'e:a', [1000, 2000], [3000, 2000]), linear(400, 400)).from).toBe(400);
  });

  it('two constants, both ends finer than the chain', () => {
    const p = framed();
    put(p, 1, 'invisible', 'e:a', line([500, 1600, 2600, 4000]), [1, 2]);
    put(p, 2, 'kerb', 'k:1', [[1000, 2000], [1000, 3000]]);
    put(p, 2, 'kerb', 'k:2', [[3000, 2000], [3000, 1000]]);
    const r = cut(p, 1, stretch('invisible', 'e:a', [1000, 2000], [3000, 2000]), linear(400, 800));
    expect(r.from).toEqual(linear(400, 800));
    expect(sampleProfile(p, r.from as AnyProfile, 'e:a', KEY, 'perVertex')).toEqual([400, 400, 800, 800]);
  });
});

describe('S11 line 8: a part whose chain order turns round keeps what every edge reads', () => {
  /** An open chain ordered from (500, 1000), its lower end; its parts past (1500, 3000) run from their other end. */
  const BENT: XY[] = [[500, 1000], [1500, 3000], [2500, 2000], [3500, 1500]];
  const STEPS = step(100, 200, 300, 400);
  const SQUARE: XY[] = [[1000, 1000], [3000, 1000], [3000, 3000], [1000, 3000]];

  it('step: the first edge removed, the rest running from its far end', () => {
    const p = framed();
    put(p, 1, 'way', 'way:a', BENT, [0, 1, 2, 3]);
    const before = inside(p, 'way', 'way:a', STEPS);
    const r = cut(p, 1, stretch('way', 'way:a', BENT[0], BENT[1]), STEPS);
    expect(route(p, 'way', 'way:a')).toEqual([[BENT[3], BENT[2], BENT[1]]]);
    expect(r.from).toEqual(step(300, 200, 100));
    const after = inside(p, 'way', 'way:a', r.from);
    expect(after.size).toBe(6);
    expect(changed(before, after)).toEqual([]);
  });

  it('step: knots on the first two vertices alone, the part\'s first vertex takes the value held beside it', () => {
    const p = framed();
    put(p, 1, 'way', 'way:a', BENT, [0, 2]);
    const prof = step(100, 300);
    const before = inside(p, 'way', 'way:a', prof);
    const r = cut(p, 1, stretch('way', 'way:a', BENT[0], BENT[1]), prof);
    expect(r.from).toEqual(step(300, 100, 100));
    expect(changed(before, inside(p, 'way', 'way:a', r.from))).toEqual([]);
  });

  it('step: the two parts of a rekey, the one that keeps its order and the one that turns, whichever is moved', () => {
    for (const [from, to] of [[BENT[1], BENT[3]], [BENT[0], BENT[1]]] as const) {
      const p = framed();
      put(p, 1, 'way', 'way:a', BENT, [0, 1, 2, 3]);
      const before = inside(p, 'way', 'way:a', STEPS);
      const r = rekey(p, 1, stretch('way', 'way:a', from, to), 'way:b', { from: STEPS });
      const straight = step(100, 200);
      const turned = step(300, 200, 100);
      expect(r.from).toEqual(from === BENT[1] ? straight : turned);
      expect(r.to).toEqual(from === BENT[1] ? turned : straight);
      const after = new Map([...inside(p, 'way', 'way:a', r.from), ...inside(p, 'way', 'way:b', r.to)]);
      expect(after.size).toBe(before.size);
      expect(changed(before, after)).toEqual([]);
    }
  });

  it('step: a join that turns the chain it joins', () => {
    const p = framed();
    put(p, 1, 'way', 'way:to', [[1500, 1000], [2000, 1800], [2500, 2000]], [0, 1]);
    put(p, 1, 'way', 'way:from', [[2500, 2000], [3000, 1500], [3500, 500]], [0, 1]);
    const [t, f] = [step(100, 200), step(300, 400)];
    const before = new Map([...inside(p, 'way', 'way:to', t), ...inside(p, 'way', 'way:from', f)]);
    expect(route(p, 'way', 'way:to')[0][0]).toEqual([1500, 1000]);
    const r = rekey(p, 1, { role: 'way', entity: 'way:from' }, 'way:to', { from: f, to: t });
    expect(route(p, 'way', 'way:to')[0][0]).toEqual([3500, 500]);
    const after = inside(p, 'way', 'way:to', r.to);
    expect(after.size).toBe(before.size);
    expect(changed(before, after)).toEqual([]);
  });

  it('step: a ring cut open, on its first side and on its second (both turn), and on its last (it keeps its order)', () => {
    const sides: [XY, XY, number[]][] = [
      [SQUARE[0], SQUARE[1], [400, 300, 200, 100]],
      [SQUARE[1], SQUARE[2], [100, 400, 300, 200]],
      [SQUARE[3], SQUARE[0], [100, 200, 300, 400]],
    ];
    for (const [a, b, want] of sides) {
      const p = framed();
      put(p, 1, 'wall', 'enceinte:1', SQUARE, [0, 1, 2, 3], true);
      const before = inside(p, 'wall', 'enceinte:1', STEPS);
      const r = cut(p, 1, stretch('wall', 'enceinte:1', a, b), STEPS);
      const after = inside(p, 'wall', 'enceinte:1', r.from);
      expect(after.size).toBe(9);
      expect(changed(before, after)).toEqual([]);
      expect(valuesOf(r.from)).toEqual(want);
    }
  });

  it('linear: a step of two ordinals on one vertex changes places on a turned part', () => {
    const p = framed();
    put(p, 1, 'way', 'way:a', BENT, [0, 2, 2, 3]);
    const prof = linear(400, 400, 700, 900);
    const before = inside(p, 'way', 'way:a', prof);
    const r = cut(p, 1, stretch('way', 'way:a', BENT[0], BENT[1]), prof);
    expect(r.from).toEqual(linear(900, 700, 400, 400));
    expect(changed(before, inside(p, 'way', 'way:a', r.from))).toEqual([]);
  });

  it('property: open chains and rings cut anywhere, step and linear, one or two knots a vertex: no sample inside a kept edge changes', () => {
    const seen = { cut: 0, turned: 0, rings: 0, samples: 0 };
    for (let s = 1; s <= 400; s++) {
      const r = rng(s * 104_729);
      const int = (a: number, b: number): number => a + Math.floor(r() * (b - a + 1));
      const n = int(4, 7);
      const ring = r() < 0.35;
      const pts: XY[] = ring
        ? Array.from({ length: n }, (_, i) => { const t = (2 * Math.PI * i) / n; const d = int(700, 1500); return [2000 + Math.round(d * Math.cos(t)), 2000 + Math.round(d * Math.sin(t))] as const; })
        : Array.from({ length: n }, (_, i) => [400 + i * 450 + int(-80, 80), int(500, 3500)] as const);
      const at: number[] = [];
      for (let i = 0; i < n; i++) for (let k = r() < 0.55 ? (r() < 0.3 ? 2 : 1) : 0; k > 0; k--) at.push(i);
      if (at.length === 0) at.push(int(0, n - 1));
      const values = at.map(() => int(3, 9) * 100);
      const prof = s % 2 === 0 ? step(...values) : linear(...values);
      const p = framed();
      put(p, 1, 'invisible', 'e:a', pts, at, ring);
      const before = inside(p, 'invisible', 'e:a', prof);
      const was = route(p, 'invisible', 'e:a')[0];
      if (before.size !== 3 * (ring ? was.length : was.length - 1)) continue;
      const i = int(0, was.length - 2);
      const j = int(i + 1, was.length - 1);
      const ref = stretch('invisible', 'e:a', was[i], was[j]);
      const removed = r() < 0.5;
      const x = removed ? cut(p, 1, ref, prof) : rekey(p, 1, ref, 'e:b', { from: prof });
      const rest = route(p, 'invisible', 'e:a');
      const after = new Map<string, number>([...(rest.length > 0 ? inside(p, 'invisible', 'e:a', x.from) : []), ...(removed ? [] : inside(p, 'invisible', 'e:b', x.to))]);
      expect(changed(before, after), `seed ${s}`).toEqual([]);
      if (!removed) expect(after.size, `seed ${s}`).toBe(before.size);
      seen.cut++;
      seen.samples += after.size;
      if (ring) seen.rings++;
      const place = new Map(was.map(([x0, y0], k) => [`${x0},${y0}`, k]));
      for (const ln of [...rest, ...(removed ? [] : route(p, 'invisible', 'e:b'))]) {
        const [a, b] = [place.get(ln[0].join(',')) as number, place.get(ln[1].join(',')) as number];
        if (a - b === 1 || (ring && a === 0 && b === was.length - 1)) seen.turned++;
      }
    }
    expect(seen.turned).toBeGreaterThan(50);
    expect(seen.rings).toBeGreaterThan(50);
    expect(seen.samples).toBeGreaterThan(1000);
  }, 240_000);
});
