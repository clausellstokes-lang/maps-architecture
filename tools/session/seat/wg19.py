import re
W='/home/user/wt-prev'
f=W+'/plat/CLEAN-ROOM.md'; L=open(f,encoding='utf-8').read().split('\n')
row="| L-1215 | session/wall-group-19 (the managing session; Claude Code) | 2026-12-26 | the integration tree: four tests that M0-e-04 S8's closing check found missing; M0-e-02 S6 (a river widens gradually up to each growth) joined on the slow-rivers round it was built on | the notes N-s8c-1 to N-s8c-4 of M0-e-04 and `test/districts/ribbon.test.ts`; M0-e-02's round S6 and its two rows; no source of another product | `test/districts/ribbon.test.ts`: with no offset the perimeter is clipped to the frame; a corner of 5 ha inside the wall has its own seed beside a suburb of 90 ha; what the wards' limit drops and what stands outside the wall are named in the features' order; the count step moves neither of two parts of a loose ring. Each is red on its own broken form of the code (five tried: the clip, the floor, the order, the two halves of the count step's check). No source of layout is changed. M0-e-02 S6 is the round's own text with its ledger ids renumbered: L-1112, L-1113, C-0608 |"
assert row.count(' | ')==5
k=max((i for i,l in enumerate(L) if re.match(r'\| L-121[0-4] ',l)),key=lambda i:int(L[i][4:8])); assert not any(l.startswith('| L-1215 ') for l in L); print('after',L[k][:9])
L.insert(k+1,row); open(f,'w',encoding='utf-8').write('\n'.join(L))
g=W+'/docs/lane-events.log'; t=open(g,encoding='utf-8').read(); t=t if t.endswith('\n') else t+'\n'
open(g,'w',encoding='utf-8').write(t+"2026-12-26 03:10 session/wall-group-19 LANDED on the integration tree: M0-e-04 S8's closing check joined with four tests it found missing; M0-e-02 S6 joined on M0-e-03 S7 (L-1215)\n")
print('laid')
