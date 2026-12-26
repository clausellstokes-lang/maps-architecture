import json
W='/home/user/wt-eh'
p=W+'/plat/docs/build/M0-work.json'; t=open(p,encoding='utf-8').read()
a='''     "plat/packages/layout/src/growth/mainRoads.ts",'''
import re
m=re.search(r'\n( *)"plat/packages/layout/src/growth/mainRoads\.ts",\n',t); assert m and len(re.findall(r'"plat/packages/layout/src/growth/mainRoads\.ts"',t))==1,(m,)
ind=m.group(1); add=''.join(f'{ind}"plat/packages/layout/src/growth/{n}.ts",\n' for n in('clusters','shared','wallside')); t=t[:m.end()]+add+t[m.end():]; json.loads(t)
open(p,'w',encoding='utf-8').write(t)
f=W+'/plat/CLEAN-ROOM.md'; L=open(f,encoding='utf-8').read().split('\n')
row="| L-1212 | session/wall-group-16 (the managing session; Claude Code) | 2026-12-26 | the integration tree: M0-c-04 S15 as its build seat left its code and its tests (its rows C-0860 and L-1430, its notes and its check follow when the round has landed); the work list names `growth/{clusters,shared,wallside}.ts` among M0-c-04's own | the round's order; the two places where it meets M0-c-04 S14, read whole: `heldBoundary` of `growth/mainRoads.ts` and `capacityStep` of `growth/capacity.ts`; no source of another product | the last stage's field, its weights, rows and clusters are asked on the lattice S14 makes for that stage; `EVEN_ROWS` in `test/growth/s5ab/made.ts` has its type written out, which the whole build asks for. Whole towns laid on this form: six from bare ground to blocks, none refused |"
assert row.rstrip().count(' | ')==5 and not any(l.startswith('| L-1212 ') for l in L)
k=max(i for i,l in enumerate(L) if l.startswith('| L-1211 ')); L.insert(k+1,row); open(f,'w',encoding='utf-8').write('\n'.join(L))
g=W+'/docs/lane-events.log'; s=open(g,encoding='utf-8').read(); s=s+('' if s.endswith('\n') else '\n')+"2026-12-26 01:05 session/wall-group-16 LANDED M0-c-04 S15 as built (f00dbf9cc) on the integration tree, M0-c-05, M0-e-04 and M0-x-04 files on loan, docs/build/M0-work.json (L-1212)\n"; open(g,'w',encoding='utf-8').write(s); print('laid')
