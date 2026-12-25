// node build.mjs <plat root> <name> [entry]
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const [, , root, name, entry = 'town.ts'] = process.argv;
const require = createRequire(root + '/package.json');
const esbuild = require('esbuild');
const D = '/home/user/maps-scratch/waves/build-c04s9';
await esbuild.build({
  entryPoints: [`${D}/${entry}`], bundle: true, platform: 'node', format: 'esm', conditions: ['plat-source'], outfile: `${D}/bin/${name}.mjs`, logLevel: 'warning',
  banner: { js: "import{createRequire as _cr}from'module';const require=_cr(import.meta.url);" },
  nodePaths: [`${root}/packages/layout/node_modules`],
  plugins: [{ name: 't', setup(b) {
    b.onResolve({ filter: /^@tree\// }, (a) => ({ path: `${root}/packages/layout/${a.path.slice(6)}` }));
    b.onLoad({ filter: /enceinte\/course\.ts$/ }, (a) => {
      let s = readFileSync(a.path, 'utf8');
      if (!s.includes('export function layCourse(')) throw new Error('no layCourse');
      s = s.replace('export function layCourse(', 'function layCourse0(');
      s += `\nexport function layCourse(input: CourseInput): ReturnType<typeof layCourse0> { const r = layCourse0(input); const h = (globalThis as any).__COURSE; if (h) h(input, r, layCourse0); return r; }\n`;
      return { contents: s, loader: 'ts' };
    });
  } }],
});
