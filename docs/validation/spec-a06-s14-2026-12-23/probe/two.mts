// two separate chains taken out by two calls of one batch, each under its own finer chain, with a level between that has a record of its own
const W=process.argv[2];
const TX=await import(`${W}/src/tx/index.ts`),IC=await import(`${W}/src/insert/insertChain.ts`),T=await import(`${W}/test/tx/support.ts`);
for (const how of ['two calls','two batches','one call']) {
  const p=T.framed(); const put=(l:number,pts:number[][],e:string)=>TX.tx(p,T.spec(l,{rederivesFrom:0}),(o:any)=>IC.insertChain(o,pts.map(([x,y])=>T.pt(x,y)),[{role:'invisible',entity:e}],'mandatory'));
  const same=how==='one call'; const A=same?'a:0':'a:0',B=same?'a:0':'a:1';
  const R=[put(1,[[1900,400],[3200,500]],A),put(1,[[1900,2400],[3200,2500]],B),put(2,[[1100,1000],[903,1223]],'mark:0'),put(3,[[1900,400],[3200,500]],'b:0'),put(3,[[1900,2400],[3200,2500]],'b:1')].map((r:any)=>r.ok);
  const rm=(o:any,e:string)=>TX.removeEdges(o,{role:'invisible',entity:e}); let out:any='';
  try {
    if(how==='two calls') out=TX.tx(p,T.spec(1,{rederivesFrom:0}),(o:any)=>{const q=rm(o,A); return q.ok?rm(o,B):q;}).ok;
    else if(how==='two batches') out=[A,B].map((e)=>TX.tx(p,T.spec(1,{rederivesFrom:0}),(o:any)=>rm(o,e)).ok).join();
    else out=TX.tx(p,T.spec(1,{rederivesFrom:0}),(o:any)=>rm(o,A)).ok;
  } catch(e:any){ out='THROWS '+e.message; }
  let pr:string[]=[]; try { pr=String(out).startsWith("THROWS")?[]:T.allProblems(p); } catch(e:any){ pr=["the check itself throws: "+e.message]; }
  console.log(process.argv[2],how,R.join(),'->',out,'problems',pr.length,pr.slice(0,3).join(' | ').slice(0,260));
}
