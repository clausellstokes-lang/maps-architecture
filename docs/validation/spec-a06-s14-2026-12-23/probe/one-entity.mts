const W=process.argv[2]; const ns=process.argv[3].split(',').map(Number);
const TX=await import(`${W}/src/tx/index.ts`),IC=await import(`${W}/src/insert/insertChain.ts`),T=await import(`${W}/test/tx/support.ts`);
const cols=26, dx=130, dy=60;
for (const n of ns) {
  const p=T.framed(); const put=(l:number,pts:number[][],e:string)=>TX.tx(p,T.spec(l,{rederivesFrom:0}),(o:any)=>IC.insertChain(o,pts.map(([x,y])=>T.pt(x,y)),[{role:'invisible',entity:e}],'mandatory'));
  const at=(i:number)=>[200+(i%cols)*dx,300+Math.floor(i/cols)*dy]; let ok=0;
  for(let i=0;i<n;i++){const [x,y]=at(i); if(put(1,[[x,y],[x+60,y+6]],'a:0').ok) ok++;}
  put(2,[[60,60],[60,200]],'mark:0');
  for(let i=0;i<n;i++){const [x,y]=at(i); if(put(3,[[x,y],[x+60,y+6]],`b:${i}`).ok) ok++;}
  const t=performance.now(); let r:any, thrown='';
  try { r=TX.tx(p,T.spec(1,{rederivesFrom:0}),(o:any)=>TX.removeEdges(o,{role:'invisible',entity:'a:0'})); } catch(e:any){ thrown=e.message.slice(0,140); }
  const ms=performance.now()-t; const pr=thrown?[]:T.allProblems(p);
  console.log(process.argv[2],'n',n,'chains',ok,'ok',r?.ok,thrown,'ms',ms.toFixed(1),'work',r?.ok?JSON.stringify(r.value?.record?.work??null):'','problems',pr.length,(pr[0]??'').slice(0,60));
}
