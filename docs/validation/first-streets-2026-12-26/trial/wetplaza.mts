// wetplaza.mts <count dir>...: of the towns with a route part unserved, does the plaza's ring meet a water face; and over the lists given in LIST, how many plazas do
import { readdirSync, readFileSync } from 'node:fs';
import { createRegistry, registerBase, run, baseArena } from '@plat/layout';
import { stageText } from '@plat/kernel';
import { blueprint } from './towns.lib.mts';
const B = import.meta.resolve('@plat/layout').replace(/index\.ts$/, '');
const { segmentMeetsRing, insideRing } = await import(B + 'siting/geom.ts');
const wet: string[] = []; let n = 0;
for (const x of process.env.LIST!.split(',')) { const [k, r] = x.split(':'); const [a, b = a] = r.split('-').map(Number); for (let s = a; s <= b; s += 1) {
  const reg = createRegistry(); registerBase(reg); const st = (reg.products.get('base') as any).stages; const ids = st.map((q: any) => stageText(q.id)); st.forEach((q: any, i: number) => { if (i > ids.indexOf('S3')) st[i] = { ...q, inputsOf: () => null }; });
  const bp = blueprint(k); const { model } = run(reg, { ...bp, seed: s } as never, { kind: 'all' }, { arenas: () => [baseArena(bp)] }) as any; const sl = model.data.get('s3.slice'); if (sl === undefined) continue; n += 1;
  const ring = sl.plaza.ring; const faces = sl.lattice.costs.water.faces; if (faces.some((f: any) => ring.some((p: any, i: number) => segmentMeetsRing(f, p, ring[(i + 1) % ring.length])) || insideRing(ring, f[0]))) wet.push(`${k}:${s}`);
} }
console.log(n, wet.length, wet.join(' '));
