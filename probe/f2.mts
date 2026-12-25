const P=process.argv[2]; const L=await import(P+'/packages/layout/src/index.ts'); const T=await import(P+'/packages/layout/test/siting/support.ts'); const out:string[]=[];
const go=(n:string,s:any)=>{const la=s.lattice, sel=s.levelSet.selected; const st=(v:number)=>[0,1,2,3,4,5].some((d)=>{const w=la.adjacency[6*v+d];return w!==-1&&sel[w]!==sel[v];});
for(const g of s.gates){const z=s.solvedRoutes.find((x:any)=>x.ordinal===g.ordinal); const at=z.nodes.findIndex((v:number,k:number)=>v===g.edge[0]&&z.nodes[k+1]===g.edge[1]); if(at<0) continue; const f=(a:number)=>[z.nodes.slice(0,Math.max(0,at+1-a)).filter(st).length,z.nodes.slice(at+1+a).filter(st).length]; const [a,b]=[f(5),f(9)]; if((a[0]&&!b[0])||(a[1]&&!b[1])) out.push(n+'/'+g.ordinal+' '+a+' '+b);}};
for(let k=1;k<=60;k++) go('small'+k,L.s3Slice(T.smallSite(k))); 
for(let k=41;k<=70;k++) go('flat'+k,L.s3Slice(L.flatFixture(k)));
console.log(out.join(' | '));
