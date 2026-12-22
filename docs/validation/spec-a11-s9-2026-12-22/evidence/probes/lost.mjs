import { kernelAt, facesOf } from '../probe-s9/lib.mjs';
const [f,...ds]=process.argv.slice(2);const F=[...facesOf([f])];
for(const d of ds){const K=await kernelAt(process.cwd()+'/packages/kernel/src/'+d);let l=0;const ids=[];for(const x of F){const v=K.skeleton(x.rings,'spine').value;if(v.kind!=='skeleton'){l++;ids.push(x.id);}}console.log(d,'faces',F.length,'lost',l,ids.slice(0,6).join(' '));}
