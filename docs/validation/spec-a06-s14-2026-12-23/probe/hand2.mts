// two more hand cases, for mutants the eight of hand.mts leave alive: a ring alone under a rider; a chain through a ring
const W=process.argv[2];
const TX=await import(`${W}/src/tx/index.ts`),IC=await import(`${W}/src/insert/insertChain.ts`),T=await import(`${W}/test/tx/support.ts`),IO=await import(`${W}/src/io/index.ts`),I=await import(`${W}/src/invariants/index.ts`);
const sq=(x:number,y:number,s:number):number[][]=>[[x,y],[x+s,y],[x+s,y+s],[x,y+s]];
type Put=[number,number[][],string,boolean?]; type Case=[string,Put[],string[][]];
const cases:Case[]=[
 ['ring alone',[[1,sq(1500,1500,400),'a:0',true],[3,sq(1500,1500,400),'b:0',true]],[['a:0']]],
 ['through a ring',[[3,sq(1500,1500,400),'q:0',true],[3,[[1000,1400],[2400,1900]],'a:0'],[4,[[1000,1400],[2400,1900]],'b:0']],[['a:0']]],
];
for(const [name,puts,drops] of cases){ const p=T.framed(); let said='';
 try{ const ok=puts.map(([l,pts,e,closed])=>TX.tx(p,T.spec(l,{rederivesFrom:0}),(o:any)=>IC.insertChain(o,pts.map(([x,y])=>T.pt(x,y)),[{role:'invisible',entity:e}],'mandatory',{closed:closed===true})).ok); if(ok.includes(false)) said+='a put was refused; ';
  for(const d of drops){ const r=TX.tx(p,T.spec(name==='through a ring'?3:1,{rederivesFrom:0}),(o:any)=>{ let q:any; for(const e of d){ q=TX.removeEdges(o,{role:'invisible',entity:e}); if(!q.ok) return q; } return q; }); said+=r.ok?`committed, demoted ${r.value.record.demoted.edges.length}, work ${r.value.record.work}; `:`refused ${r.code}; `; }
  const pr=T.allProblems(p); said+=pr.length?`${pr.length} problems: ${pr[0]}; `:'sound; ';
  const e=IO.encodeArena(p),z=IO.decodeArena(e,p.key); said+=z.ok?(JSON.stringify(IO.encodeArena(z.value),(k,v)=>ArrayBuffer.isView(v)?[...(v as any)]:v)===JSON.stringify(e,(k,v)=>ArrayBuffer.isView(v)?[...(v as any)]:v)?'loads, equal; ':'loads, NOT equal; '):`DOES NOT LOAD: ${z.detail}; `;
  said+='checkCI '+(I.checkCI(p,{refs:[]}).filter((x:any)=>x.class==='hard'&&!x.holds).map((x:any)=>x.name).join(',')||'nothing');
 }catch(e:any){ said+='THROWS '+e.message; }
 console.log(name.padEnd(38),said.slice(0,330)); }
