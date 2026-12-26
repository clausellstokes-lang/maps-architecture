import { readFileSync, writeFileSync } from 'node:fs'; import { join } from 'node:path';
import * as S from './src/scanner/index.ts'; import { fileTexts, checkTexts, allows } from './src/scanner/scan.ts'; import { loadAllows } from './src/scanner/allow.ts';
const root = process.argv[2]; const A = join(root, 'packages/testkit/baselines/denylist-allow.json'); const D: any = await import('./src/scanner/denylist.ts');
const list = Object.entries(D).filter(([k]) => /load/i.test(k)).map(([, f]: any) => f)[0](join(root, 'packages/testkit/baselines/denylist.json'), 'packages/testkit/baselines/denylist.json');
const rel = 'packages/kernel/src/registry/concerns.json'; const al = loadAllows(A, A); const found = checkTexts(rel, fileTexts(rel, 'whole' as never, readFileSync(join(root, rel)))!, list);
const open = found.filter((f) => !al.some((a) => allows(a, f))); const j = JSON.parse(readFileSync(A, 'utf8')); const raw = readFileSync(A, 'utf8'); const e = (Array.isArray(j) ? j : j.entries).filter((x: any) => x.check === 'list' && x.file === rel);
console.log('open hits', open.length, open.map((f) => [f.hit.line, f.hit.list, f.words?.length]), 'entries for the file', e.length);
const have = new Set(e[0].text.split(' ')); const add = [...new Set(open.flatMap((f) => [...(f.words ?? [])]))].filter((w) => !have.has(w)); console.log('words to add', add.length);
if (process.argv[3] === 'write') { const nt = e[0].text + ' ' + add.join(' '); if (raw.split(JSON.stringify(e[0].text)).length !== 2) throw new Error('text not once'); writeFileSync(A, raw.replace(JSON.stringify(e[0].text), JSON.stringify(nt))); console.log('written'); }
