// census.mts <out.jsonl> <jobs.json> — the closing checker's own census: S1 to S5, one record a town, resumable. ROOT = the plat dir read.
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { K, town } from './town.mts';
const ROOT = process.env.ROOT ?? '/home/user/maps-architecture/plat';
const Strips: any = await import(`${ROOT}/packages/layout/src/enceinte/strips.ts`);
const Gates: any = await import(`${ROOT}/packages/layout/src/siting/gates.ts`);
const [,, out, jobs] = process.argv;
const done = new Set(existsSync(out) ? readFileSync(out, 'utf8').split('\n').filter(Boolean).map((l) => JSON.stringify(JSON.parse(l).o)) : []);
type P = { x: number; y: number };
const dSeg = (p: P, a: P, b: P): number => { const ex = b.x - a.x; const ey = b.y - a.y; const t = Math.max(0, Math.min(1, ((p.x - a.x) * ex + (p.y - a.y) * ey) / (ex * ex + ey * ey || 1))); return Math.hypot(p.x - a.x - t * ex, p.y - a.y - t * ey); };
const toRing = (p: P, r: readonly P[]): number => { let m = Infinity; for (let i = 0; i < r.length; i += 1) { const d = dSeg(p, r[i], r[i + 1 === r.length ? 0 : i + 1]); if (d < m) m = d; } return m; };
const inside = (r: readonly P[], p: P): boolean => { let w = false; for (let i = 0; i < r.length; i += 1) { const a = r[i]; const b = r[i + 1 === r.length ? 0 : i + 1]; if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) w = !w; } return w; };
const along = (r: readonly P[], step: number, closed = true): P[] => { const o: P[] = []; const n0 = closed ? r.length : r.length - 1; for (let i = 0; i < n0; i += 1) { const a = r[i]; const b = r[(i + 1) % r.length]; const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / step)); for (let k = 0; k < n; k += 1) o.push({ x: a.x + ((b.x - a.x) * k) / n, y: a.y + ((b.y - a.y) * k) / n }); } if (!closed && r.length > 0) o.push(r[r.length - 1]); return o; };
const orient = (a: P, b: P, c: P): number => Math.sign((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x));
const segX = (a: P, b: P, c: P, d: P): boolean => { if (Math.max(a.x, b.x) < Math.min(c.x, d.x) || Math.max(c.x, d.x) < Math.min(a.x, b.x) || Math.max(a.y, b.y) < Math.min(c.y, d.y) || Math.max(c.y, d.y) < Math.min(a.y, b.y)) return false; const o1 = orient(a, b, c); const o2 = orient(a, b, d); const o3 = orient(c, d, a); const o4 = orient(c, d, b); return o1 !== o2 && o3 !== o4; };
/** The number of sides of the line that properly cross a side of a ring. */
const crossings = (line: readonly P[], closed: boolean, ring: readonly P[]): number => { let n = 0; const m = closed ? line.length : line.length - 1; for (let i = 0; i < m; i += 1) { const a = line[i]; const b = line[(i + 1) % line.length]; for (let j = 0; j < ring.length; j += 1) if (segX(a, b, ring[j], ring[j + 1 === ring.length ? 0 : j + 1])) n += 1; } return n; };
const sha = (x: any): string => createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 16);
for (const o of JSON.parse(readFileSync(jobs, 'utf8'))) {
  if (done.has(JSON.stringify(o))) continue;
  let rec: any; const t0 = Date.now();
  try {
    const t = town({ ...o, upTo: 'S5' }); const g = t.out.model.data.get('s5.growth'); const s = g?.slice ?? t.slice;
    rec = { o, bugs: t.bugs };
    if (s) {
      const bank = s.bankLater; const l = s.lattice; const site = s.site; const walls = site.tables.table('walls');
      const outer = Strips.stripWidths(walls.row('era.default')).outer; const inner = Strips.stripWidths(walls.row('era.default')).inner;
      const isWalled = (k: number): boolean => site.tables.table('regimes').value(site.land.regimes[k - 1], 'walled') === true;
      let lastWalled = site.land.regimes.length; while (lastWalled > 0 && !isWalled(lastWalled)) lastWalled -= 1;
      const quayOf = (k: number): number => 2 * outer + (bank?.between && k < lastWalled ? walls.num('gateLaw', 'wallsApartM') * 100 + 500 : 0);
      Object.assign(rec, { bounded: s.bank !== null, later: bank !== null, same: s.bank === bank, between: bank?.between ?? null, limit: site.land.riverLimitM, stagesHa: site.land.stagesHa, regimes: site.land.regimes.map((_: any, i: number) => isWalled(i + 1)), river: s.report.river ?? null, fieldRoom: s.field.lattice.room !== undefined });
      if (g) {
        rec.dig = sha([g.stages.map((x: any) => [x.k, x.count, x.crossings, x.picks.map((p: any) => [p.at, p.edge, p.outside]), x.roads.map((r: any) => [r.way.id, r.points]), x.unserved, x.gates, x.wall, x.boundary && [x.boundary.landCm2, x.boundary.set.outline, [...x.boundary.set.selected].join('')], x.trace?.traced.report]), [...g.field.T], [0, 1].map((v) => JSON.stringify(K.recomputeLevelDigest(g.kernel.plat(g.key), v))), g.ways.length]);
        const rings: P[][] = bank ? bank.rivers.map((r: any) => r.ring) : [];
        const signed = (p: P): number => { let m = Infinity; for (const q of rings) { const d = (inside(q, p) ? -1 : 1) * toRing(p, q); if (d < m) m = d; } return m; };
        const bridges = g.ways.filter((w: any) => w.bridge !== undefined).map((w: any) => { const d = g.rg.decks.find((q: any) => q.id === w.bridge); return { way: w.id, bridge: w.bridge, lenM: d ? Math.round(Math.hypot(d.a.x - d.b.x, d.a.y - d.b.y)) / 100 : null, bounding: d && bank ? rings.some((q) => inside(q, { x: (d.a.x + d.b.x) / 2, y: (d.a.y + d.b.y) / 2 })) : false }; });
        rec.bridges = bridges;
        let encl: Uint8Array = s.levelSet.selected; let wall: P[] | null = null; let wallK = 0;
        rec.stages = g.stages.map((x: any) => {
          const b = x.boundary; const r: any = { k: x.k, walled: x.walled, n: x.count.n, c: x.crossings.length, picks: x.picks.length, short: x.short, roads: x.roads.length, unserved: x.unserved.map((u: any) => u.why), folded: x.foldedInto, mains: x.gates.filter((q: any) => q.kind === 'main').length, waterGates: x.gates.filter((q: any) => q.kind === 'water').length };
          if (b) {
            let land = 0; let far = 0; let wet = 0;
            b.set.selected.forEach((v: number, i: number) => { if (v !== 1) return; if (bank && bank.wet[i] === 1) wet += 1; if (l.water[i] === 0 && l.interior[i] === 1) { land += 1; if (bank && bank.own[i] === 0) far += 1; } });
            Object.assign(r, { rings: b.set.rings, capped: b.capped, landCells: land, askedCells: Math.round(b.askedCm2 / l.cellAreaCm2 * 10) / 10, setLandCells: Math.round(b.set.landCm2 / l.cellAreaCm2), farCells: far, wetSel: wet, hasRoom: b.set.field.lattice.room !== undefined, sourceIsT: b.source.lattice === l });
            if (bank && x.k >= 2) {
              const room = b.set.field.lattice.room as Float64Array | undefined;
              r.closedPicks = x.picks.filter((p: any) => room !== undefined && (room[p.edge[1]] <= 0 || p.alternatives.some((c: any) => room[c.edge[1]] <= 0))).length;
              r.roadsOff = x.roads.filter((q: any) => q.nodes.some((v: number) => bank.own[v] === 0)).length;
              r.roadsWet = x.roads.filter((q: any) => rings.some((ring) => crossings(q.points, false, ring) > 0) || q.points.some((p: P) => signed(p) < 0)).length;
              if (x.walled) {
                const rule = quayOf(x.k); r.rule = rule;
                // The edge: how near the bank, how much of it in the water, and whether what is nearer than the rule stands at a held node.
                const sel = b.set.selected; const held = b.held as Uint8Array | null;
                const zone: number[] = []; let zoneNotHeld = 0;
                for (let i = 0; i < sel.length; i += 1) if (sel[i] === 1 && l.water[i] === 0 && bank.own[i] === 1 && bank.off[i] < rule) { zone.push(i); if (!(held && held[i] === 1)) zoneNotHeld += 1; }
                r.zone = zone.length; r.zoneNotHeld = zoneNotHeld; r.zoneInPrevSel = zone.filter((i) => encl[i] === 1).length;
                const e = along(b.set.outline, 100); let near = Infinity; let inWater = 0; let nearFree = Infinity; let low = 0;
                for (const p of e) { const d = signed(p); if (d < near) near = d; if (d < 0) inWater += 1; if (d < rule - 300) { low += 1; } if (d < rule + 3000) { let zn = Infinity; for (const i of zone) { const q = l.points[i]; const dd = Math.hypot(q.x - p.x, q.y - p.y); if (dd < zn) zn = dd; } if (zn > 1.5 * l.spacingCm && d < nearFree) nearFree = d; } }
                Object.assign(r, { edgeNear: Math.round(near), edgeInWaterM: inWater, edgeLowM: low, edgeNearFree: nearFree === Infinity ? null : Math.round(nearFree), edgeX: rings.reduce((n, q) => n + crossings(b.set.outline, true, q), 0) });
                r.nExp = (() => { const byLand = Gates.gateCount(b.landCm2 / 1e8, site.tables); const view = b.field.lattice; if (view.room === undefined) return byLand; let all = 0; let front = 0; const c = b.set.contour; c.forEach((p: P, i: number) => { const j = i + 1 === c.length ? 0 : i + 1; const cm = Math.hypot(p.x - c[j].x, p.y - c[j].y); all += cm; if (view.room[b.set.contourEdges[i][1]] <= 0 && view.room[b.set.contourEdges[j][1]] <= 0) front += cm; }); const share = front === 0 ? 0 : front / all; r.share = Math.round(share * 1000) / 1000; r.byLand = byLand; return share >= walls.num('gateLaw', 'waterfrontShare') ? Math.min(byLand, 2 + Math.floor(0.75 * (byLand - 2) + 0.5)) : byLand; })();
                // The crossings and picks on the river's side: nearer the bank than the rule and 10 m.
                const places = [...x.crossings.map((c: any) => [c.way, c.at]), ...x.roads.map((q: any) => [q.way.id, q.pick.at])];
                r.frontGates = places.filter(([, p]: any) => signed(p) < rule + 1000).map(([w]: any) => [w, bridges.some((q: any) => q.way === w)]);
                if (x.wall) { const w = along(x.wall, 100); let wn = Infinity; let win = 0; let apart = Infinity; for (const p of w) { const d = signed(p); if (d < wn) wn = d; if (d < 0) win += 1; if (wall && d < 6000) { const a = toRing(p, wall); if (a < apart) apart = a; } } Object.assign(r, { wallNear: Math.round(wn), wallInWaterM: win, wallX: rings.reduce((n, q) => n + crossings(x.wall, true, q), 0), apartRiver: apart === Infinity ? null : Math.round(apart) }); }
                r.course = x.trace ? [x.trace.traced.report.course?.laid, x.trace.traced.report.course?.why, x.trace.traced.report.course?.furtherCrossings] : null;
              } else if (wall) {
                const nearCm = quayOf(wallK) + 2 * outer; const lat = b.set.field.lattice; let strip = 0; let stripSel = 0; let stripOpen = 0; let closed = 0; let closedSel = 0;
                for (let i = 0; i < l.points.length; i += 1) {
                  if (lat.room !== undefined && lat.room[i] <= 0) { closed += 1; if (b.set.selected[i] === 1) closedSel += 1; }
                  if (l.water[i] === 1 || bank.own[i] !== 1 || encl[i] === 1 || !(bank.off[i] < nearCm) || !(toRing(l.points[i], wall) < nearCm)) continue;
                  strip += 1; if (b.set.selected[i] === 1) stripSel += 1; if (!(lat.water[i] === 1 && lat.room?.[i] === 0)) stripOpen += 1;
                }
                Object.assign(r, { strip, stripSel, stripOpen, closed, closedSel, longBridges: x.longBridges ?? null });
              }
            }
          }
          if (x.wall) { wall = x.wall; wallK = x.k; }
          if (b) encl = b.set.selected;
          return r;
        });
      }
    }
  } catch (e) { rec = { o, threw: String((e as Error).stack).slice(0, 800) }; }
  rec.ms = Date.now() - t0;
  appendFileSync(out, `${JSON.stringify(rec)}\n`);
}
