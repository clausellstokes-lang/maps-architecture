import { pathToFileURL } from 'node:url';
const im = (p: string): Promise<any> => import(pathToFileURL(`${process.cwd()}/${p}`).href);
const { RIVER_BLUEPRINT, FLAT_BLUEPRINT } = await im('packages/layout/src/index.ts'); const F = await im('packages/layout/test/growth/s5ab/sitefix.ts');
const bp = eval('(' + process.argv[2] + ')')({ RIVER_BLUEPRINT, FLAT_BLUEPRINT, ...F });
for (const k of ['J1', 'J2', 'J3', 'J5']) (globalThis as any)[k] = [];
const { growth: g, bugs } = F.deriveThroughS5(bp, Number(process.argv[3]), process.argv[4] ?? 'default');
console.log(JSON.stringify({ bugs, J1: (globalThis as any).J1, J2: (globalThis as any).J2, J3: (globalThis as any).J3, J5: (globalThis as any).J5, st: g?.stages.map((s: any) => [s.k, s.shared, s.gates.map((q: any) => q.id).join(), s.trace?.traced?.report?.course?.laid]) }));
