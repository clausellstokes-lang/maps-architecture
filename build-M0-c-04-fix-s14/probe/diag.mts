import { readFileSync } from 'node:fs';
import { L, town } from './town.mts';
const { layCourse } = await import(`${process.env.ROOT ?? '/home/user/maps-architecture/plat'}/packages/layout/src/enceinte/course.ts`) as any;
const d = (p: any, a: any, b: any): number => { const ex = b.x - a.x; const ey = b.y - a.y; const t = Math.max(0, Math.min(1, ((p.x - a.x) * ex + (p.y - a.y) * ey) / (ex * ex + ey * ey || 1))); return Math.hypot(p.x - a.x - t * ex, p.y - a.y - t * ey); };
const toRing = (p: any, r: any[]): number => { let m = Infinity; for (let i = 0; i < r.length; i += 1) m = Math.min(m, d(p, r[i], r[(i + 1) % r.length])); return m; };
const inside = (r: any[], p: any): boolean => { let w = false; r.forEach((a, i) => { const b = r[(i + 1) % r.length]; if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) w = !w; }); return w; };
for (const o of JSON.parse(readFileSync(process.argv[2], 'utf8'))) {
  const t = town({ ...o, upTo: 'S4' }); const dd = t.out.model.data; if (!t.slice || !dd.get('s4')) continue;
  const g = L.growthStart({ slice: t.slice, commit: t.commit, s4: dd.get('s4'), kernel: t.out.model.kernel, water: dd.get('water') });
  const bank = g.slice.bankLater; const riv = (p: any): number => Math.min(...bank.rivers.map((r: any) => (inside(r.ring, p) ? -1 : 1) * toRing(p, r.ring)));
  const w1 = g.stages[0].wall; const m = L.mainRoadsStep(g, 2, L.mainRoadStream(g.slice)); const e = g.stages[1].boundary.set.outline;
  // places where the edge comes nearest to wall 1
  let least = Infinity; let at: any = null; for (const p of e) { const c = toRing(p, w1); if (c < least) { least = c; at = p; } }
  // nearest two sides at least 20 vertices apart
  let self = Infinity; let sp: any = null; for (let i = 0; i < e.length; i += 1) for (let j = i + 8; j < e.length; j += 1) { if (i + e.length - j < 8) continue; const c = d(e[i], e[j], e[(j + 1) % e.length]); if (c < self) { self = c; sp = e[i]; } }
  const wr = Math.min(...w1.map(riv));
  console.log(JSON.stringify(o), 'wall1 to river', Math.round(wr), 'edge2 to wall1', Math.round(least), 'there to river', Math.round(riv(at)), '| edge2 self', Math.round(self), 'there to river', Math.round(riv(sp)), 'to wall1', Math.round(toRing(sp, w1)));
}
