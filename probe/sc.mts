const [P,name,a,b]=process.argv.slice(2); const only=process.argv.slice(6).map(Number);
const T=await import(P+'/packages/layout/test/backbone/support.ts');
const seeds=only.length?only:Array.from({length:Number(b)-Number(a)+1},(_,i)=>Number(a)+i); const out:string[]=[];
for(const seed of seeds){ let run:any; try{run=T.cityRun(seed);}catch(e:any){out.push(seed+':threw '+String(e.message).slice(0,60));continue;}
const wall=new Set<string>(), sb=new Set<string>();
for(const e of T.edgesWith(run.plat,'wall')){wall.add(T.key(e.a));wall.add(T.key(e.b));}
for(const e of T.edgesWith(run.plat,'setback')){sb.add(T.key(e.a));sb.add(T.key(e.b));}
const gates=new Set(run.slice.gates.map((g:any)=>T.key(g.at))); let w=0,s=0; const seen=new Set<string>();
for(const e of T.edgesWith(run.plat,'way')) for(const p of [e.a,e.b]) {const k=T.key(p); if(seen.has(k)) continue; seen.add(k); if(wall.has(k)&&!gates.has(k)) w++; if(sb.has(k)) s++;}
if(w||s) out.push(seed+':wall '+w+' setback '+s); }
console.log(name,seeds.length,'towns |',out.join(' | '));
