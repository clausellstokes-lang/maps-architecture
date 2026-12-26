W='/home/user/wt-prev'
f=W+'/plat/CLEAN-ROOM.md'; L=open(f,encoding='utf-8').read().split('\n')
row="| L-1213 | session/wall-group-17 (the managing session; Claude Code) | 2026-12-26 | the integration tree: three tests of M0-c-05 (`test/growth/s5cd/{capacity,edge,prune}.test.ts`) read the last stage as M0-c-04 S15 hands it on | the notes N-130 and N-131 of M0-c-04; `growth/capacity.ts`, `growth/boundary.ts`, `siting/levelset.ts` and the three tests; no source of another product | the stand-in demand is the stage's quota less its clusters' land; a stage's land counts the pockets its suburbs close in; the wider edge of a top-up is asked for the clusters that fell to a road too; a face of a walled stage is one that has most of itself in the stage (its wall stands on a course of its own since M0-c-02 S10); the edge is the outline, the clusters' rings and the lanes given with them; a street is cut at one of the rings. No source changed |"
assert row.count(' | ')==5
k=max(i for i,l in enumerate(L) if l.startswith('| L-1212 ')); assert not any(l.startswith('| L-1213 ') for l in L)
L.insert(k+1,row); open(f,'w',encoding='utf-8').write('\n'.join(L))
g=W+'/docs/lane-events.log'; t=open(g,encoding='utf-8').read(); t=t if t.endswith('\n') else t+'\n'
open(g,'w',encoding='utf-8').write(t+'2026-12-26 02:10 session/wall-group-17 LANDED on the integration tree: three tests of M0-c-05 read the last stage with its loose clusters (L-1213)\n')
print('laid')
