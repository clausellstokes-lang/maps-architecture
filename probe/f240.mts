// @ts-nocheck
const [plat]=process.argv.slice(2); const L = await import(plat+'/packages/layout/src/index.ts');
for (const [s,x,y] of [[5,-75188,13007],[12,74397,-7003]]) { const q=L.s3Slice(L.flatFixture(s,{frameAreaHa:240,walledHa:220})); const l=q.levelSet; const La=q.lattice;
 console.log(s,'half',q.site.frame.widthCm/2,'area',q.site.land.stagesHa,'passes',l.smoothPasses); const o=l.outline; let k=0,b=1/0; o.forEach((p,i)=>{const d=Math.hypot(p.x-x,p.y-y); if(d<b){b=d;k=i;}}); console.log(b,JSON.stringify(Array.from({length:13},(_,i)=>{const p=o[(k-6+i+o.length)%o.length]; return [p.x,p.y];})));
 let mx=0; La.points.forEach((p,i)=>{ if(La.interior[i]) mx=Math.max(mx,Math.abs(p.x)); }); console.log('max interior |x|',mx,'gates',JSON.stringify(q.gates.map(g=>[g.at.x,g.at.y])),'edges to rim',l.contourEdges.filter(([u,v])=>La.rim[v]).length); }
