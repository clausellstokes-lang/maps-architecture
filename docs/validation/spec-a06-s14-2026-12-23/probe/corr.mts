// planted damage: holes added, moved between records or dropped in the sound arenas of gen.mts; which row of the suite names them: corr.mts <kernel package> <sequences>
const W=process.argv[2],N=+process.argv[3]; process.argv[5]='lib'; 
const G=await import('./gen.mts'); const T=await import(`${W}/test/tx/support.ts`),TX=await import(`${W}/src/tx/index.ts`),IC=await import(`${W}/src/insert/insertChain.ts`),A=await import(`${W}/src/arena/index.ts`),I=await import(`${W}/src/invariants/index.ts`),X=await import(`${W}/src/index/index.ts`); const {rng}=await import(`${W}/test/arena/support.ts`);
const F5=await import(`${W}/test/insert/step3-5/support.ts`);
const tally:any={}; const ex:any={};
for(let s=0;s<N;s++){ const seq=G.make(s); const p=T.framed(); let ok=true; for(const st of seq.slice(0,Math.floor(seq.length*.7))){ if(st.end!=='commit') continue; try{ TX.tx(p,T.spec(st.l,{rederivesFrom:0}),(o:any)=>{let q:any={ok:true,value:0,warnings:[]}; for(const op of st.ops){ if(op.k!=='ins'&&op.k!=='rm') continue; const x=op.k==='ins'?IC.insertChain(o,op.pts.map(([a,b])=>T.pt(a,b)),[{role:'invisible',entity:op.e}],'mandatory',{closed:op.closed}):TX.removeEdges(o,{role:'invisible',entity:op.e}); if(x.ok) q=x;} return q;}); }catch{ok=false;break;} }
 if(!ok||F5.faceProblems(p).length) continue; const r=rng(s+5);
 const recs:[number,number][]=[]; for(let l=1;l<5;l++) for(let f=0;f<p.slots.face[l].top;f++) if(A.isFaceLive(p,l,f)) recs.push([l,f]); if(!recs.length) continue;
 const holeRecs=recs.filter(([l,f])=>A.faceHoles(p,l,f).length>0);
 const cyc=(l:number)=>{ const seen=new Set<number>(),out:number[][]=[]; for(let h=0;h<2*p.slots.pair.top;h++){ if(!A.isHalfEdgeLive(p,h)||p.halfEdges.level[h>>1]>l||seen.has(h)) continue; const c=A.walkRing(p,l,h); c.forEach((g:number)=>seen.add(g)); out.push(c);} return out; };
 for(const kind of ['extra hole','moved hole','dropped hole','dup','outer to hole']){ const pick=(a:any[])=>a[Math.floor(r()*a.length)]; const undo:(()=>void)[]=[]; const put=(l:number,f:number,hs:number[])=>{ const was=[...A.faceHoles(p,l,f)]; A.setFaceHoles(p,l,f,hs); undo.push(()=>A.setFaceHoles(p,l,f,was)); };
  let l=0,f=0;
  if(kind==='extra hole'){ [l,f]=pick(recs); const mine=new Set(A.faceWalk(p,l,f).flat()); const listed=new Set<number>(); for(const [m,g] of recs) if(m===l) for(const h of A.faceWalk(p,m,g).flat()) listed.add(h); const c=cyc(l).filter(c=>!listed.has(c[0])&&c.every(h=>p.halfEdges.level[h>>1]<l)).filter(c=>{let a=0;for(let i=0;i<c.length;i++){const u=p.halfEdges.origin[c[i]],v=p.halfEdges.origin[c[(i+1)%c.length]];a+=p.vertices.x[u]*p.vertices.y[v]-p.vertices.x[v]*p.vertices.y[u];}return a<=0;}); /* the arena's outside too */ const c2=c.filter(c=>!c.some(h=>p.vertices.x[p.halfEdges.origin[h]]===0&&p.vertices.y[p.halfEdges.origin[h]]===0)); if(!c2.length) continue; put(l,f,[...A.faceHoles(p,l,f),pick(c2)[0]]); }
  else if(kind==='moved hole'){ if(!holeRecs.length) continue; const [a,b]=pick(holeRecs); l=a; const hs=[...A.faceHoles(p,l,b)]; const o=recs.filter(([m,g])=>m===l&&g!==b); if(!o.length) continue; f=pick(o)[1]; const i=Math.floor(r()*hs.length); const h=hs[i]; if(A.walkRing(p,l,h).some((g:number)=>p.halfEdges.level[g>>1]===l)&&r()<.5) {} put(l,b,hs.filter((_,j)=>j!==i)); put(l,f,[...A.faceHoles(p,l,f),h]); }
  else if(kind==='dropped hole'){ if(!holeRecs.length) continue; [l,f]=pick(holeRecs); put(l,f,[...A.faceHoles(p,l,f)].slice(1)); }
  else continue;
  const help=F5.faceProblems(p); const ci=I.checkCI(p,{refs:[]}).filter((x:any)=>x.class==='hard'&&!x.holds).map((x:any)=>x.name); const row=ci.includes('face-records'); const k=`${kind}: helper ${help.length?'faults':'holds'}, row ${row?'faults':'holds'}, others ${ci.filter((x:string)=>x!=='face-records').join(',')||'none'}`; tally[k]=(tally[k]??0)+1; ex[k]??=[s,l,f,help[0]];
  for(const u of undo.reverse()) u();
 } }
console.log(tally); console.log(ex);
