const W=process.argv[2]+'/'; const L=await import(W+'packages/layout/src/infill/ladder.ts'); const PL=await import(W+'packages/layout/src/infill/planner.ts');
// straight candidate on a rectangle; bounding spine 3 m outside its south side; one portal at x0; the cut 1 m off it. Does each slide?
const cells=PL.cutCells(); let nul=0,n=0,bad=0; const ex:any[]=[];
for(let i=0;i<4000;i++){ const px=7600+(i%500); const slope=(i*31)%600+1; // sloped spine gives irrational arc lengths
 const pts=[{x:0,y:-300-slope},{x:20000,y:-300}]; const len=Math.hypot(20000,slope); const at={x:px,y:Math.round(-300-slope+slope*px/20000)};
 const ring=[{x:0,y:0},{x:20000,y:0},{x:20000,y:9000},{x:0,y:9000}] as any;
 const face={rings:[ring],spines:[{points:pts,halfWidthCm:300+slope,bounding:true,portals:[{at,laneWidthCm:300}]}]} as any;
 const c=L.straightCandidate(face,[ring],{x:px+100,y:0},{x:px+100,y:9000},[0,0],cells,340,'c'); n++; if(c===null){nul++; continue;} const s=c.ends[0].slidCm; if(Math.abs(s-(680-100))>30) {bad++; if(ex.length<3) ex.push([px,slope,s,c.ends[0].point]);}
}
console.log({n,nul,wrongSide:bad,ex});
