// check/M0-c-03-close-s7 census.mts <plat> <store> <family> <seed>...: one JSON a town through S1, S3, S4 (resumable; the checker's own measures)
import { existsSync, mkdirSync, writeFileSync, renameSync } from 'node:fs';
import { createHash } from 'node:crypto';
const [plat, store, family, ...seeds] = process.argv.slice(2);
const L: any = await import(`${plat}/packages/layout/src/index.ts`);
const K: any = await import(`${plat}/packages/kernel/src/index.ts`);
const G: any = await import(`${plat}/packages/layout/src/siting/geom.ts`);
const river = L.RIVER_BLUEPRINT; const flat = L.FLAT_BLUEPRINT;
const relief60 = { ...river, site: { relief: 'rolling', river: river.site.river ?? null }, terrain: 'base' };
const relief3000 = { ...river, site: { relief: 'hilly', primitives: [{ kind: 'hill', at: { x: 0, y: 0 }, radiusM: 1200, heightM: 3000 }], river: river.site.river ?? null }, terrain: 'base' };
const test = (b: any) => ({ ...b, size: { ...b.size, areaHa: 900 }, walledHa: 30 });
const FAM: Record<string, any> = { flat, river, relief60, relief3000, relief60t: test(relief60), rivert: test(river),
  flat240: { ...flat, size: { ...flat.size, areaHa: 240 }, walledHa: 220 },
  smallriver: { ...river, size: { ...river.size, areaHa: 30 }, walledHa: 6 } };
