const [P,fam,...ss]=process.argv.slice(2);
(globalThis as any).__W=1;
const L=await import(P+'/packages/layout/src/index.ts'); const T=await import(P+'/packages/layout/test/siting/support.ts');
const river=L.RIVER_BLUEPRINT; const bp=fam==='flat'?L.FLAT_BLUEPRINT:{ ...river, size: { ...river.size, areaHa: 30 }, walledHa: 6 };
for(const s of ss.map(Number)){ const sl=fam==='flat'?L.s3Slice(L.flatFixture(s)):T.derived(bp,s).slice; if(!sl){console.log(s,'none');continue;}
const la=sl.lattice, sel=sl.levelSet.selected; const st=(v:number)=>{for(let d=0;d<6;d++){const w=la.adjacency[6*v+d]; if(w!==-1&&sel[w]!==sel[v]) return 1;} return 2;};
const dir=(u:number,v:number)=>[0,1,2,3,4,5].find((d)=>la.adjacency[6*u+d]===v);
for(const g of sl.gates){const r=sl.routes.find((x:any)=>x.ordinal===g.ordinal); const a=Math.max(0,g.routeIndex-6); const n=r.nodes.slice(a,g.routeIndex+8); console.log(s,'gate',g.ordinal,n.map((v:number,i:number)=>(sel[v]?'i':'o')+st(v)+(r.middles.includes(v)?'m':'')+(i+1<n.length?'-'+dir(v,n[i+1])+(a+i===g.routeIndex?'| ':' '):'')).join(''));}}
