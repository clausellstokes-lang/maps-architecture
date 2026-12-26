// build.mjs <script.mts> <variant dir name> <out.mjs> : bundles against s9-wt, its packages/site/src/water files read from var/<variant>
import { createRequire } from 'node:module';
import { readFileSync, existsSync } from 'node:fs';
const W = '/home/user/maps-scratch/s9-wt/plat', T = '/home/user/maps-scratch/waves/trial-s9';
const esbuild = createRequire(W + '/package.json')('esbuild');
const [src, v, out] = process.argv.slice(2);
const r = await esbuild.build({ entryPoints: [src], bundle: true, platform: 'node', format: 'esm', conditions: ['plat-source'], outfile: out, logLevel: 'warning', metafile: true,
  nodePaths: [W + '/node_modules', W + '/bench/node_modules', W + '/packages/layout/node_modules', W + '/packages/site/node_modules'],
  banner: { js: "import{createRequire as __cr}from'node:module';const require=__cr(import.meta.url);" },
  plugins: [{ name: 'variant', setup(b) { b.onLoad({ filter: /packages\/site\/src\/water\/[a-z]+\.ts$/ }, (a) => { const f = `${T}/var/${v}/${a.path.split('/').pop()}`; let s = readFileSync(existsSync(f) ? f : a.path, 'utf8');
    if (a.path.endsWith('polygons.ts')) { const n = s.length; s = s.replace(/export function dropFolds\(([^{]*)\{\n/, (m) => m + '  (globalThis as any).__folds = ((globalThis as any).__folds ?? 0) + 1;\n'); if (s.length === n) throw new Error('no counter'); }
    return { contents: s, loader: 'ts' }; }); } }] });
const trees = {};
for (const f of Object.keys(r.metafile.inputs)) { const p = f.replace(/^(\.\.\/)+/, '/'); const m = p.match(/(s9-wt|maps-architecture|trial-wt|basetree|waves\/trial-s9)[^ ]*?\/(packages\/[a-z]+\/(src|dist|test)|bench|node_modules|vendor)?/); const k = m ? m[1] + ' ' + (m[2] ?? '') : p; trees[k] = (trees[k] ?? 0) + 1; }
console.log(out, JSON.stringify(trees));
