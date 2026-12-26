The prototype of the rounded edge, on base 0164e91a. `git apply prototype.diff` in a worktree, then copy `town.mts` to `plat/bench/fr/`.
The function is `roundSelection` (new file siting/rounded.ts); `levelSet(field, t, { round: { radiusCm, keep } })` is where S3 and S5a both reach it.
The switch: `globalThis.__ROUND = <radius in cm>`; absent, today's edge, byte for byte.
From plat/bench: `node --conditions=plat-source --import tsx fr/town.mts <flat|river|relief-60|relief-3000> <seeds, 1-5,101> <radius in m, 0 = today> <out.jsonl>`; `table.py <out.jsonl>` prints the figures, `draw.py` the towns.

Trial switches, given as the tag argument (`NAME=n,NAME=n`), each unset by default:
NOPULL (the trace's pull barred) · KEYED (a pick's draw: 1 by lattice node, 2 by degree of bearing) · BWIDE (an unwalled stage's road starts anywhere outside the last wall) · BGAP (least gap between picks, % of the even spacing) · ROADOUT (land within n m of a gate route counted neither way) · WSHARE (an unwalled stage's water taken by the land share within n m) · HA (the walled land, ha).
`bundle.py`: the roads outside the town; `land.py`: land that changes sides; `turn.py <arm m>`: the edge's turn where a main road crosses it (`-w`: the wall's).
