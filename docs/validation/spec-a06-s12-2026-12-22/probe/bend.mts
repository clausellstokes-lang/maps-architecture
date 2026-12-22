// usage: bend.mts <tree> <N> <seed> — attracted bends: C splits A at v; e's SEGMENT passes v at 1 – 26 cm; strangers beside e's straight line; A, C removed in either order
const [tree,N,SEED]=[process.argv[2],+process.argv[3],+process.argv[4]]; const W=`/home/user/maps-scratch/${tree}/plat/packages/kernel`;
const TX=await import(`${W}/src/tx/index.ts`),IC=await import(`${W}/src/insert/insertChain.ts`),T=await import(`${W}/test/tx/support.ts`),A=await import(`${W}/src/arena/index.ts`),I=await import(`${W}/src/invariants/index.ts`); const {rng}=await import(`${W}/test/arena/support.ts`);
const st:any={seqs:0,bent:0,bentDissolved:0,maxMove:0,moves:{},refused:{},throws:{},invalid:0,vStays:0,freshEqual:0,freshOf:0}; const show:string[]=[]; const bump=(o:any,k:string)=>{o[k]=(o[k]??0)+1;};
for(let s=0;s<N;s++){ const r=rng(SEED*1000003+s),int=(a:number,b:number)=>a+Math.floor(r()*(b-a+1));
 const p=T.framed(); const tr:string[]=[];
 const put=(q:any,pts:number[][],e:string,cls='mandatory')=>{ const x=TX.tx(q,T.spec(2,{rederivesFrom:0}),(o:any)=>IC.insertChain(o,pts.map(([a,b])=>T.pt(a,b)),[{role:'invisible',entity:e}],cls)); if(q===p) tr.push(`put ${e} ${JSON.stringify(pts)} ${x.ok}`); return x.ok; };
 const x0=int(1500,2500), AL=[[200,2000],[3800,2000+int(-300,300)]]; const ya=AL[0][1]+(AL[1][1]-AL[0][1])*(x0-200)/3600; const V=[x0,Math.round(ya)];
 if(!put(p,AL,'A')) continue; const up=r()<.5; if(!put(p,[[x0+int(-60,60),up?3500:500],V],'C')) continue;
 const v=T.vertexAtPoint(p,V[0],V[1]); let vv=v; if(v<0){ for(let i=0;i<p.slots.vertex.top;i++) if(A.isVertexLive(p,i)&&Math.hypot(p.vertices.x[i]-V[0],p.vertices.y[i]-V[1])<2) vv=i; } if(vv<0) continue; const vx=p.vertices.x[vv],vy=p.vertices.y[vv];
 const d=int(1,26)*(r()<.5?-1:1), th=r()*Math.PI, ux=Math.cos(th),uy=Math.sin(th), L1=int(80,900),L2=int(80,900); const cx=vx-uy*d,cy=vy+ux*d; const E=[[Math.round(cx-ux*L1),Math.round(cy-uy*L1)],[Math.round(cx+ux*L2),Math.round(cy+uy*L2)]];
 const strangers:number[][][]=[]; for(let i=int(1,3);i>0;i--){ const t=int(-60,60), side=-Math.sign(d)*-1, off=int(26,60)*side; const sx=cx+ux*t-uy*(off-0),sy=cy+uy*t+ux*(off-0); const far=int(100,500); strangers.push([[Math.round(sx),Math.round(sy)],[Math.round(sx-uy*side*far+int(-40,40)),Math.round(sy+ux*side*far+int(-40,40))]]); }
 const first=r()<.5; if(first) strangers.forEach((q,i)=>put(p,q,`s:${i}`)); if(!put(p,E,'e')) continue; if(!first) strangers.forEach((q,i)=>put(p,q,`s:${i}`));
 st.seqs++; const eAt=()=>{ if(!A.isVertexLive(p,vv)||p.vertices.x[vv]!==vx) return 0; return A.outgoing(p,vv).filter((h:number)=>A.rowsOn(p,'edge',h).some((q:number)=>A.idOf(p,p.roles.entity[q])==='e')).length; };
 const row=()=>A.isVertexLive(p,vv)&&A.rowsOn(p,'vertex',vv).length>0;
 const bent=eAt()===2&&T.allProblems(p).length===0; if(bent) st.bent++; else continue;
 // distance of v from the segment between e's neighbours of v
 const nb=A.outgoing(p,vv).filter((h:number)=>A.rowsOn(p,'edge',h).some((q:number)=>A.idOf(p,p.roles.entity[q])==='e')).map((h:number)=>p.halfEdges.origin[h^1]); const [n1,n2]=nb.map((q:number)=>[p.vertices.x[q],p.vertices.y[q]]);
 const dist=Math.abs((n2[0]-n1[0])*(vy-n1[1])-(n2[1]-n1[1])*(vx-n1[0]))/Math.hypot(n2[0]-n1[0],n2[1]-n1[1]);
 let bad=false; for(const e of r()<.5?['A','C']:['C','A']){ try{ const x=TX.tx(p,T.spec(2,{rederivesFrom:0}),(o:any)=>TX.removeEdges(o,{role:'invisible',entity:e})); tr.push(`drop ${e} ${x.ok?'ok':x.code+' '+x.detail}`); if(!x.ok){ (st.seeds??=[]).push(s); bump(st.refused,x.detail.replace(/-?\d+/g,'#').slice(0,110)); bad=true; if(show.length<2) show.push(`seed ${s} v ${vx},${vy} dist ${dist.toFixed(2)}\n  `+tr.join('\n  ')); break; } }catch(q:any){ bump(st.throws,q.message.replace(/-?\d+/g,'#').slice(0,110)); bad=true; break; } if(T.allProblems(p).length||I.hardProblems(I.checkCI(p)).length){ st.invalid++; bad=true; if(show.length<3) show.push(`INVALID seed ${s} ${T.allProblems(p)[0]} dist ${dist.toFixed(2)}\n  `+tr.join('\n  ')); break; } }
 if(bad) continue; if(A.isVertexLive(p,vv)&&p.vertices.x[vv]===vx) st.vStays++; else { st.bentDissolved++; st.maxMove=Math.max(st.maxMove,dist); bump(st.moves,dist<=.71?'<=0.71':dist<=1.42?'<=1.42':dist<=5?'<=5':dist<=15?'<=15':'>15'); }
}
console.log(tree,process.env.Q228??'off',JSON.stringify(st),'guard',(globalThis as any).__guard??0); for(const x of show) console.log(x);
