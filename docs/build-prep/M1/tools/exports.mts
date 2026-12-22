// Writes exports.json: every name each @plat package's index exports today (values and types), read by the TypeScript
// checker. From plat/: corepack pnpm exec tsx ../docs/build-prep/M1/tools/exports.mts
import { readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
const plat = process.cwd();
const ts = createRequire(join(plat, 'package.json'))('typescript');
const pk = readdirSync(join(plat, 'packages')).sort();
const roots = pk.map((p) => join(plat, 'packages', p, 'src', 'index.ts'));
const cfg = ts.parseConfigFileTextToJson('x', ts.sys.readFile(join(plat, 'tsconfig.base.json'))).config.compilerOptions;
const o = ts.convertCompilerOptionsFromJson({ ...cfg, composite: false, incremental: false, noEmit: true, customConditions: ['plat-source'] }, plat).options;
const prog = ts.createProgram(roots, o);
const ck = prog.getTypeChecker();
const out: Record<string, string[]> = {};
roots.forEach((r, i) => { const m = ck.getSymbolAtLocation(prog.getSourceFile(r)); out['@plat/' + pk[i]] = ck.getExportsOfModule(m).map((s: { name: string }) => s.name).sort(); });
writeFileSync(new URL('../exports.json', import.meta.url), JSON.stringify(out, null, 1) + '\n');
console.log(Object.entries(out).map(([k, v]) => `${k} ${v.length}`).join(', '));
