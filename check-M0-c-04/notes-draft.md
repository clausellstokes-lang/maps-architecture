
## Closing check of hardening round S14 (lane `check/M0-c-04-close-s14`, 2026-12-26)

Verdict @VERDICT@ (`checks/M0-c-04-s14.md`). None of the rows below is a blocker; each is a note with its handling. The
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
    110 m): pockets of plain ground, filled, as the builder's N-89 says (seven of 158, 7 cells at the most). The made
    town is exact to a cell (pinned).
@MUTANTS@
