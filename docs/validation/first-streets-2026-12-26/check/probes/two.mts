// two.mts: two or three plain streets (no pin, no hold), each street's own points at least 2 m apart: what does joinMeetings leave near without a common end?
import { appendFileSync, writeFileSync } from 'node:fs';
writeFileSync('/home/user/maps-scratch/waves/check-M0-c-03/left.jsonl', '');
const B = import.meta.resolve('@plat/layout').replace(/index\.ts$/, '');
const { joinMeetings } = await import(B + 'backbone/graph.ts');
type XY = { x: number; y: number };
const key = (p: XY): string => `${p.x},${p.y}`;
const rng = (s: number) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const o2 = (p: XY, q: XY, r: XY): number => Math.sign((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x));
const pd = (p: XY, u: XY, v: XY): number => { const dx = v.x - u.x, dy = v.y - u.y, l = dx * dx + dy * dy; const t = l === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - u.x) * dx + (p.y - u.y) * dy) / l)); return Math.hypot(p.x - u.x - t * dx, p.y - u.y - t * dy); };
const segD = (a: XY, b: XY, c: XY, d: XY): number => (o2(a, b, c) * o2(a, b, d) < 0 && o2(c, d, a) * o2(c, d, b) < 0 ? 0 : Math.min(pd(a, c, d), pd(b, c, d), pd(c, a, b), pd(d, a, b)));
for (const [streets, crowd] of [[2, false], [2, true], [3, false], [3, true]] as const) {
  const r = rng(31337 + streets + (crowd ? 7 : 0)); const n = (lo: number, hi: number): number => lo + Math.floor(r() * (hi - lo + 1));
  let left = 0; let touched = 0; let twice = 0; let selfNear = 0; const first: string[] = []; const N = 40000;
  for (let d = 0; d < N; d += 1) {
    const hub = { x: n(-500, 500), y: n(-500, 500) }; const given: any[] = [];
    for (let k = 0; k < streets; k += 1) {
      const pts: XY[] = [];
      for (let i = 0, m = n(2, 4); i < m; i += 1) { for (let g = 0; g < 50; g += 1) { const p = crowd && i === 1 ? { x: hub.x + n(-30, 30), y: hub.y + n(-30, 30) } : { x: n(-4000, 4000), y: n(-4000, 4000) }; if (pts.every((q) => Math.hypot(q.x - p.x, q.y - p.y) >= 200)) { pts.push(p); break; } } }
      given.push({ id: `gate:${k}/out`, order: k, part: 'outward', class: 'through', points: pts.map((at) => ({ at })), spans: [], from: { kind: 'gate', id: `gate:${k}` }, to: { kind: 'bearing', bearingCdeg: 0 } });
    }
    // a street that comes within 1 m of itself (two segments that are not neighbours), or turns back by less than 20 degrees, is left out: the spur and
    // crossing cuts of commit.ts hand none such on
    const selfish = given.some((g) => { const q = g.points.map((p: any) => p.at); for (let m = 0; m + 1 < q.length; m += 1) { for (let h = m + 2; h + 1 < q.length; h += 1) if (segD(q[m], q[m + 1], q[h], q[h + 1]) <= 100) return true; if (m + 2 < q.length) { const a1 = Math.atan2(q[m].y - q[m + 1].y, q[m].x - q[m + 1].x); const a2 = Math.atan2(q[m + 2].y - q[m + 1].y, q[m + 2].x - q[m + 1].x); let dd = Math.abs(a1 - a2) * 180 / Math.PI; if (dd > 180) dd = 360 - dd; if (dd < 20) return true; } } return false; });
    if (selfish) { selfNear += 1; continue; }
    const o = joinMeetings(given); if (o.some((x: any, i: number) => x !== given[i])) touched += 1;
    if (o.some((x: any) => new Set(x.points.map((p: any) => key(p.at))).size !== x.points.length)) twice += 1;
    let near = false;
    for (let i = 0; i < o.length; i += 1) for (let j = i + 1; j < o.length; j += 1) { const [a, b] = [o[i].points, o[j].points]; for (let m = 0; m + 1 < a.length; m += 1) for (let h = 0; h + 1 < b.length; h += 1) { const sh = [a[m], a[m + 1]].filter((x: any) => [b[h], b[h + 1]].some((y: any) => key(x.at) === key(y.at))); const dd = segD(a[m].at, a[m + 1].at, b[h].at, b[h + 1].at);
      if (sh.length === 0 && dd <= 26) near = true;
      // two that share an end and run on over each other: the other end of one within 26 cm of the other segment
      if (sh.length === 1) { const ua = a[m].at === sh[0].at || key(a[m].at) === key(sh[0].at) ? a[m + 1].at : a[m].at; const ub = key(b[h].at) === key(sh[0].at) ? b[h + 1].at : b[h].at; if (pd(ua, b[h].at, b[h + 1].at) <= 26 || pd(ub, a[m].at, a[m + 1].at) <= 26) near = true; } } }
    if (near && !crowd) appendFileSync('/home/user/maps-scratch/waves/check-M0-c-03/left.jsonl', JSON.stringify(given.map((g) => g.points.map((p: any) => [p.at.x, p.at.y]))) + '\n');
    if (near) { left += 1; if (first.length < 2) first.push(JSON.stringify({ given: given.map((g) => g.points.map((p: any) => key(p.at))), out: o.map((g: any) => g.points.map((p: any) => key(p.at))) })); }
  }
  console.log(JSON.stringify({ streets, crowd, draws: N, leftOutSelfNear: selfNear, touched, placeTwice: twice, leftNear: left, first }));
}
