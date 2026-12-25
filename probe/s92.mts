const P=process.argv[2]; const S=await import(P+'/packages/layout/test/growth/s5ab/support.ts'); const L=await import(P+'/packages/layout/src/index.ts');
const g=S.grow(L.flatFixture(Number(process.argv[3]))); const st=g.growth.stages[2]; console.log(Object.keys(st).join(' ')); const b=st.boundary??g.growth.boundaries?.[2]; console.log(b&&Object.keys(b).join(' '));
const len=(o:any)=>{let p=0;for(let i=0;i<o.length;i++)p+=Math.hypot(o[(i+1)%o.length].x-o[i].x,o[(i+1)%o.length].y-o[i].y);return p;};
console.log(st.count, b?.set&&[b.set.outline.length,len(b.set.outline),b.set.contour?.length&&len(b.set.contour), b.set.filled]);
const o=b.set.outline, c=b.set.contour; const on=new Set(o.map((p:any)=>p.x+','+p.y)), cn=new Set(c.map((p:any)=>p.x+','+p.y)); console.log('contour not in outline',c.filter((p:any)=>!on.has(p.x+','+p.y)).length,'outline not in contour',o.filter((p:any)=>!cn.has(p.x+','+p.y)).length);
console.log('gates',st.crossings?.length,'unserved',JSON.stringify(st.unserved??''));
