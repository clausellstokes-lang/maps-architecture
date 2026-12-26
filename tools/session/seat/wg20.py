import re
W='/home/user/wt-prev'
b=W+'/plat/packages/layout/test/siting/bank.test.ts'; t=open(b,encoding='utf-8').read(); a="[RELIEF_60, 38, '7bb5146cb9e804b1', ['near']]"; assert t.count(a)==1
open(b,'w',encoding='utf-8').write(t.replace(a,"[RELIEF_60, 38, '2c98b9c41187fb2a', ['near']]"))
f=W+'/plat/CLEAN-ROOM.md'; L=open(f,encoding='utf-8').read().split('\n')
row="| L-1216 | session/wall-group-20 (the managing session; Claude Code) | 2026-12-26 | the integration tree: M0-c-04 S14's closing check joined with the two tests it found missing; M0-c-02 S18 as built (a wall crosses a river by the short way) joined; one recorded digest of another item's test | the check's verdict and its notes N-141 to N-150 (N-94 to N-103 on its own branch), which hold the text of both tests; M0-c-02's notes N-160 to N-169; no source of another product | `test/growth/s5ab/later-bank.test.ts`: by a river of 25 m the far bank across from the wall stays open ground and the last stage stands on it (red here until M0-c-04 S20 is joined, for the one clause 'the land is exact', as four older titles of the same group are); the quay's nodes and the bounding river's are rim, each kind for itself. `test/siting/bank.test.ts`: the digest of relief-60 CITY 38's slice, whose second gate moves by 19.8 m with the first wall. No source of mine |"
assert row.count(' | ')==5
k=max((i for i,l in enumerate(L) if re.match(r'\| L-121[0-5] ',l)),key=lambda i:int(L[i][4:8])); assert not any(l.startswith('| L-1216 ') for l in L); print('after',L[k][:9])
L.insert(k+1,row); open(f,'w',encoding='utf-8').write('\n'.join(L))
g=W+'/docs/lane-events.log'; t=open(g,encoding='utf-8').read(); t=t if t.endswith('\n') else t+'\n'
open(g,'w',encoding='utf-8').write(t+"2026-12-26 03:55 session/wall-group-20 LANDED on the integration tree: M0-c-04 S14's closing check joined with two tests it found missing; M0-c-02 S18 as built joined; one digest of siting/bank.test.ts (L-1216)\n")
print('laid')
