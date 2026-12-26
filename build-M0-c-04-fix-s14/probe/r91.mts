import { town } from './town.mts';
const t = town({ fix: 'river', seed: 91, upTo: 'S4' }); const s = t.slice; console.log(s.site.centre, s.site.land, JSON.stringify(s.report.river), Math.min(...s.plaza.ring.map((p: any) => { let m = 1e9; for (const r of s.bankLater.rivers) for (const q of r.ring) m = Math.min(m, Math.hypot(p.x - q.x, p.y - q.y)); return m; })));
