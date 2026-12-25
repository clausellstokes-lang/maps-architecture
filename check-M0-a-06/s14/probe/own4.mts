// check/M0-a-06-close-s14's own generator (not gen.mts's or multi.mts's shapes): levels 0..4, rings on a shared lattice
// (shared edges, corners that touch: pinch vertices), spurs hung on rings and on the frame, islands in cells, 1-3 deep
// riders, several entities by one batch, re-insertions; judged after every commit by allProblems, checkCI's hard rows and
// encode/decode/encode. One line a seed: `<seed> ok <commits> <demoting> <sha of every committed arena's bytes>` or `<seed> BAD step i: why`.
// own.mts <kernel package> <sequences> <first seed> [maxLevel0=1]
import { createHash } from 'node:crypto';
const W=process.argv[2], N=+process.argv[3], S0=+(process.argv[4]??0), L0=+(process.argv[5]??1);
const TX=await import(`${W}/src/tx/index.ts`),IC=await import(`${W}/src/insert/insertChain.ts`),T=await import(`${W}/test/tx/support.ts`),IO=await import(`${W}/src/io/index.ts`),I=await import(`${W}/src/invariants/index.ts`);
const {rng}=await import(`${W}/test/arena/support.ts`);
const js=(e:any)=>JSON.stringify(e,(k,v)=>ArrayBuffer.isView(v)?[...(v as any)]:v);
const tot:any={seqs:0,commits:0,demoting:0,most:0,bad:0,refused:{},kinds:{},dem0:0,multi:0};
for(let s=S0;s<S0+N;s++){ tot.seqs++; const r=rng(4242*1000003+s),int=(a:number,b:number)=>a+Math.floor(r()*(b-a+1)); const p=T.framed(); const H=createHash('sha256');
 const G=int(5,9), D=Math.floor(3200/(G-1)); const P=(i:number,j:number):number[]=>[400+i*D,400+j*D];
 let commits=0,demoting=0,bad='';
 const judge=():string=>{ const q=T.allProblems(p); if(q.length) return q[0]; if(process.env.STRICT){ const st=stale(); if(st) return st; } let ci:string[]; try{ ci=I.checkCI(p,{refs:[]}).filter((x:any)=>x.class==='hard'&&!x.holds).map((x:any)=>`${x.name}: ${x.problems[0]}`);}catch(e:any){ return 'checkCI throws '+e.message; } if(ci.length) return 'row alone: '+ci[0]; const e=IO.encodeArena(p); const t=js(e); H.update(t); const z=IO.decodeArena(e,p.key); if(!z.ok) return 'no load: '+z.detail; if(js(IO.encodeArena(z.value))!==t) return 'bytes differ'; return ''; };
 const go=(step:number,l:number,f:(o:any)=>any,rm=0):boolean=>{ if(bad) return false; try{ const x=TX.tx(p,T.spec(l,{rederivesFrom:0}),f); if(!x.ok){ tot.refused[x.code]=(tot.refused[x.code]??0)+1; return false; } commits++; tot.commits++; const d=x.value.record?.demoted.edges.length??0; if(d>0){ demoting++; tot.demoting++; tot.most=Math.max(tot.most,d); if(l===0) tot.dem0++; if(rm>1) tot.multi++; } if(process.env.TRACE){ const eb=js(IO.encodeArena(p)); console.log(`  step ${step} L${l} dem ${d} work ${JSON.stringify(x.value.work??x.value.record?.work??null)} sha ${createHash('sha256').update(eb).digest('hex').slice(0,12)}`); if(process.env.DUMP&&+process.env.DUMP===step) console.log(dump()); } const why=judge(); if(why) bad=`step ${step} (L${l}, demoted ${d}): ${why}`; return true; }catch(e:any){ bad=`step ${step} (L${l}): THROWS ${e.message}`; return false; } };
 const A=await import(`${W}/src/arena/index.ts`);
 const dump=():string=>{ const o:string[]=[]; const X=p.vertices.x,Y=p.vertices.y,O=p.halfEdges.origin; const pts=(ring:number[])=>{ const q=ring.map(h=>`${X[O[h]]},${Y[O[h]]}`); let m=0; for(let i=1;i<q.length;i++){ const [a,b]=q[i].split(',').map(Number),[c,d]=q[m].split(',').map(Number); if(b<d||(b===d&&a<c)) m=i; } return q.slice(m).concat(q.slice(0,m)).join(' '); };
  for(let l=0;l<5;l++) for(let f=0;f<p.slots.face[l].top;f++){ if(!A.isFaceLive(p,l,f)) continue; const rings=A.faceWalk(p,l,f); const F=p.faces[l]; o.push(`L${l} f${f} kind ${F.kind[f]} owner ${F.owner[f]} stage ${F.stage[f]} parent ${l>0?F.parent[f]:'-'} outerH ${F.outer[f]} holesH [${[...A.faceHoles(p,l,f)]}] | outer ${pts(rings[0])} | holes ${rings.slice(1).map(pts).sort().join(' ; ')}`); }
  return o.join('\n'); };
 const stale=():string=>{ for(let l=1;l<5;l++){ const kids=new Set<number>(); if(l<4) for(let g=0;g<p.slots.face[l+1].top;g++) if(A.isFaceLive(p,l+1,g)) kids.add(p.faces[l+1].parent[g]); for(let f=0;f<p.slots.face[l].top;f++){ if(!A.isFaceLive(p,l,f)) continue; if(kids.has(f)) continue; const rings=A.faceWalk(p,l,f); if(!rings.some((r:number[])=>r.some(h=>p.halfEdges.level[h>>1]===l))) return `stale own child: an L${l} record with no edge of its level and no child`; } } return ''; };
 type Sh={pts:number[][],closed:boolean};
 const shape=():Sh=>{ const k=r();
  if(k<.30){ const a=int(0,G-2),b=int(0,G-2),c=int(a+1,Math.min(G-1,a+3)),d=int(b+1,Math.min(G-1,b+3)); return {pts:[P(a,b),P(c,b),P(c,d),P(a,d)],closed:true}; }           // a rectangle on the lattice
  if(k<.42){ const a=int(1,G-2),b=int(1,G-2); return {pts:[P(a-1,b),P(a,b-1),P(a+1,b),P(a,b+1)],closed:true}; }                                                        // a diamond: touches rectangles at corners
  if(k<.60){ let i=int(0,G-1),j=int(0,G-1); const q=[P(i,j)],seen=new Set([i*16+j]); for(let t=int(1,5);t>0;t--){ const [di,dj]=[[1,0],[-1,0],[0,1],[0,-1]][int(0,3)]; const a=i+di,b=j+dj; if(a<0||b<0||a>=G||b>=G||seen.has(a*16+b)) continue; seen.add(a*16+b); i=a;j=b;q.push(P(a,b)); } if(q.length>1) return {pts:q,closed:false}; }
  if(k<.70){ const j=int(0,G-1); const side=int(0,3); const q=side===0?[[0,P(0,j)[1]],P(0,j),P(1,j)]:side===1?[[4000,P(0,j)[1]],P(G-1,j),P(G-2,j)]:side===2?[[P(j,0)[0],0],P(j,0),P(j,1)]:[[P(j,0)[0],4000],P(j,G-1),P(j,G-2)]; return {pts:q,closed:false}; }  // hung on the frame
  const i=int(0,G-2),j=int(0,G-2); const [x,y]=P(i,j); const R=int(2,5)*Math.floor(D/14); const cx=x+Math.floor(D/2),cy=y+Math.floor(D/2);
  if(k<.88) return {pts:[[cx-R,cy-R],[cx+R,cy-R],[cx+R,cy+R],[cx-R,cy+R]],closed:true};                                                                                // an island in a cell (nests by R)
  if(k<.94) return {pts:[[x,y],[cx-R,cy-R]],closed:false};                                                                                                             // a spur from a lattice point into the cell
  return {pts:[[cx-R,cy+7],[cx+R,cy-9]],closed:false}; };
 const live:{e:string,l:number,sh:Sh}[]=[]; let n=0; const steps=int(14,30); const ents=int(2,4);
 for(let t=0;t<steps&&!bad;t++){
  if(live.length>4&&r()<(t>steps*.5?.55:.2)){ // remove one to three entities by one batch
   const es=[...new Set(live.map(x=>x.e))].sort(()=>r()-.5).slice(0,r()<.35?int(2,3):1); const l=Math.min(...live.filter(x=>es.includes(x.e)).map(x=>x.l));
   if(process.env.TRACE) console.log(`  op ${t} remove L${l} ${es}`);
   if(go(t,l,(o:any)=>{ let q:any; for(const e of es){ q=TX.removeEdges(o,{role:'invisible',entity:e}); if(!q.ok) return q; } return q; },es.length)) for(let i=live.length-1;i>=0;i--) if(es.includes(live[i].e)) live.splice(i,1);
   continue; }
  const z=r(); let sh:Sh,l:number,e:string;
  if(z<.5&&live.length){ const b=live[int(0,live.length-1)]; if(b.l>=4) continue; sh=b.sh; if(r()<.3&&sh.pts.length>2&&!sh.closed){ const a=int(0,sh.pts.length-2); sh={pts:sh.pts.slice(a,int(a+2,sh.pts.length)),closed:false}; } l=int(b.l+1,4); e=r()<.3?`x:${int(0,ents)}`:`r:${n++}`; }   // a rider on a finer level
  else { sh=shape(); l=r()<.12*L0?0:int(1,3); e=r()<.55?`x:${int(0,ents)}`:`c:${n++}`; }
  if(process.env.REV&&r()<.5) sh={pts:sh.pts.slice().reverse(),closed:sh.closed};
  if(process.env.TRACE) console.log(`  op ${t} insert L${l} ${e} closed ${sh.closed} ${JSON.stringify(sh.pts)}`);
  if(go(t,l,(o:any)=>IC.insertChain(o,sh.pts.map(([x,y])=>T.pt(x,y)),[{role:'invisible',entity:e}],'mandatory',{closed:sh.closed}))) live.push({e,l,sh});
 }
 // the end: every entity that is left, coarsest first, one batch each
 for(const e of [...new Set(live.slice().sort((a,b)=>a.l-b.l).map(x=>x.e))]){ if(bad) break; const l=Math.min(...live.filter(x=>x.e===e).map(x=>x.l)); go(99,l,(o:any)=>TX.removeEdges(o,{role:'invisible',entity:e}),1); }
 if(bad){ tot.bad++; const k=bad.replace(/^step \d+ /,'').replace(/-?\d+/g,'#').slice(0,100); tot.kinds[k]=(tot.kinds[k]??0)+1; console.log(`${s} BAD ${bad.slice(0,260)}`); } else console.log(`${s} ok ${commits} ${demoting} ${H.digest('hex').slice(0,20)}`);
}
console.log('TOTAL',JSON.stringify(tot));
