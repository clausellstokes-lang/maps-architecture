// node build.mjs <worktree's plat dir> <entry.ts> <out.mjs> : production bundle (PLAT_DEBUG_BUILD=false) of that tree, with the step timers patched in at load time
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
    if (f.endsWith('layout/src/pipeline/base.ts')) t = must(t, '        const r = f();\n', '        const faT = performance.now();\n        const r = f();\n        (globalThis as any).__fa?.(sub, performance.now() - faT);\n', f);
    if (f.endsWith('layout/src/enceinte/commit.ts')) t = must(t, '  const tail = traceWithStrips(slice, k, arena, water, opts.costField, s3.value.plaza);\n', '  const faT = performance.now();\n  const tail = traceWithStrips(slice, k, arena, water, opts.costField, s3.value.plaza);\n  (globalThis as any).__fa?.("S3wall", performance.now() - faT);\n', f);
    return t === t0 ? undefined : { contents: t, loader: f.endsWith('js') ? 'js' : 'ts' };
  });
} };
await build({ entryPoints: [resolve(entry)], outfile: resolve(out), bundle: true, format: 'esm', target: 'es2022', platform: 'node', conditions: ['plat-source'], external: ['playwright-core'], sourcemap: 'inline', define: { PLAT_DEBUG_BUILD: 'false' }, plugins: [plug], logLevel: 'error', absWorkingDir: plat });
