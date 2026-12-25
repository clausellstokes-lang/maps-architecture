// node census: one derivation -> one JSON record. args: kind seed size(city|test) river(0|1) answer(fn|today) outfile
import { writeFileSync } from 'node:fs';
const R = process.env.PLAT_ROOT ?? '/home/user/maps-architecture/plat';
const { derive, GROUND } = await import(`${R}/bench/src/fusion/runs.ts`);
const { blockDrift, laneBands, s8s9 } = await import(`${R}/bench/src/fusion/measure.ts`);
const F = await import(`${R}/bench/test/plan-first/fabric.ts`);
const { PARTS } = await import(`${R}/bench/test/plan-first/support.ts`);
const L = await import(`${R}/packages/layout/src/infill/plan/ladder.ts`);
const { todaysSpines } = await import(`${R}/packages/layout/src/infill/plan/refused.ts`);
const { exactRegionOfFace } = await import(`${R}/packages/kernel/src/arr/kerb.ts`);
const { spineWidthsOf, wayWidthCm } = await import(`${R}/packages/layout/src/index.ts`);
const K = await import(`${R}/packages/kernel/src/index.ts`);
const [kind, seed, size, river, answer, out] = process.argv.slice(2);
const opts = { ...(size === 'city' ? {} : { frameHa: 900, walledHa: 30 }), river: river === '1' };
const how = answer === 'proto' ? { ...L.AS_THE_ARENA, necks: true, settled: true } : { ...L.AT_THE_SWITCH, ...(answer === 'today' ? { spines: todaysSpines } : {}) };
const flag = (ctx: any): boolean => ctx.prosperity < 0.674;
const asked: any[] = [];
const t0 = performance.now();
try { F.withFabric(F.askedFabric(asked), () => derive(kind as never, Number(seed), opts)); } catch (e) { if (asked.length === 0) throw e; }
for (const a of asked) a.ctx = { ...a.ctx, laneFallsToAlley: flag(a.ctx) };
const t1 = performance.now();
let planned: any[] = [];
let planMs = 0;
const gf = F.groupedFabric(asked, how, (x: any) => { planned = x; });
const timed = { ...gf, partition: (...args: any[]) => { const t = performance.now(); const r = (gf.partition as any)(...args); planMs += performance.now() - t; return r; } };
const d = F.withFabric(timed as never, () => derive(kind as never, Number(seed), opts));
const t2 = performance.now();
const p = d.model.kernel.plat(GROUND);
const infill = d.model.data.get('infill') as any;
const widths = new Map<string, number>();
for (const w of ((d.model.data.get('s5.growth') as any)?.state?.ways ?? (d.model.data.get('s5.growth') as any)?.ways ?? [])) widths.set(w.id, wayWidthCm(w));
for (const w of (d.model.data.get('lanes') as any[])) widths.set(w.id, wayWidthCm(w));
const wf = spineWidthsOf(widths);
const cache = new Map<number, any>();
const inRing = (r: any[], q: any): boolean => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j]; if (a.y > q.y !== b.y > q.y && q.x < ((b.x - a.x) * (q.y - a.y)) / (b.y - a.y) + a.x) c = !c; } return c; };
const working = (s: any): any[] => { const at = K.pointLocate(p, GROUND, 1, s); if (at.on !== 'face') return []; let g = cache.get(at.face); if (g === undefined) { const r = exactRegionOfFace(p, at.face, wf); g = r.ok ? PARTS.closeNecks(r.value.region).rings : []; cache.set(at.face, g); } return g.find((r: any[]) => K.area2(r) > 0 && inRing(r, s)) ?? []; };
const J2 = await import(`${R}/packages/layout/src/infill/plan/judge.ts`); let partsN = 0; let crumbs = 0; let oldSeedless = 0;
const rows: any[] = []; let pieces = 0, beyond = 0, moved = 0, maxCm = 0, lost = 0, seedless = 0; const lanes = laneBands(d);
const bad: any[] = []; const old: any[] = [];
const planOf = new Map<string, any>(); for (const x of planned) for (const b of x.plan.blocks) planOf.set(b.id, x.plan);
// a split block one of whose halves stands beyond the bound of the edge the block stopped on: the streets whose own end is near a landing of its spine
const cause = (b: any, i: number, r: any): any => { const plan = planOf.get(b.block); const t = plan.town; const spine = blockDrift(b.kerb, b.seeds.map(working), lanes, b.seeds).spines; const near: any[] = []; for (const l of plan.lanes.filter((q: any) => spine.includes(q.id))) for (const e of l.on.ends) { const v = e.vertex; const q = { x: t.net.x[v], y: t.net.y[v] }; for (const w of t.lines) for (const run of w.runs) { if (run.closed) continue; for (const z of [run.points[0], run.points[run.points.length - 1]]) { const dd = Math.hypot(z.x - q.x, z.y - q.y); if (w.id !== l.id && dd <= w.halfWidthCm + l.widthCm / 2) near.push({ way: w.id, half: w.halfWidthCm, dist: Math.round(dd), junctionAt: z.vertex >= 0 ? t.net.out[z.vertex].length : -1 }); } } } return { block: b.block, seed: i, sliverCm: Math.round(r.sliverCm), spine, near }; };
const one = (block: string, what: string, stop: any[], seed: any): void => { pieces += 1; const w = working(seed); if (w.length === 0) { lost += 1; beyond += 1; bad.push({ block, what, seed, why: 'lost' }); return; } const r = blockDrift(stop, [w], [], [seed]).rows[0]; if (r.hausdorffCm > 0) moved += 1; if (r.hausdorffCm > 5) { console.log("BIG", what, block, r.hausdorffCm, r.sliverCm, r.needleCm); const pt = (g: any[]) => g.map((q: any) => `${q.x},${q.y}`); const A = pt(stop), C = pt(w); console.log(" only recorded", A.filter((z: string) => !C.includes(z)).join(" "), "| only finished", C.filter((z: string) => !A.includes(z)).join(" "), "| ring", A.join(" ")); } maxCm = Math.max(maxCm, r.hausdorffCm); if (!r.within) { beyond += 1; bad.push({ block, what, seed, sliverCm: r.sliverCm, hausdorffCm: r.hausdorffCm }); } };
for (const b of infill.blockFaces) {
  if (b.how === 'empty' || b.kerb.length < 3) continue;
  const halves = b.land.filter((x: any) => x.kind === 'half');
  if (halves.length > 0) { for (const h of halves) one(b.block, 'half', h.kerb, h.seed); const z = blockDrift(b.kerb, b.seeds.map(working), lanes, b.seeds); oldSeedless += z.seedless; { const fs = new Set(b.seeds.map((x: any) => K.pointLocate(p, GROUND, 1, x).face)); for (const f of fs) for (const r of cache.get(f) ?? []) { if (!(K.area2(r) > 0)) continue; const c = J2.circleOf([r, ...(cache.get(f) ?? []).filter((h: any[]) => K.area2(h) < 0 && inRing(r, h[0]))]); if (!inRing(b.kerb, c.centre)) continue; if (c.thicknessCm < 26) { crumbs += 1; continue; } partsN += 1; if (!b.seeds.some((x: any) => inRing(r, x))) { seedless += 1; bad.push({ block: b.block, what: 'a part without a seed', at: c.centre, m2: K.area2(r) / 2e4 }); } } } if (z.seedless > 0 && process.env.LOOK) { const J = await import(`${R}/packages/layout/src/infill/plan/judge.ts`); for (const x of b.seeds) { const at = K.pointLocate(p, GROUND, 1, x); const g = cache.get(at.face) ?? []; console.log('FACE', at.face, 'seed', JSON.stringify(x)); for (const r of g) console.log('   ring', K.area2(r) / 2e4, 'thick', J.circleOf([r]).thicknessCm, 'pole', JSON.stringify(J.poleOf([r])), 'inKerb', inRing(b.kerb, J.poleOf([r]) ?? { x: 0, y: 0 })); } console.log('KERB', b.kerb.map((q: any) => `${q.x},${q.y}`).join(' ')); const lane = planOf.get(b.block).lanes.find((l: any) => z.spines.includes(l.id)); console.log('SPINE', lane.chain.map((q: any) => `${q.x},${q.y}`).join(' '), lane.widthCm); }
   z.rows.forEach((r: any, i: number) => { if (!r.within) old.push(cause(b, i, r)); }); }
  else for (const s of b.seeds) one(b.block, b.how, b.kerb, s);
  for (const h of b.land) if (h.kind === 'further') one(b.block, 'further', h.kerb, h.seed);
}
const sum = (f: (x: any) => number): number => planned.reduce((n, x) => n + f(x), 0);
const why: Record<string, number> = {}; const interior: Record<string, number> = {}; const how2: Record<string, number> = {};
for (const x of planned) { for (const r of x.plan.report.rungs) if (r.outcome === 'refused' || r.rung === 'unresolved') { const k = `${r.rung}:${r.why}`; why[k] = (why[k] ?? 0) + 1; } for (const b of x.plan.blocks) interior[b.interior] = (interior[b.interior] ?? 0) + 1; for (const b of x.plan.blockFaces) how2[b.how] = (how2[b.how] ?? 0) + 1; }
const { undefined: _u, ...rec } = { kind, seed: Number(seed), size, river, answer, districts: planned.length, groups: Math.max(...planned.map((x) => x.group)) + 1, refused: planned.filter((x) => x.refused !== null).map((x) => `${x.job.district} ${x.refused.code} ${x.refused.detail}`), blocks: sum((x) => x.plan.blocks.length), lanes: sum((x) => x.plan.lanes.length), pieces, moved, beyond, lost, seedless, oldSeedless, partsN, crumbs, renamed: sum((x) => x.plan.counts.renamed), maxCm, most: Math.max(...planned.map((x) => x.plan.counts.most)), further: { stopped: sum((x) => x.plan.counts.further.stopped), cut: sum((x) => x.plan.counts.further.cut), under: sum((x) => x.plan.counts.further.under), blocks: sum((x) => x.plan.counts.further.blocks) }, settled: { read: sum((x) => x.plan.counts.settled.read), moved: sum((x) => x.plan.counts.settled.moved) }, edges: sum((x) => x.plan.counts.edges), interior, how: how2, why, dup: sum((x) => x.plan.minted.filter((m: any) => /~/.test(m.id)).length), root: String(d.model.stageRoots.get('S8')), bugs: (d.report.bugs ?? []).length, old, ms: { asked: t1 - t0, derive: t2 - t1, s8: planMs }, bad } as any;
writeFileSync(out, JSON.stringify(rec) + '\n');
if (process.env.LOOK) for (const o of old) { const b = infill.blockFaces.find((x: any) => x.block === o.block); const plan = planOf.get(o.block); const h = b.land[o.seed]; const pts = (r: any[]) => r.map((q) => `${q.x},${q.y}`).join(' '); console.log('KERB', pts(b.kerb)); console.log('HALF', pts(h.kerb)); const far = h.kerb.filter((q: any) => !b.kerb.some((z: any) => Math.hypot(z.x - q.x, z.y - q.y) <= 2)); console.log('NEW', pts(far)); for (const q of far) { const t = plan.town; for (const l of t.lines) for (const run of l.runs) { let m = Infinity; for (let i = 0; i + 1 < run.points.length; i += 1) { const a = run.points[i], c = run.points[i + 1]; const L2 = (c.x - a.x) ** 2 + (c.y - a.y) ** 2; const u = Math.max(0, Math.min(1, ((q.x - a.x) * (c.x - a.x) + (q.y - a.y) * (c.y - a.y)) / L2)); m = Math.min(m, Math.hypot(a.x + u * (c.x - a.x) - q.x, a.y + u * (c.y - a.y) - q.y)); } if (m < l.halfWidthCm + 300) console.log('  at', q.x, q.y, l.id, 'half', l.halfWidthCm.toFixed(0), 'dist', m.toFixed(0), 'run', pts([run.points[0], run.points[run.points.length - 1]]), run.points.length); } } const lane = plan.lanes.find((x: any) => x.id === o.spine[0]); console.log('SPINE', lane.on.cut.vertices.map((v: number) => `${plan.town.net.x[v]},${plan.town.net.y[v]}`).join(' '), 'order', plan.lanes.indexOf(lane), 'of', plan.lanes.length); }
console.log(JSON.stringify({ ...rec, bad: bad.slice(0, 6), old: old.slice(0, 8) }));
