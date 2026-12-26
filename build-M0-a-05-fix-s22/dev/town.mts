// usage: town.mts <plat dir> <town> <seed> <out prefix>: a CITY town derived through S8. <out>.json holds the stage roots, the
// digests of the report, of the commit records without `roles`, of the arena's print without the `shape` rows, and the rows' count by level
import { writeFileSync } from 'node:fs'; import { createHash } from 'node:crypto';
const [root, town, seedText, out] = process.argv.slice(2); const seed = Number(seedText);
const L = await import(`${root}/packages/layout/src/index.ts`), A = await import(`${root}/packages/kernel/src/arena/index.ts`), S = await import(`${root}/packages/kernel/test/insert/step3-5/support.ts`), F = await import(`${root}/bench/src/fusion/runs.ts`);
const RELIEF_60 = { ...L.RIVER_BLUEPRINT, site: { relief: 'rolling', river: L.RIVER_BLUEPRINT.site.river ?? null }, terrain: 'base' };
const bp = town === 'relief-60' ? RELIEF_60 : town === 'river' ? L.RIVER_BLUEPRINT : L.FLAT_BLUEPRINT;
const sha = (s: string) => createHash('sha256').update(s).digest('hex').slice(0, 16);
const text = (v: unknown) => JSON.stringify(v, (_k, x) => typeof x === 'bigint' ? String(x) : x instanceof Map ? [...x] : x instanceof Set ? [...x] : ArrayBuffer.isView(x) ? Array.from(x as any) : x);
const reg = F.runRegistry(town === 'fusion' ? 'fusion' : 'integrated', F.newInstruments());
const recs: string[] = [], roles: string[] = []; const secs: Record<string, number> = {}; const queries: Record<string, number[]> = {};
const product = reg.products.get('base');
product.stages.forEach((s: any, i: number) => { product.stages[i] = { ...s, run(input: any, ctx: any) {
  const k = { ...ctx.kernel, tx: (spec: any, fn: any) => { const r = ctx.kernel.tx(spec, fn); if (!r.ok) recs.push(`${r.code} ${r.detail}`); else if (r.value.record !== null) { const { roles: ro, ...rest } = r.value.record; recs.push(text(rest)); roles.push(text(ro)); } return r; } };
  const t = performance.now(); const g = globalThis as any; g.__q = 0; g.__gate = 0; const r = s.run(input, { ...ctx, kernel: k }); secs[String(i)] = (performance.now() - t) / 1000; queries[s.id ?? s.name ?? String(i)] = [g.__q, g.__gate]; return r; } }; });
let p: any; const { model, report } = L.run(reg, { ...bp, seed }, { kind: 'all' }, { arenas: () => [p = L.baseArena(bp)] });
let rows: Record<string, number> = {}; for (let v = 0; v < p.slots.vertex.top; v++) if (A.isVertexLive(p, v)) for (const r of A.rowsOn(p, 'vertex', v)) if (A.roleInfo(p.roles.kind[r]).name === 'shape') rows[`L${p.roles.level[r]}`] = (rows[`L${p.roles.level[r]}`] ?? 0) + 1;
const kind = A.roleIdOf('shape');
const print = S.contentPrint(p).split('\n').map((l: string) => l.replace(/\[([^\]]*)\]$/, (_m: string, x: string) => `[${x.split(';').filter((q) => q !== '' && !q.startsWith(`${kind}/`)).join(';')}]`)).join('\n');
writeFileSync(`${out}.json`, JSON.stringify({ town, seed, roots: [...model.stageRoots].map(([n, h]: any) => `${n} ${Array.from(h as any).map((x: any) => (x >>> 0).toString(16).padStart(8, '0')).join('').slice(0, 12)}`), rows, vertices: p.slots.vertex.live, edges: p.slots.pair.live, print: sha(print), records: recs.length, recordsDigest: sha(recs.join('\n')), refused: recs.filter((x) => x.startsWith('E_')).length, bugs: report.bugs.length, report: sha(text(report)), queries, secs }, null, 1));
