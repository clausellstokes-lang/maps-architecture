// town.mts <plat dir> <store dir> <until: S3|S5> <family> <seed>… : the closing checker's own derivation of a town and its own reading of
// the round's laws on the slice; one JSON a town, resumable. The digest is the builder's formula, so that its store can be compared.
import { existsSync, mkdirSync, writeFileSync, renameSync } from 'node:fs';
import { createHash } from 'node:crypto';
const [plat, store, until, family, ...seeds] = process.argv.slice(2);
const L: any = await import(`${plat}/packages/layout/src/index.ts`);
const S: any = await import(`${plat}/packages/site/src/index.ts`);
const T: any = await import(`${plat}/packages/tables/src/index.ts`);
const K: any = await import(`${plat}/packages/kernel/src/index.ts`);
const LAT: any = await import(`${plat}/packages/layout/src/siting/lattice.ts`);
const river = L.RIVER_BLUEPRINT;
const relief60 = { ...river, site: { relief: 'rolling', river: river.site.river ?? null }, terrain: 'base' };
const relief3000 = { ...river, site: { relief: 'hilly', primitives: [{ kind: 'hill', at: { x: 0, y: 0 }, radiusM: 1200, heightM: 3000 }], river: river.site.river ?? null }, terrain: 'base' };
const hill = (m: number) => ({ ...river, site: { relief: 'hilly', primitives: [{ kind: 'hill', at: { x: 0, y: 0 }, radiusM: 1200, heightM: m }], river: river.site.river ?? null }, terrain: 'base' });
const flat = L.FLAT_BLUEPRINT;
const test = (b: any) => ({ ...b, size: { ...b.size, areaHa: 900 }, walledHa: 30 });
const FAM: Record<string, any> = {
  flat, river, relief60, relief3000, hill200: hill(200), hill400: hill(400),
  relief60c: { ...relief60, river: 'coarse' },
  relief60t: test(relief60), rivert: test(river), relief3000t: test(relief3000),
  flat240: { ...flat, size: { ...flat.size, areaHa: 240 }, walledHa: 220 },
  flat300: { ...flat, size: { ...flat.size, areaHa: 300 }, walledHa: 220 },
  flat400: { ...flat, size: { ...flat.size, areaHa: 400 }, walledHa: 220 },
  smallriver: { ...river, size: { ...river.size, areaHa: 30 }, walledHa: 6 },
};
const bp = FAM[family];
if (bp === undefined) throw new Error(family);
const wl = T.loadWorkLimits();
const coarse = Object.freeze({ rivers(b: any, terrain: any, water: any, ctx: any, k: any) { return S.riverStrategy({ hydroCoarsen: true, hydroCellsLimit: L.hydroCellsLimit(terrain, ctx.tables, ctx.rung.rung, wl) }).rivers(b, terrain, water, ctx, k); } });

