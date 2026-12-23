// usage: q228.mts <tree> <mode random|perm> <N> <seed>
const [tree,mode,N,SEED]=[process.argv[2],process.argv[3],+process.argv[4],+process.argv[5]];
const W=`/home/user/maps-scratch/${tree}/plat/packages/kernel`;
const TX=await import(`${W}/src/tx/index.ts`),IC=await import(`${W}/src/insert/insertChain.ts`),T=await import(`${W}/test/tx/support.ts`); const {rng}=await import(`${W}/test/arena/support.ts`);
const put=(p:any,pts:number[][],e:string)=>TX.tx(p,T.spec(2,{rederivesFrom:0}),(o:any)=>IC.insertChain(o,pts.map(([x,y])=>T.pt(x,y)),[{role:'invisible',entity:e}],'mandatory')).ok;
const drop=(p:any,e:string)=>TX.tx(p,T.spec(2,{rederivesFrom:0}),(o:any)=>TX.removeEdges(o,{role:'invisible',entity:e})).ok;
const perms=(a:number[]):number[][]=>a.length<2?[a]:a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map((r)=>[x,...r]));
let refused=0,seqs=0,bad=0,orders=0,badOrders=0,probs=0; const seeds:any[]=[];
for(let s=0;s<N;s++){ const r=rng(SEED*1000003+s),int=(a:number,b:number)=>a+Math.floor(r()*(b-a+1));
 const A=[[200,int(600,3400)],[3800,int(600,3400)]]; const k=mode==='perm'?int(3,4):int(3,6);
 const at:number[][]=[]; for(let i=0;i<k;i++){const x=int(350,3650); if(at.some((q)=>Math.abs(q[0]-x)<120)){i--;continue;} at.push([x,A[0][1]+(A[1][1]-A[0][1])*(x-200)/3600]);}
 const roads=at.map(([x,y],i)=>{const up=r()<.5; return [[x+int(-90,90),up?3950:50],[x,Math.round(y)]];});
 const build=()=>{const p=T.framed(); if(!put(p,A,'A')) return null; near.forEach((q,i)=>put(p,q,`n:${i}`)); for(let i=0;i<k;i++) if(!put(p,roads[i],`x:${i}`)) return null; return p;};
 const near:number[][][]=[]; for(let i=0;i<4;i++){const x=int(300,3700),o=(r()<.5?-1:1)*(25.2+r()*1.6); const y=A[0][1]+(A[1][1]-A[0][1])*(x-200)/3600+o; near.push([[x,Math.round(y)],[x+int(-20,20),Math.round(y+Math.sign(o)*int(60,300))]]);} const alone=T.framed(); put(alone,A,'A'); near.forEach((q,i)=>put(alone,q,`n:${i}`)); const want=T.contentPrint(alone);
 if(!build()) continue; seqs++; let any=false; const O=mode==='perm'?perms([...Array(k).keys()]):[[...Array(k).keys()]];
 for(const o of O){const p=build()!; for(const i of o) if(!drop(p,`x:${i}`)) refused++; orders++; if(T.allProblems(p).length) probs++; if(T.contentPrint(p)!==want){badOrders++;any=true;}} if(any){bad++;if(seeds.length<6)seeds.push(s);} }
console.log(tree,process.env.Q181_RULE??'',mode,JSON.stringify({refused,guard:(globalThis as any).__guard??0,seqs,bad,orders,badOrders,probs,seeds}));
