import sys
sys.path.insert(0,'/home/user/maps-scratch/waves/check-M0-b-03')
import mutants as B
B.D='/home/user/maps-scratch/waves/check-M0-b-03-s16'
import threading, queue
W=B.W
H="handOn(r, { widths, live }, sc);"
E="        enter(job, r);\n"
T="      if (r.ok) enter(job, r.value);\n"
B.TOWN=[(['bench/test/plan-first/written-integrated.test.ts'],'seed 4$')]
M=[
('base',1,W,H,H+' ','source as landed (control)',True),
('W3c',1,W,H,"handOn(r, { widths, live: [] }, sc);",'ENTRY: live list left empty, grouped',True),
('W5c',1,W,H,"handOn(r, { widths, live }, {});",'ENTRY: sink not told, grouped',False),
('W18',1,W,T+"      else results.set(job.district, r);","      results.set(job.district, r);",'ENTRY: today result not entered',False),
('X1',1,W,T,"      if (r.ok) { for (const w of r.value.ways) ways.set(w.id, w); results.set(job.district, r); }\n",'today: seams not entered',False),
('X2',1,W,T,"      if (r.ok) { shared.seams = r.value.seams; results.set(job.district, r); }\n",'today: ways not entered',False),
('X3',1,W,H,H+" live.push(...r.minted);",'live entries twice',True),
('X4',1,W,H,H+" handOn({ ...r, minted: [] }, { widths, live }, sc);",'sink told twice',False),
('X5',1,W,H,"handOn(r, { widths, live: job === items[0].job ? live : [] }, sc);",'live: only first district of a batch',True),
('X6',1,W,H,"handOn(r, { widths, live }, job === items[0].job ? sc : {});",'sink: only first district of a batch',True),
('X7',1,W,H,"handOn(r, { widths: new Map(), live }, sc);",'widths not handed on',False),
('X8',1,W,E,"        shared.seams = r.seams;\n        results.set(job.district, ok(r));\n",'write: ways not entered',False),
('X9',1,W,E,"        for (const w of r.ways) ways.set(w.id, w);\n        results.set(job.district, ok(r));\n",'write: seams not entered',True),
('X10',1,W,"shared.seams, contextOf(job), sc, k);","shared.seams, { ...contextOf(job), live: [...live] }, sc, k);",'today: live list a copy',False),
('X11',1,W,"shared.seams, contextOf(job), sc, k);","shared.seams, contextOf(job), {}, k);",'today: sink not told',False),
('X12',1,W,"  ctx.live.push(...result.minted);","  ctx.live.push(...result.minted.slice(1));",'handOn: one minted entry lost',True),
]
q=queue.Queue()
for m in M: q.put(m)
ts=[threading.Thread(target=B.worker,args=(f'/home/user/maps-scratch/waves/check-M0-b-03/{x}',q)) for x in ('m1','m2')]
[t.start() for t in ts]; [t.join() for t in ts]
open(B.D+'/mut/done','w').write('done\n')
