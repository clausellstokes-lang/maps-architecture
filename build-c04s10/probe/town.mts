// town.ts <plat root> <kind> <seed> [key=value ...] -> one JSON line. S1 to S5 whole.
import { createHash } from 'node:crypto';
const [root, kind, seedText, ...rest] = process.argv.slice(2);
const opt = Object.fromEntries(rest.map((x) => x.split('=')));
const seed = Number(seedText);
const L = await import(`${root}/packages/layout/src/index.ts`);
const F = await import(`${root}/packages/layout/test/growth/s5ab/sitefix.ts`);
const { segDist, ringDist, insideRing, roleEdges, verticesWith } = await import(`${root}/packages/layout/test/growth/s5ab/support.ts`);
const base: Record<string, unknown> = { flat: L.FLAT_BLUEPRINT, river: L.RIVER_BLUEPRINT, relief60: F.RELIEF_60, relief3000: F.RELIEF_3000 };
let bp: any = { ...(base[kind] as object) };
if (opt.area !== undefined) bp.size = { ...bp.size, areaHa: Number(opt.area) };
if (opt.walled !== undefined) bp.walledHa = Number(opt.walled);
if (opt.test !== undefined) bp = F.testSized(bp);
if (opt.rings === 'drawn') bp.rings = 'drawn';
else if (opt.rings !== undefined) bp.rings = JSON.parse(opt.rings);
const config = opt.coarse !== undefined ? 'coarse' : 'default';
const name = [kind, seed, ...rest].join(' ');
const t0 = Date.now();
let out: any;
try { out = F.deriveThroughS5(bp, seed, config); } catch (e) { console.log(JSON.stringify({ name, kind, seed, opt, threw: String(e) })); process.exit(0); }
const ms = Date.now() - t0;
const g = out.growth;
const rec: any = { name, kind, seed, opt, ms, bugs: out.bugs };
if (g !== undefined) {
  const lat = g.slice.lattice;
  const plat = g.kernel.plat(g.key);
  const ways = roleEdges(plat, 'way');
  const cls = new Map(g.ways.map((w: any) => [w.id, w.class]));
  const f = lat.frame;
  const off = (p: any) => Math.min(p.x - f.minX, f.maxX - p.x, p.y - f.minY, f.maxY - p.y);
  let wall: any[] = [];
  rec.stages = [];
  const sha = (x: unknown) => createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 12);
  for (const st of g.stages) {
    const b = st.boundary;
    const r: any = { k: st.k, regime: st.regime, folded: st.foldedInto, n: st.count.n, measure: Math.round(st.count.measure), c: st.crossings.length, picks: st.picks.length, short: st.short, redraws: st.redraws, unserved: st.unserved.map((u: any) => [u.pick, u.why, (u.faults ?? []).join('/')]) };
    if (b) {
      r.capped = b.capped; r.short0 = Math.round(b.shortfallCm2 / 1e8 * 100) / 100; r.addedHa = Math.round(b.addedCm2 / 1e8 * 100) / 100; r.ribbon = b.ribbon === true;
      r.edge = sha(b.set.outline); r.wall = sha(st.wall); r.gates = st.gates.length;
      if (!st.walled && wall.length > 0) {
        r.reachM = Math.round(Math.max(...b.set.outline.map((p: any) => (insideRing(wall, p) ? 0 : ringDist(p, wall)))) / 100);
        r.offFrameM = Math.round(Math.min(...b.set.outline.map(off)) / 100);
        // the stage's land within 100 m of a main road
        const main = [...ways].filter(([id]: any) => ['primary', 'through'].includes(cls.get(id) as string)).flatMap(([, e]: any) => e);
        const prev = g.stages.slice(0, st.k - 1).reverse().find((s: any) => s.boundary)?.boundary.set.selected;
        const cells = new Map<string, any[]>(); const C = 10000;
        for (const s of main) { for (let x = Math.floor(Math.min(s[0].x, s[1].x) / C) - 1; x <= Math.floor(Math.max(s[0].x, s[1].x) / C) + 1; x++) for (let y = Math.floor(Math.min(s[0].y, s[1].y) / C) - 1; y <= Math.floor(Math.max(s[0].y, s[1].y) / C) + 1; y++) { const k = `${x},${y}`; (cells.get(k) ?? cells.set(k, []).get(k)!).push(s); } }
        let all = 0, near = 0;
        for (let i = 0; i < lat.points.length; i++) { if (b.set.selected[i] !== 1 || prev[i] === 1 || lat.water[i] === 1 || lat.interior[i] !== 1) continue; all++; const p = lat.points[i]; if ((cells.get(`${Math.floor(p.x / C)},${Math.floor(p.y / C)}`) ?? []).some((s: any) => segDist(p, s[0], s[1]) <= C)) near++; }
        r.near100 = Math.round(1000 * near / Math.max(1, all)) / 1000; r.landHa = Math.round(all * lat.cellAreaCm2 / 1e8 * 10) / 10;
      }
    }
    r.roads = st.roads.map((x: any) => {
      let along = 0, first = 0, len = 0;
      for (let i = 1; i < x.points.length; i++) {
        const [a, c] = [x.points[i - 1], x.points[i]]; const l = Math.hypot(c.x - a.x, c.y - a.y); const n = Math.max(1, Math.ceil(l / 500));
        for (let j = 0; j < n; j++) { const t = (j + 0.5) / n; const p = { x: a.x + t * (c.x - a.x), y: a.y + t * (c.y - a.y) }; if (wall.length > 0 && !insideRing(wall, p) && ringDist(p, wall) <= 8000) { along += l / n; if (len > 6000) first += l / n; } len += l / n; }
      }
      // the angle to the standing road over 100 m
      let ang: number | null = null;
      if (x.forked) {
        const e = ways.get(x.from.way) ?? [];
        const beside = new Map<string, any[]>(); const kk = (p: any) => `${p.x},${p.y}`;
        for (const [a, c] of e) { (beside.get(kk(a)) ?? beside.set(kk(a), []).get(kk(a))!).push(c); (beside.get(kk(c)) ?? beside.set(kk(c), []).get(kk(c))!).push(a); }
        const walk = (first: any) => { let p = x.from.at, q = first, d = 0; for (;;) { const l = Math.hypot(q.x - p.x, q.y - p.y); if (d + l >= 10000) { const t = (10000 - d) / l; return { x: p.x + t * (q.x - p.x), y: p.y + t * (q.y - p.y) }; } d += l; const nx = (beside.get(kk(q)) ?? []).find((z) => kk(z) !== kk(p)); if (!nx) return q; p = q; q = nx; } };
        const mine = (() => { let d = 0; for (let i = 1; i < x.points.length; i++) { const [p, q] = [x.points[i - 1], x.points[i]]; const l = Math.hypot(q.x - p.x, q.y - p.y); if (d + l >= 10000) { const t = (10000 - d) / l; return { x: p.x + t * (q.x - p.x), y: p.y + t * (q.y - p.y) }; } d += l; } return x.points[x.points.length - 1]; })();
        const outs = (beside.get(kk(x.from.at)) ?? []).map(walk);
        // the way on: the farther from the centre
        const on = outs.sort((a: any, c: any) => Math.hypot(c.x, c.y) - Math.hypot(a.x, a.y))[0];
        if (on) { const a = Math.atan2(mine.y - x.from.at.y, mine.x - x.from.at.x), c = Math.atan2(on.y - x.from.at.y, on.x - x.from.at.x); let d = Math.abs(a - c) * 180 / Math.PI; if (d > 180) d = 360 - d; ang = Math.round(d); }
      }
      const straight = Math.hypot(x.points[0].x - x.points.at(-1).x, x.points[0].y - x.points.at(-1).y);
      return { id: x.way.id, forked: x.forked, outside: x.pick.outside, from: `${x.from.at.x},${x.from.at.y}`, way: x.from.way, brg: x.pick.bearingCdeg, lenM: Math.round(len / 100), straightM: Math.round(straight / 100), besideWallM: Math.round(along / 100), besideWall60M: Math.round(first / 100), startOffFrameM: Math.round(off(x.points[0]) / 100), angle: ang, level: x.level, pts: sha(x.points) };
    });
    rec.stages.push(r);
    if (st.wall) wall = st.wall;
  }
}
console.log(JSON.stringify(rec));
process.exit(0);
