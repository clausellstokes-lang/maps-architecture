// edge.mts <out.jsonl> <jobs.json> — where a later walled stage's edge or wall stands nearer a bounding river than its rule: is a held node (the wall before it) the cause?
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { town } from './town.mts';
const ROOT = process.env.ROOT ?? '/home/user/maps-architecture/plat';
const Strips: any = await import(`${ROOT}/packages/layout/src/enceinte/strips.ts`);
const [,, out, jobs] = process.argv;
const done = new Set(existsSync(out) ? readFileSync(out, 'utf8').split('\n').filter(Boolean).map((l) => JSON.stringify(JSON.parse(l).o)) : []);
type P = { x: number; y: number };
const dSeg = (p: P, a: P, b: P): number => { const ex = b.x - a.x; const ey = b.y - a.y; const t = Math.max(0, Math.min(1, ((p.x - a.x) * ex + (p.y - a.y) * ey) / (ex * ex + ey * ey || 1))); return Math.hypot(p.x - a.x - t * ex, p.y - a.y - t * ey); };
const toRing = (p: P, r: readonly P[]): number => { let m = Infinity; for (let i = 0; i < r.length; i += 1) { const d = dSeg(p, r[i], r[i + 1 === r.length ? 0 : i + 1]); if (d < m) m = d; } return m; };
const inside = (r: readonly P[], p: P): boolean => { let w = false; for (let i = 0; i < r.length; i += 1) { const a = r[i]; const b = r[i + 1 === r.length ? 0 : i + 1]; if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) w = !w; } return w; };
const along = (r: readonly P[], step: number): P[] => { const o: P[] = []; for (let i = 0; i < r.length; i += 1) { const a = r[i]; const b = r[(i + 1) % r.length]; const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / step)); for (let k = 0; k < n; k += 1) o.push({ x: a.x + ((b.x - a.x) * k) / n, y: a.y + ((b.y - a.y) * k) / n }); } return o; };
for (const o of JSON.parse(readFileSync(jobs, 'utf8'))) {
  if (done.has(JSON.stringify(o))) continue;
  let rec: any = { o }; const t0 = Date.now();
  try {
    const t = town({ ...o, upTo: 'S5' }); const g = t.out.model.data.get('s5.growth'); rec.bugs = t.bugs;
    if (g && g.slice.bankLater) {
      const s = g.slice; const bank = s.bankLater; const l = s.lattice; const site = s.site; const walls = site.tables.table('walls');
      const outer = Strips.stripWidths(walls.row('era.default')).outer;
      const isWalled = (k: number): boolean => site.tables.table('regimes').value(site.land.regimes[k - 1], 'walled') === true;
      let lastWalled = site.land.regimes.length; while (lastWalled > 0 && !isWalled(lastWalled)) lastWalled -= 1;
      const rings: P[][] = bank.rivers.map((r: any) => r.ring);
      const signed = (p: P): number => { let m = Infinity; for (const q of rings) { const d = (inside(q, p) ? -1 : 1) * toRing(p, q); if (d < m) m = d; } return m; };
      let wall: P[] | null = null;
      rec.between = bank.between; rec.spacing = l.spacingCm;
      rec.stages = [];
      for (const x of g.stages) {
        const b = x.boundary;
        if (x.k >= 2 && x.walled && b) {
          const rule = 2 * outer + (bank.between && x.k < lastWalled ? walls.num('gateLaw', 'wallsApartM') * 100 + 500 : 0);
          const held: P[] = []; let heldWet = 0; let selClosed = 0; let selWet = 0;
          const room = b.set.field.lattice.room as Float64Array;
          for (let i = 0; i < l.points.length; i += 1) { if (b.held?.[i] === 1) { if (l.water[i] === 0 && bank.own[i] === 1) held.push(l.points[i]); if (bank.wet[i] === 1) heldWet += 1; } if (b.set.selected[i] === 1) { if (room[i] <= 0) selClosed += 1; if (bank.wet[i] === 1) selWet += 1; } }
          const nearHeld = (p: P): number => { let m = Infinity; for (const q of held) { const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < m) m = d; } return m; };
          const r: any = { k: x.k, rule, heldDry: held.length, heldWet, selClosed, selWet };
          let low = 0; let lowFree = 0; let lowFreeMin = Infinity; let maxH = 0; let inW = 0; let minD = Infinity; const worst: any[] = [];
          for (const p of along(b.set.outline, 100)) { const d = signed(p); if (d < minD) minD = d; if (d < 0) inW += 1; if (d >= rule - 300) continue; low += 1; const h = nearHeld(p); const pz = toRing(p, s.plaza.ring); if (h > maxH) maxH = h; if (h > 1.2 * l.spacingCm && pz > 3000 + l.spacingCm) { lowFree += 1; if (d < lowFreeMin) { lowFreeMin = d; worst.unshift({ x: Math.round(p.x), y: Math.round(p.y), d: Math.round(d), h: Math.round(h), pz: Math.round(pz) }); worst.splice(3); } } }
          Object.assign(r, { edgeMin: Math.round(minD), edgeInWaterM: inW, edgeLowM: low, edgeLowFreeM: lowFree, edgeLowFreeMin: lowFreeMin === Infinity ? null : Math.round(lowFreeMin), edgeLowMaxHeld: Math.round(maxH), worst });
          if (x.wall) { let wMin = Infinity; let wIn = 0; let wLow = 0; let wLowFar = 0; let wLowFarMin = Infinity; let maxPrev = 0; for (const p of along(x.wall, 100)) { const d = signed(p); if (d < wMin) wMin = d; if (d < 0) wIn += 1; if (d >= outer - 100) continue; wLow += 1; const a = wall ? toRing(p, wall) : Infinity; if (a > maxPrev) maxPrev = a; if (a > 3000) { wLowFar += 1; if (d < wLowFarMin) wLowFarMin = d; } } Object.assign(r, { wallMin: Math.round(wMin), wallInWaterM: wIn, wallLowM: wLow, wallLowFarM: wLowFar, wallLowFarMin: wLowFarMin === Infinity ? null : Math.round(wLowFarMin), wallLowMaxPrev: Math.round(maxPrev), course: x.trace?.traced.report.course?.laid ?? null }); }
          rec.stages.push(r);
        }
        if (x.wall) wall = x.wall;
      }
    }
  } catch (e) { rec.threw = String((e as Error).stack).slice(0, 600); }
  rec.ms = Date.now() - t0;
  appendFileSync(out, `${JSON.stringify(rec)}\n`);
}
