// loadSubdivision against the doors on random planned faces (M0-a-07, hardening round S2, LINE 1's property): a face of a
// framed square — slanted level-1 lines, a hole, spurs, finer lines beyond its outline — is cut in one batch by random lines
// through insertChain, splitFace and connectHole, with random vertex rows through splitThrough; the record read off the result
// is proved (0 refusals of a lawful plan), loaded and compared by planned.ts: digests, content print, index, journal, commit
// record, charges, undo. A record with a number or two changed is refused or leaves a valid arena. And 10³ loads one after another into one arena, the whole-arena checks after them.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { faceWalk, isFaceLive, outgoing, type FaceId, type HalfEdgeId, type Plat, type RoleRow } from '../../src/arena/index.js';
import { attachLevelDigests, levelDigest, levelDigestBuilds, recomputeLevelDigest } from '../../src/digest/index.js';
import { opSave, rollback } from '../../src/faces/common.js';
import { connectHole, splitFace } from '../../src/faces/index.js';
import { loadSubdivision, type SubdivisionRecord } from '../../src/faces/loadSubdivision.js';
import { checkIndexState, rebuildDirty } from '../../src/index/index.js';
import { insertChain, splitThrough } from '../../src/insert/index.js';
import { err, type KernelResult } from '../../src/num/index.js';
import { setOwner, tx, type Overlay } from '../../src/tx/index.js';
import { openTx } from '../../src/tx/state.js';
import { allProblems, bits, readable } from '../tx/support.js';
import { generator, intIn, TIMEOUT } from '../insert/step3-5/support.js';
import { commit, faceArea2Big, faceAt, facesAt, framed, healthy, pt, spec } from './support.js';
import { doorsRecord, loadAfterDoors, sameAsOracle } from './planned.js';

const RUNS = fc.readConfigureGlobal().numRuns ?? 10_000;
/** A few times the contended cost of a case at 10⁴ (each runs the doors, three loads and every oracle). */
const HARD = Math.max(TIMEOUT, RUNS * 400);

type Rnd = () => number;
type P = [number, number];

/** The level-1 faces the batch has made of the sources so far: those holding a half-edge of the sources' walks or a new pair's side. */
function partsOf(p: Plat, sources: readonly FaceId[], first: number): FaceId[] {
  const out = new Set<FaceId>(sources);
  for (let f = first; f < p.slots.face[1].top; f++) if (isFaceLive(p, 1, f)) out.add(f);
  return [...out];
}

/** A random point on a ring: a vertex of it, or a point on one of its edges. */
function onRing(p: Plat, ring: readonly HalfEdgeId[], rnd: Rnd): P {
  const h = ring[intIn(rnd, 0, ring.length - 1)];
  const O = p.halfEdges.origin;
  const [ax, ay, bx, by] = [p.vertices.x[O[h]], p.vertices.y[O[h]], p.vertices.x[O[h ^ 1]], p.vertices.y[O[h ^ 1]]];
  if (rnd() < 0.25) return [ax, ay];
  const t = rnd();
  return [Math.round(ax + t * (bx - ax)), Math.round(ay + t * (by - ay))];
}

const jitter = (q: P, r: P, rnd: Rnd, spread: number): P => [Math.round((q[0] + r[0]) / 2) + intIn(rnd, -spread, spread), Math.round((q[1] + r[1]) / 2) + intIn(rnd, -spread, spread)];

/** splitFace's own throw on a rare cut of a very thin face (N-s2-1). */
const THIN = 'tx: a judged cut splits its face in two';

/**
 * One random line through a door on one of the parts. A refused one is undone to a frame of its own: a door's own undo puts the
 * geometry back but may leave a standing item in the grid (its static copy tombstoned), which no lawful plan leaves.
 * splitFace itself throws on a rare cut of a face a few decimetres thin (checks/M0-a-07-notes.md N-s2-1, reported, not this
 * module's): that one line is undone and counted like a refusal; any other throw fails the property.
 */
function drawLine(o: Overlay, parts: readonly FaceId[], rnd: Rnd, k: number): void {
  const t = openTx(o);
  const save = opSave(t);
  let r: KernelResult<unknown>;
  try {
    r = drawOne(o, parts, rnd, k);
  } catch (e) {
    if (!(e instanceof Error) || e.message !== THIN) throw e;
    r = err('E_INVARIANT', THIN);
  }
  if (!r.ok) rollback(t, save, r);
}

