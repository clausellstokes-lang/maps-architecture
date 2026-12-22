import { writeFileSync } from 'node:fs';
const W=(process.env.WT??'/home/user/maps-scratch/spec-wt/plat')+'/';
const { faceDistrict } = await import(W+'bench/src/bentcut/district.ts');
const { runS8 } = await import(W+'packages/layout/src/infill/stage.ts');
const [fromS,toS,holedS]=process.argv.slice(2); const from=+fromS,to=+toS; const allHoled=holedS==='holed';
function mul(a:number){return()=>{a|=0;a=(a+0x6d2b79f5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};}
const R=(x:number)=>Math.round(x);
export function star(i:number){ const r=mul(20261019+i*7919); const n=5+Math.floor(r()*8); const pts:any[]=[]; for(let k=0;k<n;k++){const a=(k+0.15+0.7*r())*2*Math.PI/n; const rad=3000+6000*r(); pts.push({x:R(rad*Math.cos(a)),y:R(rad*Math.sin(a))});}
 const holed=r()<0.3||allHoled; const rings=[pts]; if(holed){ const h=300+R(500*r()); const cx=R(1600*(r()-0.5)),cy=R(1600*(r()-0.5)); rings.push([{x:cx-h,y:cy-h},{x:cx-h,y:cy+h},{x:cx+h,y:cy+h},{x:cx+h,y:cy-h}]); } return rings; }
const res:any={faces:0,setup:0,refused:0,bugs:[],outcomes:{},fail:{},failEnd:{},deepLadder:{},unresolved:[]};
const inc=(o:any,k:string)=>{o[k]=(o[k]??0)+1};
for(let i=from;i<to;i++) for(const preset of [undefined,'MFCG']) {
 const poly=star(i); let d:any; try{ d=faceDistrict(poly as any,i+1);}catch(e){res.setup++;continue;}
 const pf:any[]=[]; (globalThis as any).__es={plan(face:string,at:number,kf:any,p:any){ if(!p.ok) pf.push({face,at,why:p.detail,holed:kf.rings.length>1}); }};
 const r=runS8({...d.input,...(preset?{preset}:{})} as any,{report:undefined} as any); res.faces++;
 if(!r.ok||r.value.infill.report.refused.length){res.refused++; res.bugs.push([i,preset,r.ok?r.value.infill.report.refused:r.detail]);continue;}
 const rep=r.value.infill.report.districts[0]; const end=new Map(rep.faces.map((f:any)=>[f.face,f]));
 const rung=new Map(); for(const g of rep.rungs) if(g.outcome==='cut'||g.outcome==='slit') rung.set(g.face,g.rung+(g.attempt?g.attempt:''));
 for(const f of rep.faces){ inc(res.outcomes,f.outcome); if(f.outcome==='unresolved'){ res.unresolved.push([i,preset??'default',f.face,rep.rungs.filter((g:any)=>g.face===f.face).map((g:any)=>`${g.rung}${g.attempt}:${g.outcome}:${g.why??''}`).slice(0,40)]); } }
 for(const x of pf){ const e:any=end.get(x.face); inc(res.fail,`${x.why}|${x.holed?'holed':'plain'}|a${x.at}`); if(x.at===0) inc(res.failEnd,`${x.why}|${x.holed?'holed':'plain'}|${preset??'default'} -> ${e.outcome}${rung.has(x.face)?':'+rung.get(x.face):''}`); }
}
writeFileSync(`/home/user/maps-scratch/es/out/star-${from}-${to}${allHoled?'-holed':''}.json`,JSON.stringify(res,null,1));
console.log(JSON.stringify(res).slice(0,3000));
