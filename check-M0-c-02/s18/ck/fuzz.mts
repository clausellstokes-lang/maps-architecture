// fuzz.mts <from> <to> <out jsonl>: made squares of the checker's own draw, laid on THIS mirror's source; one line a square.
import { appendFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { layCourse, type CourseInput } from '../../packages/layout/src/enceinte/course.ts';
import { distToRing } from '../../packages/layout/src/enceinte/plane.ts';
import { made, point, ringOf, slant, west, square } from '../../packages/layout/test/enceinte/courses.ts';
type Pt = { x: number; y: number };
const [fromT, toT, out] = process.argv.slice(2);
writeFileSync(out, '');
const DEG = Math.PI / 180;
const gap = (a: Pt, b: Pt): number => Math.hypot(a.x - b.x, a.y - b.y);
const same = (a: Pt, b: Pt): boolean => a.x === b.x && a.y === b.y;
const inside = (r: readonly Pt[], q: Pt): boolean => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i, i += 1) { const a = r[i], b = r[j]; if (a.y > q.y !== b.y > q.y && q.x < ((b.x - a.x) * (q.y - a.y)) / (b.y - a.y) + a.x) c = !c; } return c; };
const turn = (a: Pt, b: Pt, d: Pt): number => Math.atan2((b.x - a.x) * (d.y - b.y) - (b.y - a.y) * (d.x - b.x), (b.x - a.x) * (d.x - b.x) + (b.y - a.y) * (d.y - b.y)) / DEG;
/** Clause (1), the checker's code: least over the quarter points inside of the shortest chord of the outer ring among 60 directions. */
function width(ring: readonly Pt[], a: Pt, b: Pt, shares = [0.25, 0.5, 0.75], dirs = 60): number {
  let least = Infinity; const l = gap(a, b);
  for (const s of shares) {
    const p = { x: a.x + s * (b.x - a.x), y: a.y + s * (b.y - a.y) };
    if (!inside(ring, p)) continue;
    for (let k = 0; k < dirs; k += 1) {
      const u = { x: Math.cos((k * Math.PI) / dirs), y: Math.sin((k * Math.PI) / dirs) };
      let ahead = Infinity, behind = Infinity;
      for (let i = 0; i < ring.length; i += 1) {
        const c = ring[i], d = ring[(i + 1) % ring.length];
        const oc = u.x * (c.y - p.y) - u.y * (c.x - p.x), od = u.x * (d.y - p.y) - u.y * (d.x - p.x);
        if ((oc > 0) === (od > 0)) continue;
        const t = oc === od ? 0 : oc / (oc - od);
        const q = { x: c.x + t * (d.x - c.x), y: c.y + t * (d.y - c.y) };
        const at = u.x * (q.x - p.x) + u.y * (q.y - p.y);
        if (at >= 0) ahead = Math.min(ahead, at); else behind = Math.min(behind, -at);
      }
      if (ahead + behind < least && Math.max(ahead, behind) <= 2.5 * l + 1) least = ahead + behind;
    }
  }
  return least;
}
function mulberry(seed: number): () => number { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function draw(seed: number): { input: CourseInput; what: Record<string, unknown> } {
  const r = mulberry(seed * 7907 + 13);
  const h = Math.round(370 + 120 * r());
  const arc = Math.round(10 + 120 * r());
  const n = 2 + Math.floor(3 * r());
  const top = h - arc - 5;
  const ys: number[] = [];
  let y = top - 40 * r();
  for (let k = 0; k < n; k += 1) { ys.push(Math.round(y)); y -= 25 + 70 * r(); }
  const streets = ys.map((v) => slant(h, v, Math.round(-50 + 100 * r()), r() < 0.3 ? 20 : 150));
  const kind = r();
  const slide = r() < 0.5 ? 0 : 4000;
  const more: Record<string, unknown> = { crossingSlideCm: slide };
  const what: Record<string, unknown> = { h, arc, ys, slide, degs: streets.map((s) => Math.round(Math.atan2(s.line[1].y - s.line[0].y, s.line[1].x - s.line[0].x) / DEG)) };
  if (kind < 1 / 3) {
    // A straight river through (h + dx, y0), `deg` off the east side, corners every 25 m.
    const wide = Math.round(20 + 40 * r()), deg = Math.round(-15 + 30 * r()), dx = Math.round(-10 + 20 * r()), y0 = Math.round(-200 + 400 * r());
    const c = Math.sin(deg * DEG), s = Math.cos(deg * DEG);
    const bank = (side: 1 | -1) => Array.from({ length: 121 }, (_, i) => -1500 + 25 * i).map((t) => point(100 * (h + dx + t * c + side * (wide / 2) * s), 100 * (y0 + t * s - side * (wide / 2) * c)));
    more.waters = [{ body: 'w', ring: [...bank(1), ...bank(-1).reverse()] }];
    Object.assign(what, { river: { wide, deg, dx, y0 } });
  } else if (kind < 0.5) {
    const px = Math.round(h - 40 + 80 * r()), py = Math.round(ys[0] - 150 * r()), rad = Math.round(25 + 30 * r());
    more.waters = [{ body: 'w', ring: ringOf(100 * rad, 48).map((p) => point(p.x + 100 * px, p.y + 100 * py)) }];
    Object.assign(what, { pond: { px, py, rad } });
  }
  return { input: made(h, arc, [...streets, west(h)], more as never), what };
}
for (let seed = Number(fromT); seed <= Number(toT); seed += 1) {
  const { input, what } = draw(seed);
  const row: Record<string, unknown> = { seed, what };
  try {
    const a = layCourse(input);
    const b = layCourse(input);
    const text = JSON.stringify(a);
    row.twice = text === JSON.stringify(b);
    row.hash = createHash('sha256').update(text).digest('hex').slice(0, 16);
    if ('why' in a) row.why = a.why;
    else {
      const { line, gates, crossings, held } = a;
      const m = line.length;
      const left = new Set(held.filter((x) => x.at === 'gate' && (x.why === 'missed' || x.why === 'far')).map((x) => x.index));
      const told = new Set(held.filter((x) => x.at === 'gate').map((x) => x.index));
      const isGate = (p: Pt): boolean => gates.some((g) => same(g, p));
      const ends = crossings.flatMap((x) => [x.entry, x.exit]);
      const isEnd = (p: Pt): boolean => ends.some((e) => same(e, p));
      const at = (i: number): Pt => line[(i + m) % m];
      const gateRows = gates.map((g, index) => {
        const i = line.findIndex((p) => same(p, g));
        const t = i < 0 ? 999 : turn(at(i - 1), g, at(i + 1));
        const besideLeft = i >= 0 && [at(i - 1), at(i + 1)].some((p) => gates.some((q, j) => same(q, p) && left.has(j)));
        return { index, turn: Math.round(t * 10) / 10, left: left.has(index), told: told.has(index), besideLeft, moved: Math.round(gap(g, input.streets[index].at)) };
      });
      const corners = line.flatMap((p, i) => {
        const t = turn(at(i - 1), p, at(i + 1));
        if (Math.abs(t) <= 60 || isGate(p) || isEnd(p)) return [];
        const off = (q: Pt): number => Math.round(distToRing(q, input.edge));
        let a1 = i - 1; while (isGate(at(a1))) a1 -= 1;
        let b1 = i + 1; while (isGate(at(b1))) b1 += 1;
        return [{ t: Math.round(t), off: off(p), a: off(at(a1)), b: off(at(b1)), nextEnd: isEnd(at(i - 1)) || isEnd(at(i + 1)) }];
      });
      const waters = input.waters;
      let deepest = 0;
      line.forEach((p, i) => {
        const q = at(i + 1);
        if (crossings.some((x) => same(x.entry, p) && same(x.exit, q))) return;
        const k = Math.max(2, Math.ceil(gap(p, q) / 25));
        for (let s = 1; s < k; s += 1) { const z = { x: p.x + ((q.x - p.x) * s) / k, y: p.y + ((q.y - p.y) * s) / k }; for (const w of waters) if (inside(w.ring, z)) deepest = Math.max(deepest, distToRing(z, w.ring)); }
      });
      const xs = crossings.map((x, k) => {
        const l = gap(x.entry, x.exit);
        const w = Math.min(...waters.filter((o) => o.body === x.body).map((o) => width(o.ring, x.entry, x.exit)));
        return { k, l: Math.round(l), w: Math.round(w), chord: x.chord, clear: x.clear, long: x.chord && l > 1.5 * w, slant: held.some((y) => y.at === 'water' && y.index === k && y.why === 'slant') };
      });
      const offEdge = Math.round(Math.max(...line.map((p) => distToRing(p, input.edge))));
      Object.assign(row, { points: m, gates: gateRows, corners, deepest: Math.round(deepest), xs, held, layings: a.counts.layings.map((l) => [l.pass, l.unslid.length]), shores: a.shores.length, offEdge, inFrame: true });
    }
  } catch (e) { row.thrown = String((e as Error).stack).slice(0, 300); }
  appendFileSync(out, JSON.stringify(row) + '\n');
}
