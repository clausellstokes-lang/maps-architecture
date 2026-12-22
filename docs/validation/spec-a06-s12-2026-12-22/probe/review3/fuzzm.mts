// fuzz.mts N seed [reuse 0/1] [from]
import {load,dist,HEAD,DRAFT,cfg} from './lib.mts';
const [N,SEED,REUSE,FROM]=[+process.argv[2],+process.argv[3],process.argv[4]==='1',+(process.argv[5]??0)]; const VERB=process.env.VERB==='1';
const REKEYEX=process.env.REKEYEX!=='0', WARP=process.env.WARP!=='0', LV=(process.env.LV??'1,2,3').split(',').map(Number);
const k=await load('rev3'); const {rng}=await import('/home/user/maps-scratch/rev3/plat/packages/kernel/test/arena/support.ts');
const st:any={seqs:0,ops:{},okBoth:0,refBoth:0,newRef:{},newOk:0,newThrow:{},throwsBoth:0,invalidD:0,invalidH:0,moveH:{},moveD:{},maxD:0,cum:{},cumH:{},moreV:0,fewerV:0,equalEnd:0,lostOwnD:0,lostOwnH:0,guard:0}; const show:string[]=[]; const bump=(o:any,q:string)=>{o[q]=(o[q]??0)+1;};
const bin=(d:number)=>d<=.72?'0.72':d<=1.5?'1.5':d<=2.5?'2.5':d<=5?'5':d<=26?'26':'>26'; const norm=(s:string)=>s.replace(/-?\d+/g,'#').slice(0,120);
const nv=(p:any)=>{let n=0;for(let v=0;v<p.slots.vertex.top;v++)if(k.A.isVertexLive(p,v))n++;return n;};
const t0=Date.now(), MS=+(process.env.MS??85000);
for(let s=FROM;s<FROM+N&&Date.now()-t0<MS;s++){ const r=rng(SEED*1000003+s),int=(a:number,b:number)=>a+Math.floor(r()*(b-a+1)); cfg(HEAD); const H=k.new(); const D=k.new(); st.seqs++; const tr:string[]=[]; let done=false; let next=0;
 const live:{e:string,l:number,role:string,ref?:number[][],refH?:number[][],own:number[][]}[]=[];
 const step=(name:string,f:(p:any)=>string,skip:string[],kind:string,moving=false)=>{ bump(st.ops,kind);
  const keys=[...new Set(live.map((q)=>q.e))].filter((e)=>!skip.includes(e));
  const bH=keys.map((e)=>k.segs(H,e)),bD=keys.map((e)=>k.segs(D,e));
  cfg({...DRAFT,OWN:process.env.MA??'',RULE:process.env.RA??'every',CAP:+(process.env.CA??0)}); const a=f(H); const ph=k.placed; cfg(DRAFT); const g0=(globalThis as any).__guard??0; const b=f(D); const pd=k.placed; st.guard+=((globalThis as any).__guard??0)-g0; tr.push(`${name} => ${a.slice(0,90)}${a!==b?' / DRAFT '+b.slice(0,140):''}`);
  const A=a.split(' ')[0],B=b.split(' ')[0]; let why='';
  if(A==='ok'&&B==='ok') st.okBoth++; else if(A!=='ok'&&B!=='ok'){ if(A===B) st[A==='REF'?'refBoth':'throwsBoth']++; else {if(B==='THROW'){bump(st.newThrow,norm(b));why='newthrow';}} if(A==='THROW'||B==='THROW'){done=true;} } else if(A==='ok'){ if(B==='THROW'){bump(st.newThrow,norm(b));why='newthrow';} else {bump(st.newRef,kind+' '+norm(b));why='newref';} done=true;} else {st.newOk++;done=true;}
  if(B==='ok'&&A==='ok'){ const pH=k.probs(H).length; if(pH){st.invalidH++;done=true;} const pD=k.probs(D); if(pD.length){done=true; if(!pH){st.invalidD++;why='invalid '+pD[0];}}
   if(!moving) keys.forEach((e,i)=>{ if(!bH[i].length||!bD[i].length) return; const aH=k.segs(H,e),aD=k.segs(D,e); if(!aH.length||!aD.length) return; const mH=dist(bH[i],aH),mD=dist(bD[i],aD); if(kind!=='put'){bump(st.moveH,bin(mH));bump(st.moveD,bin(mD)); st.maxD=Math.max(st.maxD,mD); if(mD>0.72&&mD>mH+0.3) {const w=mD>2.0?'MOVE':'move'; if(!why||mD>2) why=`${w} ${e} ${mD.toFixed(2)} (head ${mH.toFixed(2)})`;}} }); }
  if(B==='ok'&&A==='ok'&&!done){ if(moving) live.forEach((q)=>{q.own=[];}); else live.forEach((q)=>{ if(skip.includes(q.e)){ if(kind!=='drop') q.own=[]; return;} for(const o of q.own){ const g=(p:any)=>k.T.vertexAtPoint(p,o[0],o[1])<0; if(g(D)){st.lostOwnD++; why=why||`LOST ${q.e} own ${o} head ${g(H)?'lost too':'keeps'}`; q.own=q.own.filter((z)=>z!==o);} else if(g(H)){st.lostOwnH++; q.own=q.own.filter((z)=>z!==o);} } }); }
  if(why&&(why[0]!=='m')){ if(why.startsWith('MOVE')) {bump(st,'bigMoves'); done=true;} if(show.length<+(process.env.SHOW??3)) show.push(`#### seq ${s} ${why}\n  ${tr.join('\n  ')}`); }
  return {A,B,ph,pd}; };
 const base=[[200,2000],[3800,2000+int(-300,300)]]; const by=(x:number)=>base[0][1]+(base[1][1]-base[0][1])*(x-200)/3600;
 const put=(pts:number[][],l:number)=>{ pts=pts.map(([x,y])=>[Math.round(x),Math.round(y)]).filter((q,i,a)=>i===0||q[0]!==a[i-1][0]||q[1]!==a[i-1][1]); if(pts.length<2) return; let e=`c${next++}`,role='invisible'; if(REUSE&&live.length&&r()<.25){e=live[int(0,live.length-1)].e; if(r()<.6) role=['way','kerb','district_bound'][int(0,2)];} const z=step(`put ${e}/${role} L${l} ${JSON.stringify(pts)}`,(p)=>k.put(p,l,pts,e,role),[], 'put'); if(z.A==='ok'&&z.B==='ok') live.push({e,l,role,own:z.pd}); if(z.A==='ok'&&z.B==='ok'&&z.pd.join('|')!==z.ph.join('|')) bump(st,'placedDiffer'); };
 const vAll=()=>{const o:number[][]=[];for(let v=0;v<H.slots.vertex.top;v++)if(k.A.isVertexLive(H,v)&&H.vertices.x[v]>100&&H.vertices.x[v]<3900&&H.vertices.y[v]>100&&H.vertices.y[v]<3900)o.push([H.vertices.x[v],H.vertices.y[v]]);return o;};
 const lvl=()=>LV[int(0,LV.length-1)];
 const mk=()=>{ const q=r(),vs=vAll(); const c=vs.length&&r()<.7?vs[int(0,vs.length-1)]:[int(400,3600),0]; if(c[1]===0)c[1]=Math.round(by(c[0]));
  if(q<.25) return [[c[0]+int(-90,90),r()<.5?3500:500],c]; // T
  if(q<.6){ // passes c at 0..26, maybe own point there
   const d=int(0,26)*(r()<.5?-1:1),th=r()<.4?Math.atan2(base[1][1]-base[0][1],3600):r()*Math.PI,ux=Math.cos(th),uy=Math.sin(th),x=c[0]-uy*d,y=c[1]+ux*d,a=int(60,900),b=int(60,900); const mid=r()<.4?[[x+int(-20,20),y+int(-20,20)]]:[]; const p=[[x-ux*a,y-uy*a],...mid,[x+ux*b,y+uy*b]]; if(r()<.2) p.push([x+ux*b-uy*300,y+uy*b+ux*300]); return p; }
  if(q<.72){ // rider along base
   const x0=vs.length&&r()<.6?c[0]:int(300,3300); const x1=Math.min(3790,x0+int(100,1200)); const p=[[x0,by(x0)]]; for(let i=int(0,2);i>0;i--)p.push([int(x0+30,Math.max(x0+31,x1-30)),0]); p.push([x1,0]); return p.sort((a,b)=>a[0]-b[0]).map(([x])=>[x,by(x)+int(-1,1)]); }
  if(q<.82){const w=int(150,700),h=int(150,700),t=int(0,20)*(r()<.5?1:-1);return [[c[0]+t,c[1]+t],[c[0]+w,c[1]+int(-60,60)],[c[0]+w,c[1]+h],[c[0]+t,c[1]+h],[c[0]+t,c[1]+t]];}
  // stranger near c
  {const o=int(26,60)*(r()<.5?-1:1),t=int(-60,60);return [[c[0]+t,c[1]+o],[c[0]+t+int(-60,60),c[1]+o+Math.sign(o)*int(60,400)]];} };
 put(base,Math.min(...LV)); for(let i=int(2,5);i>0&&!done;i--) put(mk(),lvl());
 for(let i=int(3,9);i>0&&!done;i--){ if(!live.length) break; const q=r(); const c=live[int(0,live.length-1)]; 
  if(q<.15){put(mk(),lvl());continue;}
  if(q<.62){ const z=step(`drop ${c.e}/${c.role}`,(p)=>k.drop(p,c.l,c.e,c.role),live.some((o)=>o!==c&&o.e===c.e)?[c.e]:[c.e],'drop'); if(z.B==='ok'&&z.A==='ok') for(let j=live.length-1;j>=0;j--) if(live[j].e===c.e&&live[j].role===c.role) live.splice(j,1); continue; }
  if(q<.86){ const seg=k.segs(H,c.e,c.role); const vs=[...new Set(seg.flatMap((g:number[])=>[g.slice(0,2).join(),g.slice(2).join()]))].map((z:any)=>z.split(',').map(Number)).sort((a,b)=>a[0]-b[0]||a[1]-b[1]); if(vs.length<2) continue; const i0=int(0,vs.length-2),j0=int(i0+1,vs.length-1); const [a,b]=r()<.5?[vs[i0],vs[j0]]:[vs[j0],vs[i0]];
   if(q<.72) step(`stretch ${c.e}/${c.role} ${a} ${b}`,(p)=>k.stretch(p,c.l,c.e,a,b,c.role),[c.e],'stretch');
   else { const ex=REKEYEX&&live.filter((o)=>o.e!==c.e&&o.role===c.role); const to=ex&&ex.length&&r()<.4?ex[int(0,ex.length-1)].e:`c${next++}`; const whole=r()<.4; const z=step(`rekey ${c.e}/${c.role}>${to} ${whole?'whole':a+' '+b}`,(p)=>whole?k.rekey(p,c.l,c.e,to,undefined,undefined,c.role):k.rekey(p,c.l,c.e,to,a,b,c.role),[c.e,to],'rekey'); if(z.A==='ok'&&z.B==='ok'){ if(whole) for(let j=live.length-1;j>=0;j--) if(live[j].e===c.e&&live[j].role===c.role) live.splice(j,1); live.push({e:to,l:c.l,role:c.role,own:[]}); } }
   continue; }
  if(WARP){ const vs=vAll(); if(!vs.length) continue; const v=vs[int(0,vs.length-1)]; const l=lvl(),d=[int(-30,30),int(-30,30)],h=int(5,300); step(`warp L${l} ${d} at ${v} h${h}`,(p)=>k.warp(p,l,d,v,h),[],'warp',true); } }
 if(!done&&k.T.contentPrint(H)!==k.T.contentPrint(D)) {bump(st,'printsDiffer'); if(show.length<3) show.push('#### print differs seq '+s+'\n  '+tr.join('\n  '));} if(!done){ const a=nv(H),b=nv(D); if(a===b)st.equalEnd++; else if(b>a)st.moreV++; else st.fewerV++; }
}
console.log(JSON.stringify(st)); for(const x of show) console.log(x);
