import { kernelAt, SRC, facesOf } from './lib.mjs';
const A = await kernelAt(SRC); for (const f of facesOf([process.argv[2]])) if (A.skeleton(f.rings, 'spine').value.kind === 'skeleton') console.log('head validates', f.id, f.rings[0].length);
