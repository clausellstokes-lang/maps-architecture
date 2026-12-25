const R = process.env.PLAT_ROOT!; const [kind, seed] = process.argv.slice(2);
const F = await import(`${R}/bench/test/plan-first/fabric.ts`); const { PARTS } = await import(`${R}/bench/test/plan-first/support.ts`);
const L = await import(`${R}/packages/layout/src/infill/plan/ladder.ts`); const { readDistrict } = await import(`${R}/packages/layout/src/infill/plan/town.ts`); const { derive } = await import(`${R}/bench/src/fusion/runs.ts`); const { ok } = await import(`${R}/packages/kernel/src/index.ts`);
const G = globalThis as any; const how = { ...L.AT_THE_SWITCH, cutOnLeft: false };
const out: any[] = [];
for (const old of [false, true, false, true, false, true]) { G.__old = old; G.__judgeMs = 0; G.__by = {}; let plan = 0;
  const fab = { ...F.planFabric(how), partition: (d: any, seam: any, ctx: any, _s: any, k: any) => { const town = readDistrict(k.plat(ctx.key), ctx.key, d.id, ctx.widths, seam, PARTS); const t = performance.now(); const p = L.planDistrict(town, { ...ctx, laneFallsToAlley: true }, PARTS, how); plan += performance.now() - t; F.writePlan(k, p, ctx.key); for (const l of p.lanes) ctx.widths.set(l.id, l.widthCm); ctx.live.push(...p.minted); return ok(F.resultOf(p, seam, ctx.epoch)); } };
  F.withFabric(fab, () => derive(kind as never, Number(seed), {})); out.push([old ? 'originals' : 'plan/judge.ts', Math.round(plan), Math.round(G.__judgeMs), JSON.stringify(Object.fromEntries(Object.entries(G.__by).map(([k, v]: any) => [k, Math.round(v)])))]); }
console.log(kind, seed, JSON.stringify(out));
