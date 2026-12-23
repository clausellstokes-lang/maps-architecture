const W=`/home/user/maps-scratch/${process.argv[2]}/plat/packages/kernel`;
const TX=await import(`${W}/src/tx/index.ts`),IC=await import(`${W}/src/insert/insertChain.ts`),T=await import(`${W}/test/tx/support.ts`);
const put=(p:any,l:number,pts:number[][],e:string,role='invisible')=>{const r=TX.tx(p,T.spec(l,{rederivesFrom:0}),(o:any)=>IC.insertChain(o,pts.map(([x,y])=>T.pt(x,y)),[{role,entity:e}],'mandatory')); if(!r.ok) throw new Error(e+r.detail);};
const rk=(p:any,l:number,from:string,to:string,role='invisible')=>{try{const r=TX.tx(p,T.spec(l,{rederivesFrom:0}),(o:any)=>TX.retypeEdges(o,{role,entity:from},[],[],{from,to}));return r.ok?`ok, problems ${T.allProblems(p).length}`:`${r.code} ${r.detail}`;}catch(e:any){return 'THROW '+e.message}};
let p=T.framed(); put(p,2,[[500,2000],[3000,2000]],'c:1'); put(p,2,[[1500,2000],[3500,2000]],'c:2'); console.log('J1 same level, sharing 1500-3000:',rk(p,2,'c:1','c:2'));
p=T.framed(); put(p,2,[[500,2000],[1500,2000]],'c:1'); put(p,2,[[1500,2000],[3500,2000]],'c:2'); console.log('J2 same level, end to end:',rk(p,2,'c:1','c:2'));
p=T.framed(); put(p,1,[[500,2000],[1500,2000]],'c:1'); put(p,2,[[2500,2000],[3500,2000]],'c:2'); console.log('J3 L1 onto an L2 chain apart:',rk(p,1,'c:1','c:2'));
p=T.framed(); put(p,1,[[500,2000],[1500,2000]],'c:1'); put(p,2,[[1500,2000],[3500,2000]],'c:2'); console.log('J4 L1 onto an L2 chain, end to end:',rk(p,1,'c:1','c:2'));
