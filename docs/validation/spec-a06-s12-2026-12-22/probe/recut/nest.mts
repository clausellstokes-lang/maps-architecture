// nest <tree>: the smallest forms of g4's seeds 454 (H1: a coarse island inside a demoted ring) and 473 (H2: two demoted islands, one inside the other)
const W=`/home/user/maps-scratch/${process.argv[2]}/plat/packages/kernel`;
const TX=await import(`${W}/src/tx/index.ts`),IC=await import(`${W}/src/insert/insertChain.ts`),T=await import(`${W}/test/tx/support.ts`),IO=await import(`${W}/src/io/index.ts`),I=await import(`${W}/src/invariants/index.ts`);
const box=(x:number,z:number)=>[[x,x],[x+z,x],[x+z,x+z],[x,x+z]];
const run=(name:string,puts:[number,number[][],string][],l:number,es:string[])=>{const p=T.framed(); for(const [lv,pts,e] of puts){const x=TX.tx(p,T.spec(lv,{rederivesFrom:0}),(o:any)=>IC.insertChain(o,pts.map(([a,b])=>T.pt(a,b)),[{role:'invisible',entity:e}],'mandatory',{closed:pts.length>2})); if(!x.ok) console.log(e,x.detail);}
 const pre=T.allProblems(p).length; let r='';try{const x=TX.tx(p,T.spec(l,{rederivesFrom:0}),(o:any)=>{let z:any;for(const e of es)z=TX.removeEdges(o,{role:'invisible',entity:e});return z;});r=x.ok?'committed':x.detail;}catch(e:any){r='THROW '+e.message}
 let d='';try{const z=IO.decodeArena(IO.encodeArena(p),p.key);d=z.ok?'loads':'DOES NOT LOAD: '+z.detail;}catch(e:any){d='encode THROW '+e.message}
 console.log(process.argv[2],name,'| before',pre,'|',r,'|',JSON.stringify(T.allProblems(p)),'|',d,'| CI',JSON.stringify(I.hardProblems(I.checkCI(p))));};
const line=[[1200,1100],[1300,1100]];
run('H1',[[1,box(1500,400),'small'],[2,box(1000,1500),'big'],[3,box(1000,1500),'rider'],[3,line,'x']],2,['big']);
run('H1 without the island',[[2,box(1000,1500),'big'],[3,box(1000,1500),'rider'],[3,line,'x']],2,['big']);
run('H2',[[1,box(1000,1500),'big'],[1,box(1500,400),'small'],[3,box(1000,1500),'r1'],[3,box(1500,400),'r2'],[3,line,'x']],1,['big','small']);
run('H2 one level apart',[[1,box(1000,1500),'big'],[1,box(1500,400),'small'],[2,box(1000,1500),'r1'],[2,box(1500,400),'r2'],[2,line,'x']],1,['big','small']);
run('H2 with an L2 stranger',[[1,box(1000,1500),'big'],[1,box(1500,400),'small'],[2,[[300,300],[500,300]],'far'],[3,box(1000,1500),'r1'],[3,box(1500,400),'r2'],[3,line,'x']],1,['big','small']);
