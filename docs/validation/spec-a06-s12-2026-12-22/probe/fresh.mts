const W=`/home/user/maps-scratch/q194/plat/packages/kernel`;
const TX=await import(`${W}/src/tx/index.ts`),IC=await import(`${W}/src/insert/insertChain.ts`),T=await import(`${W}/test/tx/support.ts`);
const put=(p:any,l:number,pts:number[][],e:string,role='way',opts={})=>{const r=TX.tx(p,T.spec(l,{rederivesFrom:0}),(o:any)=>IC.insertChain(o,pts.map(([x,y])=>T.pt(x,y)),[{role,entity:e}],'mandatory',opts)); if(!r.ok) throw new Error(e+r.detail);};
for (const [a,b,k0,k1] of [[1000,4000,0,1000],[0,1000,1000,4000]]) { const p=T.framed(); put(p,1,[[0,2000],[4000,2000]],'way:a'); put(p,2,[[1000,2000],[1000,3000]],'k:1','kerb');
 const r=TX.tx(p,T.spec(1,{rederivesFrom:0}),(o:any)=>TX.removeEdges(o,{chain:{role:'way',entity:'way:a'},from:T.pt(a,2000),to:T.pt(b,2000)})); console.log(r.ok, r.ok&&JSON.stringify(r.warnings));
 const q=T.framed(); put(q,1,[[k0,2000],[k1,2000]],'way:a'); put(q,2,[[1000,2000],[1000,3000]],'k:1','kerb'); const A=T.contentPrint(p).split('\n'),B=T.contentPrint(q).split('\n'); console.log('equal',A.join()===B.join(), A.filter((x:string)=>!B.includes(x)).slice(0,4), B.filter((x:string)=>!A.includes(x)).slice(0,4)); }
// a cut vertex off the line (rounded): the sample before and after
const p=T.framed(); const P={knotRole:'width_knot',interp:'linear',values:[400,800]}; put(p,1,[[0,2000],[4000,2301]],'way:a','way',{knots:[0,1].map((i)=>({index:i,role:'width_knot',entity:'way:a',ordinal:i}))}); put(p,2,[[1000,2075],[1000,3200]],'k:1','kerb');
const r=TX.tx(p,T.spec(1,{rederivesFrom:0}),(o:any)=>TX.removeEdges(o,{chain:{role:'way',entity:'way:a'},from:T.pt(1000,2075),to:T.pt(4000,2301)},[P])); console.log(r.ok?JSON.stringify(r.value.value.profiles):r.detail);
