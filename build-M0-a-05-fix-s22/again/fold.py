import re
W='/home/user/maps-scratch/waves/build-M0-a-05-fix-s22/'; T='/home/user/maps-architecture/plat/'
n=open(W+'drafts/notes.md').read(); c=open(W+'drafts/choice.md').read(); l=open(W+'drafts/clean.md').read()
def sub(s,a,b):
    assert s.count(a)==1,(a,s.count(a)); return s.replace(a,b)
n=sub(n,'`build/M0-a-05-fix-s22`, 2026-12-25; fewer','`build/M0-a-05-fix-s22`, 2026-12-25 and 26; fewer')
n=sub(n,'{{NEAR FIGURES}}','''And in NEAR at full strength at the seed that had been red (465971183, `again/near.log`):
6 002 cases and 8 004 runs under a drawn limit (8 003 hit it), no difference; the readings of the index over the three drawn families 2 431 380 → 2 031 667. LINE 4's drawn batches there: 2 000 batches, 3 036 chains refused in them, 1 488 batches
committed with both a refused chain and one that stood; LINE 5 (iii): 200 ring sets, 116 bridges, 24 committed, each on its two vertices.''')
n=sub(n,'{{TOWNS AGAIN}}','''Those figures are from before the cure of LINE 1; the three
towns run again on the cured source (`again/towns/`) give the same roots, print, commit records, report and readings, to the last digit.''')
n=sub(n,'{{CENSUS}}','''B-FUZZ at 10⁴ a property over S18's 32 seeds (`census/`, `analyse.py`), base = S18's list `M0-a-05-s18-evidence/residual-cases.tsv`: **112 → 112**, case for case (random 66, constructive 18, mandatory 28, fidelity 0; none new, none gone).
That run is from before the cure of LINE 1; six of its seeds run again on the cured source (5501, 7507, −7411, 20261013, −6203, 5101; `again/census/`) give the same counts and the same cases. Class of all 112: LAWFUL, no route within the bound, MAKE-IT-SUCCEED
at M4 (notBuilt #2's residual), as S18 left them. The two registered chains of LINE 5 come on top, 0 → 2, declared and ruled (above).''')
n=sub(n,'({{LADDER}})','''(`again/ladder.log`: refused by cause {}, on the ladder; ladderfuzz.test.ts at full strength is red all the same, N-s22-4)''')
n=sub(n,'the managing session\'s. | the session |\n','''the managing session's. | the session |
| N-s22-4 | **ladderfuzz.test.ts at full strength is NOT green with LINE 4, as the entry expects.** On this base its record `s22-rungs.json` holds the second-rung operations of a kernel without S18: 54 rows at 10 000 networks against none here (`expected [] to equal [[222, bandUnion, null], …(53)]`), five at 1 000 (the declared red, same numbers). The assertions before the literals pass: no problem, no network refused that the base commits. The literals after the first are not reached. So LINE 4's proof on network 7 988 is takenBack.test.ts (c), red under L4-NO-CUT, and the run's own count of refusals (0). The record has to be written anew on a tree with S18 and S22. | the session (M0-a-09's file) |
''')
n=sub(n,'{{GATES}}','''Node 24.12.0, workers as tools/test_budget.py printed before each run; logs under W. W/final is the tree's `packages/kernel`, compared file by file.

- `install --frozen-lockfile` 0; `lint` 0 (GREEN, its probe-red check among the 9 whole-tree checks: `lint5.log`); `build` 0 (`build3.log`); `scan` 0, 120 hits, 120 allowed, 0 unreviewed (`scan4.log`). All four run again after the last append.
- NEAR, full strength, the item's folder and its steps 1 – 2, seed 465971183: 32 of 32 files, 1 400 passed, 0 failed (`again/near.log`).
- LINE 5 (v): 0 (`again/v.log`). The undo oracle (PLAT_UNDO_ORACLE=1, 1 000 runs, seed 20261225; the folder and tx's two door files): 570 passed, 0 failed (`again/undo.log`).
- The tests that read sources from disk, 1 000 runs, seed 20261225: 1 008 passed, 7 red (`again/scan.log`): S18's six of arr/bands with the brief's numbers and vertexcontact 'draw 1525'.
- RELATED@1000, seed 20261225: 576 files, 9 281 passed, 19 red (`again/related.log`), each on a declared list, none a file of this item: Q152's six; derived [100, 79, 343, 1394, 194, 195]; ladder ×3 (222; 1 for 2; 3 for at least 4); ladderfuzz ×2 (0; []);
  hardening 'Q58's partner'; vertexcontact 'draw 1525'; buffer 'Q211: the chain …'; Q296's two ([14, 11] for [13, 11]; [8, 6] for [9, 9]); the site summary's canary; ladder-coverage/entry.test.ts, by the copy's path alone (green in the tree, `again/entry-tree.log`).
  The same 19 with the same messages before the cure of LINE 1; LINE 5 moved none of them.''')
short='''B-FUZZ at 10⁴ over S18's 32 seeds 112 → 112, case for case (six of the seeds again on the final source: equal); the bands' ladder at 10 000 main networks 1 → 0 (network 7 988); the registers 0 → 2 (the two chains of (4), LAWFUL, notBuilt #2's residual)'''
c=sub(c,'{{CENSUS SHORT}}',short)
l=sub(l,'the third seat also `packages/kernel/src/adapters/flatbush.ts`.','The second seat also `packages/kernel/src/adapters/flatbush.ts`; the third (this row\'s writer, who edited no source or test) parts of the three source files, `packages/kernel/test/arr/bands/ladderfuzz.test.ts` and `s22-rungs.json`, `M0.md` § 3.')
l=sub(l,'the lane\'s landed records and lane-log lines','the lane\'s landed records and lane-log lines; `shapeOracle.test.ts` was edited by the first seat and put back byte for byte by the second')
l=sub(l,'(C-0710, C-0711). The second','(C-0710, C-0711). The second')
for s in (n,c,l): assert '{{' not in s,re.findall(r'\{\{.*?\}\}',s)
N=T+'docs/build/checks/M0-a-05-notes.md'; C=T+'docs/build/choices.md'; L=T+'CLEAN-ROOM.md'
a=open(N).read(); assert 'round S22 (lane' not in a; a=a if a.endswith('\n') else a+'\n'
if not n.startswith('\n'): n='\n'+n
open(N,'w').write(a+n.rstrip('\n')+'\n')
b=open(C).read(); assert '| C-0712' not in b; b=b if b.endswith('\n') else b+'\n'
open(C,'w').write(b+c.strip('\n')+'\n')
d=open(L).read().split('\n'); i=[k for k,x in enumerate(d) if x.startswith('| L-1242 ')]; assert len(i)==1 and not any(x.startswith('| L-1243') for x in d)
d.insert(i[0]+1,l.strip('\n')); open(L,'w').write('\n'.join(d))
