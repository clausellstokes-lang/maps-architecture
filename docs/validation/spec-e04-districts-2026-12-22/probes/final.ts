import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { load } from './load.js';
import * as L from '@plat/layout';
import { distToSegment2 } from '../../../packages/layout/src/siting/geom.js'; const growA=L.grow, psA=L.placeSeeds;
const { countLaw, s6DistrictCells } = L as any; const c=s6DistrictCells(); const dir='/home/user/maps-scratch/out';
const med=(a:number[])=>{const s=[...a].sort((x,y)=>x-y);const n=s.length;return n?(n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2):NaN};
const V:any={final:{}};
const dist=(g:any,i:number,p:any)=>{const P=g.plat,O=P.halfEdges.origin;let b=1e18;for(const r of g.rings[i])for(const h of r)b=Math.min(b,distToSegment2(p,{x:P.vertices.x[O[h]],y:P.vertices.y[O[h]]},{x:P.vertices.x[O[h^1]]??1e12,y:P.vertices.y[O[h^1]]??1e12}));return Math.sqrt(b)/100};const DS:number[]=[];
const R:any={};
for(const f of readdirSync(dir).filter(x=>x.endsWith('.json'))){const t=load(dir+'/'+f);if(!t)continue;const g=t.g;
 const ha=g.faces.reduce((s:number,x:any,i:number)=>s+(t.claimable[i]?x.areaCm2:0),0)/1e8;const law=countLaw(ha);const fl=law.bandHa[0]*1e8;
 for(const [n,v] of Object.entries(V) as any){(globalThis as any).RV=v;
 const pl=(psA as any)(g,t.claimable,t.features,law.n,c.rate,fl,true);
 const r=(growA as any)(pl.seeds,{graph:g,claimable:t.claimable},t.stream,{bandCm2:[fl,law.bandHa[1]*1e8],compactnessMin:c.compactnessMin,turnLimit:t.e.turnLimit,leftoverRate:1,count:law.n,pocketWidthCm:2000,isStrip:(i:number)=>(g.faces[i].owner??'').startsWith('wall_strip:')});
 const al=r.grown.filter((d:any)=>d.mergedInto<0);const w=al.filter((d:any)=>d.seed.kind==='gate'||d.seed.kind==='bridgehead').map((d:any)=>d.areaCm2);const o=(R[n]??={n:0,c:0,w:0,lo:99,hi:-99,wards:0,miss:'',bf:0,p:0});
 for(const d of al){const f0=t.features.find((x:any)=>x.id===d.seed.feature);if(f0&&(d.seed.kind==='gate'||d.seed.kind==='bridgehead'))DS.push(dist(g,d.seed.face,f0.anchor.at));} o.across=(o.across??0)+(r.pocketsAcross??0);o.holes=(o.holes??0)+(r.pocketHoles??0);o.over=(o.over??0)+al.filter((d:any)=>d.areaCm2>law.bandHa[1]*1e8).length;o.max=Math.max(o.max??0,...al.map((d:any)=>d.areaCm2/1e8/law.meanHa));
 const df=al.length-law.n;o.n++;o.c+=+(Math.abs(df)<=1);const ok=w.length>0&&med(w)<med(al.map((d:any)=>d.areaCm2));o.w+=+ok;if(!ok)o.miss+=f.slice(7,-5)+' ';if(Math.abs(df)>1)o.miss+='C:'+f.slice(7,-5)+df+' ';o.lo=Math.min(o.lo,df);o.hi=Math.max(o.hi,df);o.wards+=w.length;o.bf+=r.belowFloor.length;o.p+=r.pockets.length;}}
for(const [n,o] of Object.entries(R) as any)console.log(n,JSON.stringify(o));

DS.sort((a,b)=>a-b);console.log('seat distance m: n',DS.length,'touching',DS.filter(x=>x<0.01).length,'over 50',DS.filter(x=>x>50).length,'max',DS[DS.length-1]);