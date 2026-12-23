// node build.mjs <plat dir> <entry.ts> <out.mjs>: a production bundle of the probe tree
import { createRequire } from 'node:module'; import { join, resolve, dirname } from 'node:path'; import { pathToFileURL } from 'node:url'; import { readFile } from 'node:fs/promises';
const [p, entry, out] = process.argv.slice(2); const plat = resolve(p);
const { build } = createRequire(join(plat, 'package.json'))('esbuild');
const plug = { name: 'fq', setup(b) {
  b.onResolve({ filter: /^PLAT\// }, (a) => ({ path: join(plat, a.path.slice(5)) }));
  b.onResolve({ filter: /^@plat\// }, (a) => (a.pluginData === 1 ? undefined : b.resolve(a.path, { resolveDir: join(plat, 'bench'), kind: a.kind, pluginData: 1 })));
  b.onLoad({ filter: /\.(m?ts|m?js)$/ }, async (args) => { if (args.path.includes('/node_modules/')) return undefined; const t = await readFile(args.path, 'utf8'); if (t.includes('import.meta.url') && args.path.startsWith(plat)) return { contents: t.replaceAll('import.meta.url', JSON.stringify(pathToFileURL(args.path).href)), loader: args.path.endsWith('js') ? 'js' : 'ts' }; });
} };
await build({ entryPoints: [resolve(entry)], outfile: resolve(out), bundle: true, format: 'esm', target: 'es2022', platform: 'node', conditions: ['plat-source'], external: ['playwright-core'], define: { PLAT_DEBUG_BUILD: 'false' }, plugins: [plug], logLevel: 'error', absWorkingDir: plat });
