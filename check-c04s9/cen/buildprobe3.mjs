// node build.mjs <plat root> <out.mjs>   (the checker's own bundle of ctown.ts against a tree)
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const [, , root, out] = process.argv;
const require = createRequire(root + '/package.json');
const esbuild = require('esbuild');
const D = '/home/user/maps-scratch/waves/check-c04s9/cen';
await esbuild.build({
  entryPoints: [`${D}/cprobe3.ts`], bundle: true, platform: 'node', format: 'esm', conditions: ['plat-source'], outfile: out, logLevel: 'warning',
  banner: { js: "import{createRequire as _cr}from'module';const require=_cr(import.meta.url);" },
  nodePaths: [`${root}/packages/layout/node_modules`],
  plugins: [{ name: 'tree', setup(b) {
    b.onResolve({ filter: /^@tree\// }, (a) => ({ path: `${root}/packages/layout/${a.path.slice(6)}` }));
    b.onLoad({ filter: /enceinte\/course\.ts$/ }, (a) => {
      let s = readFileSync(a.path, 'utf8');
      if (!s.includes('export function layCourse(')) throw new Error('no layCourse');
      s = s.replace('export function layCourse(', 'function layCourse0(');
      s += `\nexport function layCourse(input: Parameters<typeof layCourse0>[0]): ReturnType<typeof layCourse0> { const r = layCourse0(input); const h = (globalThis as any).__CHECK_COURSE; if (h) h(input, r, layCourse0); return r; }\n`;
      return { contents: s, loader: 'ts' };
    });
  } }],
});
