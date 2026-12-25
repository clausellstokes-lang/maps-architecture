// check/M0-a-06-close-s14: the hand cases of demotion.test.ts with every shape laid the other way round (rev mask), judged as the test's `sound`.
const W=process.argv[2];
const TX=await import(`${W}/src/tx/index.ts`),IC=await import(`${W}/src/insert/insertChain.ts`),T=await import(`${W}/test/tx/support.ts`),I=await import(`${W}/src/invariants/index.ts`),IO=await import(`${W}/src/io/index.ts`);
const js=(e:any)=>JSON.stringify(e,(k,v)=>ArrayBuffer.isView(v)?[...(v as any)]:v);
type Put={level:number,entity:string,points:number[][],closed?:boolean};
const chain=(level:number,entity:string,...points:number[][]):Put=>({level,entity,points});
const square=(level:number,entity:string,x:number,y:number,side:number):Put=>({level,entity,closed:true,points:[[x,y],[x+side,y],[x+side,y+side],[x,y+side]]});
const A=[[1900,400],[3200,500]],A2=[[1900,2400],[3200,2500]],APART=chain(2,'m',[1100,1000],[903,1223]),SHORT=[[1200,1100],[1300,1100]];
const big=(l:number,e:string)=>square(l,e,1000,1000,1500),small=(l:number,e:string)=>square(l,e,1500,1500,400);
const CASES:{name:string,puts:Put[],level:number,gone:string[]}[]=[
 {name:'four steps',puts:[chain(1,'a',...A),APART,chain(3,'b',...A)],level:1,gone:['a']},
 {name:'four steps closed',puts:[square(1,'a',1900,400,500),APART,square(3,'b',1900,400,500)],level:1,gone:['a']},
 {name:'H1',puts:[small(1,'c'),big(2,'big'),big(3,'b'),chain(3,'b1',...SHORT)],level:2,gone:['big']},
 {name:'H2',puts:[big(1,'big'),small(1,'small'),big(3,'b'),small(3,'b2'),chain(3,'b1',...SHORT)],level:1,gone:['big','small']},
 {name:'H2 riders L2',puts:[big(1,'big'),small(1,'small'),big(2,'b'),small(2,'b2'),chain(2,'b1',...SHORT)],level:1,gone:['big','small']},
 {name:'two chains one entity',puts:[chain(1,'a',...A),chain(1,'a',...A2),APART,chain(3,'b',...A),chain(3,'b1',...A2)],level:1,gone:['a']},
 {name:'riders two levels',puts:[chain(1,'a',...A),chain(1,'a',...A2),APART,chain(3,'b',...A),chain(4,'b1',...A2)],level:1,gone:['a']},
 {name:'ring in ring no L3',puts:[big(1,'big'),small(1,'small'),chain(2,'m',[300,300],[600,300]),big(3,'b'),small(3,'b2')],level:1,gone:['big','small']},
 {name:'island beside chain',puts:[small(1,'c'),chain(1,'a',...A),chain(3,'b',...A)],level:1,gone:['a']},
 {name:'L4 ring with L2 ring',puts:[square(2,'x',3270,2525,230),square(3,'b',3270,2525,230),square(4,'x',1680,1040,1280)],level:2,gone:['x']},
 {name:'R1',puts:[small(1,'a'),small(3,'b')],level:1,gone:['a']},
 {name:'R2',puts:[small(3,'q'),chain(3,'a',[1000,1400],[2400,1900]),chain(4,'b',[1000,1400],[2400,1900])],level:3,gone:['a']},
 // three deep, one entity, riders at L3; an island of L1 kept inside the innermost
 {name:'three rings one entity + kept island',puts:[square(1,'k',1700,1700,100),square(1,'a',1000,1000,1500),square(1,'a',1300,1300,900),square(1,'a',1550,1550,400),APART,square(3,'b',1000,1000,1500),square(3,'b2',1300,1300,900),square(3,'b3',1550,1550,400)],level:1,gone:['a']},
];
let bad=0,runs=0;
for(const c of CASES){ const n=c.puts.length; for(let mask=0;mask<(1<<n);mask++){ runs++; const p=T.framed(); let why='';
  try{ c.puts.forEach((q,i)=>{ const pts=(mask>>i)&1?q.points.slice().reverse():q.points; const r=TX.tx(p,T.spec(q.level,{rederivesFrom:0}),(o:any)=>IC.insertChain(o,pts.map(([x,y])=>T.pt(x,y)),[{role:'invisible',entity:q.entity}],'mandatory',{closed:q.closed===true})); if(!r.ok) throw new Error('put refused '+r.code); });
   const r=TX.tx(p,T.spec(c.level,{rederivesFrom:0}),(o:any)=>{ let q:any; for(const e of c.gone){ q=TX.removeEdges(o,{role:'invisible',entity:e}); if(!q.ok) return q; } return q; }); if(!r.ok) throw new Error('removal refused '+r.code+' '+r.detail);
   const ap=T.allProblems(p); if(ap.length) why=ap[0]; else { const ci=I.checkCI(p,{refs:[]}).filter((x:any)=>x.class==='hard'&&!x.holds); if(ci.length) why='row: '+ci[0].problems[0]; else { const e=IO.encodeArena(p),z=IO.decodeArena(e,p.key); if(!z.ok) why='no load '+z.detail; else if(js(IO.encodeArena(z.value))!==js(e)) why='bytes differ'; } }
  }catch(e:any){ why='THROWS '+e.message; }
  if(why){ bad++; if(bad<=12) console.log(`BAD ${c.name} mask ${mask.toString(2).padStart(n,'0')}: ${why.slice(0,160)}`); } } }
console.log(`hand3: ${runs} runs (every case, every subset of its shapes reversed), bad ${bad}`);
