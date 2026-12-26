import { town } from './townm.mts';
const [,, seed, fix, between] = process.argv;
const d = (p: any, a: any, b: any): number => { const ex = b.x - a.x; const ey = b.y - a.y; const t = Math.max(0, Math.min(1, ((p.x - a.x) * ex + (p.y - a.y) * ey) / (ex * ex + ey * ey || 1))); return Math.hypot(p.x - a.x - t * ex, p.y - a.y - t * ey); };
const area = (r: any[]): number => Math.abs(r.reduce((s, a, i) => { const b = r[(i + 1) % r.length]; return s + a.x * b.y - b.x * a.y; }, 0)) / 2e8;
const t0 = Date.now();
const t = town({ fix, seed: Number(seed), area: 6400, centre: [100, 300], widthM: 60, ...(between === 'x' ? {} : { between: between === '1' }), upTo: 'S5' });
const g = t.s4.get('s5.growth'); const s = g?.slice ?? t.slice;
console.log(fix, seed, 'ms', Date.now() - t0, 'bugs', JSON.stringify(t.bugs).slice(0, 400), 'bounded', s?.bank != null, s?.bankLater != null, 'between', s?.bankLater?.between, 'bridge', s?.report.river?.gates?.bridge);
const W = (g?.stages ?? []).map((x: any) => x.wall).filter(Boolean);
for (const x of g?.stages ?? []) { const k = x.k; const own = x.wall; let near = ''; if (own && k > 1) { const prev = g.stages[k - 2].wall; let n = 0; let len = 0; own.forEach((a: any, i: number) => { const b = own[(i + 1) % own.length]; const L = Math.hypot(b.x - a.x, b.y - a.y); for (let c = 0; c < L; c += 500) { const p = { x: a.x + (b.x - a.x) * c / L, y: a.y + (b.y - a.y) * c / L }; const m = Math.min(...prev.map((q: any, j: number) => d(p, q, prev[(j + 1) % prev.length]))); len += 5; if (m > 50 && m < 15000) n += 5; } }); near = `closeBesideM ${n} of ${len}`; }
  console.log(' stage', k, 'wall ha', own ? area(own).toFixed(0) : '-', near, 'shared', x.shared ? JSON.stringify({ m: x.shared.stretches.map((q: any) => Math.round(q.lengthCm / 100)), why: x.shared.why, waists: x.shared.waists?.length }) : '-', 'course', JSON.stringify(x.trace?.traced?.report?.course && [x.trace.traced.report.course.laid, String(x.trace.traced.report.course.why).slice(0, 160)]), 'unserved', x.unserved.length); }
