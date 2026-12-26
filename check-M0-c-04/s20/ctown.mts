// check/M0-c-04-close-s20's own census: tsx --conditions=plat-source ctown.mts <plat dir> <store dir> <town> ...
// town = flat:5 river:31 relief-60:13 coarse:4 relief-3000:11 small:3 bend:2 ; one JSON record a town, written when it is done.
import { existsSync, renameSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const [PLAT, OUT, ...names] = process.argv.slice(2);
const L = await import(`${PLAT}/packages/layout/src/index.ts`);
const K = await import(`${PLAT}/packages/kernel/src/index.ts`);
const F = await import(`${PLAT}/packages/layout/test/growth/s5ab/sitefix.ts`);
const S = await import(`${PLAT}/packages/layout/test/growth/s5ab/support.ts`);
const SITE = await import(`${PLAT}/packages/site/src/index.ts`);
const T = await import(`${PLAT}/packages/tables/src/index.ts`);
const R = L.RIVER_BLUEPRINT;
const bps: Record<string, any> = {
  flat: L.FLAT_BLUEPRINT, river: R, 'relief-60': F.RELIEF_60, coarse: { ...F.RELIEF_60, river: 'coarse' }, 'relief-3000': F.RELIEF_3000,
  small: { ...R, size: { ...R.size, areaHa: 30 }, walledHa: 6 },
  bend: { ...R, size: { ...R.size, areaHa: 900 }, walledHa: 45, rings: { walls: 2, growth: 1.6, riverLimitM: 1000 } },
};
const sha = (x: unknown): string => createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 16);
type Pt = { x: number; y: number };
const area2 = (r: readonly Pt[]): number => r.reduce((a, p, i) => a + p.x * r[(i + 1) % r.length].y - r[(i + 1) % r.length].x * p.y, 0);
const HA2 = 2e8;
for (const name of names) {
  const file = `${OUT}/${name.replace(':', '-')}.json`;
  if (existsSync(file)) continue;
  const [fam, sd] = name.split(':');
  const bp = fam === 'bend' ? bps.bend : { ...bps[fam], rings: 'drawn' };
  const rec: any = { name };
  const t0 = Date.now();
  try {
    const registry = L.createRegistry();
    L.registerBase(registry);
    if (fam === 'coarse') {
      const wl = T.loadWorkLimits();
      registry.river.set('coarse', Object.freeze({ rivers: (b: any, terrain: any, water: any, ctx: any, k: any) => SITE.riverStrategy({ hydroCoarsen: true, hydroCellsLimit: L.hydroCellsLimit(terrain, ctx.tables, ctx.rung.rung, wl) }).rivers(b, terrain, water, ctx, k) }));
    }
    const stages = registry.products.get('base').stages;
    stages.splice(stages.findIndex((s: any) => K.stageText(s.id) === 'S8'), 1);
    const out = L.run(registry, { ...bp, seed: Number(sd) }, { kind: 'all' }, { arenas: () => [L.baseArena(bp)] });
    rec.refused = out.report.bugs.map((b: any) => `${b.stage} ${b.cls} ${String(b.detail ?? b.message ?? '').slice(0, 240)}`);
    const g = out.model.data.get('s5.growth');
    const s6 = out.model.data.get('s6');
    const plat = out.model.plats.get('ground/0');
    rec.hasS5 = g !== undefined;
    rec.hasS6 = s6 !== undefined;
    if (g !== undefined) {
      const l = g.slice.lattice;
      const bank = g.slice.bankLater ?? null;
      const cellHa = l.cellAreaCm2 / 1e8;
      const last = g.stages[g.stages.length - 1];
      const b = last.boundary;
      rec.stages = g.stages.length;
      rec.bank = bank !== null;
      const walled = g.stages.filter((s: any) => s.walled);
      rec.walls = g.stages.filter((s: any) => s.wall !== null).length;
      // S5a's and S5b's walled stages: boundary, wall, gates, picks and roads.
      rec.walledDigest = sha(walled.map((s: any) => [s.boundary?.set.outline, s.wall, s.gates, s.picks.map((p: any) => [p.at, p.bearingCdeg]), s.roads.map((r: any) => [r.points, r.nodes]), s.unserved]));
      rec.laterRoads = g.stages.slice(1).reduce((n: number, s: any) => n + s.roads.length, 0);
      rec.laterUnserved = g.stages.slice(1).flatMap((s: any) => s.unserved.map((u: any) => `${String(u.stage)}/${String(u.pick)} ${u.why}${u.faults ? ':' + u.faults.join(',') : ''}`));
      rec.lastWalled = last.walled;
      if (!last.walled && b !== null) {
        rec.lastRoads = last.roads.length;
        rec.lastPicks = last.picks.length;
        rec.lastShort = last.short;
        rec.lastUnserved = last.unserved.length;
        rec.lastDigest = sha([b.set.outline, last.roads.map((r: any) => r.points)]);
        rec.order = last.outside?.roads.map((r: any) => [r.place, r.rank, +r.weight.toFixed(4), +r.landHa.toFixed(2)]) ?? null;
        rec.longBridges = last.longBridges?.length ?? 0;
        const sel = b.set.selected;
        if (bank !== null) {
          let far = 0;
          for (let i = 0; i < sel.length; i += 1) if (sel[i] === 1 && l.water[i] === 0 && bank.own[i] !== 1) far += 1;
          rec.farHa = +(far * cellHa).toFixed(2);
        }
        // The parts of the selection (by the lattice's six neighbours), each by its dry land.
        const seen = new Uint8Array(sel.length);
        const parts: number[] = [];
        for (let i = 0; i < sel.length; i += 1) {
          if (sel[i] !== 1 || seen[i] === 1) continue;
          let n = 0;
          const st = [i];
          seen[i] = 1;
          while (st.length > 0) {
            const u = st.pop() as number;
            if (l.water[u] === 0) n += 1;
            for (let d = 0; d < 6; d += 1) {
              const v = l.adjacency[6 * u + d];
              if (v >= 0 && sel[v] === 1 && seen[v] === 0) { seen[v] = 1; st.push(v); }
            }
          }
          parts.push(+(n * cellHa).toFixed(3));
        }
        rec.parts = parts.sort((p, q) => q - p).slice(0, 6);
        rec.partsOver1000m2 = parts.filter((p) => p > 0.1).length;
        rec.dryOutsideEdge = l.points.filter((p: Pt, i: number) => sel[i] === 1 && l.water[i] === 0 && !S.insideRing(b.set.outline, p) && S.ringDist(p, b.set.outline) > 5).length;
        const wall: Pt[] | undefined = g.stages.filter((s: any) => s.wall !== null).at(-1)?.wall;
        if (wall !== undefined) {
          const p5 = g.kernel.plat(g.key);
          const wayEdges = S.roleEdges(p5, 'way');
          const gates: Pt[] = g.ways.filter((w: any) => w.growthStage < g.stages.length && (w.class === 'primary' || w.class === 'through')).flatMap((w: any) => S.meetings(wayEdges.get(w.id) ?? [], wall));
          rec.mainGates = gates.length;
          // Each road of the last stage: how near it comes to the last wall farther than 80 m from every gate (m), and whether it forks.
          rec.foot = last.roads.map((r: any) => {
            let m = Infinity;
            for (let i = 1; i < r.points.length; i += 1) {
              const [p, q] = [r.points[i - 1], r.points[i]];
              const n = Math.max(1, Math.ceil(Math.hypot(q.x - p.x, q.y - p.y) / 400));
              for (let j = 0; j <= n; j += 1) {
                const c = { x: p.x + (j / n) * (q.x - p.x), y: p.y + (j / n) * (q.y - p.y) };
                if (gates.every((x) => Math.hypot(x.x - c.x, x.y - c.y) > 8000)) m = Math.min(m, S.ringDist(c, wall));
              }
            }
            return [r.way.id, r.forked ? 'f' : (r.pick.outside ? 'o' : 'i'), m === Infinity ? null : Math.round(m / 100)];
          });
          rec.footUnder60 = rec.foot.filter((x: any) => x[2] !== null && x[2] < 60).map((x: any) => `${x[0]}${x[1]}:${String(x[2])}`);
          const lastWalledStage = g.stages.filter((s: any) => s.wall !== null).at(-1);
          const wgates = lastWalledStage.gates.filter((x: any) => x.kind === 'water');
          rec.waterGates = wgates.length;
          if (s6 !== undefined && plat !== undefined) {
            const ge = S.roleEdges(plat, 'wall_gate');
            rec.waterGatesSplit = wgates.filter((x: any) => (ge.get(x.id) ?? []).length !== 1).length;
            // The land inside the last wall that S6's perimeter leaves out (ha), by the kernel's exact booleans.
            const d = g.kernel.geom.booleans('difference', [wall.slice()], [s6.perimeter.slice()], 'nonzero');
            rec.wallOutsidePerimeterHa = d.ok ? +(d.value.reduce((a: number, r: Pt[]) => a + area2(r), 0) / HA2).toFixed(3) : (d.detail === 'empty' ? 0 : `refused ${d.code} ${d.detail}`);
            rec.wallOutsidePieces = d.ok ? d.value.filter((r: Pt[]) => area2(r) > 0).length : 0;
            rec.dryOutsidePerimeter = l.points.filter((p: Pt, i: number) => sel[i] === 1 && l.water[i] === 0 && S.insideRing(b.set.outline, p) && !S.insideRing(s6.perimeter, p) && S.ringDist(p, s6.perimeter) > 5).length;
          }
        }
      }
    }
    if (s6 !== undefined) {
      rec.districts = s6.districts.length;
      rec.perimeterN = s6.perimeter.length;
      rec.perimeterSimple = new Set(s6.perimeter.map((p: Pt) => `${String(p.x)},${String(p.y)}`)).size === s6.perimeter.length && area2(s6.perimeter) > 0;
      rec.s6Digest = sha([s6.perimeter, s6.districts.map((d: any) => d.id)]);
    }
  } catch (e) {
    rec.threw = String((e as Error)?.stack ?? e).slice(0, 600);
  }
  rec.ms = Date.now() - t0;
  writeFileSync(`${file}.tmp`, JSON.stringify(rec));
  renameSync(`${file}.tmp`, file);
}
