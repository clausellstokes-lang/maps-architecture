// random histories (rings, chains, stretches, joins, clears, re-owns; batches committed, refused and undone), judged after every batch: gen.mts <kernel package> <sequences> [first seed] [run]
import { createHash } from 'node:crypto';
const W=process.argv[2], N=+process.argv[3], S0=+(process.argv[4]??0), MODE=process.argv[5]??'run';
const TX=await import(`${W}/src/tx/index.ts`),IC=await import(`${W}/src/insert/insertChain.ts`),T=await import(`${W}/test/tx/support.ts`),IO=await import(`${W}/src/io/index.ts`),I=await import(`${W}/src/invariants/index.ts`),A=await import(`${W}/src/arena/index.ts`);
const {rng}=await import(`${W}/test/arena/support.ts`);
const js=(e:any)=>JSON.stringify(e,(k,v)=>ArrayBuffer.isView(v)?[...(v as any)]:v);
type Op={k:'ins',e:string,pts:number[][],closed:boolean}|{k:'rm',e:string}|{k:'str',e:string,a:number[],b:number[]}|{k:'add',e:string,to:string}|{k:'unadd',e:string}|{k:'clear',l:number};
type Step={l:number,ops:Op[],end:'commit'|'refuse'|'undo'};
export type Seq=Step[];
const has=I.checkCI(T.framed(),{refs:[]}).some((x:any)=>x.name==='face-records');
function stale(p:any):string[]{ const out:string[]=[]; for(let l=1;l<5;l++) for(let f=0;f<p.slots.face[l].top;f++){ if(!A.isFaceLive(p,l,f)) continue; if(A.faceWalk(p,l,f).some((r:any)=>r.some((h:number)=>p.halfEdges.level[h>>1]===l))) continue; let c=false; if(l<4) for(let g=0;g<p.slots.face[l+1].top;g++) if(A.isFaceLive(p,l+1,g)&&p.faces[l+1].parent[g]===f) c=true; if(!c) out.push(`stale L${l} record`);} return out; }
export function check(p:any):{h:string[],ci:string[]}{ const h=[...T.allProblems(p)]; let ci:string[]=[]; try{ ci=I.checkCI(p,{refs:[]}).filter((x:any)=>x.class==='hard'&&!x.holds).map((x:any)=>`${x.name}: ${x.problems[0]}`);}catch(e:any){ci=['checkCI throws '+e.message];}
 try{ const e=IO.encodeArena(p); HH.update(js(e)); const z=IO.decodeArena(e,p.key); if(!z.ok) h.push('no load: '+z.detail); else if(js(IO.encodeArena(z.value))!==js(e)) h.push('bytes differ'); }catch(e:any){h.push('encode throws '+e.message);} h.push(...stale(p)); return {h,ci}; }
const HH=createHash('sha256');
const stats:any={seqs:0,commits:0,demoting:0,mostDem:0,batchesRm2:0,refused:{},undone:0,bad:0,mism:{},ops:{},kinds:{},thr:{},seeds:[],reDem:0,l:{},holesMost:0};
const run=(p:any,o:any,op:any):any=>{ switch(op.k){
  case 'ins': return IC.insertChain(o,op.pts.map(([x,y])=>T.pt(x,y)),[{role:'invisible',entity:op.e}],'mandatory',{closed:op.closed});
  case 'rm': return TX.removeEdges(o,{role:'invisible',entity:op.e});
  case 'str': return TX.removeEdges(o,{chain:{role:'invisible',entity:op.e},from:{x:op.a[0],y:op.a[1]},to:{x:op.b[0],y:op.b[1]}});
  case 'add': return TX.retypeEdges(o,{role:'invisible',entity:op.e},[{role:'field_bound',entity:op.to}],[]);
  case 'unadd': return TX.removeEdges(o,{role:'field_bound',entity:op.e});
  case 'own': { const fs=[]; for(let f=0;f<p.slots.face[op.l].top;f++) if(A.isFaceLive(p,op.l,f)) fs.push(f); return fs.length?TX.setOwner(o,[fs[op.i%fs.length]],op.e):{ok:true,value:0,warnings:[]}; }
  case 'untype': return TX.retypeEdges(o,op.a?{chain:{role:'invisible',entity:op.e},from:{x:op.a[0],y:op.a[1]},to:{x:op.b[0],y:op.b[1]}}:{role:'invisible',entity:op.e},op.l?[{role:'field_bound',entity:op.to}]:[],['invisible']);
  case 'rekey': return TX.retypeEdges(o,op.a?{chain:{role:'invisible',entity:op.e},from:{x:op.a[0],y:op.a[1]},to:{x:op.b[0],y:op.b[1]}}:{role:'invisible',entity:op.e},[],[],{from:op.e,to:op.to});
  case 'clear': return TX.clearFiner(o,{owner:op.e,level:op.fl},op.l);
 }};
