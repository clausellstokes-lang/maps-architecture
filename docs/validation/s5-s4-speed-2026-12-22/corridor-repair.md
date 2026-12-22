# One corridor a road (queue row Q244) — for the draft of M0-c-02 S8

**The fault, in today's code.** `traceWithStrips` (enceinte/commit.ts) hands `layStrips` each main road twice: as a stop, the window of the route at its gate, and in `corridors`, the whole route.
Where the whole route also runs inside a strip's band away from the gate (`intrudes`), its corridor is added beside the window's. Along the window the two rings are the same line. Each strip's end is
then looked for on a corridor ring's piece that lies outside every OTHER corridor, and whether a piece on the shared line counts as outside is decided by rounding. Where it does not, `capFor` finds no piece
(`w === null`) and answers `[T]`: a straight chord to the nearest place where the road crosses the wall, up to 279 m away.
Printed at every such chord in six runs (towns 5, 13, 27, 33): two corridors with a ring at distance 0 from the line's end, always the pairs 0 and 4, 1 and 5, 2 and 6.

**The form tried** (in `layStrips`, the loop over `extras`, before `corridors.set(regions.length, …)`):

```ts
// The whole route of a road that already stops the strips at its gate takes the place of its own window.
const own = [...corridors].find(([, c0]) => c0.stop.gate === x.gate && stops.includes(c0.stop));
if (own !== undefined) {
  regions[own[0]] = c.value;
  corridors.set(own[0], { stop: { ...own[1].stop, path: x.path }, rings: c.value });
  continue;
}
```

It touches S3's walls only: S5a's stops are short lines across the wall and its extras carry a way's id, so no two share a name.

**Does the whole route cover its window?** Yes. Over the 87 corridors replaced, at most 1.39 m² of the window lies outside the whole route's corridor, at most 1.4 cm away from it (rounding of the two buffers).
The window is a slice of the same list of nodes with the same half-width; it has no apron.

**Over 172 towns** (relief-60 and relief-3000 1 to 35, river, fusion 1 to 48, integrated 1 to 8 at the test size; fusion 3, integrated 4, relief-60 2 at CITY; relief-3000 seed 1 is refused before and after for another reason):

- the chord is used today in 31 towns, all relief-3000 at the test size, in 29 of them longer than 30 m; after the repair in **none**;
- the lines of 32 towns move: those 31 and relief-3000 seed 12, whose window was doubled without a chord. **No other town moves at all** (walls and setback lines compared point by point);
- no town is refused after that was not before; every check of the arena, tiling, walls and gates passes;
- with the exact strips on top, relief-3000 seed 5 is laid at the FIRST try (it was refused there before: Q239's other town). Seed 26 still needs its second trace: it is the insertion that pushes the wall past its band.

**A fixture red today:** relief-3000 seed 13 at the test size, first wall: a setback side about 248 m long. Pin: no straight side added by `capFor` is longer than twice the strip's width plus the road's
(or count the fallback: 5 today, 0 after). Seed 33 has the longest, 279 m, and a point 7.8 m beyond its width. MUTANTS: the window kept beside the whole route; the stop's path left as the window's.

| town | chords today (m) | farthest setback point beyond its width: before, after (m) | after: chords |
|---|---|---|---|
| relief-3000:33:test | 279, 141, 137, 67, 21, 17 | 7.8, 0.2 | none |
| relief-3000:13:test | 248, 96, 62, 19, 17 | 2.9, 0.2 | none |
| relief-3000:20:test | 227, 169, 33, 19, 15, 15, 11 | 0.1, 0.1 | none |
| relief-3000:15:test | 204, 84, 63, 33 | 5.3, 0.2 | none |
| relief-3000:25:test | 187, 24, 16, 15, 11, 8 | 0.3, 0.3 | none |
| relief-3000:18:test | 183, 21, 15 | 0.0, 0.0 | none |
| relief-3000:11:test | 166, 39, 20 | 0.2, 0.1 | none |
| relief-3000:24:test | 142, 40, 36, 16, 11, 10, 8, 8 | 0.1, 0.1 | none |
| relief-3000:26:test | 132, 98, 21 | 0.2, 0.2 | none |
| relief-3000:29:test | 124, 108, 15, 15 | 0.2, 0.2 | none |
| relief-3000:30:test | 120, 32, 28, 26, 17, 9, 8, 8 | 5.4, 0.1 | none |
| relief-3000:19:test | 105, 15 | 0.6, 0.3 | none |
| relief-3000:7:test | 97, 52, 38, 33, 30, 25, 20, 20, 16, 13, 12, 9, 8 | 4.1, 0.4 | none |
| relief-3000:8:test | 93, 36, 28, 28, 19, 16, 8, 8 | 0.3, 0.3 | none |
| relief-3000:23:test | 92, 45 | 0.1, 0.1 | none |
| relief-3000:6:test | 68, 36, 17, 16, 9 | 0.2, 0.2 | none |
| relief-3000:32:test | 49, 37, 26, 21, 18, 16, 16, 12, 11 | 0.2, 0.2 | none |
| relief-3000:34:test | 46, 33, 31, 21, 20, 15, 15 | 0.1, 0.1 | none |
| relief-3000:31:test | 45, 31, 31, 30, 15, 12, 8 | 0.2, 0.2 | none |
| relief-3000:14:test | 41, 25, 15, 15, 8 | 0.2, 0.2 | none |
| relief-3000:22:test | 40, 36, 23, 21, 16, 9 | 0.2, 0.2 | none |
| relief-3000:27:test | 34, 26, 15 | 0.2, 0.2 | none |
| relief-3000:3:test | 34, 32, 24, 11, 11, 8 | 0.1, 0.1 | none |
| relief-3000:17:test | 33, 16 | 0.2, 0.2 | none |
| relief-3000:21:test | 33, 24, 16, 15 | 0.0, 0.0 | none |
| relief-3000:35:test | 33, 23, 17, 9 | 0.1, 0.1 | none |
| relief-3000:4:test | 31, 27, 16, 15, 9, 8 | 0.2, 0.2 | none |
| relief-3000:16:test | 30, 26, 15 | 0.3, 0.3 | none |
| relief-3000:2:test | 30, 29, 22, 17, 16, 15, 15, 9 | 0.1, 0.1 | none |
| relief-3000:5:test | 27, 23, 16, 8, 8 | 0.1, 0.1 | none |
| relief-3000:28:test | 15 | 0.2, 0.2 | none |

Commands: `proto/ladder.sh` with `FA_ONE=0` and `1`, then `proto/chordtab.py`.
