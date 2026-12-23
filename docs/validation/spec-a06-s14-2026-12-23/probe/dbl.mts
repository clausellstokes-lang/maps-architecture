// one missing hole of coarser edges, and how often the row names it: dbl.mts <kernel package>
const W=process.argv[2]; const TX=await import(`${W}/src/tx/index.ts`),IC=await import(`${W}/src/insert/insertChain.ts`),T=await import(`${W}/test/tx/support.ts`),I=await import(`${W}/src/invariants/index.ts`),A=await import(`${W}/src/arena/index.ts`);
const p=T.framed(); const put=(l:number,pts:number[][],e:string,closed=true)=>TX.tx(p,T.spec(l,{rederivesFrom:0}),(o:any)=>IC.insertChain(o,pts.map(([x,y])=>T.pt(x,y)),[{role:'invisible',entity:e}],'mandatory',{closed})).ok;
console.log(put(1,[[1500,1500],[1900,1500],[1900,1900],[1500,1900]],'a:0'),put(2,[[300,300],[600,300]],'m:0',false));
const row=()=>I.checkCI(p,{refs:[]}).filter((x:any)=>!x.holds&&x.class==='hard').map((x:any)=>[x.name,x.problems]); console.log(JSON.stringify(row()));
for(let f=0;f<p.slots.face[2].top;f++) if(A.isFaceLive(p,2,f)){ console.log('L2 record holes',A.faceHoles(p,2,f).length); const hs=[...A.faceHoles(p,2,f)]; A.setFaceHoles(p,2,f,hs.filter((h:number)=>p.halfEdges.level[h>>1]===2)); } console.log(JSON.stringify(row(),null,1));
