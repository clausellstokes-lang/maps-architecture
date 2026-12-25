# How long S3 and S5 take (child GH, 2026-12-23)

**No fault of the new form. The 47 s and 86 s were my measurement; the wall group makes these towns about five times faster.** Milliseconds, one run alone, bundled with esbuild (no `tsx`), all on this container.

| town | today's head, a5db35e3: S3 / S5 | joint tree with today's lattice: S3 / S5 | the same, overlay in strips and ladder |
|---|---|---|---|
| river 9 | 21 921 / 29 802 | 2 241 / 3 228 | 2 141 / 3 615 |
| relief-60 13 | 2 491 / 37 315 | 2 571 / 3 109 | 2 459 / 3 171 |

**Why my first figures were wrong.** Three things together: two towns ran side by side; `tsx` wraps every inner function in a helper (`__name`), which took 32 of 40 s in the innermost test of the lattice; and my joint tree had FR's old lattice files, from before s1-speed-1. Alone and bundled, S3 of river 9 is 4 265 ms with the old lattice and 2 420 ms with today's.

**Where today's head spends it** (river 9, S3 and S5 together, profile): 39.5 of 54 s in `reoffset`, the rung M0-c-02 S10 deletes; 3.7 s in `layStrips`; 0.4 s in the slice. That is also why the engine makes no difference in the joint tree: nobody calls the re-offset any more.

Not measured: relief-3000 on the head; M0-c-01 S11's land and its twelve directions, which are not in this tree.
