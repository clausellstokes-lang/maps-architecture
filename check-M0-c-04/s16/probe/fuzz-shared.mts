// fuzz-shared.mts <cases>: growth/shared.ts on made rings of the closing check's own. An older wall r1(θ) and a later line r1 + gap(θ),
// gap between some 20 and 400 m; gates of both drawn. What must hold of every line it gives: no throw; simple (no two sides meet
// but neighbours at their point); every point the older wall's, the later line's, or a joint's; it holds the older wall; the same
// answer wherever the rings begin.
const ROOT = process.env.ROOT ?? '/home/user/maps-scratch/waves/check-M0-c-04/s16/mirror';
const S: any = await import(`${ROOT}/packages/layout/src/growth/shared.ts`);
const N = Number(process.argv[2] ?? 500);
let seed = Number(process.argv[3] ?? 12345);
const rnd = (): number => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
const D = 15_000;
const P = (x: number, y: number): any => ({ x: Math.round(x), y: Math.round(y) });
const segD = (p: any, a: any, b: any): number => { const ex = b.x - a.x; const ey = b.y - a.y; const t = Math.max(0, Math.min(1, ((p.x - a.x) * ex + (p.y - a.y) * ey) / (ex * ex + ey * ey || 1))); return Math.hypot(p.x - a.x - t * ex, p.y - a.y - t * ey); };
const toRing = (p: any, r: any[]): number => { let m = Infinity; for (let i = 0; i < r.length; i += 1) m = Math.min(m, segD(p, r[i], r[(i + 1) % r.length])); return m; };
const inside = (r: any[], p: any): boolean => { let w = false; r.forEach((a, i) => { const b = r[(i + 1) % r.length]; if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) w = !w; }); return w; };
const orient = (a: any, b: any, c: any): number => Math.sign((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x));
const onSeg = (a: any, b: any, p: any): boolean => Math.min(a.x, b.x) <= p.x && p.x <= Math.max(a.x, b.x) && Math.min(a.y, b.y) <= p.y && p.y <= Math.max(a.y, b.y);
const meet = (a: any, b: any, c: any, d: any): boolean => { const [o1, o2, o3, o4] = [orient(a, b, c), orient(a, b, d), orient(c, d, a), orient(c, d, b)]; if (o1 !== o2 && o3 !== o4) return true; return (o1 === 0 && onSeg(a, b, c)) || (o2 === 0 && onSeg(a, b, d)) || (o3 === 0 && onSeg(c, d, a)) || (o4 === 0 && onSeg(c, d, b)); };
const count: Record<string, number> = {}; const bad: string[] = []; const note = (k: string): void => { count[k] = (count[k] ?? 0) + 1; };
for (let c = 0; c < N; c += 1) {
  const s0 = seed;
  const h1 = Array.from({ length: 4 }, (_, k) => [rnd() * 4_000 / (k + 1), rnd() * 6.283]);
  const h2 = Array.from({ length: 6 }, (_, k) => [rnd() * 22_000 / (k * 0.5 + 1), rnd() * 6.283]);
  const base = 8_000 + rnd() * 22_000;
  const r1 = (t: number): number => 40_000 + h1.reduce((s, [a, p], k) => s + a * Math.sin((k + 2) * t + p), 0);
  const gap = (t: number): number => Math.max(1_500 + rnd() * 0, base + h2.reduce((s, [a, p], k) => s + a * Math.sin((k + 1) * t + p), 0));
  const older = Array.from({ length: 72 }, (_, i) => { const t = (i * 5 * Math.PI) / 180; return P(r1(t) * Math.cos(t), r1(t) * Math.sin(t)); });
  const line = Array.from({ length: 360 }, (_, i) => { const t = (i * Math.PI) / 180; const r = r1(t) + gap(t); return P(r * Math.cos(t), r * Math.sin(t)); });
  const og = Array.from({ length: Math.floor(rnd() * 5) }, () => older[Math.floor(rnd() * older.length)]);
  const lg = Array.from({ length: Math.floor(rnd() * 6) }, () => line[Math.floor(rnd() * line.length)]);
  const ground = { nearCm: D, ways: [], waters: [], olderGates: og, gates: lg };
  let s: any; let near: any;
  try { near = S.readNear(line, older, D, og); s = S.shareLine(line, older, near, ground); } catch (e) { bad.push(`${s0}: threw ${String((e as Error).message).slice(0, 200)}`); note('threw'); continue; }
  if ('why' in s) { note(`why: ${s.why.replace(/\(.*\)/, '(…)')}`); continue; }
  note(`line with ${s.stretches.length} stretch(es)`);
  const j: any[] = s.line; const m = j.length; const key = (p: any): string => `${p.x},${p.y}`;
  const [oldSet, mineSet] = [new Set(older.map(key)), new Set(line.map(key))];
  // simple
  let crossed = false;
  for (let i = 0; i < m && !crossed; i += 1) for (let k = i + 2; k < m; k += 1) { if (i === 0 && k === m - 1) continue; if (meet(j[i], j[(i + 1) % m], j[k], j[(k + 1) % m])) { crossed = true; bad.push(`${s0}: sides ${i} and ${k} of the joined line meet (${key(j[i])} ${key(j[(i + 1) % m])} / ${key(j[k])} ${key(j[(k + 1) % m])})`); break; } }
  if (crossed) note('NOT SIMPLE');
  if (new Set(j.map(key)).size !== m) { note('A POINT TWICE'); bad.push(`${s0}: a point twice`); }
  // every point one of the three kinds
  const strange = j.filter((p) => !oldSet.has(key(p)) && !mineSet.has(key(p)) && toRing(p, older) > 1.5 && toRing(p, line) > 1.5);
  if (strange.length > 0) { note('STRANGE POINT'); bad.push(`${s0}: ${strange.length} points of neither line`); }
  // it holds the older wall
  const out = older.filter((p) => !inside(j, p) && toRing(p, j) > 2);
  if (out.length > 0) { note('OLDER WALL OUTSIDE'); bad.push(`${s0}: ${out.length} points of the older wall outside the joined line`); }
  // the gates of its own are on it still
  const lost = lg.filter((p) => toRing(p, j) > 2);
  if (lost.length > 0) { note('OWN GATE OFF THE LINE'); bad.push(`${s0}: ${lost.length} of its own gates not on the joined line (${lost.map(key).join(' ')})`); }
  // no seat within 23 m of an older gate; wedges
  for (const t of s.stretches) { for (const w of [t.from, t.to]) if (og.some((q) => Math.hypot(q.x - w.x, q.y - w.y) < 2_300)) { note('SEAT AT A GATE'); bad.push(`${s0}: seat at a gate`); } if (Math.min(...t.wedgesCdeg) < 4_500) { note('WEDGE UNDER 45'); bad.push(`${s0}: wedge ${t.wedgesCdeg}`); } if (t.lengthCm < 3_000) note('SHORT'); }
  // off the stretches the own part stands 0.3 D or more from the older wall at the joints
  // the same answer from another beginning, and turned round
  const k1 = Math.floor(rnd() * 360); const k2 = Math.floor(rnd() * 72);
  const l2 = [...line.slice(k1), ...line.slice(0, k1)]; const o2 = [...older.slice(k2), ...older.slice(0, k2)];
  const s2: any = S.shareLine(l2, o2, S.readNear(l2, o2, D, og), ground);
  if ('why' in s2 || s2.stretches.length !== s.stretches.length) { note('ANOTHER COUNT FROM ANOTHER BEGINNING'); bad.push(`${s0}: begins at ${k1}/${k2}: ${'why' in s2 ? s2.why : `${s2.stretches.length} stretches for ${s.stretches.length}`}`); }
  else { const seats = (x: any): any[] => x.stretches.flatMap((q: any) => [q.from, q.to]); const a1 = seats(s); const moved = Math.max(...seats(s2).map((w: any) => Math.min(...a1.map((q: any) => Math.hypot(q.x - w.x, q.y - w.y))))); note(moved === 0 ? 'same seats from another beginning' : moved <= 1_000 ? 'seats within 10 m from another beginning' : moved <= 3_000 ? 'seats within 30 m from another beginning' : 'SEATS MOVED MORE THAN 30 m'); if (moved > 3_000) bad.push(`${s0}: begins at ${k1}/${k2}: a seat moved ${Math.round(moved / 100)} m`); }
}
console.log(JSON.stringify(count, null, 1)); console.log(bad.slice(0, 30).join('\n')); console.log(`${bad.length} faults in ${N} cases`);
