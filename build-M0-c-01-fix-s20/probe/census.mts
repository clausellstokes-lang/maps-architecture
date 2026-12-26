// census.mts <out.jsonl> <jobs.json> : the checker's own reading of each town, one record a town, resumable. ROOT names the plat dir.
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { town, digest } from './town.mts';
const [, , out, jobs] = process.argv;
const done = new Set(existsSync(out) ? readFileSync(out, 'utf8').split('\n').filter(Boolean).map((l) => JSON.stringify(JSON.parse(l).o)) : []);
type P = { x: number; y: number };
const segD = (p: P, a: P, b: P): number => { const ex = b.x - a.x; const ey = b.y - a.y; const t = Math.max(0, Math.min(1, ((p.x - a.x) * ex + (p.y - a.y) * ey) / (ex * ex + ey * ey || 1))); return Math.hypot(p.x - a.x - t * ex, p.y - a.y - t * ey); };
const inside = (r: P[], p: P): boolean => { let w = false; r.forEach((a, i) => { const b = r[(i + 1) % r.length]; if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) w = !w; }); return w; };
const orient = (a: P, b: P, c: P): number => Math.sign((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x));
const segsCross = (a: P, b: P, c: P, d: P): boolean => orient(a, b, c) * orient(a, b, d) < 0 && orient(c, d, a) * orient(c, d, b) < 0;
/** Does the segment ab lie in or over the ring: an end inside, or a proper crossing of a side? */
const toRing = (r: P[], p: P): number => Math.min(...r.map((a, i) => segD(p, a, r[(i + 1) % r.length])));
/** Does the segment ab lie in or over the ring: a point of it, a metre apart, inside the ring and more than a metre from its sides? */
const meets = (r: P[], a: P, b: P): boolean => { const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 100)); for (let k = 0; k <= n; k += 1) { const p = { x: a.x + ((b.x - a.x) * k) / n, y: a.y + ((b.y - a.y) * k) / n }; if (inside(r, p) && toRing(r, p) > 100) return true; } return false; };
for (const o of JSON.parse(readFileSync(jobs, 'utf8'))) {
  if (done.has(JSON.stringify(o))) continue;
  let rec: any;
  try {
    const t0 = Date.now();
    const t = town(o); const s = t.slice ?? t.bare;
    rec = { o, bugs: t.bugs, centre: t.centre, committed: t.slice !== undefined, s3: t.bare !== null && t.bare !== undefined };
    if (s !== undefined && s !== null) {
      const l = s.lattice; const rep = s.report.river; const bridgeId = rep?.gates?.bridge;
      Object.assign(rec, { d: digest(s), n: s.n, gates: s.gates.length, walls: s.site.land.regimes.filter((x: string) => s.site.tables.table('regimes').value(x, 'walled') === true).length, limit: s.site.land.riverLimitM, landBetween: s.site.land.between, roles: rep?.rivers.map((r: any) => r.role + (r.widthM === null ? '' : ':' + r.widthM) + (r.ha === undefined ? '' : ` ${r.ha}ha/${r.depthM}m`)), riverGates: rep?.gates, betweenSaid: rep?.between, rungs: s.report.gateRungs.map((r: any) => r.rung + r.ordinal), unserved: s.report.unserved, bank: s.bank !== null, later: s.bankLater === null ? null : s.bankLater === s.bank ? 'same' : s.bankLater.rivers.length });
      if (rep) { const g0 = s.gates.find((g: any) => g.ordinal === 0); const p0 = (t.bare ?? s).picks.find((p: any) => p.ordinal === 0); const b0 = t.bare?.gates.find((g: any) => g.ordinal === 0); Object.assign(rec, { gate0: g0 ? [g0.at.x, g0.at.y] : null, bareGate0: b0 ? [b0.at.x, b0.at.y] : null, pick0: p0 ? [p0.at.x, p0.at.y] : null }); }
      if (s.bank) {
        const rs: P[][] = s.bank.rivers.map((r: any) => r.ring);
        const walk = (line: P[], closed: boolean, see: (p: P) => void): void => line.forEach((a, i) => { if (!closed && i + 1 === line.length) { see(a); return; } const b = line[(i + 1) % line.length]; const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 200)); for (let k = 0; k < n; k += 1) see({ x: a.x + ((b.x - a.x) * k) / n, y: a.y + ((b.y - a.y) * k) / n }); });
        const read = (line: P[]): { near: number; over: number } => { let near = Infinity; let over = 0; walk(line, true, (p) => { near = Math.min(near, ...rs.map((r) => toRing(r, p))); if (rs.some((r) => inside(r, p))) over += 1; }); return { near: Math.round(near), over }; };
        const line = read(s.levelSet.outline);
        const wall = t.commit ? read(t.commit.traced.line) : null;
        let farSel = 0; for (let i = 0; i < l.points.length; i += 1) if (s.levelSet.selected[i] === 1 && s.bank.own[i] === 0 && l.water[i] === 0) farSel += 1;
        const room = s.levelSet.field.lattice.room; const hasBridge = bridgeId !== undefined && bridgeId !== 'none';
        let landOver = 0; let landQuay = 0; let landFar = 0; let bridgeOff = 0; let bridgeOver = 0; let gateWet = 0;
        const deck = hasBridge ? l.costs.water.decks.find((d: any) => d.id === bridgeId) : undefined;
        for (const r of s.routes) {
          const isBridge = hasBridge && r.ordinal === 0;
          for (let k = 0; k + 1 < r.nodes.length; k += 1) {
            const a = l.points[r.nodes[k]]; const b = l.points[r.nodes[k + 1]];
            if (!rs.some((ring) => meets(ring, a, b))) continue;
            if (!isBridge) landOver += 1;
            else { bridgeOver += 1; if (deck === undefined || segD(a, deck.a, deck.b) > l.spacingCm * 1.01 || segD(b, deck.a, deck.b) > l.spacingCm * 1.01) bridgeOff += 1; }
          }
          if (!isBridge) { for (const v of r.nodes) { if (room[v] <= 0) landQuay += 1; if (s.bank.own[v] === 0) landFar += 1; } }
        }
        for (const g of s.gates) if (rs.some((r) => inside(r, g.at))) gateWet += 1;
        const frontGates = s.gates.filter((g: any) => !(hasBridge && g.ordinal === 0)).map((g: any) => Math.round(Math.min(...rs.map((r) => toRing(r, g.at)))));
        Object.assign(rec, { lineNear: line.near, lineOver: line.over, wallNear: wall?.near, wallOver: wall?.over, farSel, landOver, landQuay, landFar, bridgeOver, bridgeOff, gateWet, gateNearest: frontGates.length ? Math.min(...frontGates) : null, between: s.bank.between, bridgeRoute: hasBridge ? s.routes.find((r: any) => r.ordinal === 0)?.nodes.length ?? 0 : null, bridgeGate: hasBridge ? s.gates.some((g: any) => g.ordinal === 0) : null });
      }
      if (t.commit) Object.assign(rec, { course: t.commit.traced.report.course });
      const s4 = t.out.model.data.get('s4');
      if (s4?.report) {
        const routes = s4.routes ?? s4.output?.routes ?? [];
        rec.s4 = { unserved: s4.report.unserved, spans: routes.filter((r: any) => r.spans.length > 0).map((r: any) => [r.id, r.spans.map((x: any) => x.bridge)]) };
        if (s.bank) {
          // an S4 road in or over a bounding river but on a span
          const rs: P[][] = s.bank.rivers.map((r: any) => r.ring); let roadOver = 0; const which: string[] = [];
          for (const r of routes) { const span = new Set(r.spans.map((x: any) => x.at)); for (let k = 0; k + 1 < r.points.length; k += 1) { if (span.has(k)) continue; if (rs.some((ring) => meets(ring, r.points[k].at, r.points[k + 1].at))) { roadOver += 1; if (!which.includes(r.id)) which.push(r.id); } } }
          rec.s4.roadOver = roadOver; rec.s4.which = which;
        }
      }
    }
    rec.ms = Date.now() - t0;
  } catch (e) { rec = { o, threw: String((e as Error).stack).slice(0, 600) }; }
  appendFileSync(out, `${JSON.stringify(rec)}\n`);
}
