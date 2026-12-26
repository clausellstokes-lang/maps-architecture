// the profile's own recipe (bench/src/profile/bundle.ts) on one entry; the code part's bytes and the round's names declared in it
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
const [root, entry] = process.argv.slice(2);
const req = createRequire(root + '/package.json');
const { build } = await import(pathToFileURL(req.resolve('esbuild')).href);
const ts = (await import(pathToFileURL(req.resolve('typescript')).href)).default;
const r = await build({ entryPoints: [root + '/' + entry], bundle: true, format: 'esm', target: 'es2022', platform: 'node', conditions: ['plat-source'], define: { PLAT_DEBUG_BUILD: 'false' }, logLevel: 'silent', absWorkingDir: root, write: false, external: ['@node-rs/*', 'playwright-core'] });
const text = r.outputFiles[0].text;
const src = ts.createSourceFile('b.js', text, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
const names = new Set(); for (const s of src.statements) { if (s.name) names.add(s.name.text); if (s.declarationList) for (const d of s.declarationList.declarations) if (d.name.text) names.add(d.name.text); }
const look = ['layOne', 'viewOf', 'walkRings', 'ladderRead', 'ladderCore', 'exactRead', 'setServedMode', 'switchedOn', 'SERVED', 'LadderLog', 'setLayHook', 'setReadShadow', 'readShadow', 'engineRun', 'kerb', 'slidContact', 'routeVertex', 'straightAt', 'interiorPoint', 'exactRegion'];
console.log(entry, 'code bytes', Buffer.byteLength(text), 'declared:', look.filter((n) => names.has(n)).join(' '));
if (process.argv[4]) { const { writeFileSync } = await import('node:fs'); const o = {}; for (const s of src.statements) { const n = s.name?.text ?? s.declarationList?.declarations.map((d) => d.name.text).join() ?? s.getText().slice(0, 40); o[n] = (o[n] ?? 0) + Buffer.byteLength(text.slice(s.getStart(), s.end)); } writeFileSync(process.argv[4], JSON.stringify(o)); }
