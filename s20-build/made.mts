const PLAT = process.argv[2];
import { createRequire } from 'node:module';
const L = await import(`${PLAT}/packages/layout/src/index.ts`);
const B = await import(`${PLAT}/packages/layout/src/growth/boundary.ts`);
const F = await import(`${PLAT}/packages/layout/test/backbone/support.ts`);
console.log(Object.keys(F));
