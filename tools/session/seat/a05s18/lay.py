import subprocess,re
R='/home/user/maps-architecture'
def sh(*a,**k): return subprocess.run(a,capture_output=True,text=True,cwd=k.get('cwd',R))
assert sh('git','status','--short').stdout.strip()=='' , 'live tree not clean'
r=sh('git','apply','--index','/home/user/maps-scratch/a05s18/seam.diff'); assert r.returncode==0,r.stderr
sh('git','reset','-q')
p=R+'/plat/CLEAN-ROOM.md'; s=open(p,encoding='utf-8').read(); assert '| L-1008 ' not in s
row="| L-1008 | session/a05s18-seam-1 (the managing session; Claude Opus 5.6, Claude Code) | 2026-12-25 | TWO TESTS OF THE BAND OPERATIONS HELD A REFUSAL THAT THE GATE ROUTE CURES (M0-a-05's round S18, the 133rd landing; its checker's note N-s18c-7). Both stood on one network of the random family, seed 20261011 draw 1525 (counted from 1): a run of a kerb had no way between two spines, so the read was refused. The insertion lays that run through a gate now. `test/arr/bands/hardening.test.ts`: the network commits at both levels, tiles exactly and keeps no spur. `test/arr/bands/vertexcontact.test.ts`: it joins the networks that read and commit beside a contact at one vertex; the promise it held (C-0380 (2): where the edge spines' kerb is refused, the whole read is refused with it and nothing is written) stands on a new witness, seed 11 draw 2404, one of four found among 160 000 networks. | plat/packages/kernel/test/arr/bands/{hardening,vertexcontact}.test.ts; plat/packages/kernel/test/arr/bands/bfuzz.test.ts and plat/packages/kernel/src/arr/kerb.ts (read) | On the merged tree: the two files 43 of 43 (2 red of 42 before); the new witness is red where a refused read is taken for an empty one; test/insert 1 218 of 1 218 at 1 000 runs; layout's test/districts/q133.test.ts 8 of 8 as it stands. No source changes. |"
assert row.count(' | ')==5,row.count(' | ')
L=s.split('\n'); i=[k for k,l in enumerate(L) if l.startswith('| L-1007 ')]; assert len(i)==1
L.insert(i[0]+1,row); open(p,'w',encoding='utf-8').write('\n'.join(L))
q=R+'/docs/lane-events.log'; t=open(q,encoding='utf-8').read(); assert t.endswith('\n')
t+="2026-12-25 14:42 session/a05s18-seam-1 LANDED plat/packages/kernel/test/arr/bands/{hardening,vertexcontact}.test.ts (two tests that held a refusal the gate route of M0-a-05 S18 cures; the promise of C-0380 (2) on a new witness) plat/CLEAN-ROOM.md (L-1008) plat/docs/build/landed/M0-a-09.json\n"
open(q,'w',encoding='utf-8').write(t); print('laid')
