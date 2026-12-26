# check/M0-c-01-close-s18 — probe plan (written before the author's notes, self-check lines and mutant table were opened)

Read whole first: bank.ts, slice.ts, rounded.ts, gates.ts (picks), flat.ts drawRings/flatFixture, wide.ts straighten,
backbone/stage.ts (held stretch, lead), backbone/route.ts (lead in routeLadder), enceinte/course.ts (nearnessOf, withoutFingers),
enceinte/commit.ts courseInputOf.

## Gates (tree)
install --frozen-lockfile, lint (probe-red quoted), build, landed:verify flow-7 --item M0-c-01 (+ the loans' items and the notes
record), scan: gates/*.log, *.rc. NEAR at full strength over the 14 files of the addendum with tools/session/near.sh (near/), then the
scan test (one-selection.test.ts at 1000): near.sh chain. Reds are read against docs/validation/walls-at-rivers-2026-12-25/reds-after-s18.txt.

## Mutants (mirror m1..m3 under this folder, one worker each; each mutant its own log and rc under mut/)
LINE 1: 1a fourth before third; 1b u for u*u; 1c limit only where rings are drawn (given walls: no own limit); 1d between share 1/2;
        1e v drawn before u.
LINE 2: 2a narrowest deck's width; 2b limit 'more than'; 2c wet asked of nodes; 2d no deck = brook; 2e plaza room not asked;
        2f reach not asked; 2g hectares without depth; 2h room 30 m for 38; 2i `first` rivers not in the first bank; 2j far river
        not taken out alone (all or none).
LINE 3: 3a closed ground left as land in the view (water not set); 3b hairpin water spanned; 3c crossing at the share alone;
        3d open field handed to levelSet at the end; 3e plaza's nodes closed; 3f keep holds a closed node; 3g choose leaves closed
        nodes selected; 3h between kept true with the plaza too near; 3i quay of an earlier wall without wallsApart.
LINE 4: 4a front's nodes left to the picks; 4b corner left out; 4c corner kept where nothing is left; 4d reduction on a requested N;
        4e bridge beside N; 4f land roads on the open lattice; 4g reach asked of the far end; 4h first wall's front alone;
        4i approach not asked; 4j course laid again by layCourses; 4k land road joined to the bridge's road beyond its gate;
        4l front nodes ranked to the point quay INLAND of the near end (the source ranks to the point quay towards the far end:
        `beyond(near, far, -quay)`; the line says "before its near end" — probe P1 decides what it is).
LINE 5: 5a no lead; 5b crossing's index not moved; 5c held stretch not cut at the bank.
LINE 6: 6a the finger's longer way dropped; 6b law in the pull alone; 6c asked at points, not sides; 6d edge's own distance not read;
        6e commit hands the outer strip always (between ignored).
LINE 7: 7a water alone; 7b closed edges asked too; 7c neighbour's old place; 7d the reason removed.

## Probes of my own (tree, read-only, scripts under probe/)
P1 bridgeOf's front-node target: which side of the near end, and does the gate differ in towns (see 4l).
P2 census at 40 towns of my own (river and relief-60 families, CITY): s3Slice + stage 1 commit: refusals, typed; and per town the
   invariants of the addendum (4): no outline/edge point, no gate and no land route of stage 1 in or over a bounding river; only the
   bridge's route crosses a bounding face, and at a deck.
P3 byte-identity where no river bounds: the same town with riverLimitM 1000 (bank null by construction) against its own draw when the
   report names no bounding river; and against the builder's base store on a third of its towns (digest as its census wrote it).
P4 the refusal census on a third of the builder's towns: before (its base store, read) and after (re-run by me).
P5 S3Slice.bank / bankLater / report.river shape on towns with roles wide, piece, first, near, far.
