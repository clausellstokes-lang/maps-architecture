// node build.mjs <entry.ts> <out.mjs> [--debug]  : production bundle (PLAT_DEBUG_BUILD=false) with the two hooks patched in at load time (no source file is edited).
import { readFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..', '..');
const must = (t, a, b, f) => { if (!t.includes(a)) throw new Error(`patch: ${f} lacks ${a}`); return t.replace(a, b); };
const [entry, out] = process.argv.slice(2);
const plug = { name: 'ey', setup(b) {
  b.onLoad({ filter: /\.(m?ts|m?js)$/ }, async (args) => {
    if (args.path.includes('/node_modules/')) return undefined;
    let t = await readFile(args.path, 'utf8'); const t0 = t; const f = args.path;
    if (t.includes('import.meta.url') && !f.includes('crosshost')) t = t.replaceAll('import.meta.url', JSON.stringify(pathToFileURL(f).href));
    if (f.endsWith('infill/stage.ts')) t = must(t, 'return runS8(input, ctx);', 'return ((globalThis as any).__eyS8 ?? runS8)(input, ctx);', f);
    if (f.endsWith('fusion/runs.ts')) t = must(t, 'const r = runS8(s8in, ctx as never);', 'const r = ((globalThis as any).__eyS8 ?? runS8)(s8in, ctx as never) as ReturnType<typeof runS8>;', f);
    // the oracle's kerb: the ladder reads through a hook, today's kernel kerb where none is set
    if (f.endsWith('infill/bentCutFabric.ts')) { t = t.replaceAll('= kerb(', '= ((globalThis as any).__eyKerb ?? kerb)('); }
    return t === t0 ? undefined : { contents: t, loader: f.endsWith('js') ? 'js' : 'ts' };
  });
} };
await build({ entryPoints: [resolve(entry)], outfile: resolve(out), bundle: true, format: 'esm', target: 'es2022', platform: 'node', conditions: ['plat-source'], external: ['playwright-core'], sourcemap: 'inline', define: { PLAT_DEBUG_BUILD: 'false' }, plugins: [plug], logLevel: 'error', absWorkingDir: ROOT });
