// far.mts <areaHa|0> <river limb width factor|0> <seed>… : the last stage's cells beyond a bounding river, by whether a road's bridge leads there
import { RIVER_BLUEPRINT, createRegistry, registerBase, run, baseArena } from '@plat/layout';
import { stageText } from '@plat/kernel';
const [ha, , ...seeds] = process.argv.slice(2);
for (const seed of seeds) {
  const b: any = Number(ha) > 0 ? { ...RIVER_BLUEPRINT, size: { ...(RIVER_BLUEPRINT as any).size, areaHa: Number(ha) } } : RIVER_BLUEPRINT;
  const registry = createRegistry(); registerBase(registry); const st: any[] = registry.products.get('base')!.stages as any;
  st.forEach((s: any, i) => { const id = stageText(s.id); if (id === 'S6' || id === 'S8') st[i] = { ...s, inputsOf: () => null }; });
  try {
    const { model } = run(registry, { ...b, seed: Number(seed) } as never, { kind: 'all' } as never, { arenas: () => [baseArena(b)] } as never) as any;
    const g = model.data.get('s5.growth'); const bank = g.slice.bankLater; const last = g.stages[g.stages.length - 1]; const l = g.slice.lattice;
    let far = 0, sel = 0; const S = last.boundary?.set.selected; for (let i = 0; i < l.points.length; i += 1) if (S?.[i] === 1 && l.water[i] === 0 && g.stages.length > 0) { sel += 1; if (bank && bank.own[i] !== 1) far += 1; }
    console.log(seed, ha, 'bounding', bank !== null, 'stages', g.stages.length, 'cells', sel, 'beyond', far, 'bridges on ways', g.ways.filter((w: any) => w.bridge !== undefined).length, 'long', JSON.stringify(last.longBridges ?? null), 'width', g.rg.decks.slice(0, 3).map((d: any) => Math.round(Math.hypot(d.a.x - d.b.x, d.a.y - d.b.y) / 100)).join(','));
  } catch (e) { console.log(seed, 'thrown', String((e as Error).message).slice(0, 200)); }
}
