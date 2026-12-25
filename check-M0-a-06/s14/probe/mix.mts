// check/M0-a-06-close-s14 P3: charge and time on shapes the tests do not pin.
// mix.mts <kernel> <two|nest|nest2> <n,n,...>
const W=process.argv[2]; const kind=process.argv[3]; const ns=process.argv[4].split(',').map(Number);
const TX=await import(`${W}/src/tx/index.ts`),IC=await import(`${W}/src/insert/insertChain.ts`),T=await import(`${W}/test/tx/support.ts`),I=await import(`${W}/src/invariants/index.ts`),IO=await import(`${W}/src/io/index.ts`);
const js=(e:any)=>JSON.stringify(e,(k,v)=>ArrayBuffer.isView(v)?[...(v as any)]:v);
const cols=40,d=95;
for(const n of ns){ const p=T.framed(); let ok=0,no=0; const put=(l:number,pts:number[][],e:string,closed=true)=>{ const r=TX.tx(p,T.spec(l,{rederivesFrom:0}),(o:any)=>IC.insertChain(o,pts.map(([x,y])=>T.pt(x,y)),[{role:'invisible',entity:e}],'mandatory',{closed})); if(r.ok) ok++; else no++; return r.ok; };
 if(kind==='two'){ const sq=(i:number)=>{const x=100+(i%cols)*d,y=300+Math.floor(i/cols)*d; return [[x,y],[x+40,y],[x+40,y+40],[x,y+40]];};
  for(let i=0;i<n;i++) put(1,sq(i),'a:0'); put(2,[[60,60],[60,200]],'mark:0',false); for(let i=0;i<n;i++) put(i%2?3:2,sq(i),`b:${i}`); }
 else { // n concentric squares of one L1 entity, an L3 rider on each (nest2: riders alternate L2/L3), a short L2 chain in the innermost and one outside
  const c=2000; const sq=(i:number)=>{ const r=40+40*i; return [[c-r,c-r],[c+r,c-r],[c+r,c+r],[c-r,c+r]]; };
  for(let i=0;i<n;i++) put(1,sq(i),'a:0'); put(2,[[c-20,c],[c+20,c+1]],'mark:0',false); put(2,[[60,60],[60,200]],'mark:1',false);
  for(let i=0;i<n;i++) put(kind==='nest2'?(i%2?3:2):3,sq(i),`b:${i}`); }
 const t=performance.now(); let r:any,th=''; try{ r=TX.tx(p,T.spec(1,{rederivesFrom:0}),(o:any)=>TX.removeEdges(o,{role:'invisible',entity:'a:0'})); }catch(e:any){th=e.message.slice(0,120);} const ms=performance.now()-t;
 let pr:string[]=[]; try{ if(n<=130&&!th) pr=T.allProblems(p);}catch(e:any){pr=['check throws '+e.message];}
 let row='',rms=0,refms=0,load='';
 if(!th){ const t1=performance.now(); const ci=I.checkSave(p,{refs:[]}); const all=performance.now()-t1; row=ci.map((x:any)=>`${x.name}:${x.holds?'holds':'FAILS '+x.problems[0]}`).join(' '); rms=all;
  const e=IO.encodeArena(p); const z=IO.decodeArena(e,p.key); load=!z.ok?'NO LOAD '+z.detail:(js(IO.encodeArena(z.value))===js(e)?'loads equal':'BYTES DIFFER'); }
 console.log(kind,'n',n,'put',ok,'refused',no,'rm',r?.ok,r&&!r.ok?r.code+' '+r.detail:'',th,'ms',ms.toFixed(0),'work',r?.ok?r.value.record.work:'','demoted',r?.ok?r.value.record.demoted.edges.length:'','problems',pr.length,pr[0]??'','| save rows',row,`(${rms.toFixed(0)} ms)`,load); }
