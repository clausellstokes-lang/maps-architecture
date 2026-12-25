// a drawn sequence replayed and judged after every batch: seq.mts <kernel package> <rng seed> <steps> [along|default]
const [W,SEED,STEPS,MIX]=[process.argv[2],Number(process.argv[3]),Number(process.argv[4]),process.argv[5]??'along'];
const G=await import(`${W}/test/tx/fuzzgen.ts`),T=await import(`${W}/test/tx/support.ts`),IO=await import(`${W}/src/io/index.ts`),TX=await import(`${W}/src/tx/index.ts`);
const p=T.framed(),live={ways:[] as string[],kerbs:[] as string[],next:0},r=G.rng(SEED),ENV={}; let ok=0,refused=0,said='';
for(let step=0;step<STEPS;step++){ const snap={ways:live.ways.slice(),kerbs:live.kerbs.slice(),next:live.next}; const b=G.randomBatch(p,live,r,MIX==='along'?G.ALONG_MIX:G.DEFAULT_MIX); let c:any;
 try{ c=TX.tx(p,T.spec(b.level),b.fn,ENV); }catch(e:any){ said+=`step ${step} ${b.kind} L${b.level} THROWS ${String(e.message).slice(0,120)}; `; break; }
 const good=c.ok; if(good) ok++; else { refused++; live.ways=snap.ways; live.kerbs=snap.kerbs; } if(process.argv[6]) console.log(step,b.kind,'L'+b.level,good?'done, demoted '+(c.value.record?.demoted?.edges?.length??0):'refused '+c.code+' '+String(c.detail).slice(0,110));
 let pr:string[]=[]; try{ pr=T.allProblems(p); }catch(e:any){ pr=['allProblems throws: '+String(e.message).slice(0,100)]; }
 if(pr.length){ said+=`step ${step} ${b.kind} L${b.level}: ${pr.length} problems: ${pr.slice(0,3).join(' | ')}; `; break; } }
const z=IO.decodeArena(IO.encodeArena(p),p.key);
console.log(`seed ${SEED} ${MIX} ${STEPS} steps: ${ok} done, ${refused} refused; ${said||'sound; '}${z.ok?'loads':'DOES NOT LOAD '+(z.detail??z.code)}`);
