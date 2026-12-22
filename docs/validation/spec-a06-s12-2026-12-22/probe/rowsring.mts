const W=`/home/user/maps-scratch/${process.argv[2]}/plat/packages/kernel`;
const TX=await import(`${W}/src/tx/index.ts`),IC=await import(`${W}/src/insert/insertChain.ts`),T=await import(`${W}/test/tx/support.ts`),IO=await import(`${W}/src/io/index.ts`),I=await import(`${W}/src/invariants/index.ts`);
const p=T.framed(); const say=(t:string)=>{const d=IO.decodeArena(IO.encodeArena(p),p.key); console.log(t,'| allProblems',T.allProblems(p).length,T.allProblems(p)[0]??'','| checkCI',I.hardProblems(I.checkCI(p)).length,'| decode',d.ok?'ok':d.detail);};
const put=(l:number,pts:number[][],role:string,e:string)=>{const r=TX.tx(p,T.spec(l,{rederivesFrom:0}),(o:any)=>IC.insertChain(o,pts.map(([x,y])=>T.pt(x,y)),[{role,entity:e}],'mandatory')); say(`L${l} ${e} ${r.ok}`);};
put(1,[[1900,400],[3200,500]],'district_bound','c:0'); put(2,[[1100,1000],[903,1223]],'district_bound','c:1'); put(3,[[1900,400],[3200,500]],'kerb','c:3');
const r=TX.tx(p,T.spec(1,{rederivesFrom:0}),(o:any)=>TX.removeEdges(o,{role:'district_bound',entity:'c:0'})); say(`remove c:0 ${r.ok}`);
