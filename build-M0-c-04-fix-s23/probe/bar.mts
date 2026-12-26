import { pathToFileURL } from 'node:url';
const im = (p: string): Promise<any> => import(pathToFileURL(`${process.cwd()}/${p}`).href);
const { flatFixture } = await im('packages/layout/src/index.ts'); const { violations } = await im('packages/layout/test/growth/s5ab/checks.ts'); const { grow } = await im('packages/layout/test/growth/s5ab/support.ts');
for (let s = Number(process.argv[2]); s <= Number(process.argv[3]); s += 1) { (globalThis as any).J5 = []; (globalThis as any).J3 = []; const g = grow(flatFixture(s)); console.log(s, JSON.stringify(violations(g)).slice(0, 700), JSON.stringify([(globalThis as any).J3, (globalThis as any).J5, g.growth.stages[1].shared])); }
