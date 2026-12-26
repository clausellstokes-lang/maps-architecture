// where in a line's strings the run sits: positions only
import { readFileSync } from 'node:fs';
import { loadDenyList } from '/home/user/maps-architecture/plat/packages/testkit/src/scanner/denylist.ts';
import { normalise, tokensOfNormalised, trigramItem } from '/home/user/maps-architecture/plat/packages/testkit/src/scanner/normalise.ts';
import { readJson } from '/home/user/maps-architecture/plat/packages/testkit/src/scanner/json.ts';
const [file, line] = process.argv.slice(2);
const list = loadDenyList('/home/user/maps-architecture/plat/packages/testkit/baselines/denylist.json', 'denylist.json') as any;
for (const s of (readJson(readFileSync(file, 'utf8')) as any).strings) { if (s.line !== Number(line)) continue; const toks = tokensOfNormalised(normalise(s.text)); const l: number[] = []; for (let p = 0; p + 2 < toks.length; p += 1) if (list.trigrams.has(list.digester.text(trigramItem(toks[p], toks[p + 1], toks[p + 2])))) l.push(p); console.log(toks.length, 'tokens; listed runs start at', JSON.stringify(l)); }
