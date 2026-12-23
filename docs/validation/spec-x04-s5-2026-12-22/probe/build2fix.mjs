import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const [platIn, entry, out] = process.argv.slice(2);
const plat = resolve(platIn);
const { build } = createRequire(join(plat, 'package.json'))('esbuild');
const must = (t, a, b, f) => { if (!t.includes(a)) throw new Error(`patch: ${f} lacks ${a}`); return t.replace(a, b); };
const plug = { name: 'fa', setup(b) {
  b.onResolve({ filter: /^PLAT\// }, (a) => ({ path: join(plat, a.path.slice(5)) }));
  b.onResolve({ filter: /^@plat\// }, (a) => (a.pluginData === 1 ? undefined : b.resolve(a.path, { resolveDir: join(plat, 'bench'), kind: a.kind, pluginData: 1 })));
  b.onLoad({ filter: /\.(m?ts|m?js)$/ }, async (args) => {
    if (args.path.includes('/node_modules/')) return undefined;
    let t = await readFile(args.path, 'utf8'); const t0 = t; const f = args.path;
    if (t.includes('import.meta.url') && f.startsWith(plat) && !f.includes('crosshost')) t = t.replaceAll('import.meta.url', JSON.stringify(pathToFileURL(f).href));
    if (f.endsWith('layout/src/pipeline/runner.ts')) t = must(must(t, 'stageEndRows(arenas, new Map([...data, ...written]).values()) : []', '(globalThis as any).__rows({ name, arenas, all: new Map([...data, ...written]), stageEndRows, storedRefs }) : []', f), 'const r = stage.run(input, ctx);', '(globalThis as any).__t0 = performance.now(); const r = stage.run(input, ctx);', f);
    if (f.endsWith('layout/src/pipeline/base.ts')) { const q = "      if (!arms.ok) return refused(arms);\n"; if (t.split(q).length !== 3) throw new Error('arms'); t = t.replaceAll(q, "      if (!arms.ok) (globalThis as any).__arms?.(arms.detail);\n"); t = must(t, "  const problems = junctionArmProblems(ctx.kernel.plat(GROUND), junctions, ways);\n", "  const jT = performance.now();\n  const problems = junctionArmProblems(ctx.kernel.plat(GROUND), junctions, ways);\n  (globalThis as any).__armMs = performance.now() - jT;\n", f); }
    if (f.endsWith('layout/src/growth/prune.ts')) t = must(t, 'const fwd = run.points[0].x === origin.x && run.points[0].y === origin.y', 'const dE = (q: any) => (q.x - origin.x) ** 2 + (q.y - origin.y) ** 2; const fwd = dE(run.points[0]) <= dE(run.points[run.points.length - 1])', f);
    return t === t0 ? undefined : { contents: t, loader: f.endsWith('js') ? 'js' : 'ts' };
  });
} };
await build({ entryPoints: [resolve(entry)], outfile: resolve(out), bundle: true, format: 'esm', target: 'es2022', platform: 'node', conditions: ['plat-source'], external: ['playwright-core'], sourcemap: 'inline', define: { PLAT_DEBUG_BUILD: 'false' }, plugins: [plug], logLevel: 'error', absWorkingDir: plat });
