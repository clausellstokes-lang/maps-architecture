// census.mts <out.jsonl> <jobs.json> : each job one record, resumable
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { town, digest } from './town.mts';
const [,, out, jobs] = process.argv;
const done = new Set(existsSync(out) ? readFileSync(out, 'utf8').split('\n').filter(Boolean).map((l) => JSON.stringify(JSON.parse(l).o)) : []);
const footD = (p: any, a: any, b: any): number => { const ex = b.x - a.x; const ey = b.y - a.y; const t = Math.max(0, Math.min(1, ((p.x - a.x) * ex + (p.y - a.y) * ey) / (ex * ex + ey * ey || 1))); return Math.hypot(p.x - a.x - t * ex, p.y - a.y - t * ey); };
const inside = (r: any[], p: any): boolean => { let w = false; r.forEach((a, i) => { const b = r[(i + 1) % r.length]; if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) w = !w; }); return w; };
for (const o of JSON.parse(readFileSync(jobs, 'utf8'))) {
  if (done.has(JSON.stringify(o))) continue;
  let rec: any;
  try {
    const t = town(o); const s = t.slice ?? t.bare;
    rec = { o, bugs: t.bugs, ms: t.ms, centre: t.centre, committed: t.slice !== undefined };
    if (s !== undefined) {
      const l = s.lattice; const bridgeId = s.report.river?.gates?.bridge;
      Object.assign(rec, { d: digest(s), n: s.n, gates: s.gates.length, walls: s.site.land.regimes.length - 1, river: s.report.river, rungs: s.report.gateRungs, unserved: s.report.unserved });
      if (s.bank) {
        const rs = s.bank.rivers; let near = Infinity; const ds: number[] = [];
        const wall = t.commit ? t.commit.traced.line : []; let wallNear = Infinity; let wallOver = 0;
        const minTo = (p: any): number => Math.min(...rs.map((r: any) => Math.min(...r.ring.map((a: any, i: number) => footD(p, a, r.ring[(i + 1) % r.ring.length])))));
        const walk = (line: any[], see: (p: any) => void): void => line.forEach((a, i) => { const b = line[(i + 1) % line.length]; const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 500)); for (let k = 0; k < n; k += 1) see({ x: a.x + ((b.x - a.x) * k) / n, y: a.y + ((b.y - a.y) * k) / n }); });
        let over = 0; walk(s.levelSet.outline, (p) => { const d = minTo(p); near = Math.min(near, d); if (rs.some((r: any) => inside(r.ring, p))) over += 1; });
        walk(wall, (p) => { const d = minTo(p); wallNear = Math.min(wallNear, d); if (rs.some((r: any) => inside(r.ring, p))) wallOver += 1; });
        let farSel = 0; for (let i = 0; i < l.points.length; i += 1) if (s.levelSet.selected[i] === 1 && s.bank.own[i] === 0 && l.water[i] === 0) farSel += 1;
        // land routes over closed nodes
        const room = s.levelSet.field.lattice.room; let onQuay = 0; let crossing = 0;
        for (const r of s.routes) { if (bridgeId !== 'none' && r.ordinal === 0) continue; for (const v of r.nodes) if (room[v] <= 0) onQuay += 1; if (r.nodes.some((v: number) => s.bank.own[v] === 0)) crossing += 1; }
        Object.assign(rec, { lineNear: Math.round(near), lineOver: over, wallNear: Math.round(wallNear), wallOver, farSel, onQuay, crossing, between: s.bank.between, same: s.bank === s.bankLater, later: s.bankLater?.rivers.length ?? 0 });
      }
      if (t.commit) Object.assign(rec, { course: t.commit.traced.report.course, waterGates: t.commit.waterGates.length });
      const s4 = t.out.model.data.get('s4');
      if (s4?.report) { const routes = s4.routes ?? s4.output?.routes ?? []; rec.s4 = { unserved: s4.report.unserved, rungs: (s4.report.rungs ?? []).length, rl: s4.report.rungs, offGate: s4.report.offGate, spans: routes.map((r: any) => [r.id, r.spans.map((x: any) => x.bridge)]) }; }
    }
  } catch (e) { rec = { o, threw: String((e as Error).stack).slice(0, 600) }; }
  appendFileSync(out, `${JSON.stringify(rec)}\n`);
}
