const R = '/home/user/maps-architecture/plat/packages/layout/';
const L = await import(R+'src/index.ts') as any; const S = await import(R+'test/enceinte/support.ts') as any;
const sl=L.s3Slice(S.smallSite(2)); const n=Number(process.argv[2]);
for (let R0=30000;R0<=80000;R0+=1000) { const circ=Array.from({length:n},(_u,i)=>S.P(Math.round(R0*Math.cos(2*Math.PI*i/n)),Math.round(R0*Math.sin(2*Math.PI*i/n)))); const site=S.smallSite(2,{tables:S.wallsWith('trace','simplifyMinSegmentM',400)}); const {k}=S.kernelFor(site); L.commitOuterRing(site,k); const r=L.traceBase(circ,[{ordinal:0,at:circ[0],bearingCdeg:0,kind:'main',forced:false}],[],site.terrain,{bodies:[],bridges:[]},{waterfront:'open',placement:'aroundAll'},L.siteContext(site),k,{core:[sl.plaza.ring]}); if(r.ok&&r.value.traced.report.departureCm>3970) console.log(n,R0,r.value.traced.report.departureCm,r.value.traced.line.length); }
console.log('end',n);
