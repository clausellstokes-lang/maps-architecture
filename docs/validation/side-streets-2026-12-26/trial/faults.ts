// M0-c-05 S11, the trial's reader: the faults of S5's side streets, read from the arena and the records of a run.
// `faults` is asked of a whole town (census.ts) and of a made area (areas.ts) alike.
import { outgoing, rowKey, rowsOn, type Kernel } from '@plat/kernel';
import { wayLines } from '../src/growth/index.js';
import { streetLine } from '../src/growth/proposals.js';

const GROUND: any = { layer: 'ground', part: 0 };
const DEG = Math.PI / 180;
type Pt = { x: number; y: number };
const foot = (p: Pt, a: Pt, b: Pt): { d: number; t: number; at: Pt } => {
  const dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy;
  const t = l === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l));
  const at = { x: a.x + t * dx, y: a.y + t * dy };
  return { d: Math.hypot(at.x - p.x, at.y - p.y), t, at };
};
const wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));
const s = (q: Pt): string => `${String(q.x)},${String(q.y)}`;

export interface Faults {
  /** shared: two ways on one piece and an end of it at which no junction names both. */
  shared: string[];
  /** arm: a junction whose arm does not pass its vertex. */
  arm: string[];
  /** stand: a vertex of a grown street on which another way stands, no junction there naming the two (a piece shared aside). */
  stand: string[];
  /** to: a street whose `to` junction does not stand on the last vertex of its line (`in`: on an inner one). */
  to: string[];
  /** turn: a street that turns by more than 90 degrees over less than a metre. */
  turn: string[];
  /** touch: an X of two ways at which the grown one comes back on the side it came from. */
  touch: string[];
  /** stubW, stub12: a dead end shorter than its corridor is wide, shorter than 12 m; tail: its part behind its last junction so. */
  stubW: string[];
  stub12: string[];
  tailW: string[];
  tail12: string[];
  /** beside5, beside10: a dead end with another way's foot within 5 and 10 m; open: one ahead of it that it could have joined. */
  beside5: number;
  beside10: number;
  open5: string[];
  open10: string[];
  falseX: string[];
  noLine: string[];
  dead: number;
  streets: number;
  km: number;
  T: number;
}

