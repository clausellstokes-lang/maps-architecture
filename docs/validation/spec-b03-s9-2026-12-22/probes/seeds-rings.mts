const W=process.argv[2]+'/'; const F=await import(W+'packages/layout/src/infill/bentCutFabric.ts') as any; const P=(x:number,y:number)=>({x,y});
const big=[P(0,0),P(4000,0),P(4000,3000),P(0,3000)], parent=[[P(-100,-100),P(9000,-100),P(9000,3100),P(-100,3100)]];
for(const [n,t] of [['1x200',[P(5000,0),P(5200,0),P(5200,1)]],['5x33',[P(5000,0),P(5033,0),P(5033,5)]],['200x300',[P(5000,0),P(5300,0),P(5300,200),P(5000,200)]]] as any) console.log(n,F.seedsIn([t,big],parent));
