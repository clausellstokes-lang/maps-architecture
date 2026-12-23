The prototype of the rounded edge, on base 0164e91a. `git apply prototype.diff` in a worktree, then copy `town.mts` to `plat/bench/fr/`.
The function is `roundSelection` (new file siting/rounded.ts); `levelSet(field, t, { round: { radiusCm, keep } })` is where S3 and S5a both reach it.
The switch: `globalThis.__ROUND = <radius in cm>`; absent, today's edge, byte for byte.
From plat/bench: `node --conditions=plat-source --import tsx fr/town.mts <flat|river|relief-60|relief-3000> <seeds, 1-5,101> <radius in m, 0 = today> <out.jsonl>`; `table.py <out.jsonl>` prints the figures, `draw.py` the towns.
