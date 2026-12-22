// g3 <tree> <N> <seed>: closed/open chains, several chains per entity, nested islands, touching rings, removals, stretches, rekeys, clearFiner, mergeFaces, setOwner, retype strip+add
const [tree,N,SEED]=[process.argv[2],+process.argv[3],+process.argv[4]]; const from0=+(process.argv[5]??0);
const W=`/home/user/maps-scratch/${tree}/plat/packages/kernel`;
const TX=await import(`${W}/src/tx/index.ts`),IC=await import(`${W}/src/insert/insertChain.ts`),T=await import(`${W}/test/tx/support.ts`),IO=await import(`${W}/src/io/index.ts`),A=await import(`${W}/src/arena/index.ts`),FM=await import(`${W}/src/faces/merge.ts`),INV=await import(`${W}/src/invariants/index.ts`); const {rng}=await import(`${W}/test/arena/support.ts`);
const st:any={commits:0,demoting:0,demoteIsl:0,bad:0,ownerDiff:0,rowDisagree:0,ops:{},demBy:{},refused:{},kinds:{},thr:{},seeds:[]};
const inc=(o:any,k:string)=>o[k]=(o[k]??0)+1;
for(let s=from0;s<from0+N;s++){ const r=rng(SEED*1000003+s),int=(a:number,b:number)=>a+Math.floor(r()*(b-a+1)); const p=T.framed(); let live:any[]=[]; let n=0,bad=false; const trace:string[]=[];
 const maxL=int(2,4); const Q={rederivesFrom:0};
 for(let i=int(8,18);i>0&&!bad;i--){ let f:(o:any)=>any,l=1,done=()=>{}; let kind=''; const u=r();
  const c=live.length?live[int(0,live.length-1)]:null;
  if(c&&live.length>2&&u<.27){kind='remove'; l=c.l; f=(o)=>TX.removeEdges(o,{role:'invisible',entity:c.e}); done=()=>{live=live.filter((q)=>q.e!==c.e);};}
  else if(c&&live.length>2&&u<.33){kind='remove2'; const d=live.find((q)=>q.l===c.l&&q.e!==c.e); l=c.l; f=(o)=>{const x=TX.removeEdges(o,{role:'invisible',entity:c.e}); if(!x.ok||!d) return x; return TX.removeEdges(o,{role:'invisible',entity:d.e});}; done=()=>{live=live.filter((q)=>q.e!==c.e&&q.e!==d?.e);};}
  else if(c&&live.length>2&&u<.39){kind='rekey'; l=c.l; const d=live.find((q)=>q.l===c.l&&q.e!==c.e); const fresh=r()<.5||!d; const to=fresh?`c:${n++}`:d.e; f=(o)=>TX.retypeEdges(o,{role:'invisible',entity:c.e},[],[],{from:c.e,to}); done=()=>{for(const q of live) if(q.e===c.e) q.e=to;};}
  else if(c&&live.length>2&&u<.46&&c.l<4){kind='retypeDown'; const nl=int(c.l,4),to=`c:${n++}`; l=c.l; // strip at c.l under a finer row added first
   const pre=TX.tx(p,T.spec(nl,Q),(o:any)=>TX.retypeEdges(o,{role:'invisible',entity:c.e},[{role:'plot_line',entity:to}],[])); if(!pre.ok){inc(st.refused,'pre '+pre.code);continue;} trace.push(`ride ${to} L${nl} on ${c.e}`); f=(o)=>TX.removeEdges(o,{role:'invisible',entity:c.e}); done=()=>{live=live.filter((q)=>q.e!==c.e);};}
  else if(u<.52){kind='clear'; l=int(1,3); const fs:number[]=[]; for(let g=0;g<p.slots.face[l].top;g++) if(A.isFaceLive(p,l,g)&&p.faces[l].owner[g]>=0) fs.push(g); if(!fs.length) continue; const g=fs[int(0,fs.length-1)]; f=(o)=>TX.clearFiner(o,{owner:A.idOf(p,p.faces[l].owner[g]),level:l},l); }
  else if(u<.60){kind='own'; l=int(1,4); const fs:number[]=[]; for(let g=0;g<p.slots.face[l].top;g++) if(A.isFaceLive(p,l,g)) fs.push(g); if(!fs.length) continue; const g=fs[int(0,fs.length-1)]; const e=`block:${n++}`; f=(o)=>TX.setOwner(o,[g],e);}
  else if(u<.67){kind='merge'; l=int(1,3); const fs:number[]=[]; for(let g=0;g<p.slots.face[l].top;g++) if(A.isFaceLive(p,l,g)) fs.push(g); if(fs.length<2) continue; const a=fs[int(0,fs.length-1)]; const nb=fs.filter((g)=>g!==a); const b=nb[int(0,nb.length-1)]; f=(o)=>FM.mergeFaces(o,a,b);}
  else {kind='insert'; l=int(1,maxL); const reuse=r()<.3?live.find((q)=>q.l===l):undefined; const e=reuse?reuse.e:`c:${n++}`; let pts:number[][],closed=false; const v=r();
   const b=c&&c.pts?c:null;
   if(b&&v<.35){pts=b.pts;closed=b.closed; if(r()<.3&&pts.length>2){pts=pts.slice(0,pts.length-1);closed=false;} if(l<b.l&&r()<.7) l=Math.max(b.l,l);}
   else if(b&&b.closed&&v<.6){ // nested island: a shrunken copy
    const cx=b.pts.reduce((q:number,w:number[])=>q+w[0],0)/b.pts.length,cy=b.pts.reduce((q:number,w:number[])=>q+w[1],0)/b.pts.length,k=.35+r()*.3; pts=b.pts.map(([x,y]:number[])=>[Math.round(cx+(x-cx)*k),Math.round(cy+(y-cy)*k)]); closed=r()<.75; if(!closed) pts=pts.slice(0,2);}
   else if(b&&v<.75){ // touching ring/chain at a vertex
    const [x,y]=b.pts[int(0,b.pts.length-1)]; closed=r()<.6; const sx=r()<.5?1:-1,sy=r()<.5?1:-1; pts=[[x,y],[x+sx*int(80,500),y+sy*int(0,60)],[x+sx*int(60,300),y+sy*int(150,600)]]; if(pts.some((q)=>q[0]<60||q[1]<60||q[0]>3940||q[1]>3940)) continue; if(!closed&&r()<.5) pts=pts.slice(0,2);}
   else {const x=int(100,2500),y=int(100,2500),z=int(200,1400); closed=r()<.6; pts=closed?[[x,y],[x+z,y+int(-20,40)],[x+z+int(-40,40),y+z],[x+int(-20,20),y+z+int(-40,40)]]:[[x,y],[x+int(80,500),y+int(-90,300)],...(r()<.4?[[x+int(200,600),y+int(300,500)]]:[])];}
   const l1=l; const role=l>=2&&r()<.5?'plot_line':'invisible'; f=(o)=>IC.insertChain(o,pts.map(([a,b])=>T.pt(a,b)),[{role:'invisible',entity:e}],'mandatory',{closed}); done=()=>live.push({e,l:l1,pts,closed}); trace.push(`put L${l} ${e} ${closed?'ring':'open'} ${JSON.stringify(pts)}`); }
  if(kind!=='insert') trace.push(`${kind} L${l} ${c?.e??''}`);
  try{ const x=TX.tx(p,T.spec(l,Q),f!); if(!x.ok){inc(st.refused,kind+' '+x.code); if(x.code==='E_INVARIANT') inc(st.refused,x.detail.replace(/-?\d+/g,'#').slice(0,60)); trace.push('  refused '+x.code);continue;} done(); st.commits++; inc(st.ops,kind); const rec=x.value.record; if((rec?.demoted.edges.length??0)>0){st.demoting++;inc(st.demBy,kind);
    for(const fd of rec.faces) for(const g of fd.created){const L=fd.level; if(L>0&&A.isFaceLive(p,L,g)&&kind!=='insert'){const q=p.faces[L].parent[g]; if(p.faces[L].owner[g]!==p.faces[L-1].owner[q]) st.ownerDiff++;}}}
   const q=T.allProblems(p); const two=q.some((z:string)=>z.startsWith('two L')); const rr=INV.checkStageEnd(p).find((z:any)=>z.name==='one-record-per-face'); if(rr&&rr.holds===two) st.rowDisagree++;
   let d=''; if(!q.length){const by=IO.encodeArena(p);const z=IO.decodeArena(by,p.key); if(!z.ok) d='decode '+z.detail; else {const b2=IO.encodeArena(z.value.plat??z.value); if(JSON.stringify(b2)!==JSON.stringify(by)) d='bytes differ';}}
   if(!q.length&&!d){const h=INV.hardProblems(INV.checkCI(p)).filter((z:string)=>!/role-consistency|min-edge/.test(z)); if(h.length) d='CI '+h[0];}
   if(q.length||d){st.bad++;bad=true;if(st.seeds.length<8)st.seeds.push(s+kind);inc(st.kinds,(q[0]??d).replace(/-?\d+/g,'#').slice(0,110)); if(process.env.SHOW===String(s)) console.log(trace.join('\n'),'\n',q,d);} }
  catch(e:any){inc(st.thr,kind+' '+e.message.replace(/-?\d+/g,'#').slice(0,110));bad=true; if(st.seeds.length<8) st.seeds.push(s+'T'+kind); if(process.env.SHOW===String(s)) console.log(trace.join('\n'),'\n',e.stack);} } }
console.log(tree,JSON.stringify(st,null,0));
