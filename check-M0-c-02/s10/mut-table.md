| mutant | what it changes | result | red in |
|---|---|---|---|
| A1 | LINE 1: the width off by 5 cm (the mirror of the call) | RED (7 failed of 12) | exact-lines.test.ts |
| A2 | LINE 1: mitred for round joins (the mirror of the call) | RED (7 failed of 12) | exact-lines.test.ts |
| A3 | LINE 1: the pocket kept (the mirror of the call) | RED (2 failed of 12) | exact-lines.test.ts |
| A4 | own: strips.ts `lines` mitred | RED (7 failed of 110) | strips.test.ts, words.test.ts |
| A5 | own: strips.ts `lines` 5 cm wide | RED (3 failed of 110) | strips.test.ts |
| B1 | LINE 2: corridorRings without the option | RED (3 failed of 110) | strips.test.ts, words.test.ts |
| B2 | LINE 2: `lines` without the option | RED (3 failed of 110) | strips.test.ts, words.test.ts |
| C1 | LINE 3: the band held against the line itself | RED (4 failed of 110) | laid.test.ts, trace.test.ts |
| C1b | LINE 3: the band held against the boundary argument | RED (1 failed of 110) | laid.test.ts |
| C2 | LINE 3: the slice returned with its old gates | RED (8 failed of 110) | laid.test.ts, trace.test.ts |
| C3 | LINE 3: the reason of a fallback dropped (a refused batch) | RED (5 failed of 110) | laid.test.ts, words.test.ts |
| C3b | LINE 3: the reason of a fallback dropped (the street, the gate) | RED (1 failed of 110) | laid.test.ts |
| C3c | LINE 3: the reason of a fallback dropped (the course's own) | RED (2 failed of 110) | laid.test.ts |
| C4 | LINE 3: the call without `frame` | RED (13 failed of 110) | laid.test.ts |
| C4b | own: the clearance the inner strip's width | RED (12 failed of 110) | laid.test.ts |
| C5 | LINE 3: the laid gate's angle unread | RED (1 failed of 110) | laid.test.ts |
| C6 | LINE 3: the laid line's self-touch and core unread | RED (1 failed of 110) | laid.test.ts |
| C6b | LINE 3: the laid line's core unread | RED (1 failed of 110) | laid.test.ts |
| C7 | LINE 3: trace and strips two batches | RED (6 failed of 110) | commit.test.ts, laid.test.ts, trace.test.ts, words.test.ts |
| C8 | LINE 3: a street off its own gate is no ground to fall back | RED (1 failed of 110) | laid.test.ts |
| C9 | LINE 3: the way back on the moved slice | RED (5 failed of 110) | laid.test.ts, words.test.ts |
| C10 | LINE 3: the further crossings uncounted | RED (1 failed of 110) | laid.test.ts |
| C11 | LINE 3: traceBase writes no `laid` true | RED (1 failed of 110) | laid.test.ts |
| C14 | LINE 3: the wet sides unread before the commit on a laid line | RED (1 failed of 110) | laid.test.ts |
| C15 | LINE 3: the band unread before the commit on a laid line | RED (1 failed of 110) | laid.test.ts |
| C16 | LINE 3: the short side at 39.95 m refused by the bound | RED (1 failed of 110) | laid.test.ts |
| C17 | own: a street's crossing 6 m off still its gate's | RED (1 failed of 110) | laid.test.ts |
| C19 | LINE 3: the report of a fallback dropped whole | RED (6 failed of 110) | laid.test.ts, words.test.ts |
| C20 | control: a change that changes nothing (must be GREEN) | GREEN (0 failed of 110) | — |
| C21 | LINE 3: the water splice run on a laid line | RED (2 failed of 110) | laid.test.ts |
| D1 | LINE 4: the union without the exact engine | RED (2 failed of 110) | fwall.test.ts, words.test.ts |
| D2 | LINE 4: the merge before the test left out | RED (1 failed of 110) | fwall.test.ts |
| D3 | LINE 4: the refusal's text as it was | RED (4 failed of 110) | commit.test.ts, fwall.test.ts, words.test.ts |
| D4 | LINE 4: a gate or bank point merged away like any other | RED (1 failed of 110) | fwall.test.ts |
| E1 | LINE 5: any refusal of the union read as `empty` | RED (1 failed of 110) | words.test.ts |
| E2 | LINE 5: any refusal of the strips' engine read as `collapsed` | RED (1 failed of 110) | words.test.ts |
| E3 | LINE 5: the simplify's refusal untold beside `skipped` | RED (1 failed of 110) | words.test.ts |
| E4 | LINE 5: the simplify's refusal untold beside the rung | RED (1 failed of 110) | words.test.ts |
| E5 | LINE 5: one empty side let through | RED (1 failed of 110) | words.test.ts |
| E6 | own: a lost pin read as `empty` | GREEN (0 failed of 110) | — |
| E7 | LINE 5: unionOuter reads any refusal as `empty` | RED (2 failed of 110) | words.test.ts |
| E8 | LINE 5: the inner line's refusal read as `collapsed` | RED (1 failed of 110) | words.test.ts |
| E9 | LINE 5: the outer line's refusal read as `collapsed` | RED (1 failed of 110) | words.test.ts |
| F1 | N-89: `lines` sorts its rings by winding | RED (1 failed of 110) | strips.test.ts |