export function play(seq:Seq,st:any=null):string{ const p=T.framed(); const dem=new Map<string,number>();
 for(let i=0;i<seq.length;i++){ const s=seq[i]; const pre=s.end!=='commit'?T.state(p):''; let okOps=0;
  try{ const sp=s.end==='undo'?TX.takeSavepoint(p):null;
   const r=TX.tx(p,T.spec(s.l,{rederivesFrom:0}),(o:any)=>{ let q:any={ok:true,value:0,warnings:[]}; for(const op of s.ops){ const x=run(p,o,op); if(st){const kk=op.k+(x.ok?'':' '+x.code); st.ops[kk]=(st.ops[kk]??0)+1;} if(x.ok) {okOps++; q=x;} } if(s.end==='refuse') return {ok:false,code:'E_KEPT',detail:'mine'}; return q; });
   if(s.end==='refuse'&&r.ok) return `step ${i}: refused batch committed`;
   if(!r.ok){ if(st) st.refused[r.code]=(st.refused[r.code]??0)+1; if(s.end==='refuse'&&T.state(p)!==pre) return `step ${i}: refused batch left a change`; continue; }
   if(sp){ TX.restoreSavepoint(sp); if(T.state(p)!==pre) return `step ${i}: undo differs`; if(st) st.undone++; continue; }
   if(st){ st.commits++; const d=r.value.record?.demoted.edges.length??0; if(d){ st.demoting++; st.mostDem=Math.max(st.mostDem,d); if(s.ops.filter(o=>o.k!=='ins'&&o.k!=='add').length>1) st.batchesRm2++; } }
  }catch(e:any){ if(/already carries/.test(e.message)) return ''; return `step ${i}: THROWS ${e.message}`; }
  let c; try{ c=check(p);}catch(e:any){ return `step ${i}: check throws ${e.message}`; }
  if(st&&has){ const a=T.faceProblems?0:0; const fh=c.h.some(x=>/view face|holes are not|no face of the level/.test(x)), fc=c.ci.some(x=>x.startsWith('face-records')); if(fh!==fc) st.mism[`${fh?'helper':'row'} alone: ${(fh?c.h:c.ci)[0]}`.replace(/\d+/g,'#')]=(st.mism[`${fh?'helper':'row'} alone: ${(fh?c.h:c.ci)[0]}`.replace(/\d+/g,'#')]??0)+1; }
  if(c.h.length||c.ci.length) return `step ${i}: ${[...c.h,...c.ci].slice(0,3).join(' | ')}`; }
 return ''; }
