const R = '/home/user/maps-architecture/plat/packages/layout/';
const L = await import(R+'src/index.ts') as any; const { stageText, ok } = await import(R+'../kernel/src/index.ts') as any; const S = await import(R+'test/enceinte/support.ts') as any;
const seed = Number(process.argv[2]), bp = process.argv[3]==='flat'?L.FLAT_BLUEPRINT:L.RIVER_BLUEPRINT; const reg = L.createRegistry(); L.registerBase(reg); const pr = reg.products.get('base');
const kept = pr.stages.map((x: any) => ['S1','S2','S3','S4'].includes(stageText(x.id)) ? x : Object.freeze({ ...x, run: () => ok({}) })); pr.stages.splice(0, pr.stages.length, ...kept);
const o = L.run(reg, { ...bp, seed }, { kind: 'all' }, { arenas: () => [L.baseArena(bp)] }); const sl = o.model.data.get('s3.slice'); const k=o.model.kernel; const p=k.plat({layer:'ground',part:0});
const wall=S.closedChain(p,S.WALL); const es=S.edgesOf(p); console.log(o.report.bugs, JSON.stringify(o.model.data.get('s3.commit').traced.report.course));
for (const g of sl.gates) { const inc=es.filter((e:any)=>[e.a,e.b].some((q:any)=>q.x===g.at.x&&q.y===g.at.y)); const r=sl.routes.find((q:any)=>q.ordinal===g.ordinal);
 console.log(g.ordinal, g.at, inc.map((e:any)=>{const q=(e.a.x===g.at.x&&e.a.y===g.at.y)?e.b:e.a; return `${q.x},${q.y} ${S.insideRing(wall,q)?'in':'out'} [${e.rows.map((x:any)=>x.role+':'+x.entity).join(' ')}]`;}).join(' | ')); }
console.log(JSON.stringify(o.model.data.get('s4').report.rungs));
