// M0-a-06, hardening round S11, lines 9 and 10: `retypeEdges`' `rekey` onto an entity that already has a chain (§3.4; §2.2
// rule 5's join).
//   Line 9: a constant that ends at the join stays a constant up to it — each side brings its own sample there.
//   Line 10: two chains that share edges join with one row on each, `to`'s profile holding there; and a chain is joined
//   only to a chain of its own level.
import { describe, expect, it } from 'vitest';
import type { Plat } from '../../src/arena/index.js';
import { insertChain } from '../../src/insert/index.js';
import { joinProfiles, renumberKnots, retypeEdges, tx, type AnyProfile, type KnotLine } from '../../src/tx/index.js';
import type { Level } from '../../src/types/index.js';
import { rng } from './fuzzgen.js';
import { changed, inside, linear, put, rekey, route, step, stretch, valid, valuesOf, type XY } from './knots.js';
import { bits, edgeRows, framed, pt, spec } from './support.js';

const FROM = { role: 'way', entity: 'way:1' } as const;
const line = (...xs: number[]): XY[] => xs.map((x) => [x, 2000]);

/** Two ways along y = 2000, way:1 rekeyed whole to way:2; the samples inside both chains' edges before and after. */
function joined(a: { xs: number[]; at: number[]; prof: AnyProfile }, b: { xs: number[]; at: number[]; prof: AnyProfile }): { p: Plat; to: unknown; bad: string[] } {
  const p = framed();
  put(p, 1, 'way', 'way:1', line(...a.xs), a.at);
  put(p, 1, 'way', 'way:2', line(...b.xs), b.at);
  // where the two share an edge, `to`'s value is the one that holds
  const before = new Map([...inside(p, 'way', 'way:1', a.prof), ...inside(p, 'way', 'way:2', b.prof)]);
  const r = rekey(p, 1, FROM, 'way:2', { from: a.prof, to: b.prof });
  const after = inside(p, 'way', 'way:2', r.to);
  expect(after.size).toBe(before.size);
  return { p, to: valuesOf(r.to), bad: changed(before, after) };
}

