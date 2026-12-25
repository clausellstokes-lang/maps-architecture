import hashlib
R='/home/user/maps-architecture/plat/'
f=R+'docs/build/choices.md'; s=open(f).read()
x=" The further round s9 (lane build/M0-c-03-fix-s9, 2026-12-25) added the tests of the closing check's rows B-s7-A (the first dry place is taken where the foot is wet) and B-s7-B (no row of `outward` for a road given up for water); no source changed and no output moved."
assert s.count(x)==1 and 'C-0607' not in s
s=s.replace(x,'')
row="""| C-0607 | 2026-12-25 | build/M0-c-03-fix-s9 (M0-c-03, flow-7 stage group S; the further round of the item's hardening round S7; the closing check's rows B-s7-A and B-s7-B; J264 / N-58; a Claude Code cloud container — linux:Intel(R) Xeon(R) Processor @ 2.10GHz:4cpu:16gib, Node 24.12.0) | §4.3 *Routes*, *Result*; C-0605 (3), C-0606 (1) — **adds tests to both; supersedes and amends nothing; NO SHIFT** | **Tests only; no source is changed and no output moves.** Two sentences that stand in C-0606 (1) and C-0605 (3) are held by tests now. B-s7-A: a road takes the FIRST place at the frame its way to is dry, also where the way to the other place, the foot on the nearest side, is water. B-s7-B: the record `outward` has a row for a road that stands and none for one given up for water; its rows are the outward parts of `routes`, in their order. **Census:** not run again, the source being the same bytes: 1 of 1 493 towns refused on the base and on the tree (the closing check's count). | Two mutants of the closing check, one on each sentence, left the whole folder as it was. | `packages/layout/test/backbone/outward.test.ts`: 'dry straight on, across water to the nearest side …', 'river CITY 10 …', 'a road out given up for water has no row …', and the helpers `readEnds` and `rowsAreRoads`. Mutants X-1 and X-2 red, in `checks/M0-c-03-notes.md`, 'Hardening round S7, the further round'. |
"""
i=s.index('| C-0670 |'); s=s[:i]+row+s[i:]
open(f,'w').write(s)
l=[q for q in s.split('\n') if q.startswith('| C-0606 |')][0]
print('C-0606',hashlib.sha256(l.encode()).hexdigest()[:16])
f=R+'docs/build/checks/M0-c-03-notes.md'; s=open(f).read()
a="No choice was made: C-0606 names the new tests in its last cell."; assert s.count(a)==1
s=s.replace(a,"The round's choices row is C-0607."); open(f,'w').write(s)
f=R+'CLEAN-ROOM.md'; s=open(f).read()
a="one sentence in C-0606's last cell, this row"; assert s.count(a)==1
s=s.replace(a,"C-0607, this row"); a="the first rows of `choices.md`, this ledger's last rows."; assert s.count(a)==1
s=s.replace(a,"the first and last rows of `choices.md`, `tools/landed/landed.mjs` by one search, this ledger's last rows."); open(f,'w').write(s)