function mix(seq:any,s:number):any{ const r=rng(77+s),int=(a:number,b:number)=>a+Math.floor(r()*(b-a+1)); const out:any[]=[]; let own=0; const chains:any[]=[]; for(const st of seq){ const st2={...st,ops:st.ops.map((o:any)=>o.k==='rm'&&r()<.4?(r()<.7?{k:'untype',e:o.e,l:r()<.3?1:0,to:`u:${int(0,3)}`}:{k:'rekey',e:o.e,to:`k:${int(0,2)}`}):o.k==='str'&&r()<.6?{...o,k:r()<.6?'untype':'rekey',l:0,to:`k:${int(0,2)}`}:o)}; out.push(st2);
  if(out.length>5&&r()<.25){ const fl=int(1,2),e=`own:${own++}`; out.push({l:fl,ops:[{k:'own',l:fl,i:int(0,40),e}],end:'commit'}); if(r()<.8) out.push({l:fl,ops:[{k:'clear',e,fl,l:r()<.7?fl:Math.min(3,fl+1)},...(r()<.3?st2.ops:[])],end:r()<.1?'refuse':'commit'}); } } return out; }
export function make(s:number):Seq{ const r=rng(991*1000003+s),int=(a:number,b:number)=>a+Math.floor(r()*(b-a+1)); const M=int(4,7),D=Math.floor(3200/(M-1)); const jit=r()<.5?0:30;
 const P:number[][][]=[]; for(let i=0;i<M;i++){P.push([]);for(let j=0;j<M;j++)P[i].push([400+i*D+int(-jit,jit),400+j*D+int(-jit,jit)]);}
 const live:{e:string,l:number,pts:number[][],closed:boolean,f?:boolean}[]=[]; const seq:Seq=[]; let n=0; const gone:any[]=[];
 const shape=():{pts:number[][],closed:boolean}=>{ const k=r(); if(k<.35){ let a=int(0,M-2),b=int(0,M-2),c=int(a+1,M-1),d=int(b+1,M-1); const q:number[][]=[]; for(let i=a;i<c;i++)q.push(P[i][b]); for(let j=b;j<d;j++)q.push(P[c][j]); for(let i=c;i>a;i--)q.push(P[i][d]); for(let j=d;j>b;j--)q.push(P[a][j]); return {pts:q,closed:true}; }
  if(k<.6){ let i=int(0,M-1),j=int(0,M-1); const q=[P[i][j]],seen=new Set([i*9+j]); for(let t=int(1,6);t>0;t--){ const [di,dj]=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1]][int(0,5)]; const a=i+di,b=j+dj; if(a<0||b<0||a>=M||b>=M||seen.has(a*9+b)) continue; seen.add(a*9+b); i=a;j=b;q.push(P[a][b]); } if(q.length>1) return {pts:q,closed:false}; }
  const i=int(0,M-2),j=int(0,M-2); const cx=P[i][j][0]+D/2|0,cy=P[i][j][1]+D/2|0; const ox=int(-1,1)*Math.floor(D/6),oy=int(-1,1)*Math.floor(D/6); const R=int(1,3)*Math.floor(D/8)-10; if(k<.9) return {pts:r()<.5?[[cx+ox-R/2|0,cy+oy-R/2|0],[cx+ox+R/2|0,cy+oy-R/2|0],[cx+ox+R/2|0,cy+oy+R/2|0],[cx+ox-R/2|0,cy+oy+R/2|0]]:[[cx-R,cy-R],[cx+R,cy-R],[cx+R,cy+R],[cx-R,cy+R]],closed:true};
  if(k<.95) return {pts:[[0,P[0][j][1]],P[0][j],P[1][j]],closed:false};
  return {pts:[[cx-40,cy],[cx+40,cy+int(0,20)]],closed:false}; };
 const steps=int(12,34); const ents=int(2,5);
 for(let t=0;t<steps;t++){ const rmP=live.length>3?(t>steps*.55?.6:.25):0; const ops:Op[]=[]; let l:number;
  if(r()<rmP){ const m=r()<.4?int(2,4):1; const pick=[...live].sort(()=>r()-.5); const es=[...new Set(pick.map(x=>x.e+(x.f?'#':'')))].slice(0,m); l=4; for(const e of es){ const sh=live.filter(x=>x.e+(x.f?'#':'')===e); l=Math.min(l,...sh.map(x=>x.l)); const c=sh[0]; const z=r(); if(z<.15&&!c.f&&sh.length===1&&c.pts.length>2){ const a=int(0,c.pts.length-2),b=int(a+1,c.pts.length-1); if(!(c.closed&&a===0&&b===c.pts.length-1)) {ops.push({k:'str',e:c.e,a:c.pts[a],b:c.pts[b]}); continue;} } ops.push(c.f?{k:'unadd',e:c.e}:{k:'rm',e:c.e}); for(const x of sh){ gone.push(x); live.splice(live.indexOf(x),1);} }
   if(r()<.15){ const x=shape(); const e=`c:${n++}`; ops.push({k:'ins',e,...x}); live.push({e,l,...x}); }
  } else { l=Math.min(4,Math.max(1,r()<.7?1+Math.floor(3.6*t/steps+r()*1.2):int(1,4))); for(let q=r()<.3?int(2,3):1;q>0;q--){ const z=r();
    if(z<.4&&live.length){ const b=live[int(0,live.length-1)]; if(b.l<4){ if(l<b.l) l=b.l; if(l===b.l&&r()<.8) l=b.l+1; if(r()<.3&&!b.f){ const to=`f:${r()<.5?int(0,ents):n++}`; ops.push({k:'add',e:b.e,to}); live.push({...b,e:to,l,f:true}); continue; } let pts=b.pts,closed=b.closed; if(r()<.4&&pts.length>2){ const a=int(0,pts.length-2); pts=pts.slice(a,int(a+2,pts.length)); closed=false; } const e=r()<.25?`x:${l}:${int(0,ents)}`:`c:${n++}`; ops.push({k:'ins',e,pts,closed}); live.push({e,l,pts,closed}); continue; } }
    if(z<.5&&gone.length){ const g=gone[int(0,gone.length-1)]; if(!g.f&&!live.some(x=>x.e===g.e)){ if(!ops.length) l=g.l; ops.push({k:'ins',e:g.e,pts:g.pts,closed:g.closed}); live.push({...g,l}); continue; } }
    const x=shape(); const e=r()<.4?`x:${l}:${int(0,ents)}`:`c:${n++}`; ops.push({k:'ins',e,...x}); live.push({e,l,...x}); } }
  const z=r(); const end=z<.05?'refuse':z<.1?'undo':'commit'; seq.push({l,ops,end}); if(end!=='commit'&&r()<.7) seq.push({l,ops,end:'commit'}); }
 return process.env.WR?mix(seq,s):seq; }
