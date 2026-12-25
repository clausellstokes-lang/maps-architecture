R='/home/user/maps-architecture/plat/'
D='/home/user/maps-scratch/waves/build-M0-c-02-s17/'
import re
near=open(D+'near.log').read()
print(near); print(re.findall(r'(Test Files.*|Tests .*)',open(D+'scan1000.log').read()))
seed=re.search(r'seed (-?\d+)',near).group(1)
p=re.search(r'(\d+) of (\d+) files, (\d+) tests passed, (\d+) failed',near).groups()
NEAR=f"{p[1]} files, {p[2]} passed, {p[3]} red"
# notes
f=R+'docs/build/checks/M0-c-02-notes.md'; s=open(f).read()
assert 'N-128' not in s
s=s.rstrip('\n')+f"""

## Further round S17 of hardening round S16 (`build/M0-c-02-fix-s17`, 2026-12-25)

The one failing line of `M0-c-02-s16.md`: LINE 5, a missing test. Tests alone: no line under `src/` changes, so no output
moves and the refusal census stands as N-119 and the closing check have it (0 before, 0 after, on 188 towns).

128. **N-128 LINE 5: pinned. N-125 (a) closed with it.** `repair.test.ts`, LINE 3, 'SENT BACK', two made cases of one test, on
    the square of half width 381 m with arcs of 40 m, four crossing streets, the west street and the round pond of the
    check's witness. (1) The witness itself: gate 0, which the first putting sets at (32098, 39116), stands at its street's
    `at`, (38100, 35094), told once as 'missed'. (2) The same with the first street's line run on to (50561, 21000) and
    (30000, 21000), so that it meets the cut line again 141 m from the old place: gate 0 stands at its `at`, told once as
    'far'. In both the gate stands once on the line, `held` holds nothing else, and no point of the line comes within
    26 cm of a side that is not its neighbour. The gate is asked for by its coordinates and not through `bent` (N-122).
    A smaller witness was looked for: without the pond, or without any one of the four streets, the mutant changes nothing.

    | mutant of `putGate`, LINE 3's block run on it in a mirror | red in |
    |---|---|
    | none (the control) | nothing: 21 of 21 |
    | `gates[index] = old;` taken out (the check's 3w) | both cases of 'SENT BACK' and no other test: (32098, 39116) and (32334, 38958) for (38100, 35094) |
    | the 3 bands not asked in the putting again (3s, N-125 (a), green until now) | 'SENT BACK' (2) alone: (37693, 21000) |
    | the reason always 'missed' | 'SENT BACK' (2) alone |
    | the reason always 'far' | 'SENT BACK' (1), ORDER |

    N-125 (b) and N-126 stay open as notes (M4); N-122, N-123 and N-124 are untouched.
129. **N-129 the gates of the further round.** Install, lint (`probe-red ok`), build exit 0; the content scan 0 unreviewed.
    NEAR, `test/enceinte` whole at full strength with PLAT_SITE_SEEDS=full (seed {seed}): {NEAR}, N-97's
    seven by their names. The files that read sources from disk at 1 000 runs: 8 files, SCANTESTS passed. The neighbours
    were not run again: the source is the one N-121 ran them on, to the byte.
"""
t=re.search(r'Tests\s+(\d+) passed \(\d+\)',re.sub(r'\x1b\[[0-9;]*m','',open(D+'scan1000.log').read())).group(1)
s=s.replace('SCANTESTS',t)
open(f,'w').write(s)
E='a Claude Code cloud container — linux:Intel(R) Xeon(R) Processor @ 2.10GHz:4cpu:16gib, Node 24.12.0'
def after(path,key,row):
    L=open(path).read().split('\n'); i=[k for k,l in enumerate(L) if l.startswith(key)]; assert len(i)==1
    L.insert(i[0]+1,row); open(path,'w').write('\n'.join(L))
after(R+'docs/build/choices.md','| C-0700 |',f"| C-0701 | 2026-12-25 | build/M0-c-02-fix-s17 (M0-c-02, flow-7 stage group S; the further round of the session's hardening round S16, on LINE 5 of `checks/M0-c-02-s16.md` and note N-125 (a); {E}) | §4.4 S5a *Trace* (2), (3); C-0700 (3) | **A gate that the putting again does not place stands at its old place again, and `held` says which of the two it is:** 'missed' where its street meets none of the sides that are there, 'far' where the nearest place is over three bands off. The source did so already; a test holds it now. No line of source changes, no output moves, the refusal census stands (0 of 188 before and after). | Left where the first putting had set it, the gate would stand on a side that is gone, up to 72 m from its road's place, and the entry would not say so. | `packages/layout/test/enceinte/repair.test.ts` 'SENT BACK', two cases; four mutants, all red (N-128). |")
after(R+'CLEAN-ROOM.md','| L-1231 |',f"| L-1232 | build/M0-c-02-fix-s17 (Claude Opus 5.6, {E}; flow flow-7, stage group S; the implementer of the further round of M0-c-02's session hardening round S16) | 2026-12-25 | implementer-side | wrote one test ('SENT BACK') in `packages/layout/test/enceinte/repair.test.ts`; the section 'Further round S17 …' of `docs/build/checks/M0-c-02-notes.md` (N-128, N-129), choices row C-0701, this row, two landed records and lane-log lines. Read: plat/ — `docs/build/checks/M0-c-02-s16.md`, `checks/M0-c-02-notes.md` (N-119 to N-127), choices C-0700, `CLEAN-ROOM.md` L-1230 and L-1231, `packages/layout/src/enceinte/course.ts` (`layOnce`), `test/enceinte/repair.test.ts` and `courses.ts`, the item's landed records; outside plat/: the lane brief, `docs/lane-events.log` (this item's lines), `tools/session/near.sh`, the closing check's scratch (`fuzz.mts`, `mutfuzz.py`, the four records of its made square 205) and the S16 build's `chain.sh` | nothing under `docs/validation/` opened, listed or searched; no git command; nothing of research/, captures/, reference/ opened; no code of another generator |")
