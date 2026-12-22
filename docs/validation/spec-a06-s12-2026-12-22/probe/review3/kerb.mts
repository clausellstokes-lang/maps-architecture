const tree=process.argv[2]; const W=`/home/user/maps-scratch/${tree}/plat/packages/kernel`;
const TX=await import(`${W}/src/tx/index.ts`),IC=await import(`${W}/src/insert/insertChain.ts`),T=await import(`${W}/test/tx/support.ts`),A=await import(`${W}/src/arena/index.ts`);
const {pt}=T; const G={layer:'ground',part:0};
const put=(p:any,l:number,pts:any,role:string,e:string)=>T.commit(p,l,(o:any)=>IC.insertChain(o,pts.map(([x,y]:any)=>pt(x,y)),[{role,entity:e}],'mandatory'));
const show=(p:any,s:string)=>{const v=T.vertexAtPoint(p,2000,2000); const R=p.roles; console.log(s, v<0?'gone':`L${p.vertices.level[v]} f${p.vertices.flags[v]} rows ${A.rowsOn(p,'vertex',v).map((r:number)=>A.idOf(p,R.entity[r])+'/L'+R.level[r])} deg ${A.outgoing(p,v).length}`, 'kerb', JSON.stringify(TX.routeLines(p,{role:'kerb',entity:'kerb:1'},G).map((l:any)=>l.vertices.map((u:number)=>`${p.vertices.x[u]},${p.vertices.y[u]}`))), 'way', JSON.stringify(TX.routeLines(p,{role:'way',entity:'way:h'},G).map((l:any)=>l.vertices.length)),T.allProblems(p).length);};
const K=[[0,2000],[2000,2000],[4000,2000]];
for (const own of [true,false]) { const k=own?K:[K[0],K[2]];
 let p=T.framed(); put(p,1,[[0,2000],[4000,2000]],'way','way:h'); put(p,1,[[2000,2000],[2000,4000]],'way','lane:1'); put(p,2,k,'kerb','kerb:1'); put(p,3,[[2000,2000],[1000,1000]],'plot_line','plot:1'); T.commit(p,1,(o:any)=>TX.removeEdges(o,{role:'way',entity:'lane:1'})); show(p,`own=${own} lane removed:`); const a=T.contentPrint(p);
 p=T.framed(); put(p,1,[[0,2000],[4000,2000]],'way','way:h'); put(p,2,k,'kerb','kerb:1'); put(p,3,[[2000,2000],[1000,1000]],'plot_line','plot:1'); show(p,`own=${own} fresh:`); console.log('equal',a===T.contentPrint(p)); }
