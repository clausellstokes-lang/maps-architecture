const W=`/home/user/maps-scratch/spec-wt/plat/packages/kernel`;
const TX=await import(`${W}/src/tx/index.ts`),IC=await import(`${W}/src/insert/insertChain.ts`),T=await import(`${W}/test/tx/support.ts`),A=await import(`${W}/src/arena/index.ts`);
const p=T.framed(); const dump=(t:string)=>{console.log(t);for(let l=0;l<=4;l++) for(let f=0;f<p.slots.face[l].top;f++) if(A.isFaceLive(p,l,f)) console.log(`  L${l} f${f} parent ${p.faces[l].parent[f]} rings ${A.faceWalk(p,l,f).map((r:number[])=>r.map((h)=>`${p.vertices.x[p.halfEdges.origin[h]]},${p.vertices.y[p.halfEdges.origin[h]]}`).join(' ')).join(' | ')}`);};
const put=(l:number,pts:number[][],e:string,role='invisible')=>TX.tx(p,T.spec(l,{rederivesFrom:0}),(o:any)=>IC.insertChain(o,pts.map(([x,y])=>T.pt(x,y)),[{role,entity:e}],'mandatory'));
put(1,[[1900,400],[3200,500]],'c:0');put(2,[[1100,1000],[903,1223]],'c:1');put(3,[[1900,400],[3200,500]],'c:3');dump('before');
const r=TX.tx(p,T.spec(1,{rederivesFrom:0}),(o:any)=>TX.removeEdges(o,{role:'invisible',entity:'c:0'}));dump('after '+r.ok); console.log(T.allProblems(p));
