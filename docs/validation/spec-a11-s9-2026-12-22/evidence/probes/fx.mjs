import { kernelAt, SRC, facesOf } from './lib.mjs'; import { independent, sameApartFromUse } from '../docs/build/checks/M0-a-11-s6-evidence/band-lib.mjs';
const K = await kernelAt(process.env.KDIR), H = await kernelAt(SRC); let bad = 0, n = 0;
for (const f of facesOf([process.argv[2]])) { n += 1; const v = ['roof', 'spine', 'regions'].map((u) => [H.skeleton(f.rings, u).value, K.skeleton(f.rings, u).value]); const [r, s, g] = v.map((x) => x[1]);
  const why = []; if (s.kind !== 'skeleton' || g.kind !== 'skeleton') why.push('lost'); else { if (!sameApartFromUse(s, g)) why.push('uses differ'); const i = independent(s); if (i) why.push(i); }
  if (r.kind !== 'skeleton' && r.cause.code !== 'contract') why.push('roof lost'); if (v[1][0].kind === 'skeleton') why.push('head validates'); if (why.length) { bad += 1; console.log(f.id, why.join('; ')); } }
console.log(process.argv[2].split('/').pop(), n, 'faces; with a remark', bad);
