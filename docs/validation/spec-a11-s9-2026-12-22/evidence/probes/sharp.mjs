import { kernelAt, facesOf } from './lib.mjs'; const K = await kernelAt(process.env.KDIR);
for (const f of facesOf(process.argv.slice(2))) { const p = K.prepareRings(f.rings, 'spine'); if (!p.ok) console.log(f.id, p.refusal, JSON.stringify(p.at)); }
