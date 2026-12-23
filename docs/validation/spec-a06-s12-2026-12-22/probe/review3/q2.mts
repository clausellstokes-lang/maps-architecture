// q2.mts N seed : own points attracted onto vertices; every removal order; survivors read after every removal
import {load,dist,dseg,HEAD,DRAFT,cfg} from './lib.mts'; const k=await load('rev3'); const {rng}=await import('/home/user/maps-scratch/rev3/plat/packages/kernel/test/arena/support.ts');
const [N,SEED]=[+process.argv[2],+process.argv[3]]; const perms=(a:number[]):number[][]=>a.length<2?[a]:a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map((r)=>[x,...r]));
const st:any={}; const bump=(m:string,q:string)=>{(st[m]??={})[q]=(st[m][q]??0)+1;}; const show:string[]=[]; const t0=Date.now(); let seqs=0,orders=0;
for(let s=0;s<N&&Date.now()-t0<82000;s++){ const r=rng(SEED*1000003+s),int=(a:number,b:number)=>a+Math.floor(r()*(b-a+1));
 const A=[[200,int(1000,3000)],[3800,int(1000,3000)]]; const yy=(x:number)=>A[0][1]+(A[1][1]-A[0][1])*(x-200)/3600; const K=int(2,4); const pts:number[][][]=[A]; const xs:number[]=[];
 for(let i=1;i<=K;i++){ const x=xs.length&&r()<.5?xs[int(0,xs.length-1)]:int(400,3600); xs.push(x); const y=yy(x); const o=()=>int(-14,14); const q=r();
  pts.push((q<.3?[[x+int(-90,90),r()<.5?3800:200],[x+o(),y+o()]]:q<.6?[[x+int(-700,700),200],[x+o(),y+o()],[x+int(-700,700),3800]]:q<.8?[[x+int(-100,100),200],[x+int(-100,100),3800]]:[[x-int(100,150),yy(x-120)+int(-20,20)],[x+o(),y+o()],[x+int(100,200),yy(x+150)+int(-90,90)]]).map((z)=>z.map(Math.round))); }
 const build=(c:any)=>{cfg(HEAD);const p=k.new();cfg(c);const own:number[][][]=[],seg:number[][][]=[];for(let i=0;i<pts.length;i++){if(k.put(p,2,pts[i],`e${i}`)!=='ok')return null;own.push(k.placed);} for(let i=0;i<pts.length;i++)seg.push(k.segs(p,`e${i}`));return {p,own,seg};};
 cfg(HEAD);const alone=k.new();k.put(alone,2,A,'e0');const want=k.T.contentPrint(alone);
 if(!build(HEAD))continue; seqs++;
 for(const [m,c] of [['HEAD',HEAD],['DRAFT',DRAFT]] as any) for(const o of ((P:number[][])=>P.length<=5?P:[0,1,2,3,4].map((i)=>P[Math.floor((i+.37)*P.length/5)]))(perms([...pts.keys()]))){ const b=build(c); if(!b){bump(m,'nobuild');break;} orders++; const live=new Set(pts.keys()); const tr:string[]=[]; let stop=false;
  for(const i of o){ const z=k.drop(b.p,2,`e${i}`); live.delete(i); tr.push(`drop e${i} ${z.slice(0,60)}`); if(z!=='ok'){bump(m,z.slice(0,14).replace(/ .*/,'')+' '+z.replace(/-?\d+/g,'#').slice(4,50));break;} bump(m,'steps'); const pr=k.probs(b.p); if(pr.length){bump(m,'invalid');if(m==='DRAFT'&&show.length<4)show.push(`INVALID s${s} ${pr[0]} ${JSON.stringify(pts)} ${tr}`);break;}
   for(const j of live){ if(b.own[j].some((q:number[])=>k.T.vertexAtPoint(b.p,q[0],q[1])<0)){bump(m,'lostOwn'+(i===o[0]?'':''));if(m==='DRAFT'&&show.length<4)show.push(`LOST s${s} e${j} ${JSON.stringify(pts)} ${tr}`);} const d=dist(b.seg[j],k.segs(b.p,`e${j}`)); if(d>.72){bump(m,d>1.42?'moved>1.42':'moved>.72');if(d>1.42&&m==='DRAFT'&&show.length<4)show.push(`MOVED ${d.toFixed(2)} s${s} e${j} ${JSON.stringify(pts)} ${tr}`);} }
   if(live.size===1&&live.has(0)){bump(m,k.T.contentPrint(b.p)===want?'Aalone eq':'Aalone NOT');} } } }
console.log(JSON.stringify({seqs,orders,st})); show.forEach((x)=>console.log(x));
