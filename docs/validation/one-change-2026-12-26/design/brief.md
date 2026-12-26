# The design's text for the one change: the brief (2026-12-26)

The one change lays about thirty rounds of the layout, the rivers, the kernel's ring work and the block cutter on the working line as
one piece (docs/validation/m0-remaining-2026-12-22/one-change.md). The design, docs/ARCHITECTURE.md, still describes the engine before
them in many places. Implementer seats read the design and nothing else, so a sentence that is no longer true becomes a fault in a later
round. The work: every such sentence, and every rule of the tree the design does not state, as an exact replacement.

## What you read

- T, the text you change: the file `base/ARCHITECTURE.md` in the scratch folder your order names. It is the design as it will stand after the merge of the two lines. Line numbers in this brief are of the working line; look by words.
- W, the tree that is true: the worktree your order names (the integration tree with every checked piece, main streets of M0-c-03 S8 as built, and the block cutter of M0-s-02 S2 and M0-b-03 S13). O, the tree the design describes today: the working line, /home/user/maps-architecture/plat. `git diff` between the two, by folder, shows what moved. Change nothing in either.
- What is drafted already, to be held against W and then taken, changed or dropped with a reason: docs/validation/spec-river-towns-2026-12-23/design-sentences.json (28 edits of 23 December: several rulings came after it), docs/validation/walls-at-rivers-2026-12-25/design-sentences.json on the branch origin/wip/child-river-walls (7; `git show`), docs/validation/spec-river-towns-2026-12-23/E/README.md section 6, L/README.md, P/README.md, and one-change.md section 3.
- The rounds' own words: in plat/docs/build/checks/<item>-notes.md of W, the sections of the rounds since 21 December (they name what the design should say: search "design", "ARCHITECTURE", "sentence", "§4.", "for the session"); the rows of plat/docs/build/choices.md of W from C-0560 on; the rulings J855 to J911 of docs/PROGRESS.md (one row at a time, by its number; the file is long).

## What a replacement is

One JSON object {"id", "file", "old", "new", "why"}: `file` is docs/ARCHITECTURE.md (or M0.md, M0-work.json, API.md in plat/docs/build or packages where your order names them), `old` occurs exactly once in the file and is as short as uniqueness allows, `new` is the whole text in its place, `why` names the round or ruling and the source file and symbol in W that make it true. `python3 tools/session/apply_fragments.py <list.json> --root <folder with docs/ARCHITECTURE.md>` checks the form. Two replacements never overlap.

- The design states RULES, not the story of rounds: no round names, no dates, no "since", no counts of a trial unless the number is a bar. A choices row is cited as C-nnnn as the design does elsewhere. Keep its tone, its bold and its line width (about 120 characters).
- Short. A rule that a table holds is named with its cell (`gateLaw.wallsApartM`), its value once.
- A number is written only after you have read it in W's code or tables, not from a note.
- Our own choices are called ours. What must never be written as history stands in the README files of docs/validation/{outside-the-walls-2026-12-23,road-shape-2026-12-23,walls-at-rivers-2026-12-25,slanted-crossings-2026-12-25,wall-rings-2026-12-23}/ and in ribbon-switch-2026-12-25/side-by-side.md ("must not be said"): read the lists before you write a sentence with a historical ground.
- Leave out personal data, names of people, products studied, sessions, models. The content scan reads the design's volumes too: `bash /home/user/maps-scratch/scanq.sh <file>` tries a wording; a word it stops is reworded and never written down as such.

## What is not in W yet

Built or bound and still to join: main roads side by side (M0-c-04 S17), walls that come near share one line and the last stage's ground without a road (S23), the market square on dry ground and roads over a bounding river (M0-c-01 S21), the wall's own line (M0-c-02 S20), quarters outside and inside (M0-e-04 S9, S10), side streets and undivided faces (M0-c-05 S11, S12), what is left of the rivers (M0-e-03 S6), the longest blocks (M0-b-03 S14). Their sentences come with them. Where you see that a sentence of yours will be touched by one of them, name it in the report (`later`), and write the sentence for W as it stands.
