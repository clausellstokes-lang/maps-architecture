const W=`/home/user/maps-scratch/${process.argv[2]}/plat/packages/kernel`;
const A=await import(`${W}/src/arena/index.ts`),TX=await import(`${W}/src/tx/index.ts`),IC=await import(`${W}/src/insert/insertChain.ts`),T=await import(`${W}/test/tx/support.ts`);
const put=(p:any,l:number,pts:number[][],e:string,role='way',opts={})=>{const r=TX.tx(p,T.spec(l,{rederivesFrom:0}),(o:any)=>IC.insertChain(o,pts.map(([x,y])=>T.pt(x,y)),[{role,entity:e}],'mandatory',opts)); if(!r.ok) throw new Error(e+r.detail);};
const out=(p:any,l:number,f:(o:any)=>any)=>{try{const r=TX.tx(p,T.spec(l,{rederivesFrom:0}),f);return r.ok?`ok ${JSON.stringify(r.value.value.profiles)} promoted ${r.value.record?.promoted.length}`:`${r.code} ${r.detail}`;}catch(e:any){return 'THROW '+e.message}};
const P={knotRole:'width_knot',interp:'linear',values:[400,800]};
const mk=(prof:boolean,mid=false)=>{const p=T.framed(); const pts=mid?[[0,2000],[600,2000],[4000,2000]]:[[0,2000],[4000,2000]]; put(p,1,pts,'way:a','way',prof?{knots:[{index:0,role:'width_knot',entity:'way:a',ordinal:0},{index:pts.length-1,role:'width_knot',entity:'way:a',ordinal:1}]}:{}); put(p,2,[[1000,2000],[1000,3000]],'k:1','kerb'); return p;};
for (const prof of [false,true]) for (const mid of [false,true]) for (const [a,b] of [[1000,4000],[0,1000]]) {
  const ref={chain:{role:'way',entity:'way:a'},from:T.pt(a,2000),to:T.pt(b,2000)};
  let p=mk(prof,mid); console.log(`profile ${prof} mid ${mid} remove ${a}-${b}:`,out(p,1,(o)=>TX.removeEdges(o,ref,prof?[P]:[])), T.allProblems(p).length);
  p=mk(prof,mid); console.log(`profile ${prof} mid ${mid} rekey  ${a}-${b}:`,out(p,1,(o)=>TX.retypeEdges(o,ref,[],[],{from:'way:a',to:'way:b',profiles:prof?[{from:P}]:[]})), T.allProblems(p).length);
}
