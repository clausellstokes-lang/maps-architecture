const P=process.argv[2];
const {s3Slice}=await import(P+'/packages/layout/src/siting/index.ts');
const {smallSite}=await import(P+'/packages/layout/test/siting/support.ts');
const {flatFixture}=await import(P+'/packages/layout/src/fixtures/index.ts').catch(async()=>await import(P+'/packages/layout/test/siting/support.ts'));
const go=(name:string,s:any)=>{ for(const r of s.routes) for(const q of s.routes) if(q.ordinal<r.ordinal) for(let i=1;i+1<r.nodes.length;i++){ const v=r.nodes[i]; const j=q.nodes.indexOf(v); if(q.middles.includes(v)&&q.nodes[j-1]===r.nodes[i-1]&&q.nodes[j+1]===r.nodes[i+1]&&!r.middles.includes(v)) console.log(name,'r',r.ordinal,'q',q.ordinal,'i',i,'of',r.nodes.length,'gate',s.gates.find((g:any)=>g.ordinal===r.ordinal)?.routeIndex,'qgate',s.gates.find((g:any)=>g.ordinal===q.ordinal)?.routeIndex,'j',j,'r near',r.nodes.slice(i-4,i+5),'q near',q.nodes.slice(j-4,j+5),'rm',r.middles.filter((x:number)=>r.nodes.slice(i-4,i+5).includes(x)),'qm',q.middles.filter((x:number)=>r.nodes.slice(i-4,i+5).includes(x))); } };
for(const s of [1,2,3,4,5,6]) go('small'+s,s3Slice(smallSite(s),{requestedN:5}));
if(flatFixture) for(let k=1;k<=10;k++) go('flat'+k,s3Slice(flatFixture(k)));