function drawOne(o: Overlay, parts: readonly FaceId[], rnd: Rnd, k: number): KernelResult<unknown> {
  const p = o.plat;
  const f = parts[intIn(rnd, 0, parts.length - 1)];
  const rings = faceWalk(p, 1, f);
  const rows: RoleRow[] = rnd() < 0.3 ? [{ role: 'way', entity: `way:${100 + k}` }, { role: 'district_bound', entity: `d:${k}` }] : [{ role: 'way', entity: `way:${100 + k}` }];
  const a = onRing(p, rings[0], rnd);
  const kind = rnd();
  if (kind < 0.55) {
    const b = onRing(p, rings[0], rnd);
    const mid = rnd() < 0.4 ? [] : rnd() < 0.6 ? [jitter(a, b, rnd, 200)] : [jitter(a, b, rnd, 300), jitter(b, a, rnd, 300)];
    return splitFace(o, f, [a, ...mid, b].map(([x, y]) => pt(x, y)), { rows });
  }
  if (kind < 0.7 && rings.length > 1) {
    return connectHole(o, f, [a, onRing(p, rings[intIn(rnd, 1, rings.length - 1)], rnd)].map(([x, y]) => pt(x, y)), { rows });
  }
  if (kind < 0.88) {
    const c = onRing(p, rings[0], rnd);
    return insertChain(o, [a, jitter(a, c, rnd, 150)].map(([x, y]) => pt(x, y)), rows, 'mandatory');
  }
  const c = jitter(a, onRing(p, rings[0], rnd), rnd, 100);
  const r = intIn(rnd, 60, 200);
  return insertChain(o, ([[c[0] - r, c[1] - r], [c[0] + r, c[1] - r + 7], [c[0] + r, c[1] + r], [c[0] - r, c[1] + r - 5]] as P[]).map(([x, y]) => pt(x, y)), rows, 'mandatory', { closed: true });
}

/** A frame, two slanted level-1 lines, a hole, a spur, finer lines beyond the outline: the random part of the arena. */
function arenaOf(rnd: Rnd): Plat {
  const p = framed();
  const y0 = intIn(rnd, 1700, 2300);
  const [y1, y2] = [y0 + intIn(rnd, -300, 300), intIn(rnd, 1700, 2300)];
  const onLine = (x: number): number => Math.round(x < 2000 ? y0 + (x * (y1 - y0)) / 2000 : y1 + ((x - 2000) * (y2 - y1)) / 2000);
  commit(p, 1, (o) => insertChain(o, [pt(0, y0), pt(2000, y1), pt(4000, y2)], [{ role: 'way', entity: 'way:1' }], 'mandatory'));
  if (rnd() < 0.6) {
    const m = intIn(rnd, 3, 6);
    const [cx, cy] = [intIn(rnd, 900, 3000), intIn(rnd, 600, 1000)];
    const turn: P[] = [[260, 0], [120, 230], [-140, 220], [-250, -10], [-130, -210], [150, -200]];
    commit(p, 1, (o) => insertChain(o, turn.slice(0, m).map(([x, y]) => pt(cx + x + intIn(rnd, -60, 60), cy + y + intIn(rnd, -60, 60))), [{ role: 'district_bound', entity: 'd:900' }], 'mandatory', { closed: true }));
  }
  if (rnd() < 0.4) commit(p, 1, (o) => insertChain(o, [pt(500, 0), pt(intIn(rnd, 400, 640), intIn(rnd, 200, 500))], [{ role: 'way', entity: 'way:2' }], 'mandatory'));
  if (rnd() < 0.4) {
    const [x0, x1] = [intIn(rnd, 300, 1700), intIn(rnd, 2000, 3700)];
    tx(p, spec(2), (o) => insertChain(o, [pt(x0, onLine(x0)), pt(x0, 3200), pt(x1, 3200), pt(x1, onLine(x1))], [{ role: 'kerb', entity: 'k:1' }], 'mandatory'));
  }
  if (rnd() < 0.5) {
    const f = faceAt(p, 1, 60, 60);
    if (f >= 0) commit(p, 1, (o) => setOwner(o, [f], 'block:1'));
  }
  if (rnd() < 0.5) rebuildDirty(p);
  return p;
}

