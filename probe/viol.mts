const [P,...ss]=process.argv.slice(2); const S=await import(P+'/packages/layout/test/growth/s5ab/support.ts'); const V=await import(P+'/'+process.env.F); const L=await import(P+'/packages/layout/src/index.ts');
const c=new Map<string,string[]>(); for(const s of ss.map(Number)){ for(const v of V.violations(S.grow(L.flatFixture(s)))){const k=String(v).replace(/\d+/g,'#').slice(0,120); c.set(k,[...(c.get(k)??[]),s+': '+String(v).slice(0,160)]);}}
for(const [k,v] of c) console.log(v.length,k,'\n    ',v.slice(0,3).join('\n     '));