/** Own measure: near length (cm) and turn-backs of a course through points. */
function measure(p: any[], nearCm: number): [number, number] {
  const along = [0];
  for (let i = 1; i < p.length; i++) along.push(along[i - 1] + Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y));
  let near = 0; let backs = 0;
  for (let i = 1; i < p.length; i++) {
    let hit = false;
    for (let j = 0; j < p.length && !hit; j++) if (Math.abs(along[j] - along[i]) > 10_000 && Math.hypot(p[j].x - p[i].x, p[j].y - p[i].y) < nearCm) hit = true;
    if (hit) near += along[i] - along[i - 1];
    if (i + 1 < p.length) {
      const a = Math.atan2(p[i].y - p[i - 1].y, p[i].x - p[i - 1].x); const b = Math.atan2(p[i + 1].y - p[i].y, p[i + 1].x - p[i].x);
      let t = Math.abs(a - b); if (t > Math.PI) t = 2 * Math.PI - t;
      if (t > (100 * Math.PI) / 180) backs++;
    }
  }
  return [near, backs];
}
/** The laws of the round, read on a slice: the list of what does not hold, and figures. */
function read(s: any): any {
  const l = s.lattice; const sel = s.levelSet.selected; const bad: string[] = [];
  const nearCm = s.site.tables.table('ways').num('primary', 'separationM') * 100;
  const apartCm = s.site.tables.table('walls').num('gateLaw', 'apartM') * 100;
  const edge = (u: number, v: number): number => { for (let d = 0; d < 6; d++) if (l.adjacency[6 * u + d] === v) return l.slot[6 * u + d]; return -1; };
  const wet = (nodes: number[]): Set<string> => { const o = new Set<string>(); for (let k = 1; k < nodes.length; k++) if (LAT.meetsWater(l, l.points[nodes[k - 1]], l.points[nodes[k]])) o.add([nodes[k - 1], nodes[k]].sort((a, b) => a - b).join()); return o; };
  const fig = { routes: s.routes.length, changed: 0, nearSolved: 0, nearLaid: 0, backsSolved: 0, backsLaid: 0, onAxis: 0, free: 0, offRadius: [] as number[], minGateCm: Infinity, steepSolved: 0, steepLaid: 0 };
  if (s.routes.map((r: any) => r.ordinal).join() !== s.solvedRoutes.map((r: any) => r.ordinal).join()) bad.push('ordinals of routes and solvedRoutes differ');
  if (s.report.nearCm.length !== s.gates.length) bad.push('report.nearCm is not one a gate');
  s.gates.forEach((g: any, i: number) => {
    const r = s.routes.find((q: any) => q.ordinal === g.ordinal); const was = s.solvedRoutes.find((q: any) => q.ordinal === g.ordinal);
    const tag = `gate ${g.ordinal}: `;
    if (r === undefined || was === undefined) { bad.push(tag + 'no route'); return; }
    if (new Set(r.nodes).size !== r.nodes.length) bad.push(tag + 'a node twice');
    let cost = 0; let steep = 0;
    for (let k = 1; k < r.nodes.length; k++) { const e = edge(r.nodes[k - 1], r.nodes[k]); if (e === -1) { bad.push(tag + 'a step that is no lattice edge'); break; } if (!(l.graph.weights[e] < Infinity)) bad.push(tag + 'a closed edge taken'); cost += l.graph.weights[e]; steep = Math.max(steep, l.graph.weights[e] / l.length[e]); }
    let steepWas = 0; for (let k = 1; k < was.nodes.length; k++) { const e = edge(was.nodes[k - 1], was.nodes[k]); steepWas = Math.max(steepWas, l.graph.weights[e] / l.length[e]); }
    fig.steepSolved = Math.max(fig.steepSolved, steepWas); fig.steepLaid = Math.max(fig.steepLaid, steep);
    if (Math.abs(cost - r.cost) > 1e-6 * Math.max(1, cost)) bad.push(tag + `cost ${r.cost} is not the lattice's ${cost}`);
    if (r.nodes[0] !== was.nodes[0] || r.nodes.at(-1) !== was.nodes.at(-1)) bad.push(tag + 'an end moved');
    if (r.bearingCdeg !== was.bearingCdeg) bad.push(tag + 'bearing moved');
    const out = r.nodes.findIndex((v: number) => sel[v] === 0);
    if (out - 1 !== g.routeIndex) bad.push(tag + `leaves the selection at ${out - 1}, routeIndex ${g.routeIndex}`);
    if (r.nodes.slice(g.routeIndex + 1).some((v: number) => sel[v] === 1)) bad.push(tag + 'comes back into the selection');
    if (r.nodes[g.routeIndex] !== g.edge[0] || r.nodes[g.routeIndex + 1] !== g.edge[1]) bad.push(tag + 'the gate edge is not the route\'s');
    const wasOut = was.nodes.findIndex((v: number) => sel[v] === 0);
    if (was.nodes[wasOut - 1] !== g.edge[0] || was.nodes[wasOut] !== g.edge[1]) bad.push(tag + 'the gate edge is not the solved route\'s first exit');
    const had = wet(was.nodes); for (const e of wet(r.nodes)) if (!had.has(e)) bad.push(tag + `a new water edge ${e}`);
    const pick = s.picks.find((p: any) => p.ordinal === g.ordinal);
    const same = r.nodes.join() === was.nodes.join();
    if (same ? r.pickAt !== was.pickAt : r.pickAt !== (r.nodes.includes(pick.node) ? r.nodes.indexOf(pick.node) : Math.min(was.pickAt, g.routeIndex))) bad.push(tag + `pickAt ${r.pickAt}`);
    const pts = (n: number[]) => n.map((x) => l.points[x]);
    const [near, backs] = measure(pts(r.nodes), nearCm); const [nearWas, backsWas] = measure(pts(was.nodes), nearCm);
    if (s.report.nearCm[i] !== Math.round(near)) bad.push(tag + `report.nearCm ${s.report.nearCm[i]} against ${Math.round(near)}`);
    // each part no worse than as solved: near first, then turn-backs (the gate's edge counted at both ends)
    const wi = wasOut - 1;
    const parts: [number[], number[]][] = [[r.nodes.slice(0, g.routeIndex + 2), was.nodes.slice(0, wi + 2)], [r.nodes.slice(g.routeIndex), was.nodes.slice(wi)]];
    for (const [now, then] of parts) { const a = measure(pts(now), nearCm); const b = measure(pts(then), nearCm); if (a[0] > b[0] + 1e-6 || (Math.abs(a[0] - b[0]) <= 1e-6 && a[1] > b[1])) bad.push(tag + `a part worse than as solved: ${a} against ${b}`); }
    if (!same) fig.changed++;
    fig.nearSolved += nearWas; fig.nearLaid += near; fig.backsSolved += backsWas; fig.backsLaid += backs;
    if (pick.requestedBearingCdeg === undefined) {
      fig.free++; const a = r.bearingCdeg % 9000; if (Math.min(a, 9000 - a) <= 500) fig.onAxis++;
      const c = s.site.centre; const own = L.bearingCdeg(pick.at.x - c.x, pick.at.y - c.y); fig.offRadius.push(L.angularGap(r.bearingCdeg, own));
    }
  });
  // the gates as the boundary gives them (before a shore moves one): none at most apartM apart
  const T1 = L.fieldT(l, s.solvedRoutes, L.stageA(s.site));
  if (!Buffer.from(T1.T.buffer, T1.T.byteOffset, T1.T.byteLength).equals(Buffer.from(s.field.T.buffer, s.field.T.byteOffset, s.field.T.byteLength))) bad.push('fieldT over solvedRoutes is not the slice\'s field');
  const T2 = L.fieldT(l, s.routes, L.stageA(s.site));
  const differs = !Buffer.from(T2.T.buffer, T2.T.byteOffset, T2.T.byteLength).equals(Buffer.from(s.field.T.buffer, s.field.T.byteOffset, s.field.T.byteLength));
  const raw = L.gatesOnBoundary(s.solvedRoutes.map((q: any) => s.routes.find((r: any) => r.ordinal === q.ordinal)), s.threshold.t, s.levelSet).filter((g: any) => g !== null);
  if (raw.map((g: any) => g.ordinal).join() !== s.gates.map((g: any) => g.ordinal).join()) bad.push('the gates of the routes on the selection are not the slice\'s');
  raw.forEach((g: any, i: number) => raw.slice(0, i).forEach((h: any) => { const d = Math.hypot(g.at.x - h.at.x, g.at.y - h.at.y); fig.minGateCm = Math.min(fig.minGateCm, d); if (d <= apartCm) bad.push(`gates ${h.ordinal} and ${g.ordinal} stand ${Math.round(d)} cm apart`); }));
  let moved = 0; s.gates.forEach((g: any, i: number) => { if (raw[i] && (raw[i].at.x !== g.at.x || raw[i].at.y !== g.at.y)) moved++; });
  return { bad, fig: { ...fig, minGateCm: Math.round(fig.minGateCm), TofLaidDiffers: differs, movedGates: moved } };
}
mkdirSync(`${store}/${family}`, { recursive: true });
for (const seedText of seeds) {
  const out = `${store}/${family}/${seedText}.json`;
  if (existsSync(out)) continue;
  const reg = L.createRegistry(); L.registerBase(reg); reg.river.set('coarse', coarse);
  const details: string[] = [];
  const product = reg.products.get('base');
  const keep = until === 'S3' ? ['S1', 'S3'] : ['S1', 'S3', 'S4', 'S5'];
  const kept = product.stages.map((s: any) => (keep.includes(K.stageText(s.id)) ? Object.freeze({ ...s, run: (...a: any[]) => { const q = s.run(...a); if (!q.ok) details.push(`${K.stageText(s.id)} ${q.code} ${q.detail}`); return q; } }) : Object.freeze({ ...s, run: () => K.ok({}) })));
  product.stages.splice(0, product.stages.length, ...kept);
  const rec: any = { family, seed: Number(seedText), until };
  const t0 = performance.now();
  try {
    const r = L.run(reg, { ...bp, seed: Number(seedText) }, { kind: 'all' }, { arenas: () => [L.baseArena(bp)] });
    rec.bugs = r.report.bugs.map((b: any) => `${b.stage} ${b.cls}`);
    rec.details = details;
    const s = r.model.data.get('s3.slice') ?? null;
    if (s !== null) {
      const l = s.levelSet;
      rec.digest = createHash('sha256').update(JSON.stringify([s.picks, s.routes.map((q: any) => q.nodes), [...l.selected].join(''), l.contour, l.outline, s.gates])).digest('hex').slice(0, 16);
      rec.rungs = s.report.gateRungs; rec.unserved = s.report.unserved; rec.dropped = s.report.gatesDropped; rec.n = s.n; rec.gates = s.gates.length; rec.meet = s.report.meetAgain;
      try { rec.laws = read(s); } catch (e: any) { rec.lawsThrew = String(e).slice(0, 200); }
    }
    const g = r.model.data.get('s5.growth') ?? null;
    if (g !== null) rec.s5unserved = g.stages.map((st: any) => (st.unserved ?? []).length);
  } catch (e: any) { rec.threw = String(e?.stack ?? e).slice(0, 800); }
  rec.ms = Math.round(performance.now() - t0);
  writeFileSync(out + '.tmp', JSON.stringify(rec)); renameSync(out + '.tmp', out);
}
