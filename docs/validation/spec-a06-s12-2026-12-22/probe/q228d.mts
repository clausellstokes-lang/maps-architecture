const W=`/home/user/maps-scratch/p3e/plat/packages/kernel`;
const TX=await import(`${W}/src/tx/index.ts`),IC=await import(`${W}/src/insert/insertChain.ts`),T=await import(`${W}/test/tx/support.ts`),A=await import(`${W}/src/arena/index.ts`); const {rng}=await import(`${W}/test/arena/support.ts`);
const put=(p:any,pts:number[][],e:string)=>TX.tx(p,T.spec(2,{rederivesFrom:0}),(o:any)=>IC.insertChain(o,pts.map(([x,y])=>T.pt(x,y)),[{role:'invisible',entity:e}],'mandatory')).ok;
const h: Record<string,number>={}; let shown=0;
for(let s=0;s<1600;s++){ const r=rng(1000003+s),int=(a:number,b:number)=>a+Math.floor(r()*(b-a+1));
 const L=[[200,int(600,3400)],[3800,int(600,3400)]]; const k=int(3,6); const at:number[][]=[]; for(let i=0;i<k;i++){const x=int(350,3650); if(at.some((q)=>Math.abs(q[0]-x)<120)){i--;continue;} at.push([x,L[0][1]+(L[1][1]-L[0][1])*(x-200)/3600]);}
 const roads=at.map(([x,y])=>{const up=r()<.5; return [[x+int(-90,90),up?3950:50],[x,Math.round(y)]];});
 const p=T.framed(); if(!put(p,L,'A')) continue; let okk=true; for(let i=0;i<k;i++) okk=okk&&put(p,roads[i],`x:${i}`); if(!okk) continue;
 const d=(x:number,y:number)=>Math.abs((L[1][0]-L[0][0])*(y-L[0][1])-(L[1][1]-L[0][1])*(x-L[0][0]))/Math.hypot(L[1][0]-L[0][0],L[1][1]-L[0][1]);
 for(let i=0;i<k;i++){ const seq:number[][]=[]; for(let v=0;v<p.slots.vertex.top;v++) if(A.isVertexLive(p,v)&&A.outgoing(p,v).some((g:number)=>A.rowsOn(p,'edge',g).some((q:number)=>A.idOf(p,p.roles.entity[q])==='A'))) seq.push([p.vertices.x[v],p.vertices.y[v],p.vertices.flags[v]]);
  const c=TX.tx(p,T.spec(2,{rederivesFrom:0}),(o:any)=>TX.removeEdges(o,{role:'invisible',entity:`x:${i}`}));
  for(const v of (c.value.record?.unflagged??[])) if(A.isVertexLive(p,v)&&A.outgoing(p,v).length===2){ const x=p.vertices.x[v],y=p.vertices.y[v]; const D=d(x,y); const b=D<=.71?'end-to-end within':D<=1.42?'<=2x':'>2x'; h[b]=(h[b]??0)+1; if(shown++<3) console.log(s,i,[x,y],D.toFixed(3),seq.sort((a,b)=>a[0]-b[0]).map((q)=>`${q[0]}:${d(q[0],q[1]).toFixed(2)}/f${q[2]}`).join(' ')); } } }
console.log(process.env.Q228,h);