describe('S11 line 9: at a join each side brings its own sample', () => {
  const A = [300, 1000, 2000];
  const B = [2000, 3000, 3800];

  it('a chain at a constant 400 joined to one of knots 700 and 900: flat up to the join, then a step', () => {
    const r = joined({ xs: A, at: [0], prof: linear(400) }, { xs: B, at: [0, 2], prof: linear(700, 900) });
    expect(r.to).toEqual([400, 400, 700, 900]);
    expect(r.bad).toEqual([]);
  });

  it('the constant on `to`\'s side, and on both', () => {
    const to = joined({ xs: B, at: [0, 2], prof: linear(700, 900) }, { xs: A, at: [0], prof: linear(400) });
    expect(to.to).toEqual([400, 400, 700, 900]);
    expect(to.bad).toEqual([]);
    const both = joined({ xs: A, at: [0], prof: linear(400) }, { xs: B, at: [2], prof: linear(700) });
    expect(both.to).toEqual([400, 400, 700, 700]);
    expect(both.bad).toEqual([]);
  });

  it('two equal constants bring no knot to the join: the knots at the far ends stay, one at the join is one', () => {
    expect(joined({ xs: A, at: [0], prof: linear(400) }, { xs: B, at: [2], prof: linear(400) }).to).toEqual([400, 400]);
    expect(joined({ xs: A, at: [2], prof: linear(400) }, { xs: B, at: [0], prof: linear(400) }).to).toEqual([400]);
  });

  it('a stretch at one constant, cut from its chain, brings that constant to the join and to nowhere else', () => {
    const p = framed();
    put(p, 1, 'way', 'way:1', line(300, 1000, 1500, 2000), [0, 1]);
    put(p, 1, 'way', 'way:2', line(...B), [0, 2]);
    const r = rekey(p, 1, stretch('way', 'way:1', [1500, 2000], [2000, 2000]), 'way:2', { from: linear(300, 400), to: linear(700, 900) });
    expect(r.from).toEqual(linear(300, 400, 400));
    expect(r.to).toEqual(linear(400, 700, 900));
  });

  it('a step profile: the value held up to the join and the value held from it', () => {
    const r = joined({ xs: A, at: [0], prof: step(400) }, { xs: B, at: [1], prof: step(900) });
    expect(r.to).toEqual([400, 400, 900, 900]);
    expect(r.bad).toEqual([]);
  });

  it('two chains apart (a role that may lie in parts): each part has its knots, a constant stretch among them', () => {
    const p = framed();
    put(p, 1, 'invisible', 'e:1', line(300, 1000, 1500), [0]);
    put(p, 1, 'invisible', 'e:2', line(...B), [0, 2]);
    const r = rekey(p, 1, stretch('invisible', 'e:1', [1000, 2000], [1500, 2000]), 'e:2', { from: linear(400), to: linear(700, 900) });
    expect(r.to).toEqual(linear(400, 700, 900));
    expect([...inside(p, 'invisible', 'e:2', r.to).values()].slice(0, 3)).toEqual([400, 400, 400]);
  });

  it('a chain cut at a step of two ordinals and joined again: the profile bit for bit, the step not doubled', () => {
    for (const prof of [linear(300, 400, 700, 900), step(300, 400, 700, 900)]) {
      const p = framed();
      put(p, 1, 'way', 'way:1', line(300, 1000, 2000), [0, 1, 1, 2]);
      const away = rekey(p, 1, stretch('way', 'way:1', [1000, 2000], [2000, 2000]), 'way:2', { from: prof });
      expect([valuesOf(away.from), valuesOf(away.to)]).toEqual([[300, 400, 700], [400, 700, 900]]);
      const back = rekey(p, 1, { role: 'way', entity: 'way:2' }, 'way:1', { from: away.to as AnyProfile, to: away.from as AnyProfile });
      expect(back.to).toEqual(prof);
    }
    // the pure op states the same rule
    const side = (...at: [number, number][]): KnotLine<number> => ({ interp: 'linear', closed: false, length: 100, knots: at.map(([pos, value], ordinal) => ({ pos, value, ordinal })) });
    expect(renumberKnots(joinProfiles(side([0, 300], [100, 400], [100, 700]), side([0, 400], [0, 700], [100, 900])).knots).values).toEqual([300, 400, 700, 900]);
    expect(renumberKnots(joinProfiles(side([0, 300], [100, 400], [100, 700]), side([0, 400], [100, 900])).knots).values).toEqual([300, 400, 900]);
  });

  it('a part cut off and joined again: every sample as it was, a constant end and a turned part among them', () => {
    for (const make of [linear, step]) {
      const p = framed();
      const pts: XY[] = [[500, 1000], [1500, 3000], [2500, 2000], [3500, 1500]];
      put(p, 1, 'way', 'way:1', pts, [1, 2]);
      const prof = make(400, 700);
      const before = inside(p, 'way', 'way:1', prof);
      const away = rekey(p, 1, stretch('way', 'way:1', pts[1], pts[3]), 'way:2', { from: prof });
      const back = rekey(p, 1, { role: 'way', entity: 'way:2' }, 'way:1', { from: away.to as AnyProfile, to: typeof away.from === 'object' ? (away.from as AnyProfile) : undefined });
      expect(changed(before, inside(p, 'way', 'way:1', back.to))).toEqual([]);
    }
  });
});

