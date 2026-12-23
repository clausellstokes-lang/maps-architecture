const W=`/home/user/maps-scratch/${process.argv[2]}/plat/packages/kernel`;
const TX=await import(`${W}/src/tx/index.ts`),IC=await import(`${W}/src/insert/insertChain.ts`),T=await import(`${W}/test/tx/support.ts`);
const p=T.framed(); const xs=[500,1000,1600,2600,3000,4000];
TX.tx(p,T.spec(1,{rederivesFrom:0}),(o:any)=>IC.insertChain(o,xs.map((x)=>T.pt(x,2000)),[{role:'invisible',entity:'a'}],'mandatory',{knots:[2,3].map((index,ordinal)=>({index,role:'width_knot',entity:'a',ordinal}))}));
for (const V of [[400,800],[400,400]]) { const im=(await import(`${W}/src/tx/savepoint.ts`)).takeSavepoint(p); const r=TX.tx(p,T.spec(1,{rederivesFrom:0}),(o:any)=>TX.removeEdges(o,{chain:{role:'invisible',entity:'a'},from:T.pt(1000,2000),to:T.pt(3000,2000)},[{knotRole:'width_knot',interp:'linear',values:V}])); console.log(process.argv[2],V,r.ok?JSON.stringify(r.value.value.profiles):r.detail); (await import(`${W}/src/tx/savepoint.ts`)).restoreSavepoint(im); }
