// prof2 <tree> <N> <seed>: every sample inside every edge that keeps its profile, before and after a stretch removal, a rekey to a fresh entity, a join, a join that closes a ring, a shared stretch
const [tree,N,SEED]=[process.argv[2],+process.argv[3],+process.argv[4]]; const W=`/home/user/maps-scratch/${tree}/plat/packages/kernel`;
const TX=await import(`${W}/src/tx/index.ts`),IC=await import(`${W}/src/insert/insertChain.ts`),T=await import(`${W}/test/tx/support.ts`),PF=await import(`${W}/src/tx/profile.ts`),IO=await import(`${W}/src/io/index.ts`),A=await import(`${W}/src/arena/index.ts`); const {rng}=await import(`${W}/test/arena/support.ts`);
const st:any={}; const show:any={}; const Q={rederivesFrom:0};
const isP=(o:any)=>o!==null&&typeof o==='object'&&'values' in o;
const samp=(p:any,e:string,prof:any)=>{const out=new Map<string,number>(); const ls=PF.routeLines(p,{role:'way',entity:e},p.key); const kl=isP(prof)?PF.knotLines(p,prof,e,ls):null; const X=p.vertices.x,Y=p.vertices.y; ls.forEach((l:any,i:number)=>{const n=l.vertices.length; for(let k=0;k<(l.closed?n:n-1);k++){const a=l.vertices[k],b=l.vertices[(k+1)%n]; const pa=l.pos[k],pb=k+1<n?l.pos[k+1]:l.length; const ka=`${X[a]},${Y[a]}`,kb=`${X[b]},${Y[b]}`; for(const f of [.25,.75]){const s=pa*(1-f)+pb*f; const key=ka<kb?`${ka}>${kb}@${f}`:`${kb}>${ka}@${1-f}`; if(kl&&kl[i].knots.length===0){out.set(key,NaN);continue;} out.set(key,kl?PF.cutKnot(kl[i],s):prof);}}}); return out;};
const chain=(p:any,e:string,pts:number[][],closed:boolean,kn:number[][])=>{const x=TX.tx(p,T.spec(1,Q),(o:any)=>IC.insertChain(o,pts.map(([a,b])=>T.pt(a,b)),[{role:'way',entity:e}],'mandatory',{closed,knots:kn.map(([index],ordinal)=>({index,role:'width_knot',entity:e,ordinal}))})); return x.ok;};
const mode=process.env.DBL==='1';
for(let s=0;s<N;s++){ const r=rng(SEED*1000003+s),int=(a:number,b:number)=>a+Math.floor(r()*(b-a+1)); const p=T.framed();
 const interp=r()<.5?'step':'linear'; const op=['cut','fresh','join','close','ringcut','share'][int(0,5)];
 // a base polyline: points on a jittered convex ring so any arc is simple
 const m=int(6,9); const ring=Array.from({length:m},(_,i)=>{const a=2*Math.PI*(i+r()*.5)/m,R=int(900,1700);return [Math.round(2000+R*Math.cos(a)),Math.round(2000+R*Math.sin(a))];});
 const knots=(k:number)=>{let q=[...Array(k).keys()].filter(()=>r()<.5); if(!q.length)q=[int(0,k-1)]; const out:number[][]=[]; for(const i of q){out.push([i,int(1,9)*100]); if(mode&&r()<.4) out.push([i,int(1,9)*100]);} return out;};
 const profOf=(kn:number[][])=>({knotRole:'width_knot',interp,values:kn.map((q)=>q[1])});
 let Apts:number[][],Bpts:number[][]=[],closed=false; const rev=r()<.5,rev2=r()<.5;
 if(op==='ringcut'){Apts=ring;closed=true;} else if(op==='close'){const c=int(1,m-2);Apts=ring.slice(0,c+1);Bpts=[...ring.slice(c),ring[0]];} else if(op==='join'){const c=int(1,m-3);Apts=ring.slice(0,c+1);Bpts=ring.slice(c,m-0);} else if(op==='share'){const a=int(2,m-2),b=int(0,a-1);Apts=ring.slice(0,a+1);Bpts=ring.slice(b,m-0);} else Apts=ring.slice(0,m-1);
 if(rev)Apts=[...Apts].reverse(); if(rev2)Bpts=[...Bpts].reverse();
 const canon=(pts:number[][],cl:boolean)=>{const q=T.framed(); if(!chain(q,'w:z',pts,cl,[])) return null; const ls=PF.routeLines(q,{role:'way',entity:'w:z'},q.key); const vs=ls[0].vertices.map((v:number)=>[q.vertices.x[v],q.vertices.y[v]]); return vs.length===pts.length?vs:null;};
 {const a=canon(Apts,closed),b=Bpts.length?canon(Bpts,false):[]; if(!a||!b) continue; Apts=a;Bpts=b;}
 const kA=knots(Apts.length),kB=Bpts.length?knots(Bpts.length):[]; if(!chain(p,'w:a',Apts,closed,kA)) continue; if(Bpts.length&&!chain(p,'w:b',Bpts,false,kB)) continue;
 const Pa=profOf(kA),Pb=profOf(kB); let before:any,beforeB:any; try{before=samp(p,'w:a',Pa); beforeB=Bpts.length?samp(p,'w:b',Pb):new Map();}catch(e:any){const k='setup '+e.message.slice(0,60);st[k]=(st[k]??0)+1;continue;}
 const key=`${op}/${interp}`; const z=st[key]??={n:0,bad:0,thr:0,ref:0}; let res:any; const V=PF.routeLines(p,{role:'way',entity:'w:a'},p.key)[0].vertices.map((v:number)=>T.pt(p.vertices.x[v],p.vertices.y[v])); const i0=int(0,V.length-2),i1=int(i0+1,V.length-1);
 try{ const stretch={chain:{role:'way',entity:'w:a'},from:V[i0],to:V[i1]}; let f:(o:any)=>any;
  if(op==='cut'||(op==='ringcut'&&r()<.5)) {f=(o)=>TX.removeEdges(o,stretch,[Pa]);res='rm';} else if(op==='fresh'||op==='ringcut'){f=(o)=>TX.retypeEdges(o,stretch,[],[],{from:'w:a',to:'w:c',profiles:[{from:Pa}]});res='fr';} else {f=(o)=>TX.retypeEdges(o,{role:'way',entity:'w:a'},[],[],{from:'w:a',to:'w:b',profiles:[{from:Pa,to:Pb}]});res='jo';}
  const x=TX.tx(p,T.spec(1,Q),f); if(!x.ok){z.ref++;st['r '+x.code]=(st['r '+x.code]??0)+1;continue;} z.n++; const pr=x.value.value.profiles[0]; const after=new Map<string,number>(); const add=(e:string,o:any)=>{if(o===undefined)return;for(const [k,v] of samp(p,e,o)) after.set(k,v);};
  if(res==='rm') add('w:a',pr.value); else if(res==='fr'){add('w:a',pr.from);add('w:c',pr.to);} else add('w:b',pr.to);
  const want=new Map([...before,...beforeB]); const d=[...after].filter(([k,v])=>want.has(k)&&!(Math.abs(v-(want.get(k) as number))<1e-6)); const pb=T.allProblems(p); let l='';const y=IO.decodeArena(IO.encodeArena(p),p.key);if(!y.ok)l=y.detail; if(pb.length||l) st.arena=(st.arena??0)+1;
  if(d.length){z.bad++; (show[key]??=[]).length<1&&show[key].push(JSON.stringify({s,Apts,kA:kA.map(String),Bpts,kB:kB.map(String),V:res==='jo'?undefined:V,i0,i1,res,pr,d:d.slice(0,2).map(([k,v])=>[k,want.get(k),v])}));} }
 catch(e:any){z.thr++;const k='T '+key+' '+e.message.replace(/-?\d+/g,'#').slice(0,110);st[k]=(st[k]??0)+1;} }
console.log(tree,JSON.stringify(st)); if(process.env.EX) for(const k in show) console.log(k,show[k][0].slice(0,900));
