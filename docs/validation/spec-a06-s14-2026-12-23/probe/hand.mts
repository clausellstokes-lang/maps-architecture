// the hand cases: the four steps, the same with a closed chain, H1 and H2 (nested squares), two chains of one entity, two entities by two calls of one batch
const W=process.argv[2];
const TX=await import(`${W}/src/tx/index.ts`),IC=await import(`${W}/src/insert/insertChain.ts`),T=await import(`${W}/test/tx/support.ts`),IO=await import(`${W}/src/io/index.ts`),I=await import(`${W}/src/invariants/index.ts`);
const sq=(x:number,y:number,s:number):number[][]=>[[x,y],[x+s,y],[x+s,y+s],[x,y+s]];
type Put=[number,number[][],string,boolean?]; type Case=[string,Put[],string[][]];
const cases:Case[]=[
 ['four steps',[[1,[[1900,400],[3200,500]],'a:0'],[2,[[1100,1000],[903,1223]],'m:0'],[3,[[1900,400],[3200,500]],'b:0']],[['a:0']]],
 ['four steps, closed',[[1,sq(1900,400,500),'a:0',true],[2,[[1100,1000],[903,1223]],'m:0'],[3,sq(1900,400,500),'b:0',true]],[['a:0']]],
 ['H1',[[1,sq(1500,1500,400),'c:0',true],[2,sq(1000,1000,1500),'big:0',true],[3,sq(1000,1000,1500),'b:0',true],[3,[[1200,1100],[1300,1100]],'b:1']],[['big:0']]],
 ['H2',[[1,sq(1000,1000,1500),'big:0',true],[1,sq(1500,1500,400),'small:0',true],[3,sq(1000,1000,1500),'b:0',true],[3,sq(1500,1500,400),'b:2',true],[3,[[1200,1100],[1300,1100]],'b:1']],[['big:0','small:0']]],
 ['H2, one level apart',[[1,sq(1000,1000,1500),'big:0',true],[1,sq(1500,1500,400),'small:0',true],[2,sq(1000,1000,1500),'b:0',true],[2,sq(1500,1500,400),'b:2',true],[2,[[1200,1100],[1300,1100]],'b:1']],[['big:0','small:0']]],
 ['two chains of one entity',[[1,[[1900,400],[3200,500]],'a:0'],[1,[[1900,2400],[3200,2500]],'a:0'],[2,[[1100,1000],[903,1223]],'m:0'],[3,[[1900,400],[3200,500]],'b:0'],[3,[[1900,2400],[3200,2500]],'b:1']],[['a:0']]],
 ['two entities, two calls of one batch',[[1,[[1900,400],[3200,500]],'a:0'],[1,[[1900,2400],[3200,2500]],'a:1'],[2,[[1100,1000],[903,1223]],'m:0'],[3,[[1900,400],[3200,500]],'b:0'],[3,[[1900,2400],[3200,2500]],'b:1']],[['a:0','a:1']]],
 ['riders at two levels',[[1,[[1900,400],[3200,500]],'a:0'],[1,[[1900,2400],[3200,2500]],'a:0'],[2,[[1100,1000],[903,1223]],'m:0'],[3,[[1900,400],[3200,500]],'b:0'],[4,[[1900,2400],[3200,2500]],'b:1']],[['a:0']]],
];
for(const [name,puts,drops] of cases){ const p=T.framed(); let said='';
 try{ const ok=puts.map(([l,pts,e,closed])=>TX.tx(p,T.spec(l,{rederivesFrom:0}),(o:any)=>IC.insertChain(o,pts.map(([x,y])=>T.pt(x,y)),[{role:'invisible',entity:e}],'mandatory',{closed:closed===true})).ok); if(ok.includes(false)) said+='a put was refused; ';
  for(const d of drops){ const r=TX.tx(p,T.spec(1,{rederivesFrom:0}),(o:any)=>{ let q:any; for(const e of d){ q=TX.removeEdges(o,{role:'invisible',entity:e}); if(!q.ok) return q; } return q; }); said+=r.ok?`committed, demoted ${r.value.record.demoted.edges.length}, work ${r.value.record.work}; `:`refused ${r.code}; `; }
  const pr=T.allProblems(p); said+=pr.length?`${pr.length} problems: ${pr[0]}; `:'sound; ';
  const e=IO.encodeArena(p),z=IO.decodeArena(e,p.key); said+=z.ok?(JSON.stringify(IO.encodeArena(z.value),(k,v)=>ArrayBuffer.isView(v)?[...(v as any)]:v)===JSON.stringify(e,(k,v)=>ArrayBuffer.isView(v)?[...(v as any)]:v)?'loads, equal; ':'loads, NOT equal; '):`DOES NOT LOAD: ${z.detail}; `;
  said+='checkCI '+(I.checkCI(p,{refs:[]}).filter((x:any)=>x.class==='hard'&&!x.holds).map((x:any)=>x.name).join(',')||'nothing');
 }catch(e:any){ said+='THROWS '+e.message; }
 console.log(name.padEnd(38),said.slice(0,330)); }
