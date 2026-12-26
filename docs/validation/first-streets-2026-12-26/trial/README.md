# M0-c-03 S8: the trial of five rare faults of the first main streets (2026-12-26)

Base 1caf2109, prototype `prototype.patch` on it (source only in `packages/layout/src/backbone/`, tests in `test/backbone/`). The round's text is `../round-c03-s8.json`.

## First, what is no rare fault (class 1)

- **Note N-s11-7, streets nearer than their separation for more than 25 m: 98 of the 520 towns of the main lists** (relief-3000 CITY 38 of 40, river 20 of 100, flat 10 of 100, relief-60 11 and 8 of 60, EP-20 10 of 60).
  The folds are not the cause. Off the hill 54 of 60 such towns have it within 100 m of the plaza, where two streets leave neighbouring corners that stand too near together; on the hill 222 of 236 runs lie at a gate or in its held corridor, 148 of them street and road on the two sides of the wall. No line is written; back to the queue, with the siting (attach points, gates). The other half of the note, vertices of three ways that are no T, X or Y: 5 of 520, each at a plaza corner or a bridge's end and each with its junction record.
- **Not in the rows: gates without a street to the plaza (`unserved`), 7 of the 520 towns** (river CITY 11, 38, 47; relief-60 23, 38; `coarse` 23, 47), up to four gates in one town. In river 38 and 47 and relief-60 23 and 38 THE PLAZA STANDS IN THE RIVER (`wetplaza.mts`: 4 of 160 plazas). Siting's; the same before and after.
- **Q301 on relief-3000 at the test size: 4 of 100 towns** (0 of 520 on the main lists).

## Method

`count.mts` runs S1 to S4 of a town through the base registration and reads the committed arena and S4's record; one JSON file a town. Set up: a folder with `node_modules/@plat/{kernel,model,tables,site,layout}` linked to a tree's packages, then `run.sh` and `all.sh`. It was proved on the known cases: on the tree 14300c13 it finds the five crossings of row Q301 (EP-20 6 and 29 two each, relief-3000 CITY 4 one), on today's base river at the test size 30, gate 2, 29.3 m short. Small river 45 has lost its fault: on S7's tree its road was 1.75 times the straight line, today it keeps its own end. `results.tsv` has every town, both sides.

## Counts, base -> prototype

| towns | crossings without junction | towns with a gate on another's street | roads short of the edge | roads led to a point of their own, over 3 times straight | chains unsmoothed | towns moved |
|---|---|---|---|---|---|---|
| flat CITY 1-100 | 0 | 0 | 0 | 0 | 1 | 0 |
| river CITY 1-100 | 0 | 0 | 1 -> 0 | 0 | 0 | 1 |
| relief-60 CITY 1-60, `default` and `coarse` | 0 | 0 | 0 | 0 | 0 | 0 |
| relief-3000 CITY 1-40 | 0 | 0 | 0 | 0 | 5 | 0 |
| small river 1-100 | 0 | 0 | 3 -> 3 | 1 -> 0 | 5 -> 4 | 1 |
| EP-20 at 12 ha 1-60 | 0 | 0 | 0 | 0 | 1 | 0 |
| more: EP-20 61-300, small river 101-300, relief-3000 CITY 41-100 | 0 | 0 | 2 -> 2 | 0 | 13 | 0 |
| test size: river 1-100, relief-60 1-60 | 0 | 0 | 1 -> 0 | 0 | 1 | 1 |
| test size: relief-3000 1-100 | 1 -> 0 | 3 -> 0 | 0 | 0 | 25 -> 16 | 5 |

Refused batches: none on either side. Roads over three times the straight line on relief-3000 (31 of CITY 1-40) are S3's own courses down the hill and are not counted above. The five short roads that stay (small river 2, 8, 13, 170, 227) end at the wet bank node S3 gave them, 17 to 28 m from the edge; a dry rim node stands 27 to 72 m off.

**Moved: 8 of 1 280**, the rest the same to the byte by S4. Test size relief-3000 61, 64, 81, 89 (Q301) and **19**, which had no fault by the counter: a street's lattice node stood 20 cm beside another gate, smoothed it passed 11.4 m off, now it runs through that gate. Small river 58 (Q347: 1 161 m -> under twice the straight line, `small-river-58.png`). River CITY 21 and test-size river 30 (Q362).

**Later roads (S5b), 216 towns, 307 roads:** one moves: river CITY 21 `way:67`, **which now ends 29.3 m short of the edge** (0 before): S4's road stands on the dry node it had, and growth's search takes the wet one beside it. Test-size relief-60 11 `way:6` stays 9 m short. Both are growth's to mend.

**Made towns** (`made.mts`, 6 000): refused 463 -> 194 with Q324's line alone, none new; 153 with Q301's beside it, one new (seed 85).

**Tests** of `test/backbone` at 10 runs: base 25 red of 202 (`base-reds.txt`), prototype the same 25 with the same words of 215; one test was added after that run and `meet.test.ts` alone is 14 of 14 (all 14 red on the base). Four older cases are rewritten, as the lines say. Mutants (`mut.py`): 49 tried; four live. M3 (reach 27 at one place) is held back by the boxes as well; M22 (the farther of two ends first) lays both ends in another order; M35 (the factor of the way round at 1.2) and M39 (the join before the first graph alone) need a pin the builder adds. M28 is red in `commit.test.ts`, not in `meet.test.ts`.

## Rows

- **Closed: none.** The named towns of Q301 and Q347 no longer show the fault, but others do. N-s11-7 goes back with its cause.
- **Q347's own cure does not reach the fault**: both frame nodes of small river 58 stand on the road's own side. The prototype asks for the length of the way instead.
- **Q308** is made input only; the 29 of 2 284 pairs are the older seat's figure and were not measured again.
- **Q324, open:** a held point beside a point where another road ends (141 of the 153), and a street that turns back over its own end (12).

## Not done

The five neighbour test folders (siting, enceinte, growth, pipeline, districts) were not run. NEAR at full strength was not run. The cause of the runs in the open on river 59, 84, 96 and relief-60 47 was not traced.

## After the trial: one rule of LINE 1 mended by the managing seat's child

The trial's `joinMeetings` read each pair of streets once and let a point give way in one route alone. Where two streets share a point and a third comes within 26 cm of it, the two could end on different points, with no junction between them: 712 of 40 000 made triples in one order of the streets, and 406 of 20 000 over three orders when the pairs were only read again. `prototype.patch` now lets the shared point give way in every route that holds it, or in none, and reads the pairs again until nothing is laid (`prop.test.ts.txt`: 0 of 20 000; three streets with three points of their own within 35 cm: 28 of 20 000 left).
Measured with the mended form: the eight moved towns and 38 more give the trial's digests to the byte; the made towns stay at 153 refused, seed 85 the one new. The other counts and the mutant table above are of the first form; `meet.test.ts` is 15 of 15.
