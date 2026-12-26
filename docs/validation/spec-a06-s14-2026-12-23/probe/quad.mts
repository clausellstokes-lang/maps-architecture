// n closed squares of one L1 entity side by side in ONE face, each under an L3 rider; the entity removed by one call
const W=process.argv[2]; const ns=process.argv[3].split(',').map(Number); const rider=+(process.argv[4]??3);
const TX=await import(`${W}/src/tx/index.ts`),IC=await import(`${W}/src/insert/insertChain.ts`),T=await import(`${W}/test/tx/support.ts`);
const cols=40,d=95;
for(const n of ns){ const p=T.framed(); const put=(l:number,pts:number[][],e:string,closed=true)=>TX.tx(p,T.spec(l,{rederivesFrom:0}),(o:any)=>IC.insertChain(o,pts.map(([x,y])=>T.pt(x,y)),[{role:'invisible',entity:e}],'mandatory',{closed})).ok;
 const sq=(i:number)=>{const x=100+(i%cols)*d,y=300+Math.floor(i/cols)*d; return [[x,y],[x+40,y],[x+40,y+40],[x,y+40]];}; let ok=0;
 for(let i=0;i<n;i++) if(put(1,sq(i),'a:0')) ok++; if(put(2,[[60,60],[60,200]],'mark:0',false)) ok++; for(let i=0;i<n;i++) if(put(rider,sq(i),`b:${i}`)) ok++;
 const t=performance.now(); let r:any,th=''; try{ r=TX.tx(p,T.spec(1,{rederivesFrom:0}),(o:any)=>TX.removeEdges(o,{role:'invisible',entity:'a:0'})); }catch(e:any){th=e.message.slice(0,100);} const ms=performance.now()-t;
 let pr:string[]=[]; try{ if(n<=130&&!th) pr=T.allProblems(p);}catch(e:any){pr=['check throws '+e.message];}
 console.log('n',n,'put',ok,'ok',r?.ok,r&&!r.ok?r.code+' '+r.detail:'',th,'ms',ms.toFixed(0),'work',r?.ok?r.value.record.work:'','problems',pr.length,pr[0]??''); }