/** One number of the record changed: a point moved, an index replaced by a neighbour's or a wild one, two entries swapped, a list cut short. */
function corrupt(r: SubdivisionRecord, rnd: Rnd): void {
  const lists: number[][] = [
    r.x, r.y, r.x, r.y, r.origin, r.next, r.next, r.rows, r.split, r.standing, r.sources,
    ...r.outline.map((q) => q.pieces), ...r.outline.map((q) => q.sides), ...r.faces.map((f) => f.holes),
  ] as unknown as number[][];
  const kind = r.faces.length === 0 ? 0 : rnd();
  if (kind < 0.75) {
    const a = lists[rnd() < 0.7 ? intIn(rnd, 0, 10) : intIn(rnd, 0, lists.length - 1)];
    if (a.length === 0) return;
    const i = intIn(rnd, 0, a.length - 1);
    const how = rnd();
    if (how < 0.6) a[i] += intIn(rnd, 1, rnd() < 0.5 ? 3 : 400) * (rnd() < 0.5 ? -1 : 1);
    else if (how < 0.9) {
      const j = intIn(rnd, 0, a.length - 1);
      [a[i], a[j]] = [a[j], a[i]];
    } else a.pop();
  } else if (kind < 0.9) {
    const f = r.faces[intIn(rnd, 0, r.faces.length - 1)] as { source: number; keeps: boolean; outer: number };
    if (rnd() < 0.7) f.outer = intIn(rnd, 0, r.next.length - 1);
    else f.keeps = !f.keeps;
  } else if (rnd() < 0.5) (r.faces as unknown[]).splice(intIn(rnd, 0, r.faces.length - 1), 1);
  else {
    const q = r.outline[intIn(rnd, 0, r.outline.length - 1)] as { edge: number; far: number };
    if (rnd() < 0.5) q.edge ^= intIn(rnd, 1, 7);
    else q.far += intIn(rnd, -2, 2);
  }
}

