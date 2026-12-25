const P=process.argv[2];
const {s3Slice,flatFixture}=await import(P+'/packages/layout/src/index.ts');
const s=s3Slice(flatFixture(10));
for(const o of [0,6]){const r=s.routes.find((x:any)=>x.ordinal===o); const g=s.gates.find((x:any)=>x.ordinal===o); console.log(o,r.nodes.slice(0,14).join(' '),'mid',r.nodes.slice(0,14).filter((x:number)=>r.middles.includes(x)).join(' '),'attach',r.attach,r.attachIndex,g.routeIndex); const z=s.solvedRoutes.find((x:any)=>x.ordinal===o); console.log(' solved',z.nodes.slice(0,14).join(' '),'mid',z.nodes.slice(0,14).filter((x:number)=>z.middles.includes(x)).join(' '),z.attach,z.attachIndex)}
