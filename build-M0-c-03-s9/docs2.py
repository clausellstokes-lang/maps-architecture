R='/home/user/maps-architecture/plat/'
f=R+'docs/build/checks/M0-c-03-notes.md'; s=open(f).read()
assert 'fix-s9`' not in s
s=s.rstrip('\n')+"""

## Hardening round S7, the further round (lane `build/M0-c-03-fix-s9`, 2026-12-25): rows B-s7-A and B-s7-B

Tests only, all in `packages/layout/test/backbone/outward.test.ts` (23 cases before, 26 now). No byte of `packages/layout/src/` is changed, so no output moves and the refusal census stands as the closing check measured it (1 493 towns, 1 refused on the base and on the tree).
LINES 1 to 4 stay as built. No choice was made: C-0606 names the new tests in its last cell.

| row | outcome | the pins | mutant |
|---|---|---|---|
| B-s7-A (FAILING LINE A) | PINNED | 'dry straight on, across water to the nearest side': a road that ends 2 m short of the east side, a pool of 10 cm half way to its foot: it ends at the point straight on, every point as with no water. `readEnds` asks of a road that ends off the line that EVERY place `frameEnds` gives from its last two points is across water, and that there is one. River CITY 10: every road out ends on the frame's line, and at least one of them straight on, dry, with its foot across water (`gate:5/out`), so the case stays live there. | X-1 (a place is taken only where the foot is dry too): 2 red of 26, the made case and river CITY 10 (`readEnds`: the place (-250000, -243354) of `gate:5/out` is dry) |
| B-s7-B (FAILING LINE B) | PINNED | 'a road out given up for water has no row in the record `outward`': a pool of 10 cm on the middle of the road's own last edge: one rung more, `unserved`, why 'water', the part gone from `routes`, its row gone from `outward`, every other gate's part and row as with no water. `rowsAreRoads`: the rows of `outward` are the outward parts of `routes`, in their order; asked in `readEnds` (flat, river and relief-60 CITY 1 to 5, flat 61, river 10), on river CITY 9, on the route kept as given and in the made case. | X-2 (the row pushed whether the part was kept or given up): 1 red of 26, the made case |

The mutants are the check's own, word for word, each alone in the lane's mirror, the source restored and compared after each. The file on the tree: 26 of 26.

@@NEAR@@
"""
open(f,'w').write(s)
f=R+'CLEAN-ROOM.md'; s=open(f).read()
assert '| L-1111 |' not in s
row="""| L-1111 | build/M0-c-03-fix-s9 (Claude Opus 5.6, Claude Code in a Claude Code cloud container — linux:Intel(R) Xeon(R) Processor @ 2.10GHz:4cpu:16gib, Node 24.12.0; flow flow-7, stage group S) | 2026-12-25 | implementer of the further round of M0-c-03's hardening round S7 (rows B-s7-A and B-s7-B, tests only): changed `packages/layout/test/backbone/outward.test.ts`; appended the notes' section 'Hardening round S7, the further round', one sentence in C-0606's last cell, this row and the landed records; CHECKPOINT / LANDED lines in `docs/lane-events.log`; the two mutants only in its own mirror under `/home/user/maps-scratch/waves/` (deleted); no git | read outside plat/: the lane brief; `docs/lane-events.log` (this item's lines of S7); `tools/machine_profile.py`, `tools/test_budget.py`, `tools/session/near.sh` (run). Under `/home/user/maps-scratch/waves/`: the names in `build-M0-c-03-s7/` and `check-M0-c-03/s7/`, the first's `l4-chain.sh`, `l4-gates.sh`, `l4-reds.py` and test reports, the second's `mutx.py`, `nearx.sh` and test reports. Nothing under `docs/validation/`, `docs/calibration/` or `docs/design/` was opened, nor `docs/ARCHITECTURE.md`. Inside plat/: `packages/layout/src/backbone/stage.ts` in part, `outward.test.ts` whole, `docs/build/M0.md` section 3, `checks/M0-c-03-s7.md` (its head) and the notes from LINE 4 on, C-0606, the first rows of `choices.md`, this ledger's last rows. | Harness-injected context, not used: an environment block with a date, a commit-attribution note, skill, tool and MCP-server listings, a task-tool reminder. |
"""
i=s.index('| L-1150 |'); s=s[:i]+row+s[i:]
open(f,'w').write(s)
