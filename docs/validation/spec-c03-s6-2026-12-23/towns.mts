// Towns through a stage of the base pipeline, one JSON line each: the stage roots, the arena's level digests, the main streets' report, a hash of
// each record list, the gates that a wall names and that have no record, refusals and bugs. Run it on two trees and compare with cmp-towns.py.
//
// From a folder whose node_modules/@plat holds links to kernel, model, tables, site and layout under <plat>/packages:
//   L=$(ls -d <plat>/node_modules/.pnpm/tsx@*/node_modules/tsx/dist/loader.mjs | head -1)
//   node --conditions=plat-source --import "$L" towns.mts <out.jsonl> r3000t:1,r3000t:2,r3000t:3 S4
// A town is <kind>:<seed>, the kinds are in `blueprint` below. Through S4 a town of 900 ha takes 5 to 30 s, a small frame 1 to 3 s, CITY up to 60 s.
// `s4.unsmoothed` equal to `s4.chains` is the mark of a first batch that the kernel refused: every chain is then laid on its lattice course.
// The census of the entry (M0-c-03 S6), on 8da807e8: river900 and north900 1 to 30; small, ep20 and smallriver 1 to 60; flat900 and r60t 1 to 40;
// r3000t 1 to 100; flat 1 to 12; river 1 to 4 and 303 to 308; r3000 3 to 18 and 109. The twins, through S5: flat900 1, 4, 9, 17; river900 2, 5, 17, 22;
// north900 1, 6; r60t 2, 12; flat 1, 2; river 303, 307.
import { FLAT_BLUEPRINT, RIVER_BLUEPRINT, createRegistry, registerBase, run, baseArena } from '@plat/layout';
import { levelDigest, stageText, type Plat } from '@plat/kernel';
import { canonicalText } from '@plat/model';
import { createHash } from 'node:crypto';
import { appendFileSync } from 'node:fs';
const [outFile, specs, upTo = 'S5'] = process.argv.slice(2);
const ORDER = ['S1', 'S3', 'S4', 'S5', 'S6', 'S8'];
const hex = (h: Iterable<number> | undefined): string => (h === undefined ? 'none' : [...h].map((x) => (x >>> 0).toString(16).padStart(8, '0')).join(''));
const small = { areaHa: 900 };
const blueprint = (name: string): any => {
  const north = { inflowBearingCdeg: 0, mouth: 'none' };
  switch (name) {
    case 'flat': return FLAT_BLUEPRINT;
    case 'river': return RIVER_BLUEPRINT;
    case 'north': return { ...RIVER_BLUEPRINT, site: { ...RIVER_BLUEPRINT.site, river: north } };
    case 'flat900': return { ...FLAT_BLUEPRINT, size: { ...FLAT_BLUEPRINT.size, ...small }, walledHa: 30 };
    case 'river900': return { ...RIVER_BLUEPRINT, size: { ...RIVER_BLUEPRINT.size, ...small }, walledHa: 30 };
    case 'north900': return { ...RIVER_BLUEPRINT, size: { ...RIVER_BLUEPRINT.size, ...small }, walledHa: 30, site: { ...RIVER_BLUEPRINT.site, river: north } };
    case 'small': return { size: { rung: 'CITY', aspect: 1, areaHa: 30 }, site: { relief: 'plain', river: null }, terrain: 'flat', walledHa: 6 };
    case 'ep20': return { size: { rung: 'CITY', aspect: 1, areaHa: 12 }, site: { relief: 'plain', river: null }, terrain: 'flat', walledHa: 220 };
    case 'smallriver': return { size: { rung: 'CITY', aspect: 1, areaHa: 30 }, site: { relief: 'plain', river: { inflowBearingCdeg: 27_000, mouth: 'none' } }, terrain: 'base', walledHa: 6 };
    case 'r60': return { ...RIVER_BLUEPRINT, site: { relief: 'rolling', river: RIVER_BLUEPRINT.site.river }, terrain: 'base' };
    case 'r3000': return { ...RIVER_BLUEPRINT, site: { relief: 'hilly', primitives: [{ kind: 'hill', at: { x: 0, y: 0 }, radiusM: 1200, heightM: 3000 }], river: RIVER_BLUEPRINT.site.river }, terrain: 'base' };
    case 'r60t': return { ...blueprint('r60'), size: { ...RIVER_BLUEPRINT.size, ...small }, walledHa: 30 };
    case 'r3000t': return { ...blueprint('r3000'), size: { ...RIVER_BLUEPRINT.size, ...small }, walledHa: 30 };
    default: throw new Error(name);
  }
};
const md = (v: unknown): string => { try { return createHash('sha256').update(canonicalText(v)).digest('hex').slice(0, 16); } catch (e) { return `unhashed: ${String((e as Error).message).slice(0, 60)}`; } };
for (const spec of specs.split(',')) {
  const [name, seedText] = spec.split(':');
  const seed = Number(seedText);
  const t = performance.now();
  const registry = createRegistry();
  registerBase(registry);
  const stages = registry.products.get('base')?.stages ?? [];
  for (const s of ORDER.slice(ORDER.indexOf(upTo) + 1)) {
    const i = stages.findIndex((x: any) => stageText(x.id) === s);
    if (i >= 0) stages[i] = { ...stages[i], inputsOf: () => null } as never;
  }
  const bp = blueprint(name);
  const { model, report } = run(registry, { ...bp, seed } as never, { kind: 'all' }, { arenas: () => [baseArena(bp)] });
  const get = <T,>(k: string): T => model.data.get(k as never) as T;
  const p = model.plats.get('ground/0') as Plat;
  const gates = (get<any[]>('gates') ?? []) as any[];
  const s4 = get<any>('s4');
  const growth = get<any>('s5.growth');
  const row: any = {
    town: spec, upTo, seconds: +((performance.now() - t) / 1000).toFixed(1),
    roots: Object.fromEntries([...model.stageRoots].map(([k, v]) => [k, hex(v as never)])), root: hex(model.root as never),
    levels: ([0, 1, 2, 3, 4] as const).map((l) => hex(levelDigest(p, l) as never)),
    keys: Object.fromEntries(['water', 'reservations', 'ways', 'junctions', 'bridges', 'enceintes', 'gates', 'districts', 'seams', 'quarters', 'typing', 'fieldBands', 'lanes', 'blocks'].filter((k) => model.data.has(k as never)).map((k) => [k, md(get(k))])),
    s4: s4 === undefined ? null : { network: md(s4.network), bridges: md(s4.bridges), report: md(s4.report), mains: md(s4.gates.filter((g: any) => g.kind === 'main')), gates: md(s4.gates), graph: md([s4.graph.routes, s4.spines, s4.chainWay]), keptApart: s4.report.keptApart.map((k: any) => k.why).sort().join(' '), merges: s4.report.merges.length, folds: s4.report.folds.length, unsmoothed: s4.report.unsmoothed, chains: s4.graph.chains.length },
    s5: growth === undefined ? null : { ways: md(growth.ways), junctions: md(growth.junctions), picks: md(growth.stages.map((x: any) => [x.k, x.regime, x.count, x.picks, x.roads.map((r: any) => [r.way, r.points, r.nodes]), x.wall])), mains: md(growth.stages.map((x: any) => x.gates.filter((g: any) => g.kind === 'main'))) },
    named: Object.fromEntries((get<any[]>('enceintes') ?? []).map((e) => [e.id, e.gates.filter((g: string) => !gates.some((x) => x.id === g))])),
    water: gates.filter((g) => g.kind === 'water').map((g) => `${g.id}@${g.enceinte}`), mainsN: gates.filter((g) => g.kind === 'main').length,
    first: (get<any>('s3.commit')?.waterGates ?? []).length, firstMains: (get<any>('s3.commit')?.gates ?? []).filter((g: any) => g.kind === 'main').length, dup: gates.length - new Set(gates.map((g) => g.id)).size,
    refusals: [...model.refusals].map(([k, v]: any) => `${k} ${v.code} ${v.detail}`.slice(0, 200)), bugs: report.bugs.map((b: any) => `${b.cls}@${b.stage}`),
  };
  appendFileSync(outFile, JSON.stringify(row) + '\n');
}
