import {load} from './lib.mts'; const k=await load('p4'); const {TX,IC,T,A}=k;
const show=(p:any,e:string,pr:any)=>{const R=p.roles;const o:any[]=[];for(let v=0;v<p.slots.vertex.top;v++)if(A.isVertexLive(p,v))for(const r of A.rowsOn(p,'vertex',v))if(A.roleInfo(R.kind[r]).name==='width_knot'&&A.idOf(p,R.entity[r])===e)o.push([R.ordinal[r],p.vertices.x[v]]);o.sort((a,b)=>a[0]-b[0]);return o.map(([i,x])=>`${x}:${pr.values[i]}`).join(' ');};
const run=(n:string,a:number[],ka:number[],b:number[],kb:number[])=>{const p=T.framed();const W=(e:string,xs:number[])=>T.commit(p,2,(o:any)=>IC.insertChain(o,xs.map((x)=>T.pt(x,2000)),[{role:'way',entity:e}],'mandatory',{knots:xs.map((_,i)=>({index:i,role:'width_knot',ordinal:i}))}));W('way:1',a);W('way:2',b);
 const f={knotRole:'width_knot',values:ka,interp:'linear'},t={knotRole:'width_knot',values:kb,interp:'linear'};
 try{const c=T.commit(p,2,(o:any)=>TX.retypeEdges(o,{role:'way',entity:'way:1'},[],[],{from:'way:1',to:'way:2',profiles:[{from:f,to:t}]})); const pr=c.value.profiles[0].to; console.log(n,'way:1',a.map((x,i)=>`${x}:${ka[i]}`).join(' '),'| way:2',b.map((x,i)=>`${x}:${kb[i]}`).join(' '),'=>',show(p,'way:2',pr),'probs',T.allProblems(p).length);}catch(e:any){console.log(n,'THROW',e.message);} };
run('end to end, two values',[500,1500],[400,600],[1500,3500],[900,900.5]);
run('shared 1500-3000',[500,2000,3000],[100,300,400],[1500,3500],[800,900]);
run('shared, from knot at the to end',[500,1500,3000],[100,300,400],[1500,3500],[800,900]);