describe('random planned faces', () => {
  it('a record read off the doors\' result is proved, loaded, and leaves the same arena: 0 refusals', () => {
    const seen = { drawn: 0, loaded: 0, holes: 0, slits: 0, coarse: 0, level1: 0, spurs: 0, inner: 0, finer: 0, rows: 0, two: 0 };
    fc.assert(fc.property(fc.integer({ min: 0, max: 0x7fffffff }), (seed) => {
      const rnd = generator(seed);
      const p = arenaOf(rnd);
      const lower = faceAt(p, 1, 60, 60);
      const sources = rnd() < 0.2 ? [lower, faceAt(p, 1, 60, 3900)] : [lower];
      // A face with a finer one inside is no source: the insertion keeps it whole (E_KEPT), and so does the door.
      if (sources.some((f) => f < 0 || facesAt(p, 2).some((g) => p.faces[2].parent[g] === f))) return;
      seen.drawn++;
      const lines = intIn(rnd, 1, 7);
      const holes = faceWalk(p, 1, lower).length - 1;
      const r = sameAsOracle(p, 1, sources, (o) => {
        const first = p.slots.face[1].top;
        for (let k = 0; k < lines; k++) drawLine(o, partsOf(p, sources, first), rnd, k);
        for (const v of new Set([...openTx(o).journal.vertices, ...faceWalk(p, 1, lower)[0].map((h) => p.halfEdges.origin[h])])) {
          if (rnd() < 0.15 && p.vertices.level[v] <= 1 && outgoing(p, v).length > 0) splitThrough(o, p.vertices.out[v], pt(p.vertices.x[v], p.vertices.y[v]), { role: 'junction', entity: `j:${v}` });
        }
      }, `seed ${seed}`);
      if (r === null) return;
      seen.loaded++;
      const { record } = r;
      if (record.faces.some((f) => f.holes.length > 0)) seen.holes++;
      if (record.faces.reduce((n, f) => n + f.holes.length, 0) < holes) seen.slits++;
      const cut = record.outline.filter((q) => q.pieces.length > 1);
      if (cut.some((q) => p.halfEdges.level[q.edge >> 1] === 0)) seen.coarse++;
      if (cut.some((q) => p.halfEdges.level[q.edge >> 1] === 1)) seen.level1++;
      if (record.outline.some((q) => q.sides[0] >= 0 && q.sides[1] >= 0)) seen.spurs++;
      if (Array.from(record.split).includes(1)) seen.inner++;
      if (p.slots.face[2].live > 0) seen.finer++;
      if (record.vertexRows.length > 0) seen.rows++;
      if (record.sources.length > 1) seen.two++;
    }));
    console.log(`loadSubdivision on random planned faces: ${JSON.stringify(seen)}`);
    if (RUNS >= 100) for (const [k, n] of Object.entries(seen)) expect(n, k).toBeGreaterThan(0);
    expect(seen.loaded).toBeGreaterThan(seen.drawn / 2);
  }, HARD);

  it('a lawful record with one or two of its numbers changed is refused, writing nothing, or leaves a valid arena: 0 throws, 0 silent faults', () => {
    const seen = { refused: 0, loaded: 0 };
    const tags = new Map<string, number>();
    fc.assert(fc.property(fc.integer({ min: 0, max: 0x7fffffff }), (seed) => {
      const rnd = generator(seed);
      const p = arenaOf(rnd);
      const lower = faceAt(p, 1, 60, 60);
      if (lower < 0) return;
      const lines = intIn(rnd, 1, 5);
      const lawful = doorsRecord(p, 1, [lower], (o) => {
        const first = p.slots.face[1].top;
        for (let k = 0; k < lines; k++) drawLine(o, partsOf(p, [lower], first), rnd, k);
      });
      if (lawful === null) return;
      const stood = bits(p);
      for (let i = 0; i < 8; i++) {
        const r = JSON.parse(JSON.stringify(lawful)) as SubdivisionRecord;
        for (let n = intIn(rnd, 1, 2); n > 0; n--) corrupt(r, rnd);
        let wrong: string[] = [];
        const x = tx(p, spec(1), (o): KernelResult<unknown> => {
          const l = loadSubdivision(o, r);
          if (!l.ok) return l;
          wrong = [...allProblems(p), ...checkIndexState(p)];
          return err('E_SCOPE', 'undone by the test');
        });
        const why = x.ok ? '' : `${x.code} ${x.detail}`;
        expect(wrong, `seed ${seed} change ${i}: loaded and not valid`).toEqual([]);
        expect(bits(p) === stood, `seed ${seed} change ${i}: the arena is not as it was (${why})`).toBe(true);
        if (why.startsWith('E_SCOPE')) seen.loaded++;
        else {
          seen.refused++;
          const tag = /subdivision (\w+): /.exec(why)?.[1] ?? why;
          tags.set(tag, (tags.get(tag) ?? 0) + 1);
        }
      }
    }));
    console.log(`changed records: ${JSON.stringify(seen)}, refused by ${JSON.stringify([...tags].sort((a, b) => b[1] - a[1]))}`);
    expect(seen.refused).toBeGreaterThan(seen.loaded);
    if (RUNS >= 100) expect(seen.loaded).toBeGreaterThan(0);
  }, HARD);

  it('10³ loads one after another into one arena: the whole-arena checks after them, the listener\'s digests as recomputed', () => {
    const side = 120_000;
    const p = framed(side);
    commit(p, 1, (o) => insertChain(o, [pt(0, 60_000), pt(side, 61_000)], [{ role: 'way', entity: 'way:1' }], 'mandatory'));
    attachLevelDigests(p);
    const rnd = generator(20_261_223);
    let loads = 0;
    for (let k = 0; loads < 1000; k++) {
      expect(k, 'too many lines the doors refuse').toBeLessThan(4000);
      // One of the larger faces, cut by a line and often a dead end off it.
      const faces = facesAt(p, 1);
      let f = faces[0];
      let area = 0n;
      for (let i = 0; i < 6; i++) {
        const g = faces[intIn(rnd, 0, faces.length - 1)];
        const a = faceArea2Big(p, 1, g);
        if (a > area) [f, area] = [g, a];
      }
      const ring = faceWalk(p, 1, f)[0];
      const [a, b] = [onRing(p, ring, rnd), onRing(p, ring, rnd)];
      const done = loadAfterDoors(p, 1, [f], (o) => {
        const s = splitFace(o, f, [a, jitter(a, b, rnd, 400), b].map(([x, y]) => pt(x, y)), { rows: [{ role: 'way', entity: `way:${1000 + 2 * k}` }] });
        if (s.ok && rnd() < 0.3) drawLine(o, s.value, rnd, 9000 + k);
      }, `load ${loads}`, loads % 50 === 0);
      if (!done) continue;
      loads++;
      if (loads % 250 === 0) rebuildDirty(p);
    }
    healthy(p);
    readable(p);
    expect(facesAt(p, 1).length).toBeGreaterThan(1000);
    // One attached state through every load: the listener missed none, and it reads as the arena recomputed.
    expect(([0, 1, 2, 3, 4] as const).map((l) => Array.from(levelDigest(p, l)))).toEqual(([0, 1, 2, 3, 4] as const).map((l) => Array.from(recomputeLevelDigest(p, l))));
    expect(levelDigestBuilds(p)).toBe(1);
  }, HARD);
});
