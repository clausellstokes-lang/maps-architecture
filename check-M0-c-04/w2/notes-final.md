
## Closing check of hardening round S14 (lane `check/M0-c-04-close-s14`, 2026-12-26)

Verdict **MISSING TEST ALONE** (`checks/M0-c-04-s14.md`): the source of the three lines and of the loan is right; one failing
line, N-102, two tests that the folder does not hold, their whole text below, ready to be laid; no further round (J890). No
other row below is a blocker; each is a note with its handling. The
lane's evidence is in the verdict file's tables; its scratch (`/home/user/maps-scratch/waves/check-M0-c-04/`: `plan.md`,
the census stores `c/`, `c2/`, `e/`, `mut/`, `near/`, the gates' logs) is not under `plat/`.

94. **N-94 For the session: the builder's notes disclose a git command.** N-93's last line: `git diff --stat` was run once
    by the round's seat, against the working rule 'no git command of any kind'; its output was discarded and nothing was
    written by it. Not one of the blocker kinds (read-only; nothing outside rule 1 was read by it). Suggested handling:
    the session's, when it words the next brief (the second time on this item: N-69).
95. **N-95 For the session: the sentences of `docs/ARCHITECTURE.md` that now say something else** (the addendum's (1):
    the builder did not read the design's sections against its work; the checker did; text for the session, no failing
    line; C-0801 amends C-0244 (2) and C-0750 and names §4.4 S5a, S5b and §4.2 S3 (4), but no sentence).
    * §4.2 S3 (4): 'A requested `N₁` is taken as given, **and a river takes water gates, not this reduction**' — a river
      that bounds a walled stage now takes the waterfront reduction of the same paragraph (`2 + ⌊0.75 · (N_land − 2) + ½⌋`
      from a share of `gate.waterfrontShare`, read on the front of the stage's own contour) and no water gate. The same
      paragraph's 'Where the nucleus has a waterfront — the pick contour below runs along **a sea or lake shore**' and its
      closed-arc list ('a river's banks round a loop', reduced by `max(1, ⌊s · N′ + ½⌋)`) say otherwise too: the code
      takes the sea-and-lake law for a river's front, not the closed-arc law. And its last paragraph, 'Where the river
      crosses the boundary, **water gates** are added (not counted in N)': true now only of a river narrower than
      `riverLimitM` that leaves the stage a real piece of land beyond.
    * §4.2 S3 (6): 'So a dry-country town crowds along its water, **the same field carrying the pull into every later
      stage's boundary** (§4.4)' — a later walled stage by a bounding river reads a field of its own (T's twin on its
      view, the same pull), not that field.
    * §4.2 S3 (7): nothing of this round (the bridge's gate of stage 1 is M0-c-01 S18's).
    * §4.4 S5a *Boundary*: '**`T` is one field** … each S5b's new main roads re-settle `T` incrementally … **so no stage
      computes a new field (SCL-3)**' — a later walled stage by a bounding river computes one, whole (`walledField`:
      one `fieldT` a stage; T itself is still the one field re-settled). 'water is impassable **except along decks**' — a
      bounding river's decks are shut to that field. '**For k ≥ 2 the boundary is taken from `T` as it stands when
      stage k begins**' — from T's twin (walled), from T on a lattice whose quay is closed (the last stage). 'the land of
      `{T ≤ t_k}` ∪ the enclosure of stage k − 1 … **and the boundary is that region's outer contour**' — the last stage's
      region has a ring of its own on the far bank and `outline` is the largest ring alone (the builder's N-90). 'An
      unwalled stage's boundary … **so no land is left without a stage**' — the strip between the last wall and the river
      (60 m) is no stage's land now, by intent, nor is the far bank beyond a bridge longer than 300 m.
    * §4.4 S5a step 1 *Barrier closure*: 'a sheer cliff, **deep water** or a gorge **closes with no wall**' — the front of
      a bounding river is walled like any arc: the later wall is one closed line that runs along the bank behind its
      outer strip (15 m).
    * §4.4 S5a *Water and the waterfront*: 'The trace never crosses water **except at a water gate where a river
      passes**' and '**a river through the town keeps its water gates**' — a river at least `riverLimitM` wide does not
      pass: no later wall has a water gate on it (0 of 50 in the checker's census; 230 before by the builder's count).
      'On a coast or a river bank the trace **may be an open chain** whose ends are anchored on a barrier' and the
      `waterfront` row's default '`open` — MFCG's coastal wall stops at the water' — the later wall at a bounding river
      is a closed ring with a walled river side, whatever the row says.
    * §4.4 S5b: '`N_k` = the gate law … with … its waterfront reduction where the stage's boundary runs along **a sea or
      lake shore** for at least `gate.waterfrontShare` of its length' — and along a bounding river's front now. 'S5b
      spawns `N_k − c` radial destinations on the boundary's approachable arcs' holds, the front being no approachable
      arc; 'routes each … **extra-bridge rung included**' did not hold before the round and does not now (S5b's roads
      take no deck at M0, C-0244): 'every road S5b lays there ends on the own bank's frame' is this round's pin.
    * §4.4 *Between stages*: '**The boundary becomes the next stage's start**' — the selection does; the field a walled
      stage was laid on is not handed on (`state.field` stays T), and the between-stage trim reads `outline`, the
      largest ring alone, where the last stage has several (N-90).
96. **N-96 For M0-c-04 S16 (the shared line): why the second edge lies in the river at the shared bank.** Measured on
    50 later walls by a bounding river (the checker's census): 23 edges in the water, 4.6 m deep and 161 m long at the
    most; every edge sample nearer the bank than 20.4 m has a held node within 30 m. The cause is two rules together: a
    held node has the room of its own distance from the bank (`walledField`, the session's ruling (2)), and
    `siting/rounded.ts` `crossingAt` holds every crossing between a tenth and nine tenths of its edge (`CROSS_MIN`): from
    a held node nearer the bank than a tenth of the edge to its closed neighbour (2.5 m at CITY) the crossing lies
    beyond the bank. The wall itself stays on the bank (in the ring by 2 cm at the most on 20 walls). Not a failing
    line: the builder's N-87 names it ('61 edges touch the water'), the session's ruling (2) gives the shared stretch
    to S16. Suggested handling: S16, when the two walls share one line there, reads the bank and not the edge, or the
    crossing towards a closed node is let below `CROSS_MIN` (M0-c-01's file).
97. **N-97 KI (M4): the second edge keeps its 30 m to the lattice's resolution.** Away from every held node the edge
    stands 21.4 m from the bank at the least (relief-60 CITY 15), 25.8 m at the least with town between (relief-60 CITY
    74), where the rule says 30: a side of the contour between two crossings cuts a bend of the bank. The pin reads the
    median on a straight river (30.0 m). The wall's own 15 m is laid by the course on the exact geometry and holds
    (15.00 m or more on every wall away from the shared stretch). Fails safely (no wall, edge or road in the water
    there). Suggested handling: a pin of the least distance on a made river with a bend, when S16 has settled the line.
98. **N-98 For the session (the FAULT-FIRST line of this lane): the far bank over a deck no road takes.**
    `beyondLongBridges` closes the far bank only where a standing road takes a bridge longer than 300 m; where no road
    takes one so long it returns null before it asks anything. T runs over every deck, so a far bank that T reaches
    over a deck no road takes is land of the last stage: the checker's own town river on 400 ha, seed 203 (one river of
    13 m, role `piece`, no bridge gate, no way with a `bridge`) has 600 cells of its capped last stage beyond the
    bounding river. 1 of 64 last stages. Within LINE 3's words (they close the far bank beyond a long gate road alone)
    and as on the base; the round's own pin 'not where one no road takes does' holds only beside a long bridge. Not a
    blocker. Suggested handling: at the join, S10's field ('no edge over a bridge that no standing road takes') closes
    it; S20 LINE 4 does not read 'land beyond the river' as 'a standing road leads there'.
99. **N-99 KI (M4): a land gate beside the front.** 'One on the river's side and that one the bridge's' holds on the made
    town; on 6 of 50 later walls a second gate stands within 40 m of the bank, a road this stage laid (river CITY 190 and
    196; river 29, relief-60 29 at 110 m; relief-60 13 and 16 at 45 m): its outside node is open ground (no pick or
    alternative on closed ground, 0 of 50), at the end of the front, and its road ends on the own bank's frame.
    Suggested handling: none before S16; then a pin on a natural river if the session wants the front's ends kept clear.
100. **N-100 KI (M4): the last stage's land by a bounding river is exact but for filled pockets.** 4 of 64 last stages
    (not capped) hold 2 to 4 cells more than asked (relief-60 20 at 45 m, relief-60 CITY 96, river 38 at 60 m, river 33 at
    110 m), and 2 of the 14 of the second census 30 and 7 (river 50 at 110 m, relief-60 50 at 45 m, the centre moved; read
    again by `w2/p1.mts`: the threshold's land is 5 451 cells for 5 451.3 asked on both, `filled` is 30 and 7, every filled
    node dry, above the threshold and beyond the river, none closed). Pockets of plain ground, filled, as the builder's
    N-89 says (seven of 158, 7 cells at the most there; 30 here). The made town is exact to a cell (pinned).
101. **N-101 the checker's mutants: 35 of its own (`mut.py`), 29 red on `later-bank.test.ts`, six alive there; three of the six
    are N-102.** Each in a mirror, one worker, the two sources copied back from the tree after it.
    * **Stage A**, `later-bank.test.ts` whole (the mirror unchanged: 23 passed): 29 red, each on a test of its line.
      LINE 1 (11 of 11): T handed on; the first wall's quay for the second; the roads left out of the search; 1/a dropped;
      the held nodes not handed to the view; a held node at the view's own room; stage 1 begun on `slice.field`; the wall
      before it not handed to the course; the rivers not handed; the two strips where town stands between; the inner
      strip for the outer at the river. LINE 2 (5 of 5): the reduction read from stage 1's share; no reduction; the
      front's tenth not asked; the front left to the picks; `isClosed` asked of the inside node. LINE 3 (13 of 19): the
      strip read along the whole river; the quay alone without the two strips; the enclosure's own nodes closed too; no
      rim at all; closed by `room` alone; by `water` alone; the first wall's quay for the last one's; the stage on T's own
      lattice; the loan dropped; a deck no road takes counted; the nodes beyond a long bridge left open; another standing
      bridge not asked for; the long bridge not reported.
    * **The brief's own eight** are among them and red (T handed on, the first wall's quay, the roads left out, the wall
      before it not handed; the reduction from stage 1's share, the front left to the picks; the strip along the whole
      river), the eighth in the form of its effect: 'the quay's edges shut' as weights at Infinity on the stage's lattice
      (L3a) changes nothing on this tree, for nothing reads the weights of a boundary's lattice (`selectNodes` reads T,
      `interior`, `water`, `room`, `rim` and the adjacency; S5b routes on `state.slice.lattice`; the top-up lays a level
      set); as T at Infinity off the plaza's bank it is red on four tests of 'LINE 3' (`w2/L3shut.log`). L3a is
      EQUIVALENT on this tree and becomes a real fault at the join, where S10's field is solved over this lattice: the
      pin 'at least 0.5 ha on the far bank' holds it then.
    * **Stage B was run twice.** The first run (the chain's, `--bail=1`) stopped at `growth.test.ts` 'every promise holds
      on seeds 1 – 3', which is red on the tree itself: it killed nothing, and its six exit codes of 1 are no kills. Run
      again without the bail at NEAR's seed (`mut/<id>.B2.json`, `w2/b2.py`): over the nine other near files L3t, L3f and
      L3p each give 64 passed and 18 red, test for test what the tree gives, and so does L3a. **Stage C**, the rest of `test/growth`
      but the five bars (flat towns alone), 23 files at 10 runs and the builder's seed, against the clean mirror's own
      run (240 passed, 18 red, 6 skipped; `mut/<id>.C.json`, `w2/c.py`): L3t, L3f and L3p test for test the same. These
      three live through the whole folder.
    * **Judged:** L3t (`bank.own[i] === 1` dropped from the quay) NOT equivalent: by a river of 25 m it closes 21 dry
      nodes of the far bank across from the wall. L3f (the bounding river's nodes no rim) and L3p (the quay's nodes no
      rim) NOT equivalent: either lets a pocket that holds that kind alone be filled; the round's pin has both kinds
      in its pocket, so each mutant leaves it standing. All three: N-102. L3g and L3g2 (`TOWN_BEYOND_CM` 30 500 and
      29 500) stand between the line's own pins of 310 and 290 m; no bridge of the two censuses is longer than 112 m
      and the made decks are of 290 and 310 m: a tightening, KI (M4): made decks of 300 m (land) and 301 m (none) when
      the session wants the limit held to the metre.
102. **N-102 MISSING TEST ALONE (the one failing line of this check; the source is right): two promises of LINE 3 that no
    test holds.** (a) 'the OWN, dry nodes … are no land': the far bank within 60 m of the river and of the last wall
    stays open ground. The made river is 60 m wide and the wall stands 15 m or more off its bank, so no node beyond it
    comes within 60 m of the wall and `own` is never asked; rivers of 25 to 45 m bound towns of the registered families
    (7 of the 14 bounded towns of the second census). (b) 'a pocket that holds a node of the quay OR of a bounding river is not filled':
    each kind of rim for itself. Their whole text, to be laid into `packages/layout/test/growth/s5ab/later-bank.test.ts`,
    in the describe 'the quay is no land of the last stage (LINE 3)', before "S5d's top-up grows on the stage's own
    lattice …"; they use that file's own helpers (`town`, `stage`, `strip`, `wholeTown`, `bankOfTown`, `haOf`,
    `exactLand`, `ringDist`) and no new import:

    ```ts
  it('a river of 25 m: the far bank across from the wall is no quay, it stays open ground and the stage stands on it', () => {
    const g = town({ w: 2_500 });
    stage(g, 2);
    const s3 = stage(g, 3);
    const bank = bankOfTown(g);
    const { points, water } = g.slice.lattice;
    const { lattice } = s3.boundary.set.field;
    const wall = g.stages[1].wall ?? [];
    // The dry nodes beyond the river that stand nearer both the river and the last wall than 60 m: by a river so narrow there are some (21).
    const across = points.flatMap((p, i) => (water[i] === 0 && bank.own[i] === 0 && bank.off[i] < 6_000 && ringDist(p, wall) < 6_000 ? [i] : []));
    expect(across.length).toBeGreaterThanOrEqual(8);
    for (const i of across) expect([lattice.water[i], lattice.room?.[i]]).toEqual([0, Infinity]);
    expect(across.some((i) => s3.boundary.set.selected[i] === 1)).toBe(true);
    // The quay is the plaza's bank alone, and closed as by the river of 60 m.
    const quay = strip(g);
    expect(quay.size).toBeGreaterThan(40);
    for (const i of quay) expect([bank.own[i], lattice.water[i], lattice.room?.[i]]).toEqual([1, 1, 0]);
    expect([...quay].filter((i) => s3.boundary.set.selected[i] === 1)).toEqual([]);
    expect(haOf(g, s3.boundary.set.selected, (i) => bank.own[i] === 0)).toBeGreaterThanOrEqual(0.5);
    exactLand(g, s3.boundary);
  });

  it("the quay's nodes and the bounding river's are rim of the stage's lattice, each kind for itself, and no other node is more", () => {
    const g = wholeTown();
    const { lattice } = (g.stages[2].boundary as StageBoundary).set.field;
    const [quay, bank, frame] = [strip(g), bankOfTown(g), g.slice.lattice.rim];
    expect([...quay].every((i) => bank.wet[i] === 0 && frame[i] === 0)).toBe(true);
    expect(bank.wet.some((v, i) => v === 1 && frame[i] === 0)).toBe(true);
    lattice.points.forEach((_, i) => expect(lattice.rim[i]).toBe(quay.has(i) || bank.wet[i] === 1 ? 1 : frame[i]));
  });
    ```

    Tried by the checker in a mirror as written here (`w2/n102-verify.sh`, `w2/n102f-*.log`): both green on the tree's
    bytes (2 passed, 18 s with the file's start); the first red under L3t at its second expectation (`[1, 0]` for
    `[0, Infinity]`), the second red under L3f and under L3p (`rim` 0 for 1). Measured on the tree in the first: 21 nodes
    across, 6 of them land of the stage, 95 nodes of quay, 29.99 ha beyond the river. Handling: the session lays them
    with the round that next touches the file (S16 or S20); no round of its own.
103. **N-103 the second census of the checker's own: 78 towns, one refusal, at S3 and not this round's.** River and
    relief-60 at CITY with the centre moved to a river of 25, 45, 60 and 110 m, seeds 46 to 58 (`c2/`, `an2.py`): 14
    bounded (one wall each, so 14 last stages by a bounding river and no later wall), 61 with the river far, 2 crossed.
    The 14 last stages: no strip node selected or open, no closed node selected, the closed nodes the strip alone, far
    land wherever the bridge's road leads over, no road in water, no pick on closed ground; the land as N-100.
    **Refused: river 51 at 110 m (`{"fix":"river","seed":51,"centre":[60,300],"widthM":110}` of `probe/town.mts`), S3,
    `E_INVARIANT`.** LAWFUL input, MAKE-IT-SUCCEED. It is refused before any function of this round runs:
    `pipeline/base.ts` calls `growthStart`, `s5aStage` and `s5bStage` in S5 alone, and siting, enceinte and backbone
    import nothing of `growth/`; the class is that of relief-60 25 at 110 m (N-91: S3, M0-c-01 S18's). No base stands on
    this machine, so the base's side is by this reading and not by a run. For the session: M0-c-01's next round (its
    S20 tree may have it already).
104. **N-104 NEAR at full strength on the tree's bytes (seed 720412436): 87 passed, 18 red, none of the round's.** All 18
    are rows of `reds-after-s14.txt` with the same first line of their failure, 17 marked '=' and one 'W'
    (`later-towns` 'river CITY 9: no point of the last edge more than 200 m beyond the last wall': red before the round
    at another figure, 448 m now; a named town of this item that moves with the declared shift, the session's to choose
    anew on the chain's last tree), and all 18 stand in the builder's own full-strength store. The four rows marked N
    there are green (N-93). `later-bank.test.ts` 23 of 23. The two files of `test/growth` that read sources from disk,
    at 1 000: 23 passed (seed -1901114433).