const bp = FAM[family];
if (bp === undefined) throw new Error(`no family ${family}`);
mkdirSync(`${store}/${family}`, { recursive: true });
const hyp = (a: any, b: any): number => Math.hypot(a.x - b.x, a.y - b.y);
for (const seed of seeds) {
  const out = `${store}/${family}/${seed}.json`; if (existsSync(out)) continue;
  const reg = L.createRegistry(); L.registerBase(reg); const refused: string[] = [];
  const pr = reg.products.get('base');
  const S4 = K.STAGES.S4 as number;
  pr.stages.splice(0, pr.stages.length, ...pr.stages.map((s: any) => ((s.id as number) <= S4 ? Object.freeze({ ...s, run: (...a: any[]) => { const q = s.run(...a); if (!q.ok) refused.push(`${K.stageText(s.id)} ${q.code} ${String(q.detail).slice(0, 200)}`); return q; } }) : Object.freeze({ ...s, run: () => K.ok({}) }))));
  const rec: any = { family, seed: Number(seed) };
  try {
    const r = L.run(reg, { ...bp, seed: Number(seed) }, { kind: 'all' }, { arenas: () => [L.baseArena(bp)] });
    rec.bugs = r.report.bugs.map((b: any) => JSON.stringify(b).slice(0, 300)); rec.refused = refused;
    const s = r.model.data.get('s3.slice'); const s4 = r.model.data.get('s4');
    rec.hasSlice = s !== undefined; rec.hasS4 = s4 !== undefined;
    if (s !== undefined) {
      rec.s3 = createHash('sha256').update(JSON.stringify([s.routes.map((q: any) => q.nodes), s.gates])).digest('hex').slice(0, 16);
      rec.gates = s.gates.length;
    }
    if (s !== undefined && s4 !== undefined) {
      const xs = s.site.frameRing.map((p: any) => p.x); const ys = s.site.frameRing.map((p: any) => p.y);
      const b = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
      const inset = (p: any): number => Math.min(p.x - b[0], b[2] - p.x, p.y - b[1], b[3] - p.y);
      const faces = s.lattice.costs.water.faces; const sp = s.lattice.spacingCm;
      const wet = (a: any, c: any): boolean => faces.some((ring: any) => G.segmentMeetsRing(ring, a, c));
      rec.spacing = sp;
      rec.unserved = s4.report.unserved; rec.rungs = s4.report.rungs.map((x: any) => [x.route, x.rung, x.held, x.target ?? '', x.why ?? '']);
      rec.unsmoothed = s4.report.unsmoothed; rec.offGate = s4.report.offGate; rec.merges = s4.report.merges.length;
      rec.mergesIntoGate = s4.report.merges.filter((m: any) => s.gates.some((g: any) => g.at.x === m.kept.x && g.at.y === m.kept.y)).length;
      rec.keptGateUnder1m = s4.report.keptApart.filter((x: any) => x.why === 'gate' && x.distanceCm < 100).length;
      rec.out = s4.routes.filter((q: any) => q.part === 'outward').map((q: any) => {
        const pts = q.points.map((p: any) => p.at); const z = pts.length - 1; const e = pts[z]; const p = pts[z - 1];
        // the run beside the edge: the road's length, counted back from its end, while it stays within 60 m of a side
        let run = 0; for (let i = z; i > 0; i -= 1) { if (inset(pts[i - 1]) > 6000) break; run += hyp(pts[i], pts[i - 1]); }
        const row: any = { id: q.id, inset: inset(e), last: Math.round(hyp(e, p)), run: Math.round(run), n: pts.length, outside: pts.filter((x: any) => inset(x) < 0).length, endPin: q.points[z].pin ?? null };
        if (inset(e) !== 0) {
          // every place the road could have ended at, read here by hand: the foot on the nearest side, and straight on where the frame is within two steps
          const feet = [{ x: b[0], y: e.y }, { x: b[2], y: e.y }, { x: e.x, y: b[1] }, { x: e.x, y: b[3] }];
          const foot = feet.reduce((a, c) => (hyp(c, e) < hyp(a, e) ? c : a));
          row.footWet = wet(e, foot); row.footCm = Math.round(hyp(e, foot));
          const dx = e.x - p.x; const dy = e.y - p.y; let t = Infinity;
          if (dx > 0) t = Math.min(t, (b[2] - e.x) / dx); if (dx < 0) t = Math.min(t, (b[0] - e.x) / dx);
          if (dy > 0) t = Math.min(t, (b[3] - e.y) / dy); if (dy < 0) t = Math.min(t, (b[1] - e.y) / dy);
          if (Number.isFinite(t)) { const on = { x: Math.round(e.x + t * dx), y: Math.round(e.y + t * dy) }; row.onCm = Math.round(hyp(on, e)); row.onWet = hyp(on, e) <= 2 * sp ? wet(e, on) : null; }
        }
        return row;
      });
      // the record of the outward courses (c-03 S7): ordinal order, the first node inside, the second outside, lattice edges, its end the road's
      if (s4.outward !== undefined) {
        const g = s.lattice.graph; const sel = s.levelSet.selected; const lp = s.lattice.points;
        const adj = (u: number, v: number): boolean => { for (let x = g.offsets[u]; x < g.offsets[u + 1]; x += 1) if (g.targets[x] === v) return true; return false; };
        const ords = s4.outward.map((x: any) => x.ordinal);
        rec.outward = { rows: ords.length, sorted: ords.every((o: number, i: number) => i === 0 || ords[i - 1] < o), parts: s4.routes.filter((q: any) => q.part === 'outward').length,
          bad: s4.outward.flatMap((x: any) => {
            const why: string[] = [];
            if (sel[x.nodes[0]] !== 1) why.push('first not inside'); if (x.nodes.length < 2 || sel[x.nodes[1]] !== 0) why.push('second not outside');
            for (let i = 0; i + 1 < x.nodes.length; i += 1) if (!adj(x.nodes[i], x.nodes[i + 1])) { why.push(`no edge at ${i}`); break; }
            const q = s4.routes.find((y: any) => y.id === `gate:${String(x.ordinal)}/out`);
            if (q === undefined) why.push('no part'); else { const n = lp[x.nodes[x.nodes.length - 1]]; const pts = q.points.map((y: any) => y.at); if (Math.min(hyp(pts[pts.length - 1], n) - 142, hyp(pts[pts.length - 2], n)) > 0) why.push('end not the road\'s'); }
            const own = s.routes.find((y: any) => y.ordinal === x.ordinal)?.nodes ?? [];
            return why.length === 0 ? [] : [[x.ordinal, why.join('; ')]];
          }),
          cut: s4.outward.filter((x: any) => { const own = s.routes.find((y: any) => y.ordinal === x.ordinal)?.nodes ?? []; return own.includes(x.nodes[x.nodes.length - 1]) && x.nodes[x.nodes.length - 1] !== own[own.length - 1]; }).length,
          ends: s4.outward.map((x: any) => [x.ordinal, x.nodes[x.nodes.length - 1], s.lattice.rim[x.nodes[x.nodes.length - 1]]]) };
      }
      rec.digest = createHash('sha256').update(JSON.stringify([s4.routes, s4.spines, s4.network])).digest('hex').slice(0, 16);
      rec.arena = r.report.digest ?? null;
    }
  } catch (e) { rec.threw = String((e as any)?.stack ?? e).slice(0, 700); }
  writeFileSync(`${out}.new`, JSON.stringify(rec)); renameSync(`${out}.new`, out);
}
