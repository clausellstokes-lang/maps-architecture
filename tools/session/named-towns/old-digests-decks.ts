import { createRng, STAGES } from '@@/packages/kernel/src/index.ts';
import { s3Slice, RIVER_BLUEPRINT, flatFixture } from '@@/packages/layout/src/index.ts';
import { derived, digestOf, EVEN, onGround, smallSite } from '@@/packages/layout/test/siting/support.ts';
const o:any={rings:{walls:2,growth:1.6}};
if(process.argv[2]==='land'){console.log('land now',digestOf(s3Slice(smallSite(3,{tables:EVEN}))),digestOf(s3Slice(flatFixture(2,{tables:EVEN}))),'old split',digestOf(s3Slice(smallSite(3,{tables:EVEN,...o}))),digestOf(s3Slice(flatFixture(2,{tables:EVEN,...o})))); process.exit(0);}
const SMALL:any={size:{rung:'CITY',aspect:1,areaHa:30},site:{relief:'plain',river:{inflowBearingCdeg:27_000,mouth:'none'}},terrain:'base',walledHa:6};
const R900:any={...RIVER_BLUEPRINT,size:{...RIVER_BLUEPRINT.size,areaHa:900},walledHa:30};
for(const [bp,seed,d] of [[SMALL,1409296145,'e6fdc549170fc38f'],[SMALL,27,'4b6a270a5622fa55'],[R900,12,'1d4098342351ab16'],[SMALL,396602230,'05cfb37dc0756b84'],[SMALL,765046355,'4a81a4f38879f181'],[SMALL,914597522,'8cdd1a155f234fc0'],[SMALL,3484178840,'6a76a6c1420adb98'],[R900,290,'ef755395ed9e0af8']] as any){
 const r=derived(bp,seed).slice!; const w=r.site.land.walledHa;
 const st=(c:any,a=0)=>createRng().stream(r.site.townKey,STAGES.S3,c,{reroll:0,attempt:a,epoch:0,salt:0});
 // the old split: 0.55/0.33/0.12 of the whole, walled share .88
 const R=(v:number)=>Math.round(v*1e6)/1e6; const site:any={...r.site,stream:st,land:{...r.site.land,riverLimitM:1000,stagesHa:[R(w*.55/.88),R(w*.33/.88),R(w*.12/.88)],regimes:['dense_core','walled_rings','ribbon']}};
 const s=s3Slice(site); console.log(seed,'gates',s.gates.length,'bank',s.bank!==null,digestOf(s),d,digestOf(s)===d);
}
