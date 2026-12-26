import { writeFileSync } from 'node:fs';
import { town } from '/home/user/maps-scratch/waves/build-M0-c-04-fix-s16/probe/town.mts';
const [,, fix, seed, out] = process.argv; const t = town({ fix, seed: Number(seed), upTo: 'S5' }); const g = t.s4.get('s5.growth');
writeFileSync(out, JSON.stringify({ p: (globalThis as any).PIC.at(-1), edge: g.stages[1].boundary.set.outline, wall: g.stages[1].wall }));