if(MODE==='run'){ const t0=Date.now(); for(let s=S0;s<S0+N;s++){ stats.seqs++; const q=play(make(s),stats); if(q){ stats.bad++; const k=q.replace(/^step \d+: /,'').replace(/-?\d+/g,'#').slice(0,90); stats.kinds[k]=(stats.kinds[k]??0)+1; if(stats.seeds.length<12) stats.seeds.push(s);} if((s-S0)%100===99) console.log(s+1,((Date.now()-t0)/1000).toFixed(0)+'s','bad',stats.bad,'dem',stats.demoting,'commits',stats.commits); }
 console.log(W,JSON.stringify(stats),'digest',HH.digest('hex').slice(0,24)); }
if(MODE==='cut'){ let q=make(S0); let why=play(q); console.log('start',q.length,why); const key=(w:string)=>w.replace(/^step \d+: /,'').replace(/-?\d+/g,'#').slice(0,30); const K=key(why); let ch=true; while(ch&&why){ ch=false; for(let i=q.length-1;i>=0;i--){ let c=q.filter((_,j)=>j!==i); if(key(play(c))===K){q=c;ch=true;continue;} for(let o=q[i].ops.length-1;o>=0&&q[i].ops.length>1;o--){ c=q.map((s,j)=>j===i?{...s,ops:s.ops.filter((_,u)=>u!==o)}:s); if(key(play(c))===K){q=c;ch=true;} } } } console.log(play(q)); for(const s of q) console.log(JSON.stringify(s)); }
