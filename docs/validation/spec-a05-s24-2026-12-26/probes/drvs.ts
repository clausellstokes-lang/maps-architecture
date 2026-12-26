// node drv.mjs <kind>:<seed>[:<size>] ... [--json f] [--prof f] [--geo dir]
//   kind fusion | integrated | relief-60 | relief-3000 …; size city (default) | test. Runs S1 … S5 of each town (S6, S8 dropped) in one process.
import { writeFileSync } from 'node:fs';
import { Session } from 'node:inspector';
import { loadavg } from 'node:os';
import { roleInfo, isVertexLive, isHalfEdgeLive, rowsOn, STAGES, stageText, faceRings, isFaceLive, idOf } from '@plat/kernel';
import { baseArena, createRegistry, registerBase, run } from '@plat/layout';
import { fixtureBlueprint } from 'PLAT/bench/src/fusion/runs.ts';
import { fixtureNamed, sized, TEST_SIZE } from 'PLAT/bench/src/site/fixtures.ts';
import { createHash } from 'node:crypto';
const G = globalThis as any;
const A = process.argv.slice(2);
const opt = (n: string): string | null => { const i = A.indexOf(n); if (i < 0) return null; const v = A[i + 1]; A.splice(i, 2); return v; };
const counts = opt('--count'); const json = opt('--json'); const prof = opt('--prof'); const geo = opt('--geo'); const last = opt('--last') ?? 'S5';
const LATE = last === 'S6' || last === 'S8' ? ['S6', 'S8'] : [];
const LIST = ['S1', 'S3', 'S4', 'S5', ...LATE];
const KEEP = LIST.slice(0, LIST.indexOf(last) + 1);
const rows: unknown[] = [];
const session = prof === null && counts === null ? null : new Session();
const post = (m: string, p?: object): any => { let out: any; (session as any).post(m, p, (e: unknown, r: unknown) => { if (e) throw e; out = r; }); return out; };
if (session !== null) { session.connect(); post('Profiler.enable'); if (counts !== null) post('Profiler.startPreciseCoverage', { callCount: true, detailed: false }); else post('Profiler.setSamplingInterval', { interval: 200 }); }
for (const spec of A) {
  const [kind, seedS, size = 'city'] = spec.split(':');
  const seed = Number(seedS);
  const registry = createRegistry(); registerBase(registry);
  const ms: Record<string, number> = {};
  const tally: Record<string, Record<string, number>> = {};
  const WANT = ['buildOverlay', 'insertChain', 'attempt', 'splitThrough', 'rewalk', 'query', 'gridCandidates', 'pointLocate', 'takeSavepoint', 'rollback', 'orient2d', 'segmentDepartureBound', 'distToRing', 'footOn', 'boundaryCrossings', 'levelSet', 'solve', 'legal', 'tryInsert', 'faceWalk', 'insideRing', 'segmentsMeet', 'unionParts', 'buffer', 'layStrips', 'reoffset', 'removeEdges'];
  const take = (k: string): void => { if (counts === null) return; const c = (tally[k] ??= {}); for (const f of post('Profiler.takePreciseCoverage').result) if (/(base|fast)[^/]*\.mjs/.test(f.url)) for (const g of f.functions) { const n = g.functionName.replace(/\d+$/, ''); if (WANT.includes(n) || g.functionName === 'orient2d') c[n] = (c[n] ?? 0) + g.ranges[0].count; } };
  G.__fa = (k: string, t: number): void => { ms[k] = (ms[k] ?? 0) + t; take(k); };
  const product = registry.products.get('base') as any;
  const kept = product.stages.filter((s: any) => LIST.includes(stageText(s.id))).map((s: any) => ({ ...s, run(i: unknown, c: unknown) { if (!KEEP.includes(stageText(s.id))) return { ok: true, value: {}, warnings: [] }; const n = stageText(s.id); if (n === (process.env.PROF_FROM ?? 'S3') && session !== null && counts === null) post('Profiler.start'); if (counts !== null) take('before ' + n); const t = performance.now(); const r = s.run(i, c); if (counts !== null) take(n + ' rest'); ms[n] = (ms[n] ?? 0) + performance.now() - t; return r; } }));
  product.stages.splice(0, product.stages.length, ...kept);
  const t = size === 'test';
  let bp: any;
  const river = kind === 'river';
  if (kind === 'fusion' || kind === 'integrated' || river) bp = fixtureBlueprint({ ...(t ? { frameHa: 900, walledHa: 30 } : {}), ...(river ? { river: true } : {}) });
  else { const f = fixtureNamed(kind); if (f === undefined) throw new Error('no fixture ' + kind); bp = sized(f.blueprint, t ? 'test' : 'city'); }
  let out: any = null; let fail = '';
  try { out = run(registry, { ...bp, seed } as any, { kind: 'all' } as any, { arenas: () => [baseArena(bp)] } as any); } catch (e) { fail = String((e as Error).message).slice(0, 300); }
  if (counts !== null) writeFileSync(counts, JSON.stringify(tally)); else if (session !== null) writeFileSync(prof as string, JSON.stringify(post('Profiler.stop').profile));
  const hex = (h: Iterable<number>): string => [...h].map((x) => (x >>> 0).toString(16).padStart(8, '0')).join('');
  const roots: Record<string, string> = {}; if (out !== null) for (const [k, v] of out.model.stageRoots) roots[String(k)] = hex(v).slice(0, 16);
  // the records beside the arena: a hash of the S5 data (streets, junctions, gates, reports), Maps and typed arrays flattened
  const recs: Record<string, string> = {};
  if (out !== null) for (const k of ['s3.commit', 's4', 's5', 'ways', 'junctions', 'gates', 'enceintes', 's5.growth']) {
    const v = out.model.data.get(k); if (v === undefined) continue;
    const seen = new WeakSet();
    const flat = JSON.stringify(v, (kk, x) => { if (kk === 'kernel' || kk === 'slice' || kk === 'rg' || kk === 'field' || kk === 'source' || kk === 'tables') return undefined; if (ArrayBuffer.isView(x)) return createHash('sha1').update(Buffer.from((x as any).buffer, (x as any).byteOffset, (x as any).byteLength)).digest('hex'); if (x !== null && typeof x === 'object') { if (seen.has(x)) return x; seen.add(x); if (x instanceof Map) return [...x]; if (x instanceof Set) return [...x]; } return x; });
    recs[k] = createHash('sha1').update(flat).digest('hex').slice(0, 12);
  }
  const warns = out === null ? '' : createHash('sha1').update(JSON.stringify(out.report, (kk, x) => (kk === 'timings' || kk === 'ms' || kk === 'stageMs' ? undefined : typeof x === 'bigint' ? String(x) : x instanceof Map ? [...x] : x))).digest('hex').slice(0, 12);
  let failed = fail; if (out !== null && roots.S5 === undefined) failed = JSON.stringify(out.report.outcome ?? out.report.refusal ?? out.report.refused ?? Object.keys(out.report)).slice(0, 400);
  const arenas: Record<string, unknown> = {};
  if (out !== null) for (const [name, p] of out.model.plats ?? []) {
    const R = p.roles; const X = p.vertices.x; const Y = p.vertices.y; const O = p.halfEdges.origin; const lines: string[] = []; let shape = 0; let flagged = 0; const lv: Record<string, number> = {}; let verts = 0;
    const text = (rs: number[]): string => rs.filter((r) => roleInfo(R.kind[r]).name !== 'shape').map((r) => `${R.kind[r]}/${idOf(p, R.entity[r])}/${R.level[r]}/${R.ordinal[r]}`).sort().join(';');
    const full: string[] = [];
    for (let v = 0; v < p.slots.vertex.top; v++) if (isVertexLive(p, v)) { verts++; const rs = rowsOn(p, 'vertex', v); for (const r of rs) if (roleInfo(R.kind[r]).name === 'shape') { shape++; { const at = new Map<string, number>(); for (let h = 0; h < 2 * p.slots.pair.top; h++) if (O[h] === v && isHalfEdgeLive(p, h)) for (const q of rowsOn(p, 'edge', h)) if (R.entity[q] === R.entity[r]) { const k = `${roleInfo(R.kind[q]).name}@L${R.level[q]}`; at.set(k, (at.get(k) ?? 0) + 1); } (G.__sr ??= []).push([...at].sort().map(([k, c]) => `${k}x${c}`).join('+')); } lv[R.level[r]] = (lv[R.level[r]] ?? 0) + 1; full.push(`shape ${X[v]},${Y[v]} ${idOf(p, R.entity[r])} L${R.level[r]} V${p.vertices.level[v]}`); } const f = p.vertices.flags[v]; if (f & 4) flagged++; lines.push(`v ${X[v]},${Y[v]} L${p.vertices.level[v]} f${f} [${text(rs)}]`); }
    for (let e = 0; e < p.slots.pair.top; e++) if (isHalfEdgeLive(p, 2 * e)) { const a = `${X[O[2 * e]]},${Y[O[2 * e]]}`; const b = `${X[O[2 * e + 1]]},${Y[O[2 * e + 1]]}`; lines.push(`e ${a < b ? a + ' ' + b : b + ' ' + a} L${p.halfEdges.level[e]} [${text(rowsOn(p, 'edge', 2 * e))}]`); }
    lines.sort(); const file = process.env.DUMP; if (file) writeFileSync(`${file}-${spec.replaceAll(':', '-')}-${String(name).replace(/\W/g, '_')}.txt`, lines.join('\n') + '\n' + full.sort().map((x) => '#' + x).join('\n'));
    arenas[String(name)] = { verts, shape, lv, flagged, print: createHash('sha1').update(lines.join('\n')).digest('hex').slice(0, 12) };
  }
  const row = { town: spec, ms: Object.fromEntries(Object.entries(ms).map(([k, v]) => [k, Math.round(v * 10) / 10])), roots, recs, report: warns, failed, arenas, load: loadavg()[0].toFixed(2) };
  rows.push(row); { const c: Record<string, number> = {}; for (const k of G.__sr ?? []) c[k] = (c[k] ?? 0) + 1; G.__sr = []; console.log(JSON.stringify({ town: spec, failed, by: c })); }
  if (geo !== null && out !== null) { const p = (out.model.kernel).plat({ layer: 'ground', part: 0 }); const F: unknown[] = []; for (let f = 0; f < p.slots.face[1].top; f += 1) if (isFaceLive(p, 1, f)) { const h = p.faces[1].owner[f]; F.push({ o: h < 0 ? null : idOf(p, h), r: faceRings(p, 1, f).map((r: any) => r.map((q: any) => [q.x, q.y])) }); } writeFileSync(`${geo}/${spec.replaceAll(':', '-')}.json`, JSON.stringify({ faces: F, ways: out.model.data.get('ways'), gates: out.model.data.get('gates') })); }
}
if (json !== null) writeFileSync(json, JSON.stringify(rows, null, 1));
