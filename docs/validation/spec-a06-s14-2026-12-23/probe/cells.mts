// n squares of L2 side by side, an L1 chain of one entity inside each under an L3 rider, all L1 chains taken out by one call: every demoted side lies in a record of its own
const W=process.argv[2]; const ns=process.argv[3].split(',').map(Number);
const TX=await import(`${W}/src/tx/index.ts`),IC=await import(`${W}/src/insert/insertChain.ts`),T=await import(`${W}/test/tx/support.ts`);
const cols=12, d=300;
for (const n of ns) {
  const p=T.framed(); const put=(l:number,pts:number[][],e:string)=>TX.tx(p,T.spec(l,{rederivesFrom:0}),(o:any)=>IC.insertChain(o,pts.map(([x,y])=>T.pt(x,y)),[{role:'invisible',entity:e}],'mandatory'));
  const at=(i:number)=>[200+(i%cols)*d,300+Math.floor(i/cols)*d]; let ok=0;
  for(let i=0;i<n;i++){const [x,y]=at(i); if(put(1,[[x+60,y+100],[x+160,y+110]],'a:0').ok) ok++;}
  for(let i=0;i<n;i++){const [x,y]=at(i); if(put(2,[[x,y],[x+220,y],[x+220,y+220],[x,y+220],[x,y]],`sq:${i}`).ok) ok++;}
  for(let i=0;i<n;i++){const [x,y]=at(i); if(put(3,[[x+60,y+100],[x+160,y+110]],`b:${i}`).ok) ok++;}
  const t=performance.now(); let r:any, thrown='';
  try { r=TX.tx(p,T.spec(1,{rederivesFrom:0}),(o:any)=>TX.removeEdges(o,{role:'invisible',entity:'a:0'})); } catch(e:any){ thrown=e.message.slice(0,140); }
  const ms=performance.now()-t; let pr:string[]=[]; try { pr=thrown?[]:T.allProblems(p); } catch(e:any){ pr=['the check itself throws: '+e.message]; }
  console.log(process.argv[2],'n',n,'put',ok,'ok',r?.ok,r&&!r.ok?JSON.stringify(r).slice(0,160):'',thrown,'ms',ms.toFixed(1),'work',r?.ok?JSON.stringify(r.value?.record?.work??null):'','problems',pr.length,(pr[0]??'').slice(0,100));
}
