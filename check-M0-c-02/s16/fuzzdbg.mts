// The closing check's own made towns for LINE 3: tsx --conditions=plat-source fuzz.mts <plat dir> <out file> <from> <to>
// Squares with rounded corners, two to four slanting streets through the east side, a west street, at times a river or a pond.
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const [, , PLAT, OUT, FROM, TO] = process.argv;
const C: any = await import(`${PLAT}/packages/layout/src/enceinte/course.ts`);
const P = (x: number, y: number) => ({ x: Math.round(x), y: Math.round(y) });
const DEG = Math.PI / 180;
const rng = (seed: number) => { let s = (seed * 2654435761) >>> 0; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
const square = (h: number, r: number) => [[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([x, y], q) => Array.from({ length: 13 }, (_, i) => { const a = ((q + i / 12) * Math.PI) / 2; return P(100 * (x * (h - r) + r * Math.cos(a)), 100 * (y * (h - r) + r * Math.sin(a))); }));
const gap = (a: any, b: any) => Math.hypot(b.x - a.x, b.y - a.y);
const done = new Set(existsSync(OUT) ? readFileSync(OUT, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l).seed) : []);
for (let seed = Number(FROM); seed < Number(TO); seed += 1) {
  if (done.has(seed)) continue;
  const u = rng(seed + 1);
  for (let i = 0; i < 5; i += 1) u();
  const h = 380 + Math.floor(u() * 100), r = [10, 20, 40, 60, 90, 120][Math.floor(u() * 6)];
  const n = 2 + Math.floor(u() * 3);
  const streets: any[] = [];
  let y = h - 5 - u() * 40;
  for (let i = 0; i < n; i += 1) {
    const w = -50 + u() * 100, out = u() < 0.2 ? 20 : 150;
    const at = (m: number) => P(100 * (h + m * Math.cos(w * DEG)), 100 * (y + m * Math.sin(w * DEG)));
    streets.push({ at: at(0), line: [at(-150), at(out)] });
    y -= 5 + u() * 45;
  }
  streets.push({ at: P(-100 * h, 0), line: [P(-100 * (h - 150), 0), P(-100 * (h + 150), 0)] });
  const kind = u();
  const waters: any[] = [];
  if (kind < 0.35) { const mid = 100 * (h - 60 - u() * 80), half = 1000 + u() * 1500; waters.push({ body: 'w', ring: [P(mid + half, 0), P(mid + half, 120000), P(mid - half, 120000), P(mid - half, 0)] }); }
  else if (kind < 0.5) { const cx = 100 * (h + 22), cy = 100 * (y - 80 - u() * 100); waters.push({ body: 'w', ring: Array.from({ length: 60 }, (_, i) => P(cx + 5000 * Math.cos((i * Math.PI) / 30), cy + 5000 * Math.sin((i * Math.PI) / 30))) }); }
  const slide = u() < 0.5 ? 0 : 4000;
  const banks = waters.flatMap((w) => w.ring);
  const edge = square(h, r);
  const input = { edge, streets, ways: streets.map((s) => s.line), waters, core: [], height: () => 0, bandCm: 4000, near: (b: any) => banks.filter((q: any) => q.x >= b.minX && q.x <= b.maxX && q.y >= b.minY && q.y <= b.maxY), pointSpacingCm: 7000, crossingSlideCm: slide, turnWeight: 1, departureWeight: 1, heightCapM: 1 };
  let rec: any = { seed, h, r, n, water: waters.length === 0 ? 'none' : kind < 0.35 ? 'river' : 'pond', slide };
  try {
    const c = C.layCourse(input);
    if ('why' in c) rec.why = c.why;
    else {
      const again = C.layCourse(input);
      const body = (q: any) => JSON.stringify([q.line, q.gates, q.crossings, q.held]);
      rec.twice = body(c) === body(again);
      const isGate = (p: any) => c.gates.some((g: any) => g.x === p.x && g.y === p.y);
      const L = c.line, m = L.length;
      rec.line = L; rec.sha = createHash('sha256').update(body(c)).digest('hex').slice(0, 16); rec.points = m; rec.held = c.held;
      rec.streets = streets; rec.waters = waters; rec.gates = c.gates.map((g: any, i: number) => {
        const idx = L.findIndex((p: any) => p.x === g.x && p.y === g.y);
        const old = streets[i].at; const whys = c.held.filter((q: any) => q.at === 'gate' && q.index === i).map((q: any) => q.why);
        if (idx < 0) return { i, onLine: false, whys, dOld: gap(g, old) };
        let a = (idx + m - 1) % m; while (isGate(L[a])) a = (a + m - 1) % m;
        let b = (idx + 1) % m; while (isGate(L[b])) b = (b + 1) % m;
        const p = L[a], q = L[b];
        const off = Math.abs((q.x - p.x) * (g.y - p.y) - (q.y - p.y) * (g.x - p.x)) / gap(p, q);
        // A gate left at its old place stands in the line as a point, and a long side beside it is cut in equal parts: the
        // stops of the gate's straight side are then among the next few points that are no gates.
        const As: any[] = [], Bs: any[] = [];
        for (let j = (idx + m - 1) % m, c2 = 0; c2 < m && As.length < 4; j = (j + m - 1) % m, c2 += 1) if (!isGate(L[j])) As.push(L[j]);
        for (let j = (idx + 1) % m, c2 = 0; c2 < m && Bs.length < 4; j = (j + 1) % m, c2 += 1) if (!isGate(L[j])) Bs.push(L[j]);
        let off2 = Infinity;
        for (const a2 of As) for (const b2 of Bs) off2 = Math.min(off2, Math.abs((b2.x - a2.x) * (g.y - a2.y) - (b2.y - a2.y) * (g.x - a2.x)) / gap(a2, b2));
        const prev = L[(idx + m - 1) % m], next = L[(idx + 1) % m];
        const t0 = Math.atan2((g.x - prev.x) * (next.y - g.y) - (g.y - prev.y) * (next.x - g.x), (g.x - prev.x) * (next.x - g.x) + (g.y - prev.y) * (next.y - g.y)) / DEG;
        const near = Math.min(...L.filter((z: any) => !isGate(z)).map((z: any) => gap(z, g)));
        const leftAt = (z: any) => c.gates.some((g2: any, k: number) => g2.x === z.x && g2.y === z.y && c.held.some((q2: any) => q2.at === 'gate' && q2.index === k && (q2.why === 'missed' || q2.why === 'far')));
        const offN = Math.abs((next.x - prev.x) * (g.y - prev.y) - (next.y - prev.y) * (g.x - prev.x)) / gap(prev, next);
        return { i, onLine: true, off, off2, offN, besideLeft: leftAt(prev) || leftAt(next), t0, whys, dOld: gap(g, old), near, at: g };
      });
    }
  } catch (e: any) { rec.threw = String(e?.message ?? e).slice(0, 300); }
  appendFileSync(OUT, JSON.stringify(rec) + '\n');
}
console.log('done', FROM, TO);
