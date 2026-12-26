import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
const [name, plat, src] = process.argv.slice(2); const require = createRequire('/home/user/maps-scratch/trial-wt/plat/package.json'); const esbuild = require('esbuild');
writeFileSync(`drv-${name}.ts`, readFileSync(src, 'utf8').replaceAll("'PLAT/", `'${plat}/`));
const alias = Object.fromEntries(['kernel', 'layout', 'site', 'model'].map((k) => [`@plat/${k}`, `${plat}/packages/${k}/src/index.ts`]));
await esbuild.build({ entryPoints: [`drv-${name}.ts`], bundle: true, platform: 'node', format: 'esm', outfile: `${name}.mjs`, conditions: ['plat-source'], alias, nodePaths: [`${plat}/node_modules`], banner: { js: "import { createRequire as cr__ } from 'node:module'; const require = cr__(import.meta.url);" }, logLevel: 'error' });
console.log('built', name);
