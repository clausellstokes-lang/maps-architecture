import {load,dist} from './lib.mts';
for (const tree of [process.argv[2]]) { const k=await load(tree); console.log('=====',tree);
 const run=(name:string,steps:[string,()=>string][],p:any,v:number[],watch:string)=>{console.log('--',name); let s0=k.segs(p,watch); for(const [n,f] of steps){const b=k.segs(p,watch); const r=f(); const a=k.segs(p,watch); const d=b.length&&a.length?dist(b,a):0; console.log('  ',n,r,'| v',k.at(p,v[0],v[1]),b.length&&a.length?`| ${watch} moved ${d.toFixed(2)}`:'',k.probs(p).length?'PROBLEMS '+k.probs(p)[0]:'');}};
 const V=[2000,2000]; let p:any;
 p=k.new(); run('J: two chains ending at v at a corner, rekey joins, A removed',[['A',()=>k.put(p,2,[[200,2000],[3800,2000]],'A')],['C',()=>k.put(p,2,[[2000,1000],V],'C')],['K',()=>k.put(p,2,[V,[2700,2700]],'K')],['C>K',()=>k.rekey(p,2,'C','K')],['drop A',()=>k.drop(p,2,'A')]],p,V,'K');
 p=k.new(); run('R: e with own corner at v on A, cut by rekey at v and rejoined, A removed',[['A',()=>k.put(p,2,[[200,2000],[3800,2000]],'A')],['e',()=>k.put(p,2,[[2000,1000],V,[2700,2700]],'e')],['e>K upper',()=>k.rekey(p,2,'e','K',V,[2700,2700])],['K>e',()=>k.rekey(p,2,'K','e')],['drop A',()=>k.drop(p,2,'A')]],p,V,'e');
 p=k.new(); run('S: one entity two roles, role b removed, then A',[['A',()=>k.put(p,2,[[200,2000],[3800,2000]],'A')],['e/kerb',()=>k.put(p,2,[[1300,2700],V],'e','kerb')],['e/inv corner',()=>k.put(p,2,[[2000,1000],V,[2700,2700]],'e')],['drop e/kerb',()=>k.drop(p,2,'e','kerb')],['drop A',()=>k.drop(p,2,'A')]],p,V,'e');
 p=k.new(); run('T: one entity two chains end at v at a corner (the common two-piece way), A removed',[['A',()=>k.put(p,2,[[200,2000],[3800,2000]],'A')],['K1',()=>k.put(p,2,[[2000,1000],V],'K')],['K2',()=>k.put(p,2,[V,[2700,2700]],'K')],['drop A',()=>k.drop(p,2,'A')]],p,V,'K');
 const P=[2000,1000],Q=[2700,2700];
 for (const D of [['B','A'],['A','B']]) { p=k.new(); run('L: e L1 along the L2 corner of A at v on B; drops '+D,[['B',()=>k.put(p,2,[[200,2000],[3800,2000]],'B')],['A',()=>k.put(p,2,[P,V,Q],'A')],['e L1',()=>k.put(p,1,[P,V,Q],'e')],...D.map((d)=>['drop '+d,()=>k.drop(p,2,d)] as any)],p,V,'e'); }
 p=k.new(); run('L3: same with the drops at L1 of e, then A',[['B',()=>k.put(p,2,[[200,2000],[3800,2000]],'B')],['A',()=>k.put(p,2,[P,V,Q],'A')],['e L1',()=>k.put(p,1,[P,V,Q],'e')],['drop e',()=>k.drop(p,1,'e')],['drop B',()=>k.drop(p,2,'B')]],p,V,'A');
}
