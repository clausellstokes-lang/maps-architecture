// tsx fn-town.ts <out> <kind>:<seed>[:test] ... : one town derived once; its SeedRecord (fusion's measure), its MetricDoc, S8's report, times. kinds fusion|integrated|river|relief-60|relief-3000
import { writeFileSync, existsSync, renameSync } from 'node:fs';
import { idOf, isFaceLive, faceRings } from '@plat/kernel';
import { baseArena, districtValue, run, type FieldsPass1, type S8Output } from '@plat/layout';
import { bandOf } from '@plat/tables';
import { derive, instrument, measure, newInstruments, runRegistry, type Derivation } from './src/fusion/index.js';
import { ownedFaces, GROUND } from './src/fusion/runs.js';
import { statsDoc } from './src/fusion-ng/stats.js';
import { fixtureNamed, sized } from './src/site/fixtures.js';
const [out, ...specs] = process.argv.slice(2);
function siteTown(name: string, seed: number, test: boolean): Derivation {
  const bp0 = sized((fixtureNamed(name) as { blueprint: never }).blueprint, test ? 'test' : 'city');
  const ins = newInstruments(); const registry = runRegistry('integrated', ins, {}); const bp = { ...bp0, seed } as never;
  const registered = ['S1', 'S3', 'S4', 'S5', 'S6', 'S8'];
  instrument(registry, ins, (n, v, ctx) => { if (n === 'S6') { const p = ctx.kernel.plat(GROUND); ins.districtFaces = ((v as { districts?: { id: never }[] }).districts ?? []).flatMap((d) => ownedFaces(p, d.id)); } });
  const { model, report } = run(registry, bp, { kind: 'all' }, { arenas: () => [baseArena(bp)] });
  const f = model.data.get('fields') as FieldsPass1 | undefined;
  if (f !== undefined) for (const d of (model.data.get('districts') ?? []) as { id: never }[]) ins.bandOf.set(d.id, bandOf(districtValue(f.prosperity, d.id), f.prosperity.bands));
  return { kind: 'integrated', seed, model, report, ins, registered };
}
const san = (k: string, v: unknown): unknown => (typeof v === 'bigint' ? String(v) : v instanceof Map ? Object.fromEntries(v) : v);
for (const s of specs) {
  const [kind, seedS, size] = s.split(':'); const seed = Number(seedS); const file = `${out}/${s.replaceAll(':', '-')}.json`; if (existsSync(file)) continue;
  const test = size === 'test'; const t0 = performance.now(); const small = test ? { frameHa: 900, walledHa: 30 } : {};
  let o: Record<string, unknown>;
  try {
    const d = kind === 'fusion' || kind === 'integrated' ? derive(kind, seed, small) : kind === 'river' ? derive('integrated', seed, { ...small, river: true }) : siteTown(kind, seed, test);
    const t1 = performance.now(); const doc = statsDoc(d);
    const inf = d.model.data.get('infill') as S8Output['infill'] | undefined;
    const lanes = (d.model.data.get('lanes') ?? []) as S8Output['lanes'];
    const p = d.model.kernel.plat(GROUND); const own = new Map<string, number>(); // the second way: L1 faces by owner, read from the arena
    for (let f = 0; f < p.slots.face[1].top; f += 1) if (isFaceLive(p, 1, f)) { const h = p.faces[1].owner[f]; const id = h < 0 ? '' : idOf(p, h); let a = 0; faceRings(p, 1, f).forEach((r) => { let b = 0; for (let i = 0; i < r.length; i += 1) { const q = r[(i + 1) % r.length]; b += r[i].x * q.y - q.x * r[i].y; } a += b / 2; }); own.set(`${id}|${f}`, Math.abs(a) / 1e4); }
    const ids = new Set(((d.model.data.get('blocks') ?? []) as { id: string }[]).map((b) => b.id));
    const districts = new Set(d.ins.bandOf.keys() as Iterable<string>);
    const l1 = [...own].map(([k, a]) => ({ o: k.split('|')[0], a })).filter((x) => ids.has(x.o) || districts.has(x.o));
    let record: unknown = null; let recordError: string | null = null; try { record = measure(d); } catch (e) { recordError = String(e); }
    o = { town: s, deriveMs: t1 - t0, measureMs: performance.now() - t1, stampsMs: Object.fromEntries(d.ins.stamps), outcome: (d.report as { outcome?: unknown }).outcome ?? null, record, recordError, doc, laneIds: lanes.map((l) => l.id), how: inf?.blockFaces.map((b) => b.how) ?? [], report: inf?.report ?? null, quarters: (globalThis as unknown as { __fnQuarters?: unknown }).__fnQuarters ?? null, l1, noInfill: inf === undefined };
  } catch (e) { o = { town: s, failed: String((e as Error).stack ?? e).slice(0, 1500) }; }
  writeFileSync(`${file}.tmp`, JSON.stringify(o, san)); renameSync(`${file}.tmp`, file);
  console.log(s, ((performance.now() - t0) / 1000).toFixed(0), 's', JSON.stringify((o as { stampsMs?: unknown }).stampsMs), (o as { failed?: string }).failed ?? (o as { recordError?: string }).recordError ?? '');
}
