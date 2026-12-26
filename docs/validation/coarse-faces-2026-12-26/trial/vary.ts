// the close's variants asked of one state after another, each rolled back. args: <out dir> <list> <from> <to>; variants: env VARS, a JSON list
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { stageText } from '@plat/kernel';
import { baseArena, createRegistry, FLAT_BLUEPRINT, registerBase, RIVER_BLUEPRINT, run, hydroCellsLimit } from '../src/index.js';
import { riverStrategy } from '@plat/site';
import { loadWorkLimits } from '@plat/tables';
import { closeStreets } from '../src/growth/capacity.js';
import { RELIEF_60, RELIEF_3000, testSized } from '../test/growth/s5ab/sitefix.js';
const [out, list, from, to] = process.argv.slice(2);
const G: any = globalThis;
const VARS: any[] = JSON.parse(process.env['VARS'] ?? '[{}]');
export function stateOf(name: string): any {
  const [kind, seedText, ...rest] = name.trim().split(/\s+/);
  const opt: Record<string, string> = Object.fromEntries(rest.map((x) => x.split('=')));
  const base: Record<string, any> = { flat: FLAT_BLUEPRINT, river: RIVER_BLUEPRINT, relief60: RELIEF_60, relief3000: RELIEF_3000 };
  let bp: any = { ...base[kind] };
  if (opt.area !== undefined) bp.size = { ...bp.size, areaHa: Number(opt.area) };
  if (opt.test !== undefined) bp = testSized(bp);
  if (opt.south !== undefined) bp.site = { ...bp.site, river: { inflowBearingCdeg: 18000, mouth: 'none' } };
  if (opt.rings === 'drawn') bp.rings = 'drawn';
  const registry: any = createRegistry();
  registerBase(registry);
  if (opt.coarse !== undefined) {
    const wl = loadWorkLimits();
    registry.river.set('coarse', { rivers: (b: any, terrain: any, water: any, ctx: any, k: any) => riverStrategy({ hydroCoarsen: true, hydroCellsLimit: hydroCellsLimit(terrain, ctx.tables, ctx.rung.rung, wl) } as any).rivers(b, terrain, water, ctx, k) });
    bp.river = 'coarse';
  }
  const product = registry.products.get('base') as any;
  product.stages.splice(product.stages.findIndex((s: any) => stageText(s.id) === 'S6'));
  const { model } = run(registry, { ...bp, seed: Number(seedText) }, { kind: 'all' }, { arenas: () => [baseArena(bp)] }) as any;
  return model.data.get('s5.growth');
}
for (const name of readFileSync(list, 'utf8').split('\n').filter((x) => x !== '').slice(Number(from), Number(to))) {
  const file = `${out}/${name.replace(/[^A-Za-z0-9]+/g, '-')}.json`;
  if (existsSync(file)) continue;
  G.s12opt = { join: 0, cut: 0, far: 0, pair: 0 };
  const t0 = Date.now();
  const state = stateOf(name);
  const rows: any[] = [];
  for (const v of VARS) {
    G.s12opt = { ...v, dry: 1 }; G.s12dry = null;
    const t = process.hrtime.bigint();
    const r = closeStreets(state);
    const ms = Number(process.hrtime.bigint() - t) / 1e6;
    const d = G.s12dry ?? r;
    rows.push({ v, ms, laid: (d?.laid ?? []).map((l: any) => [l.how, l.way, Math.round(l.lengthCm / 100), l.ends, l.meets, l.parts?.map((x: number) => Math.round(x / 1e6) / 100), l.far?.map((x: number) => Math.round(x / 1e6) / 100), l.pass]), ended: (d?.ended ?? []).length, far: (d?.far ?? []).map((l: any) => [l.at.x, l.at.y, l.areaCm2 / 1e8, l.refused]), left: (d?.left ?? []).map((l: any) => [l.face, Math.round(l.areaCm2 / 1e6) / 100, l.refused]), refused: d?.refused });
  }
  writeFileSync(file, JSON.stringify({ name, sec: (Date.now() - t0) / 1000, rows }));
  console.log(name, (Date.now() - t0) / 1000, rows.map((r) => `${String(r.laid.length)}/${r.left.map((x: any) => x[1]).join('+')}/e${String(r.ended)}/f${String(r.laid.filter((l: any) => l[6] !== undefined).length)}:${r.far.map((x: any) => x[2].toFixed(1)).join('+')}/${r.ms.toFixed(0)}ms`).join('  '));
}
console.log('done', from, to);
