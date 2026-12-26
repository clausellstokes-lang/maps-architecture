// pins.mts : the pins of the lines, each true or false, on the made sites of made.mts and on stored walls
import { readFileSync, readFile } from 'node:fs'; import { gunzipSync } from 'node:zlib';
const root = process.env.TREE + '/plat/packages/layout/src/enceinte/'; const { layCourse, heightAt } = await import(root + 'course.ts'); const W = await import(root + 'water.ts'); const { distToRing, inside } = await import(root + 'plane.ts');
const P = (x: number, y: number) => ({ x: Math.round(x * 100), y: Math.round(y * 100) }); const D = Math.PI / 180;
// a stadium: straight east side x=400 from y=-400 to 400, half circles left out: a ring with rounded corners r=150
const sq = (h: number, r: number) => [[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([x, y], q) => Array.from({ length: 13 }, (_, i) => { const a = ((q + i / 12) * Math.PI) / 2; return P(x * (h - r) + r * Math.cos(a), y * (h - r) + r * Math.sin(a)); }));
const EDGE = sq(400, 150);
// river of width w through (400,0) at deg from north, long 1500 m each way, sampled each 25 m; bend: extra lateral function
const river = (w: number, deg: number, at = (s: number) => 0, L = 1500, wid = (s: number) => w, y0 = 0, x0 = 400) => { const c = Math.sin(deg * D), s = Math.cos(deg * D); const l: any[] = [], r: any[] = []; for (let t = -L; t <= L; t += 25) { const o = at(t); const hw = wid(t) / 2; l.push(P(x0 + t * c - (o + hw) * s, y0 + t * s + (o + hw) * c)); r.push(P(x0 + t * c - (o - hw) * s, y0 + t * s + (o - hw) * c)); } return [...r, ...l.reverse()]; };
const st = (y: number, h = 400, deg = 0) => ({ at: P(h, y), line: [P(h - 150 * Math.cos(deg * D), y - 150 * Math.sin(deg * D)), P(h + 150 * Math.cos(deg * D), y + 150 * Math.sin(deg * D))] });
const west = { at: P(-400, 0), line: [P(-250, 0), P(-550, 0)] };
const mk = (waters: any[], streets: any[], more: any = {}) => { const b = waters.flatMap((w) => [w.ring, ...(w.holes ?? [])].flat()); return { edge: EDGE, streets: [...streets, west], ways: [...streets, west].map((s) => s.line), waters, core: [], height: () => 0, near: (q: any) => b.filter((p: any) => p.x >= q.minX && p.x <= q.maxX && p.y >= q.minY && p.y <= q.maxY), bandCm: 4000, pointSpacingCm: 7000, crossingSlideCm: 4000, turnWeight: 1, departureWeight: 1, heightCapM: 1, ...more }; };
const w = (ring: any[], holes?: any[]) => [{ body: 'w', ring, ...(holes ? { holes } : {}) }];
const far = st(300);

const len = (x: any) => Math.hypot(x.entry.x - x.exit.x, x.entry.y - x.exit.y) / 100;
const quiet = (i: any) => { try { return layCourse(i); } catch (e) { return { why: 'THROW ' + String(e).slice(0, 80) }; } };
const turns = (L: any[]) => L.map((b, k) => { const a = L[(k + L.length - 1) % L.length], d = L[(k + 1) % L.length]; return (Math.atan2((b.x - a.x) * (d.y - b.y) - (b.y - a.y) * (d.x - b.x), (b.x - a.x) * (d.x - b.x) + (b.y - a.y) * (d.y - b.y)) * 180) / Math.PI; });
const out: Record<string, any> = {}; const T = (k: string, v: any) => { out[k] = v; };
const chord = (c: any, k = 1) => (c.why ? c.why : len(c.crossings[k]).toFixed(1));
// distance off the bank of the corners of the wall within 110 m of the crossing and over 12 m from its ends, north and south
const room = (c: any, i: any) => { if (c.why) return c.why; const x = c.crossings[1]; const f = (e: any) => { const q = c.line.filter((p: any) => { const d = Math.hypot(p.x - e.x, p.y - e.y); return d > 1200 && d < 9000 && !c.crossings.some((z: any) => [z.entry, z.exit].some((y: any) => y.x === p.x && y.y === p.y)); }).map((p: any) => distToRing(p, i.waters[0].ring) / 100); return q.length ? Math.min(...q).toFixed(1) : '-'; }; return [f(x.entry), f(x.exit)].join(' '); };
for (const [n, w0, d] of [['S8', 30, 8], ['S12', 30, 12], ['S60', 60, 8]] as any) { const i = mk(w(river(w0, d)), [far]); const c = quiet(i); T(n + ' chord', chord(c)); T(n + ' room', room(c, i)); T(n + ' place', c.why ?? [c.crossings[1].entry, c.crossings[1].exit].map((p: any) => `${p.x},${p.y}`).join(' ')); T(n + ' sharpest', c.why ?? Math.max(...turns(c.line).map(Math.abs)).toFixed(0)); }
{ const i = mk(w(river(30, -12)), [far]); const c = quiet(i); T('MIRROR', chord(c) + ' / ' + room(c, i)); }
{ const i = mk(w(river(30, 20)), [far]); T('SQUARE ENOUGH', JSON.stringify(quiet(i).line?.slice(0, 200)).length + ' ' + chord(quiet(i))); }
{ const i = mk(w(river(30, 12)), [st(90)]); const c = quiet(i); T('GATE 90', chord(c) + ' ' + JSON.stringify(c.gates?.[0])); }
{ const i = mk(w(river(30, 12)), [st(-62), st(100)]); const c = quiet(i); T('GATES -62 100', chord(c) + ' ' + JSON.stringify(c.gates)); }
{ const i = mk(w(river(30, 12)), [far], { ways: [far.line, west.line, [P(330, -90), P(384, 100), P(384, 160)]] }); const c = quiet(i); const segs = i.ways[2]; let hit = 0; c.line?.forEach((a: any, k: number) => { const b = c.line[(k + 1) % c.line.length]; for (let j = 0; j + 1 < segs.length; j += 1) { const u = segs[j], v = segs[j + 1]; const o = (p: any, q: any, r: any) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x); if (o(a, b, u) * o(a, b, v) < 0 && o(u, v, a) * o(u, v, b) < 0) hit += 1; } }); T('ROAD', chord(c) + ' crossed ' + hit); }
{ const r = river(30, 12); const c0 = Math.sin(12 * D), s = Math.cos(12 * D); const cross = [-1, 1].flatMap((g) => [20, 35, 50, 65].map((t) => { const q = -g * t; return [P(400 + q * c0 + g * 15.5 * s, q * s - g * 15.5 * c0), P(400 + q * c0 + g * 60 * s, q * s - g * 60 * c0)]; })); const c = quiet(mk(w(r), [far], { ways: [far.line, west.line, ...cross] })); T('TOLD', chord(c) + ' ' + JSON.stringify(c.held)); }
{ const c = quiet(mk(w(river(30, 12)), [far], { core: [[P(200, -200), P(388, -200), P(388, 200), P(200, 200)]] })); T('CORE', chord(c)); }
{ const i = mk(w(river(30, 12)), [far]); const r = W.crossWater(EDGE, new Set(), i.waters, i.near, { ring: EDGE, bandCm: 4000 }); T('PLAIN', r.crossings.map((x: any) => len(x).toFixed(1)).join(' ') + ' shores ' + r.shores.length); }
{ const isl = [[P(230, 12), P(300, 12), P(300, 18), P(230, 18)]]; const s = [P(0, 0), P(500, 0), P(500, 30), P(0, 30)]; T('WIDTH', [[P(200, 0), P(252, 30)], [P(200, 0), P(200, 30)], [P(225, 0), P(225, 30)]].map(([a, b]) => (W.riverWidth?.({ ring: s, holes: isl }, a, b) / 100).toFixed(1)).join(' ')); }
{ const E = sq(430, 20); const sl = (y: number, d: number) => { const at = (m: number) => P(430 + m * Math.cos(d * D), y + m * Math.sin(d * D)); return { at: at(0), line: [at(-150), at(150)] }; }; const streets = [sl(410, -50), sl(370, 20), { at: P(-430, 0), line: [P(-280, 0), P(-580, 0)] }]; const c = quiet({ ...mk([], []), edge: E, streets, ways: streets.map((s) => s.line), crossingSlideCm: 0 }); const T2 = turns(c.line); T('LEFT', c.gates.slice(0, 2).map((g: any) => `${g.x},${g.y} ${T2[c.line.findIndex((p: any) => p.x === g.x && p.y === g.y)].toFixed(1)}`).join(' | ') + ' ' + JSON.stringify(c.held.map((x: any) => [x.index, x.why, x.turnCdeg]))); }
const S = process.env.IN;
for (const n of ['river-11-1', 'relief-60-20-2', 'relief-60-23-1', 'relief-60c-13-2', 'river-190-2', 'relief-60c-88-2', 'relief-60-38-1', 'relief-60c-9-2', 'relief-60-32-1', 'river-37-1', 'river-44-1', 'river-20-1', 'relief-60c-233-1', 'river-6-30x6-2']) {
  const d = JSON.parse(gunzipSync(readFileSync(`${S}/${n}.json.gz`)).toString()); const near = (b: any) => d.near.filter((q: any) => q.x >= b.minX && q.x <= b.maxX && q.y >= b.minY && q.y <= b.maxY);
  const c = quiet({ ...d.input, height: heightAt(d.terrain), near }); T(n, c.why ?? `${c.crossings.map((x: any) => len(x).toFixed(0)).join(' ')} | ${c.line.length} points | over 60: ${turns(c.line).filter((t) => Math.abs(t) > 60).map((t) => t.toFixed(0)).join(' ')} | ${c.held.map((h: any) => h.at + h.index + h.why + (h.turnCdeg ?? '')).join(' ')}`);
}
console.log(JSON.stringify(out, null, 0));
