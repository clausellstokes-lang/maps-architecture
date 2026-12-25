import { readFileSync, writeFileSync } from 'node:fs';
const M='/home/user/maps-scratch/waves/selfcheck-build-M0-c-02-fix-s17/plat/packages/layout';
const src=readFileSync(M+'/src/enceinte/course.ts','utf8');
const rep=(s:string,a:string,b:string)=>{ if(s.split(a).length!==2) throw new Error('mut '+a); return s.replace(a,b); };
const V:Record<string,string>={ tree:src,
 w:rep(src,'      gates[index] = old;\n',''),
 s:rep(src,'far > GATE_REACH_BANDS * bandCm || (banded','(banded && far > GATE_REACH_BANDS * bandCm) || (banded'),
 v:rep(src,'return again ? out : stops;','return out;'),
 miss:rep(src,"unplaced.set(index, best === null ? 'missed' : 'far');","unplaced.set(index, 'missed');") };
const L:any={};
for (const k of Object.keys(V)) { writeFileSync(`${M}/src/enceinte/zz-${k}.ts`,V[k]); L[k]=await import(`${M}/src/enceinte/zz-${k}.ts`); }
const T:any=await import(`${M}/test/enceinte/courses.ts`);
const {point,input,gap,TAU,DEG}=T; const P=point;
const square=(h:number,r:number)=>[[1,1],[-1,1],[-1,-1],[1,-1]].flatMap(([x,y],q)=>Array.from({length:13},(_,i)=>{const a=((q+i/12)*Math.PI)/2;return P(100*(x*(h-r)+r*Math.cos(a)),100*(y*(h-r)+r*Math.sin(a)));}));
const st=(x:number,y:number,...l:number[][])=>({at:P(x,y),line:l.map(([a,b])=>P(a,b))});
const pond=Array.from({length:60},(_,i)=>P(40300+5000*Math.cos(TAU*i/60),4876+5000*Math.sin(TAU*i/60)));
const W=[st(38100,35094,[25639,43445],[50561,26743]),st(38100,31257,[27367,41735],[48833,20779]),st(38100,26517,[25875,17825],[50325,35208]),st(38100,23875,[27195,34174],[39554,22501]),st(-38100,0,[-23100,0],[-53100,0])];
const show=(name:string,i:any)=>{ const o:any={}; for(const k of Object.keys(L)){const c=L[k].layCourse(i); o[k]= 'why' in c?c.why:{n:c.line.length,held:JSON.stringify(c.held),g:c.gates.map((g:any,j:number)=>[g.x,g.y,Math.round(gap(g,i.streets[j].at))].join(',')).join(' | '),sha:JSON.stringify(c.line).length};}
 console.log('==',name); for(const k of Object.keys(o)) console.log(k,JSON.stringify(o[k])); };
const w=[{body:'w',ring:pond}];
const sq=square(381,40);
show('witness',input(sq,[],{streets:W,waters:w,crossingSlideCm:0}));
show('no water',input(sq,[],{streets:W,crossingSlideCm:0}));
for(let d=0;d<4;d++) show('without street '+d,input(sq,[],{streets:W.filter((_,j)=>j!==d),waters:w,crossingSlideCm:0}));
for(const y of [19000,20000,21000,22000,22900]) { const S=[st(38100,35094,[25639,43445],[50561,26743],[50561,y],[30000,y]),...W.slice(1)];
 show('hook '+y,input(sq,[],{streets:S,waters:w,crossingSlideCm:0}));
 show('hook, ways plain '+y,input(sq,[],{streets:S,ways:W.map(s=>s.line),waters:w,crossingSlideCm:0})); }