describe('S11 line 10: a rekey onto an entity that shares edges with the chain moved', () => {
  it('J1, both ways round: one row stands for both, the joined chain is one route', () => {
    for (const [from, to] of [['way:1', 'way:2'], ['way:2', 'way:1']] as const) {
      const p = framed();
      put(p, 1, 'way', 'way:1', line(500, 3000));
      put(p, 1, 'way', 'way:2', line(1500, 3500));
      rekey(p, 1, { role: 'way', entity: from }, to);
      // On this head the second rekey leaves way:1 without its own vertex at 1500; once M0-a-06 S13 is in, both give it.
      const xs = to === 'way:2' ? [500, 1500, 3000, 3500] : [500, 3000, 3500];
      expect(route(p, 'way', to)).toEqual([line(...xs)]);
      expect(route(p, 'way', from)).toEqual([]);
      for (let i = 1; i < xs.length; i++) expect(edgeRows(p, [xs[i - 1], 2000], [xs[i], 2000])).toEqual([`way/${to}`]);
    }
  });

  it('`to`\'s profile holds on the shared stretch; where the moved chain runs on, each side brings its sample there', () => {
    const p = framed();
    put(p, 1, 'way', 'way:1', line(500, 2000, 3000), [0, 1, 2]);
    put(p, 1, 'way', 'way:2', line(1500, 3500), [0, 1]);
    const r = rekey(p, 1, FROM, 'way:2', { from: linear(100, 300, 400), to: linear(800, 900) });
    const vs = valuesOf(r.to) as number[];
    expect(vs).toHaveLength(4);
    expect([vs[0], vs[2], vs[3]]).toEqual([100, 800, 900]);
    expect(vs[1]).toBeCloseTo(100 + 400 / 3, 9);
    const q = framed();
    put(q, 1, 'way', 'way:1', line(500, 1500, 2000, 3000), [0, 1, 2, 3]);
    put(q, 1, 'way', 'way:2', line(1500, 3500), [0, 1]);
    expect(valuesOf(rekey(q, 1, FROM, 'way:2', { from: linear(100, 300, 350, 400), to: linear(800, 900) }).to)).toEqual([100, 300, 800, 900]);
  });

  it('two chains end to end at two constants: a step of the two', () => {
    expect(joined({ xs: [500, 1500], at: [1], prof: linear(300) }, { xs: [1500, 3500], at: [0], prof: linear(800) }).to).toEqual([300, 800]);
  });

  it('every knot of `to` stays, one equal to the one before it among them, where the moved chain lies inside it', () => {
    const p = framed();
    put(p, 1, 'way', 'way:2', line(1500, 2500, 3500), [0, 1, 2]);
    put(p, 1, 'way', 'way:1', line(2000, 3000), [0, 1]);
    const before = inside(p, 'way', 'way:2', step(200, 200, 400));
    const r = rekey(p, 1, FROM, 'way:2', { from: step(700, 900), to: step(200, 200, 400) });
    expect(r.to).toEqual(step(200, 200, 400));
    expect([...inside(p, 'way', 'way:2', r.to)].filter(([k]) => before.has(k))).toEqual([...before].filter(([k]) => inside(p, 'way', 'way:2', r.to).has(k)));
  });

  it('a chain moved onto itself in part: the shared stretch in the middle, the moved chain running on at both ends', () => {
    const r = joined({ xs: [500, 1500, 2500, 3500], at: [0, 3], prof: linear(100, 400) }, { xs: [1500, 2500], at: [0, 1], prof: linear(800, 600) });
    expect(r.to).toEqual([100, 200, 800, 600, 300, 400]);
  });

  it('J3 and J4: a chain of another level, apart or end to end, is refused E_LEVEL before anything is written', () => {
    for (const from of [500, 1500]) {
      const p = framed();
      put(p, 1, 'invisible', 'c:1', line(from - 200, from));
      put(p, 2, 'invisible', 'c:2', line(1500, 3500));
      for (const [level, a, b] of [[1, 'c:1', 'c:2'], [1, 'c:2', 'c:1']] as const) {
        const before = bits(p);
        let work = -1;
        const r = tx(p, spec(level, { rederivesFrom: 0 as never }), (o) => {
          const was = bits(p);
          const x = retypeEdges(o, { role: 'invisible', entity: a }, [], [], { from: a, to: b });
          expect(bits(p)).toBe(was);
          work = o.work.total;
          return x;
        });
        const [la, lb] = a === 'c:1' ? [1, 2] : [2, 1];
        expect(!r.ok && `${r.code}: ${r.detail}`).toBe(`E_LEVEL: a rekey joins chains of one level: (invisible, ${a}) is L${la}, (invisible, ${b}) L${lb} (§3.4)`);
        expect(bits(p)).toBe(before);
        expect(work).toBe(0);
      }
    }
  });

  it('property: joins end to end, across a shared stretch and closing a ring, step and linear: every sample inside every edge as before', () => {
    const seen = { joins: 0, shared: 0, rings: 0, step: 0 };
    for (let s = 1; s <= 400; s++) {
      const r = rng(s * 15_485_863);
      const int = (a: number, b: number): number => a + Math.floor(r() * (b - a + 1));
      const ring = r() < 0.25;
      const m = int(5, 8);
      const pts: XY[] = ring
        ? Array.from({ length: m }, (_, i) => { const t = (2 * Math.PI * i) / m; const d = int(800, 1500); return [2000 + Math.round(d * Math.cos(t)), 2000 + Math.round(d * Math.sin(t))] as const; })
        : Array.from({ length: m }, (_, i) => [300 + i * 430 + int(-60, 60), int(700, 3300)] as const);
      const c = int(1, m - 2);
      const over = ring ? 0 : r() < 0.4 ? int(1, c) : 0; // the edges both chains run on
      const a = pts.slice(0, c + 1);
      const b = ring ? [...pts.slice(c), pts[0]] : pts.slice(c - over);
      if (r() < 0.5) a.reverse();
      if (r() < 0.5) b.reverse();
      const stepwise = r() < 0.5;
      const knots = (q: readonly XY[]): { at: number[]; prof: AnyProfile } => {
        const at: number[] = [];
        q.forEach((_, i) => { for (let k = r() < 0.5 ? (r() < 0.25 ? 2 : 1) : 0; k > 0; k--) at.push(i); });
        if (at.length === 0) at.push(int(0, q.length - 1));
        const values = at.map(() => int(3, 9) * 100);
        return { at, prof: stepwise ? step(...values) : linear(...values) };
      };
      const [ka, kb] = [knots(a), knots(b)];
      const p = framed();
      put(p, 1, 'way', 'way:1', a, ka.at);
      put(p, 1, 'way', 'way:2', b, kb.at);
      const before = new Map([...inside(p, 'way', 'way:1', ka.prof), ...inside(p, 'way', 'way:2', kb.prof)]);
      if (before.size !== 3 * (ring ? m : m - 1)) continue; // two of the points fell together
      const x = rekey(p, 1, FROM, 'way:2', { from: ka.prof, to: kb.prof });
      const after = inside(p, 'way', 'way:2', x.to);
      expect(changed(before, after), `seed ${s}`).toEqual([]);
      expect(after.size, `seed ${s}`).toBe(before.size);
      seen.joins++;
      if (over > 0) seen.shared++;
      if (ring) seen.rings++;
      if (stepwise) seen.step++;
    }
    expect(seen.joins).toBeGreaterThan(300);
    for (const n of [seen.shared, seen.rings, seen.step]) expect(n).toBeGreaterThan(50);
  }, 240_000);

  it('property: random rekeys, whole or by a stretch, onto standing entities of one level: no writer throws', () => {
    let onto = 0;
    let sharing = 0;
    const refused: string[] = [];
    for (let s = 1; s <= 250; s++) {
      const r = rng(s * 1_299_709);
      const int = (a: number, b: number): number => a + Math.floor(r() * (b - a + 1));
      const p = framed();
      const level = int(1, 3) as Level;
      const names: string[] = [];
      for (let i = 0; i < int(2, 5); i++) {
        const n = int(2, 4);
        const pts: XY[] = r() < 0.7
          ? line(...[...new Set(Array.from({ length: n }, () => int(1, 39) * 100))].sort((a, b) => a - b))
          : Array.from({ length: n }, () => [int(3, 37) * 100, int(3, 37) * 100] as const);
        if (pts.length < 2 || new Set(pts.map(String)).size < pts.length) continue;
        const x = tx(p, spec(level, { rederivesFrom: 0 as never }), (o) => insertChain(o, pts.map(([x0, y0]) => pt(x0, y0)), [{ role: 'invisible', entity: `e:${i}` }], 'mandatory'));
        if (x.ok) names.push(`e:${i}`);
      }
      for (let k = 0; k < 4 && names.length > 1; k++) {
        const from = names[int(0, names.length - 1)];
        const to = names.filter((n) => n !== from)[int(0, names.length - 2)];
        const runs = route(p, 'invisible', from);
        if (runs.length === 0) continue;
        const run = runs[int(0, runs.length - 1)];
        const i = int(0, run.length - 2);
        const j = int(i + 1, run.length - 1);
        const ref = r() < 0.5 ? { role: 'invisible', entity: from } : stretch('invisible', from, run[i], run[j]);
        const shares = new Set(inside(p, 'invisible', to, 0).keys());
        if ([...inside(p, 'invisible', from, 0).keys()].some((e) => shares.has(e))) sharing++;
        const x = tx(p, spec(level, { rederivesFrom: 0 as never }), (o) => retypeEdges(o, ref, [], [], { from, to }));
        onto++;
        if (x.ok) valid(p);
        else refused.push(`${x.code} ${x.detail}`);
      }
    }
    expect(refused).toEqual([]);
    expect(onto).toBeGreaterThan(300);
    expect(sharing).toBeGreaterThan(50);
  }, 240_000);
});
