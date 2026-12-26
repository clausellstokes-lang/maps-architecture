// Whole towns through S8: one JSON line a town. node --conditions=plat-source --import tsx bench/test/zz/towns.mts <kind> <seeds> <out.jsonl> [today|new] [s9]
// kinds: flat, river, relief-60, relief-60c, relief-3000, relief-3000c (all CITY through S6), fusion (the stand-in districts); a trailing @t: the test size.
import * as L from '@plat/layout';
import { obb, stageText } from '@plat/kernel';
import { appendFileSync } from 'node:fs';
import { coarseRiverStrategy } from '../../src/site/compose.ts';
import { RELIEF_60, RELIEF_3000, riverOn } from '../../src/site/fixtures.ts';
import { instrument, newInstruments, runRegistry } from '../../src/fusion/runs.ts';
import { metricDocOf, s8s9 } from '../../src/fusion/measure.ts';
import { streetGraph } from '@plat/testkit';
const G = globalThis as any; if (process.env.THICK) G.__THICK = Number(process.env.THICK);
const [kindAt, seedsText, out, form = 'new', s9 = ''] = process.argv.slice(2);
const [kind, small] = kindAt.split('@');
const seeds = seedsText.split(',').flatMap((s) => { const [a, b] = s.split('-').map(Number); return b === undefined ? [a] : Array.from({ length: b - a + 1 }, (_, i) => a + i); });
const m2 = (r: any[]): number => Math.abs(r.reduce((s, a, i) => { const b = r[(i + 1) % r.length]; return s + a.x * b.y - b.x * a.y; }, 0)) / 20000;
const med = (a: number[]): number => { const s = a.slice().sort((x, y) => x - y); return s.length === 0 ? 0 : s[Math.floor(s.length / 2)]; };
for (const seed of seeds) {
  const t0 = performance.now();
  try {
    let bp: any = kind === 'river' ? L.RIVER_BLUEPRINT : kind === 'flat' || kind === 'fusion' ? L.FLAT_BLUEPRINT : { ...riverOn((kind.startsWith('relief-60') ? RELIEF_60 : RELIEF_3000) as never), ...(kind.endsWith('c') ? { river: 'coarse' } : {}) };
    if (small === 't') bp = { ...bp, size: { ...bp.size, areaHa: 900 }, walledHa: 30 };
    bp = { ...bp, seed };
    const ins = newInstruments();
    const reg = runRegistry(kind === 'fusion' ? 'fusion' : 'integrated', ins, {});
    if (kind.endsWith('c')) reg.river.set('coarse', coarseRiverStrategy({} as never));
    const tries: Record<string, number> = {};
    let tx = 0;
    G.__CUTS = tries;
    const stages = reg.products.get('base')!.stages;
    stages.forEach((s: any, i: number) => { if (stageText(s.id) !== 'S8') return; stages[i] = { ...s, run: (inp: any, ctx: any) => { const k = ctx.kernel; const w = { ...ctx, kernel: Object.freeze({ ...k, tx: (...a: any[]) => { tx += 1; return k.tx(...a); } }), ...(ctx.batch === undefined ? {} : { batch: (...a: any[]) => { tx += 1; return ctx.batch(...a); } }) }; return s.run(inp, w); } }; });
    (L.BASE_FABRICS as Map<string, unknown>).set('bent-cut', form === 'arena' ? L.BentCutFabric : L.PlannedFabric);
    instrument(reg, ins);
    const { model, report } = L.run(reg, bp, { kind: 'all' }, { arenas: () => [L.baseArena(bp)] });
    const D: any = { kind: kind === 'fusion' ? 'fusion' : 'integrated', seed, model, report, ins, registered: [] };
    const data = model.data; const inf: any = data.get('infill');
    if (inf === undefined) { appendFileSync(out, JSON.stringify({ kind: kindAt, seed, form, none: report.bugs.map((b: any) => `${b.stage}:${b.cls} ${String(b.detail ?? '').slice(0, 200)}`), ms: Object.fromEntries(ins.stamps) }) + '\n'); console.log(kindAt, seed, form, 'no S8'); continue; }
    const blocks: any[] = data.get('blocks') as any; const lanes: any[] = data.get('lanes') as any;
    const area = inf.blockFaces.map((b: any) => (b.kerb.length < 3 ? 0 : m2(b.kerb)) + (b.land ?? []).filter((x: any) => x.kind === 'further').reduce((s: number, x: any) => s + m2(x.kerb), 0));
    const land = area.reduce((s: number, a: number) => s + a, 0);
    const doc = metricDocOf(D); const g = streetGraph(doc);
    const segs = doc.ways.flatMap((w: any) => w.line.slice(1).map((b: any, i: number) => [w.line[i], b]));
    const cell = 5000; const grid = new Map<string, any[]>();
    for (const s of segs) { const [a, b] = s; for (let x = Math.floor((Math.min(a.x, b.x) - 1500) / cell); x <= Math.floor((Math.max(a.x, b.x) + 1500) / cell); x += 1) for (let y = Math.floor((Math.min(a.y, b.y) - 1500) / cell); y <= Math.floor((Math.max(a.y, b.y) + 1500) / cell); y += 1) { const q = `${x},${y}`; (grid.get(q) ?? grid.set(q, []).get(q)!).push(s); } }
    const nearRoad = (p: any): boolean => (grid.get(`${Math.floor(p.x / cell)},${Math.floor(p.y / cell)}`) ?? []).some(([a, b]) => { const dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy; const t = l === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l)); return Math.hypot(a.x + t * dx - p.x, a.y + t * dy - p.y) <= 1500; });
    const far = inf.blockFaces.map((b: any, i: number) => ({ b, i })).filter(({ b }: any) => b.kerb.length >= 3 && !b.kerb.some((q: any, i: number) => { const z = b.kerb[(i + 1) % b.kerb.length]; const n = Math.max(1, Math.ceil(Math.hypot(z.x - q.x, z.y - q.y) / 500)); for (let k = 0; k < n; k += 1) if (nearRoad({ x: q.x + ((z.x - q.x) * k) / n, y: q.y + ((z.y - q.y) * k) / n })) return true; return false; }));
    const why: Record<string, number> = {}; const took: Record<string, number> = {}; let calls = 0; let cand = 0; let most = 0;
    for (const d of inf.report.districts) { calls += d.work.kernelCalls; cand += d.work.candidates; for (const f of d.faces) most = Math.max(most, f.kernelCalls); for (const r of d.rungs) { if (r.outcome === 'refused' || r.outcome === 'none') why[`${r.rung}:${r.why ?? 'none'}`] = (why[`${r.rung}:${r.why ?? 'none'}`] ?? 0) + 1; else took[r.rung] = (took[r.rung] ?? 0) + 1; } }
    const byHow: Record<string, [number, number]> = {}; inf.blockFaces.forEach((b: any, i: number) => { const h = (byHow[b.how] ??= [0, 0]); h[0] += 1; h[1] += area[i]; });
    const big = area.filter((a: number) => a > 7000);
    const laneKm = inf.report.districts.flatMap((d: any) => d.laneLengths).reduce((s: number, l: any) => s + l.lengthCm, 0) / 1e5;
    const inner: Record<string, number> = {}; for (const b of blocks) if (b.depthClass === 'deep') inner[b.interior] = (inner[b.interior] ?? 0) + 1;
    const thin = inf.blockFaces.map((b: any, i: number) => (b.kerb.length < 3 ? null : [L.localThickness([b.kerb]).thicknessCm / 100, area[i]])).filter((x: any) => x !== null) as [number, number][];
    const turns = (l: any[]): number[] => { const o: number[] = []; for (let i = 1; i + 1 < l.length; i += 1) { const u = Math.atan2(l[i].y - l[i - 1].y, l[i].x - l[i - 1].x), v = Math.atan2(l[i + 1].y - l[i].y, l[i + 1].x - l[i].x); let d = Math.abs(v - u); if (d > Math.PI) d = 2 * Math.PI - d; if (d > Math.PI / 60) o.push((d * 180) / Math.PI); } return o; };
    const laneIds = new Set(lanes.map((w: any) => w.id)); const form2: Record<string, number> = { straight: 0, sharp: 0, curved: 0, streetSharp: 0 };
    for (const w of doc.ways as any[]) { const t = turns(w.line); if (laneIds.has(w.id.split('#')[0])) form2[t.length === 0 ? 'straight' : t.length === 1 ? 'sharp' : 'curved'] += 1; form2.streetSharp += t.filter((x) => x > 20).length; }
    const outline = { points: inf.blockFaces.reduce((n: number, b: any) => n + b.kerb.length, 0), turning: inf.blockFaces.reduce((n: number, b: any) => n + (b.kerb.length < 3 ? 0 : turns([...b.kerb, b.kerb[0], b.kerb[1]]).length), 0) };
    const rec: any = { form2, outline, small6: area.filter((q: number) => q > 0 && q < 600).length, small4: area.filter((q: number) => q > 0 && q < 400).length,
      thin: [6, 8, 10, 12, 14].map((t) => [t, thin.filter(([w]) => w < t).length, Math.round(thin.filter(([w]) => w < t).reduce((s, x) => s + x[1], 0))]),
      kind: kindAt, seed, form, s8: +((ins.stamps.get('S8') ?? 0) / 1000).toFixed(2), ms: Object.fromEntries([...ins.stamps].map(([k, v]) => [k, Math.round(v)])), root: [...(model.stageRoots?.get('S8') ?? [])].join('.'), rootS6: [...(model.stageRoots?.get('S6') ?? model.stageRoots?.get('S5') ?? [])].join('.'),
      districts: inf.report.districts.length, blocks: blocks.length, ha: +(land / 1e4).toFixed(2), perHa: +(blocks.length / (land / 1e4)).toFixed(3), median: Math.round(med(area)), p99: Math.round(area.slice().sort((a: number, b: number) => a - b)[Math.floor(area.length * 0.99)] ?? 0), max: Math.round(Math.max(0, ...area)),
      big: big.length, bigHa: +(big.reduce((s: number, a: number) => s + a, 0) / 1e4).toFixed(2), byHow: Object.fromEntries(Object.entries(byHow).map(([k, [n, a]]) => [k, [n, +(a / 1e4).toFixed(2)]])), noEdge: inf.blockFaces.filter((b: any) => b.kerb.length < 3).length, noSeed: inf.blockFaces.filter((b: any) => b.seeds.length === 0).length, farRoad: far.map(({ b, i }: any) => [Math.round(area[i]), b.kerb[0].x, b.kerb[0].y]),
      warnD: inf.report.districts.reduce((o: any, d: any) => { for (const [c, n] of Object.entries(d.warnings)) o[c] = (o[c] ?? 0) + (n as number); return o; }, {}), commitLines: inf.report.districts.flatMap((d: any) => d.rungs.filter((r: any) => r.rung === 'commit').map((r: any) => `${d.district} ${r.attempt} ${r.outcome} ${String(r.why).slice(0, 160)}`)), landless: inf.blockFaces.filter((b: any) => b.land === undefined).length, lanes: lanes.length, laneKm: +laneKm.toFixed(2), inner, refused: inf.report.refused, why, took, calls, cand, most, tx, cuts: { ...tries }, commit: took.commit ?? 0,
      nodes: g.nodes.filter((n: any) => n.degree >= 3).length, four: g.nodes.filter((n: any) => n.degree === 4).length, five: g.nodes.filter((n: any) => n.degree > 4).length, dead: g.nodes.filter((n: any) => n.degree === 1).length, bugs: report.bugs.map((b: any) => `${b.stage}:${b.cls} ${String(b.detail ?? '').slice(0, 200)}`), warn: (report.warnings ?? []).map((w: any) => [w.code, w.count]),
      bigs: inf.blockFaces.map((b: any, i: number) => ({ b, i })).filter(({ i }: any) => area[i] > 7000).map(({ b, i }: any) => { const o: any = obb(b.kerb); return [Math.round(area[i]), ins.bandOf.get(blocks[i].district) ?? '', b.how, o.ok ? Math.round(o.value.minorCm / 100) : 0, o.ok ? Math.round(o.value.majorCm / 100) : 0, o.ok ? +(m2(b.kerb) / ((o.value.minorCm * o.value.majorCm) / 1e4)).toFixed(2) : 0, blocks[i].interior, b.kerb[0].x, b.kerb[0].y]; }),
      unresolved: inf.blockFaces.map((b: any, i: number) => [b, i]).filter(([b]: any) => b.how === 'unresolved').map(([b, i]: any) => [Math.round(area[i]), b.kerb[0]?.x, b.kerb[0]?.y]),
    };
    if (s9 === 's9') { const h = s8s9(D); rec.s9 = { missesAll: h.misses.slice(0, 3).map((x: any) => `${x.block} ${x.why.slice(0, 400)}`), blocks: h.blocks, compared: h.compared, zero: h.zero, beyond: h.beyond, driftBeyond: h.driftBeyond, refused: h.s9Refused, kerbReads: h.kerbReads, maxCm: h.maxCm, misses: h.misses.filter((x: any) => x.beyond).map((x: any) => `${x.block} ${x.why.slice(0, 260)}`) }; }
    if (process.env.DUMP) appendFileSync(process.env.DUMP, JSON.stringify({ kind: kindAt, seed, form, blocks: inf.blockFaces.map((b: any, i: number) => ({ r: b.kerb.map((q: any) => [q.x, q.y]), in: blocks[i].interior, how: b.how })), ways: doc.ways.map((w: any) => ({ c: w.class, l: w.line.map((q: any) => [q.x, q.y]) })) }) + '\n');
    appendFileSync(out, JSON.stringify(rec) + '\n');
    console.log(kindAt, seed, form, `S8 ${rec.s8}s total ${((performance.now() - t0) / 1000).toFixed(0)}s blocks ${rec.blocks} /ha ${rec.perHa} med ${rec.median} big ${rec.big} how ${JSON.stringify(rec.byHow)} ref ${rec.refused.length} commit ${rec.commit} far ${rec.farRoad.length} noEdge ${rec.noEdge} dead ${rec.dead} bugs ${rec.bugs.join(';')} ${rec.s9 === undefined ? '' : JSON.stringify({ ...rec.s9, misses: undefined })}`);
  } catch (e) { appendFileSync(out, JSON.stringify({ kind: kindAt, seed, form, thrown: String((e as Error).stack).slice(0, 600) }) + '\n'); console.log(kindAt, seed, form, 'THROWN', String((e as Error).stack).slice(0, 500)); }
}
