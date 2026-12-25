import { loadDenyList } from '/home/user/maps-architecture/plat/packages/testkit/src/scanner/denylist.ts';
import { normalise, tokensOfNormalised, trigramItem } from '/home/user/maps-architecture/plat/packages/testkit/src/scanner/normalise.ts';
const list = loadDenyList('/home/user/maps-architecture/plat/packages/testkit/baselines/denylist.json', 'denylist.json') as any;
for (const c of process.argv.slice(2)) { const toks = tokensOfNormalised(normalise(c)); const l: number[] = []; for (let p = 0; p + 2 < toks.length; p += 1) if (list.trigrams.has(list.digester.text(trigramItem(toks[p], toks[p + 1], toks[p + 2])))) l.push(p); console.log(c.slice(0, 60), JSON.stringify(l)); }
