// own: overlay union of the three triangles; true area by a sampling-free method: exact rung + a 1 cm scanline count of nonzero winding
const T=process.env.TREE+'/plat/packages/kernel/src/'; const W:any=await import(T+'arr/winding.ts'); const K:any=await import(T+'index.ts');
import { readFileSync } from 'node:fs'; const R=JSON.parse(readFileSync(process.argv[2],'utf8'));
const area=(rs:any)=>rs.reduce((s:number,r:any)=>{let a=0;for(let i=0;i<r.length;i++){const p=r[i],q=r[(i+1)%r.length];a+=p.x*q.y-q.x*p.y;}return s+a/2;},0);
let A=0; const ys=R.flat().map((p:any)=>p.y); for(let y=Math.min(...ys);y<Math.max(...ys);y++){const h=y+.5;const xs:any[]=[];for(const r of R)for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length];if((a.y<h)!==(b.y<h))xs.push([a.x+(h-a.y)*(b.x-a.x)/(b.y-a.y),a.y<h?1:-1]);}xs.sort((a,b)=>a[0]-b[0]);let w=0;for(let i=0;i<xs.length;i++){if(w!==0)A+=xs[i][0]-xs[i-1][0];w+=xs[i][1];}}
console.log('scanline true area',A.toFixed(0)); const keep=(w:any)=>w[0]!==0;
for(const m of [undefined,'overlay','exact']){const r=W.overlayRegion([R],keep,m);console.log(m??'default',r.ok,r.ok?area(r.value):r.code+' '+r.detail,r.ok?JSON.stringify(r.value.map((q:any)=>area([q]))):'');}
