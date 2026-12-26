# M0-a-05 S24: the refuter's review

Run on ref-wt (proto/src.diff and proto/test.diff applied) against base0-wt, both trees loaded in one process. My probes and logs lie in
`/home/user/maps-scratch/ref` (`zz/zzboth`, `zzmcmp`, `zzmesh`, `zzwit`, `zzflat`, `zzalone`, `zzw`); nothing of them is in the repository. "Mesh" means small lawful
L1 meshes made through `indexed` (spurs beside long edges), 12 drawn chains each. A WITNESS is a route committed from a shifted input that keeps clearance
(`allProblems`) and is judged against the ORIGINAL input by `fidelityProblems` and `walkProblems`, all empty.

## Changes that must be made

1. **LINE 2, the rule EXACT: FELL. It certifies chains that have an in-bound route.**
   Claim: "each only closing what no lawful mesh can use"; "an end asked exactly on a standing usable vertex ends there".
   - The two named inputs it certifies have a witness (`zzflat`, flat.txt). flat-9, (-7198, 79844) to (-7193, 79763): the single edge (-7198, 79844) – (-7158, 79822), first try.
     integrated-751, (57853, 80850) to (57875, 80875): the single edge (57853, 80850) – (57873, 80833). With EXACT off both read open.
   - Meshes (`zzmesh` seeds 1 and 12, judged again by `zzwit`, wit.txt): 5 cuts that rest on EXACT have a clean witness. Smallest: edges (546,340)–(569,546)–(534,389),
     (569,546)–(569,467), (569,546)–(512,311); chain (460,484) to (569,467); route (460,484)–(518,443).
   - The ordinary passes land an exactly asked point elsewhere today: 78 of 3 777 such points of committed chains (`zzref` seeds 1 – 3: 12/919, 32/1 435, 34/1 423).
     Example: vertex (683,643) L1; chain (533,669) (683,643) (612,629) commits through (626,673). Round S22's own LINE 5 says it: "the ordinary passes do it too" (Q357).
   - §3.6 refuses a mandatory chain for precision only "where no route keeps §3.10's clearance within the fidelity bound". S22 ruled what the PORT route may commit, not that no route exists.
   I found no COMMIT that EXACT cuts (item 8); the fault is the word "proof".
   CHANGE: take EXACT out of the proof. Either flat-9 and integrated-751 stay OPEN (four of the six certified, not six), or EXACT is a separate class ("refused by step 2 as S22
   rules it", never "no route exists"), tallied apart in caps.ts, on a ruling that names Q357. "integrated-751 is certified now" goes, and certificate.test.ts keeps it connected.
   Q216 cannot close on flat-9 as "certified".

2. **LINE 2, "the other 77 of the 79 are unlawful whatever a router does": FELL for the 45.**
   "Refused by the commit for branches when laid ALONE" says what this router lays, not what every route must do. 5903 mandatory 8359 way:m is one of the 45: the ring (486,3771) (3917,3433)
   (4000,3305) (3921,460) (925,3275) (317,3871) commits alone through tx/ under a `way` key; `allProblems`, `checkCI`, fidelity and walk against the original input are clean (`zzw`, w.txt).
   `zzalone` found witnesses for 2 more, -6421 random 1795 way:x and 8101 random 9365 way:b1; both inputs name one point twice, so step 1 may settle them: read them by hand.
   The other two short ones (5101 random 6594, 6301 mandatory 7848) gave none in 1 500 tries. The chains of 301 to 331 points are unproven: 6 tried, no commit at all, which shows nothing.
   The 32 that must meet rest on a sound argument; I did not recompute them.
   CHANGE: "32 are unlawful whatever a router does; 45 are refused alone by today's router, which is no proof; 5903 mandatory 8359 has a lawful route." The notes list the 45 as open.

3. **LINE 4: the landing leaves a red test, and the code's text does not cover the refusal. CHANGE THE WORDING.**
   - test/tx/demotion.test.ts 'an L4 ring of the entity goes with its L2 ring …' is red with this line (test/tx, test/faces, test/insert/step1-2: 982 green, this one red).
     "Name it as a seam, do not edit it" lands a red suite. Say who changes it in the same landing.
   - ARCHITECTURE.md's `E_LEVEL` comment lists three causes and a second level for a key is none of them. I found no sentence in §3.4 that says a key stands at one level, yet the refusal
     cites "(§3.4)". Name the amendment (text and owner), or cite the ruling (J843, J892).

4. **LINE 1, the census sentence. CHANGE THE WORDING.**
   - "746 equal bit for bit, 6 newly committed, none lost, none moved" adds to 752 of 755. The other 3 differ in print. By cmp.py's rule they come after a newly committed chain of the
     same case; I did not name them. Say so.
   - "for the same work" is not in measured/: cenB records no work for a chain that commits. It does hold: `zzboth` on all 195 cases, placed points, warnings, print and `tx.work.total`
     equal on every base commit up to a case's first new commit, 67 of them in the fifth pass. Cite such a run, and make the round record it.
   - Pin (ii), -6607 random 7516 way:x: `walkProblems` answers "no simple walk found in 200000 tries". Say that the walk judge does not clear it. It is also one of item 2's 45.

5. **LINE 3, the wording.** "No reading that ends today ends otherwise" stands on two census chains only (item 7). Say how many chains reach the loop.
   In the prototype the comment of `cuts` in stretch.ts now stands over `tried`.

## What stood

6. LINE 1, no commit moves: STANDS. `zzboth`: census 195 cases, 752 chains compared, plus 14 831 fresh chains (seed 77123; none of these reached the fifth pass). `zzmcmp` seeds 21 and 22:
   4 319 base commits. `zzref`: 3 979 commits. No LOST, MOVED, WORK, DETAIL or UNDO (the snapshot after a refusal equals the one before). 45 mesh chains reached the fifth pass, 32 its second attempt.
   Newly committed: the draft's six, and one mesh chain, clean by every judge. Read: `portSearch` for one segment keeps its order, ties and charges with the new state numbering;
   both readings are behind `ctx.fifth.pairs`, set by the third attempt alone.
7. LINE 3's key: STANDS by reading. `routed` makes a fresh path, marks, `tried` and provenance for each reading; provenance keeps first reasons, so equal size is equal content; `pass` only feeds
   `maxPass`. Run: with the refusal switched off (ZZ_LOOP) on 157 of the 195 cases the memory was hit in 2 chains, both refused by the base, and no reading ended well after a hit.
8. LINE 2, SHADOW with THE FLIP, REACH, LANDING, THE RIM: STAND. No commit was cut in 3 979 (`zzref`) and 4 319 (`zzmcmp`) base commits, and no cut that survives with EXACT off got a valid
   witness (37 new cuts in all, seeds 1, 2, 11, 12, 13, EXACT's included; up to 250 shifted inputs each). One apparent SHADOW witness (seed 12) left the band of its own segment and fell under the
   walk judge. integrated-73, integrated-243 and relief-3000 77: 102, 47 and 36 tries, no witness.
   By argument: only an arc to a seat, or to the piece's far end, can restore z's exemption; a split of z's own edge gives z no neighbour on the host.
9. LINE 4: no caller in packages/*/src that I read gives one key two levels (every `way` batch is L1). The refusal comes before `decimate`, so before any charge.
10. Cites: the five red tests of certificate.test.ts are the five named; fifthPass and gateEnds go red as said (gateEnds in two cases, integrated-751 and flat-8). mutants.txt and rules.tsv
    match the text; 11 551 commits, 109 775 and 153 681 units match measured/. The files changed are the item's own.
11. Q327 rightly closed: `query` sorts edge pieces by both end coordinates, lower end first (`routePieces`), so no slot order reaches `portSearch`'s stable sort.

## Not tested

The mutants were not run again, nor "the readings asked in the second attempt" (the draft leaves it open). LINE 3's 88 408 and 600 units. The towns. The whole kernel suite (stopped after
about five minutes without output), layout and testkit. Rules on an L0 or finer-level mesh (my meshes are L1 alone), pinned points and knots in the pair, hot-pixel flips below 1 cm
(argued, not built). `retypeEdges` and `removeEdges`.
