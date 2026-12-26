import { createHash } from 'node:crypto';
const R = process.env.ROOT; const F: any = await import(`${R}/packages/layout/src/fixtures/flat.ts`); const K: any = await import(`${R}/packages/kernel/src/index.ts`); const S: any = await import(`${R}/packages/site/src/index.ts`); const T: any = await import(`${R}/packages/tables/src/index.ts`);
const d = createHash('sha256'); for (let s = 1; s <= 60; s += 1) d.update(JSON.stringify(F.drawRings(K.entityKey(K.seedKey(s), [0, 0], S.GROUND_KEY), T.rungProfile('CITY').stageRows))); console.log(d.digest('hex').slice(0, 16));
