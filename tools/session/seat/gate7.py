"""gate7.py '<full-only cells of part 1>' : writes the section of gate main7 into session-gates.md (nothing else)."""
import sys
F=sys.argv[1]; p='/home/user/maps-architecture/plat/docs/build/checks/session-gates.md'; t=open(p,encoding='utf-8').read()
assert '## main7 @' not in t
a='## Small gates run beside the managing session'; assert t.count(a)==1
sec=f"""## main7 @ f5194b3e: landings 123 to 129 (M0-d-04 S5, M0-b-03 S9, M0-a-11 S9, M0-b-03 S10, M0-b-02 S4, M0-c-05 S8, M0-c-04 S7) with session/wall-seams-1 and session/wall-seams-2, on top of main6 (2026-12-23, three parts, `linux:Intel(R) Xeon(R) Processor @ 2.10GHz:4cpu:16gib`)

| step | part 1 (near 1897456805, related 1798025235) | part 2 (seed 1798021819) | part 3 (seed 1798021818) |
|---|---|---|---|
| install, build | 0, 0 | 0, 0 | 0, 0 |
| lint, scan, verify | 0; 120 hits, 120 allowed; 552 records, 2 357 paths | in part 1 | in part 1 |
| NEAR | 205 files, 2 255 of 2 259 passed, 4 red: the two trims of Q296, selection twice | in part 1 | in part 1 |
| RELATED | 186 files, 2 324 of 2 339 passed, 8 red: Q152 (dryrun, hardening-s15, restage twice), the two trims of Q296, selection twice | 185 files, 3 479 of 3 488 passed, 1 red: the canary | 185 files, 2 878 of 2 880 passed, 2 red: Q152 (closing twice) |
| SCANS | 7 files, 63 of 66 passed, 3 red: J176 (calibrate) | 7 files, 43 passed | 7 files, 73 of 75 passed, 2 red: J176 (host) |
| FULL-ONLY | {F} | 32/32, 25/25, s5-later-rungs 8/8 | 4/4, 25/25, representation 2/2 |

**Read: declared reds, the two trims of Q296, and one false alarm.** The two selection tests (layout/test/siting/selection.test.ts) read the package's sources for writes to a kept selection and took a field the 127th landing fills in its own new object for one; session/scan-own-fields-1 (a373bd0e) taught them the difference, and they are green since.

"""
open(p,'w',encoding='utf-8').write(t.replace(a,sec+a)); print('ok')
