import subprocess
R='/home/user/maps-architecture'
def sh(*a,**k): return subprocess.run(a,capture_output=True,text=True,cwd=k.get('cwd',R))
assert sh('git','status','--short').stdout.strip()=='' , 'live tree not clean'
r=sh('python3','/home/user/maps-scratch/a05s18/seam2_edit.py',R); print(r.stdout[-600:],r.stderr[-600:]); assert r.returncode==0
p=R+'/plat/CLEAN-ROOM.md'; s=open(p,encoding='utf-8').read(); assert '| L-1009 ' not in s
row="| L-1009 | session/a05s18-seam-2 (the managing session; Claude Code) | 2026-12-25 | SIX TESTS OF THE BAND OPERATIONS HELD COUNTS THAT THE GATE ROUTE MOVED (M0-a-05's round S18, the 133rd landing; found by the builder of M0-a-05 S21 on the kernel base). They count how often a fall-back is needed on random networks, and the gate route makes it rarer; no refusal is new. `test/arr/bands/s22-rungs.json` is made anew by running both families whole: the main family commits 10 000 of 10 000, the widened one 2 000 of 2 000, and nothing stays refused; its new key `unswitched` names the 26 networks that commit only with the seam rule switched off by hand, which `ladder.test.ts` (v) reads. `test/arr/bands/ladderfuzz.test.ts` holds the new counts, and the test that shows the ladder's own teeth stands on the widened family. `test/arr/bands/derived.test.ts`: the counts of the one fixed case of seed 279049297. One network of the main family, number 7988, still ends in a false refusal of the index check at FULL strength; its cure is LINE 4 of M0-a-05's round S22. | plat/packages/kernel/test/arr/bands/{derived,ladder,ladderfuzz}.test.ts, plat/packages/kernel/test/arr/bands/s22-rungs.json; plat/packages/kernel/src/insert/insertChain.ts, plat/packages/kernel/src/index/{spatial,fresh}.ts (read) | On the head: ladder and ladderfuzz 15 of 15 at 1 000 runs, derived's fixed case green, lint of the changed files 0; with LINE 4's cure laid beside it the whole of ladderfuzz at full strength 6 of 6. No source changes. |"
assert row.count(' | ')==5,row.count(' | ')
L=s.split('\n'); i=[k for k,l in enumerate(L) if l.startswith('| L-1008 ')]; assert len(i)==1
L.insert(i[0]+1,row); open(p,'w',encoding='utf-8').write('\n'.join(L))
q=R+'/docs/lane-events.log'; t=open(q,encoding='utf-8').read(); assert t.endswith('\n')
import datetime
now=datetime.datetime.utcnow().strftime('%Y-%m-%d %H:%M')
t+=now+" session/a05s18-seam-2 LANDED plat/packages/kernel/test/arr/bands/{derived,ladder,ladderfuzz}.test.ts plat/packages/kernel/test/arr/bands/s22-rungs.json (counts of the fall-back that the gate route of M0-a-05 S18 makes rarer) plat/CLEAN-ROOM.md (L-1009) plat/docs/build/landed/M0-a-09.json\n"
open(q,'w',encoding='utf-8').write(t); print('laid')
