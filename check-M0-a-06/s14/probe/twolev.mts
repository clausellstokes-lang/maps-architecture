// check/M0-a-06-close-s14: one entity's row on one edge at two levels (own.mts seeds 8214, 9432 reduced). base = tree.
const W=process.argv[2];
const TX=await import(`${W}/src/tx/index.ts`),IC=await import(`${W}/src/insert/insertChain.ts`),T=await import(`${W}/test/tx/support.ts`),I=await import(`${W}/src/invariants/index.ts`),IO=await import(`${W}/src/io/index.ts`);
const run=(name:string,puts:[number,string,number[][],boolean][])=>{ const p=T.framed(); const out:string[]=[];
 for(const [l,e,pts,closed] of puts){ let r:any; try{ r=TX.tx(p,T.spec(l,{rederivesFrom:0}),(o:any)=>IC.insertChain(o,pts.map(([x,y])=>T.pt(x,y)),[{role:'invisible',entity:e}],'mandatory',{closed})); }catch(x:any){ out.push('THROWS '+x.message); break; }
  if(!r.ok){ out.push(`refused ${r.code} ${String(r.detail).slice(0,120)}`); continue; }
  const ci=I.checkCI(p,{refs:[]}).filter((x:any)=>x.class==='hard'&&!x.holds).map((x:any)=>x.problems[0]); let enc='encodes'; try{ IO.encodeArena(p); }catch(x:any){ enc='encodeArena THROWS: '+x.message; }
  out.push(`ok${ci.length?' ROW '+ci[0].slice(0,170):''}; ${enc}`); }
 console.log(name+':\n  '+out.join('\n  ')); };
const rect=[[1040,1040],[2960,1040],[2960,1680],[1040,1680]], sq=[[1040,1680],[1680,1680],[1680,2960],[1040,2960]];
run('A: L1 rect c, L3 square x sharing (1040,1680)-(1680,1680), L2 rect x along the L1 rect',[[1,'c:0',rect,true],[3,'x:2',sq,true],[2,'x:2',rect,true]]);
run('B: the same, the L2 chain open along the shared side only',[[1,'c:0',rect,true],[3,'x:2',sq,true],[2,'x:2',[[2960,1680],[1040,1680]],false]]);
run('C: an L3 chain of x, then an L2 chain of x over it and beyond',[[3,'x:2',[[1000,1000],[1500,1000]],false],[2,'x:2',[[1000,1000],[2500,1000]],false]]);
run('D: an L2 chain of x, then an L3 chain of x along part of it',[[2,'x:2',[[1000,1000],[2500,1000]],false],[3,'x:2',[[1000,1000],[1500,1000]],false]]);
run('E: as C with another entity at L2 (control)',[[3,'x:2',[[1000,1000],[1500,1000]],false],[2,'y:2',[[1000,1000],[2500,1000]],false]]);
run('F: as B with another entity y at L2 (control)',[[1,'c:0',rect,true],[3,'x:2',sq,true],[2,'y:2',[[2960,1680],[1040,1680]],false]]);
run('G: as B without the L1 rect under it',[[3,'x:2',sq,true],[2,'x:2',[[2960,1680],[1040,1680]],false]]);
