const P=process.argv[2]; const G=await import(`${P}/packages/kernel/test/tx/fuzzgen.ts`),T=await import(`${P}/packages/kernel/test/tx/support.ts`),TX=await import(`${P}/packages/kernel/src/tx/index.ts`);
const p=T.framed(),live:any={ways:[],kerbs:[],next:0},r=G.rng(111*104729); const out:string[]=[];
for(let s=0;s<=13;s++){ const snap={ways:live.ways.slice(),kerbs:live.kerbs.slice()}; const b=G.randomBatch(p,live,r,G.ALONG_MIX); const x=TX.tx(p,T.spec(b.level,{rederivesFrom:0}),b.fn); out.push(x.ok?String(x.value.record?.work):x.code); if(!x.ok){live.ways=snap.ways;live.kerbs=snap.kerbs;} }
console.log(P, out.join(' '));
