// the row on the four-step arenas: the tree's relevel.ts as it is; prints the row's problems and its cost at each commit
const W=`/home/user/maps-scratch/${process.argv[2]}/plat/packages/kernel`;
const TX=await import(`${W}/src/tx/index.ts`),IC=await import(`${W}/src/insert/index.ts`),T=await import(`${W}/test/tx/support.ts`),I=await import(`${W}/src/invariants/index.ts`);
const p=T.framed(); const put=(l:number,pts:number[][],e:string)=>TX.tx(p,T.spec(l,{rederivesFrom:0}),(o:any)=>IC.insertChain(o,pts.map(([x,y])=>T.pt(x,y)),[{role:'invisible',entity:e}],'mandatory'));
const read=()=>JSON.stringify([I.checkStageEnd(p),I.checkSave(p),I.checkCI(p)].map((z:any)=>z.filter((r:any)=>r.name==='one-record-per-face').map((r:any)=>[r.scope,r.holds,r.subjects,r.problems])));
put(1,[[1900,400],[3200,500]],'c:0');put(2,[[1100,1000],[903,1223]],'c:1');put(3,[[1900,400],[3200,500]],'c:3'); console.log('before',read());
TX.tx(p,T.spec(1,{rederivesFrom:0}),(o:any)=>TX.removeEdges(o,{role:'invisible',entity:'c:0'})); console.log('after',read());