export function faults(k: Kernel, ways: readonly any[], junctions: readonly any[], recs: readonly any[], extra: readonly [Pt, Pt][] = []): Faults {
  const p = k.plat(GROUND);
  const at = (v: number): Pt => ({ x: p.vertices.x[v], y: p.vertices.y[v] });
  const out: Faults = { shared: [], arm: [], stand: [], to: [], turn: [], touch: [], stubW: [], stub12: [], tailW: [], tail12: [], beside5: 0, beside10: 0, open5: [], open10: [], falseX: [], noLine: [], dead: 0, streets: 0, km: 0, T: 0 };
  const grown = new Map<string, any>();
  for (const g of recs) for (const st of g.streets) grown.set(st.way.id, st);
  const lines = new Map<string, number[][]>();
  for (const l of wayLines(k, ways.map((w) => w.id), GROUND)) lines.set(l.way, l.runs.map((r) => { const v = r.halfEdges.map((h: number) => p.halfEdges.origin[h] as number); v.push(p.halfEdges.origin[(r.halfEdges[r.halfEdges.length - 1] as number) ^ 1] as number); return v; }));
  const waysAt = (v: number): string[] => outgoing(p, v as never).flatMap((h) => rowsOn(p, 'edge', h).map((r) => rowKey(p, r))).filter((r) => r.role === 'way').map((r) => r.entity);
  const jAt = new Map<number, any[]>();
  const vOf = new Map<string, number>();
  for (const j of junctions) {
    if (j.kind === 'T') out.T += 1;
    const r = k.resolve(j.vertex, GROUND);
    if (r.view !== 'vertices' || r.vertices.length !== 1) { out.arm.push(`${j.id} ${j.kind} on no single vertex`); continue; }
    const v = r.vertices[0] as number;
    vOf.set(j.id, v);
    const l = jAt.get(v); if (l === undefined) jAt.set(v, [j]); else l.push(j);
    const w = waysAt(v);
    for (const a of j.arms) if (!w.includes(a)) out.arm.push(`${j.id} ${j.kind} [${j.arms.join(' ')}] names ${a}, not at ${s(at(v))}`);
    if (j.kind === 'X' && j.arms.length === 2 && j.arms.some((a: string) => w.filter((x) => x === a).length < 2)) out.falseX.push(`${j.id} [${j.arms.join(' ')}] ${s(at(v))}`);
  }
  const joined = (v: number, a: string, b: string): boolean => (jAt.get(v) ?? []).some((j) => j.arms.includes(a) && j.arms.includes(b));
  // pieces two ways share
  const onPiece = new Set<string>();
  const pairs = new Map<string, Set<number>>();
  for (const [w, runs] of lines) for (const run of runs) for (let i = 1; i < run.length; i += 1) {
    const a = run[i - 1], b = run[i];
    for (const h of outgoing(p, a as never)) {
      if ((p.halfEdges.origin[(h as number) ^ 1] as number) !== b) continue;
      for (const r of rowsOn(p, 'edge', h).map((x) => rowKey(p, x))) if (r.role === 'way' && r.entity !== w && (grown.has(w) || grown.has(r.entity))) {
        const key = [w, r.entity].sort().join(' ');
        let e = pairs.get(key); if (e === undefined) { e = new Set(); pairs.set(key, e); }
        e.add((h as number) >> 1);
      }
    }
  }
  for (const [key, edges] of pairs) {
    const [a, b] = key.split(' ');
    const deg = new Map<number, number>();
    let len = 0;
    for (const e of edges) { const u = p.halfEdges.origin[2 * e] as number, v = p.halfEdges.origin[2 * e + 1] as number; for (const q of [u, v]) { deg.set(q, (deg.get(q) ?? 0) + 1); onPiece.add(`${String(q)} ${key}`); } len += Math.hypot(at(u).x - at(v).x, at(u).y - at(v).y); }
    const ends = [...deg].filter(([, n]) => n === 1).map(([v]) => v);
    const bare = ends.filter((v) => !joined(v, a, b));
    if (bare.length > 0) out.shared.push(`${key} ${String(Math.round(len))} cm, ${String(bare.length)} of ${String(ends.length)} ends bare: ${bare.map((v) => s(at(v))).join(' ')}`);
  }
  // the ends that a street keeps on a wall, a shore, a reservation or the edge are dead ends too; `ends` tells them apart
  const segs: { w: string; a: Pt; b: Pt }[] = [];
  for (const [w, runs] of lines) for (const run of runs) for (let i = 1; i < run.length; i += 1) segs.push({ w, a: at(run[i - 1]), b: at(run[i]) });
  const cross = (a: Pt, b: Pt, c: Pt, d: Pt): boolean => { const o = (u: Pt, v: Pt, w: Pt): number => Math.sign((v.x - u.x) * (w.y - u.y) - (v.y - u.y) * (w.x - u.x)); return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0; };
  for (const [w, st] of grown) {
    out.streets += 1;
    const way = ways.find((x) => x.id === w) ?? st.way;
    const line = streetLine(k, GROUND, way);
    if (line === null) { out.noLine.push(w); continue; }
    const v = line.vertices as unknown as number[], q = line.points as unknown as Pt[];
    const L = (i: number, j: number): number => { let l = 0; for (let m = i + 1; m <= j; m += 1) l += Math.hypot(q[m].x - q[m - 1].x, q[m].y - q[m - 1].y); return l; };
    const len = L(0, q.length - 1);
    out.km += len / 1e5;
    for (let i = 0; i < v.length; i += 1) {
      const all = waysAt(v[i]);
      for (const o of new Set(all)) if (o !== w && !joined(v[i], w, o) && !onPiece.has(`${String(v[i])} ${[w, o].sort().join(' ')}`)) {
        if (grown.has(o) && o < w && lines.get(o)?.flat().includes(v[i]) === true) continue; // the pair once, from its smaller id
        const n = (x: string): number => all.filter((y) => y === x).length;
        out.stand.push(`${w}${n(w) === 1 ? (i === 0 ? '(from)' : '(tip)') : '(thru)'} ${o}${n(o) === 1 ? '(tip)' : '(thru)'} ${s(at(v[i]))} ways ${String(new Set(all).size)} here [${(jAt.get(v[i]) ?? []).map((j) => `${j.kind} ${j.arms.join(' ')}`).join('; ')}]`);
      }
    }
    if (way.to.kind === 'junction') {
      const t = vOf.get(way.to.id);
      if (t !== v[v.length - 1]) out.to.push(`${w} to ${way.to.id} ${t === undefined ? 'none' : `${s(at(t))} ${v.includes(t) ? `in, ${String(Math.round(L(v.indexOf(t), v.length - 1)))} cm before the end` : 'off'}`}, line ends ${s(q[q.length - 1])}, ends ${String(st.ends)} ${String(st.endVia)}`);
    } else out.to.push(`${w} to a bearing`);
    let hit = false;
    for (let i = 1; i < q.length - 1 && !hit; i += 1) for (let j = i; j < q.length - 1 && L(i, j) < 100; j += 1) {
      const t = Math.abs(wrap(Math.atan2(q[j + 1].y - q[j].y, q[j + 1].x - q[j].x) - Math.atan2(q[i].y - q[i - 1].y, q[i].x - q[i - 1].x))) / DEG;
      if (t > 90) { hit = true; out.turn.push(`${w} ${t.toFixed(0)} deg at ${q.slice(i - 1, j + 2).map(s).join(' ')} here [${(jAt.get(v[i]) ?? []).map((x) => `${x.kind} ${x.arms.join(' ')}`).join('; ')}]`); break; }
    }
    for (let i = 1; i < v.length - 1; i += 1) for (const j of jAt.get(v[i]) ?? []) if (j.kind === 'X' && j.arms.length === 2 && j.arms.includes(w)) {
      const o = j.arms.find((x: string) => x !== w) as string;
      if (onPiece.has(`${String(v[i])} ${[w, o].sort().join(' ')}`)) continue;
      const mine: number[] = [], other: number[] = [];
      for (const h of outgoing(p, v[i] as never)) { const to = at(p.halfEdges.origin[(h as number) ^ 1] as number); const a = Math.atan2(to.y - q[i].y, to.x - q[i].x); for (const r of rowsOn(p, 'edge', h).map((x) => rowKey(p, x))) if (r.role === 'way') { if (r.entity === w) mine.push(a); if (r.entity === o) other.push(a); } }
      if (mine.length !== 2 || other.length !== 2) continue;
      const lo = Math.min(...mine), hi = Math.max(...mine);
      if (other.filter((a) => a > lo && a < hi).length !== 1) out.touch.push(`${w} ${o} ${s(q[i])}`);
    }
    const j = way.to.kind === 'junction' ? junctions.find((x) => x.id === way.to.id) : undefined;
    if (j === undefined || j.kind !== 'end' || j.arms.length !== 1) continue;
    out.dead += 1;
    const width = way.width as number;
    const carries = new Set<string>();
    let last = 0;
    for (let i = 1; i < v.length - 1; i += 1) if ((jAt.get(v[i]) ?? []).some((x) => x.arms.includes(w) && x.arms.length > 1)) { last = i; carries.add(String(i)); }
    const tail = L(last, v.length - 1);
    const say = `${w} ${way.class} ${(len / 100).toFixed(2)} m, wide ${String(width / 100)}, tail ${(tail / 100).toFixed(2)}, ends ${String(st.ends)} ${s(q[0])} ${s(q[q.length - 1])}, crossed ${String(carries.size)}`;
    if (len < width) out.stubW.push(say); else if (last > 0 && tail < width) out.tailW.push(say);
    if (len < 1200) out.stub12.push(say); else if (last > 0 && tail < 1200) out.tail12.push(say);
    const E = q[q.length - 1], B = q[q.length - 2];
    let near = Infinity, ahead = Infinity, whom = '';
    for (const g of segs) {
      if (g.w === w) continue;
      const f = foot(E, g.a, g.b);
      near = Math.min(near, f.d);
      if (f.d >= 1000 || f.d >= ahead || f.d < 1) continue;
      const dx = f.at.x - E.x, dy = f.at.y - E.y;
      if (dx * (E.x - B.x) + dy * (E.y - B.y) <= 0) continue;
      const u = Math.abs(dx * (g.b.y - g.a.y) - dy * (g.b.x - g.a.x)), c = Math.abs(dx * (g.b.x - g.a.x) + dy * (g.b.y - g.a.y));
      if (Math.atan2(u, c) < 30 * DEG) continue;
      const short = { x: E.x + 0.99 * dx, y: E.y + 0.99 * dy };
      if (segs.some((x) => cross(E, short, x.a, x.b)) || extra.some(([a, b]) => foot(E, a, b).d < 30 || cross(E, short, a, b))) continue;
      ahead = f.d; whom = `${g.w} at ${String(Math.round(f.at.x))},${String(Math.round(f.at.y))}`;
    }
    if (near < 500) out.beside5 += 1;
    if (near < 1000) out.beside10 += 1;
    if (ahead < 500) out.open5.push(`${w} ends ${String(st.ends)} ${s(E)}, ${(ahead / 100).toFixed(1)} m from ${whom}`);
    if (ahead < 1000) out.open10.push(`${w} ends ${String(st.ends)} ${s(E)}, ${(ahead / 100).toFixed(1)} m from ${whom}`);
  }
  return out;
}
