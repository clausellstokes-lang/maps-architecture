// fuzz.mts <from> <to> <out> : made squares (as S16's checker describes them), this tree's layCourse
import { writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const { layCourse } = await import(process.env.TREE + '/plat/packages/layout/src/enceinte/course.ts');
const P = (x: number, y: number) => ({ x: Math.round(x), y: Math.round(y) }); const DEG = Math.PI / 180;
const [A, B, out] = [Number(process.argv[2]), Number(process.argv[3]), process.argv[4]];
const tot: any = {}; const add = (k: string, n = 1) => (tot[k] = (tot[k] ?? 0) + n); const rows: any[] = [];
for (let seed = A; seed <= B; seed += 1) {
  let s = (seed * 2654435761) >>> 0; const R = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const h = 380 + 100 * R(), r = [10, 20, 40, 60, 120][Math.floor(5 * R())];
  const edge = [[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([x, y], q) => Array.from({ length: 13 }, (_, i) => { const a = ((q + i / 12) * Math.PI) / 2; return P(100 * (x * (h - r) + r * Math.cos(a)), 100 * (y * (h - r) + r * Math.sin(a))); }));
  const n = 2 + Math.floor(3 * R()); const ys: number[] = []; let y = h - r * 0.3 - 40 * R(); for (let i = 0; i < n; i += 1) { ys.push(y); y -= 25 + 60 * R(); }
  const streets = ys.map((yy) => { const d = -50 + 100 * R(); const at = (m: number) => P(100 * (h + m * Math.cos(d * DEG)), 100 * (yy + m * Math.sin(d * DEG))); return { at: at(0), line: [at(-150), at(R() < 0.15 ? 20 : 150)] }; });
  streets.push({ at: P(-100 * h, 0), line: [P(-100 * (h - 150), 0), P(-100 * (h + 150), 0)] });
  const k = R(); const waters: any[] = [];
  if (k < 0.33) { const x = h - 60 - 60 * R(); waters.push({ body: 'w', ring: [P(100 * x, 0), P(100 * x, 120000), P(100 * (x - 30), 120000), P(100 * (x - 30), 0)] }); }
  else if (k < 0.5) { const cx = h + 40 * R(), cy = ys[0] - 100 * R(); waters.push({ body: 'w', ring: Array.from({ length: 60 }, (_, i) => P(100 * (cx + 40 * Math.cos((i * Math.PI) / 30)), 100 * (cy + 40 * Math.sin((i * Math.PI) / 30)))) }); }
  const banks = waters.flatMap((w) => w.ring);
  const input = { edge, streets, ways: streets.map((q) => q.line), waters, core: [], height: () => 0, bandCm: 4000, near: (b: any) => banks.filter((q) => q.x >= b.minX && q.x <= b.maxX && q.y >= b.minY && q.y <= b.maxY), pointSpacingCm: 7000, crossingSlideCm: R() < 0.5 ? 0 : 4000, turnWeight: 1, departureWeight: 1, heightCapM: 1 };
  let c: any; try { c = layCourse(input); } catch (e) { c = { why: 'THROW ' + String((e as Error).stack).slice(0, 200) }; }
  if (c.why) { add('no course: ' + c.why.slice(0, 60)); rows.push({ seed, why: c.why }); continue; }
  add('laid'); const L = c.line, m = L.length; const at = new Map(c.gates.map((g: any, i: number) => [`${g.x},${g.y}`, i])); const left = new Set(c.held.filter((q: any) => q.at === 'gate' && (q.why === 'missed' || q.why === 'far')).map((q: any) => q.index)); const told = new Set(c.held.filter((q: any) => q.at === 'gate').map((q: any) => q.index));
  const turn = (i: number) => { const a = L[(i + m - 1) % m], b = L[i], d = L[(i + 1) % m]; return (Math.atan2((b.x - a.x) * (d.y - b.y) - (b.y - a.y) * (d.x - b.x), (b.x - a.x) * (d.x - b.x) + (b.y - a.y) * (d.y - b.y)) * 180) / Math.PI; };
  const bad: any[] = [];
  L.forEach((p: any, i: number) => { const g = at.get(`${p.x},${p.y}`) as number | undefined; const t = turn(i); if (g === undefined) { if (Math.abs(t) > 60) { add('point corner over 60'); } return; } add('gates'); if (left.has(g)) { add('left at old place'); if (Math.abs(t) > 60) add('left gate corner over 60'); return; } const nb = [L[(i + m - 1) % m], L[(i + 1) % m]].some((q: any) => left.has(at.get(`${q.x},${q.y}`) as any)); if (Math.abs(t) > 1) { const k = nb ? 'bent beside a left one' : 'bent, no left one beside'; add(k); if (!told.has(g)) { add(k + ', untold'); bad.push([g, Math.round(t), k]); } } });
  rows.push({ seed, h: createHash('sha256').update(JSON.stringify([c.line, c.gates, c.crossings, c.held])).digest('hex').slice(0, 12), left: left.size, over: L.filter((_: any, i: number) => Math.abs(turn(i)) > 60).length, bad });
}
writeFileSync(out, JSON.stringify({ tot, rows })); console.log(JSON.stringify(tot, null, 0));
