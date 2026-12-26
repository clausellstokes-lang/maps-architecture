# STEP 0 of M0-e-04 S9, NEIGHBORHOODS: the trial seat's brief (child GX, 2026-12-26)

R = /home/user/maps-architecture. W = /home/user/maps-scratch/trial-e04s9, your own worktree at the base bd838664 (install and build it first; prototype there, nowhere else).
D = /home/user/maps-scratch/waves/trial-e04s9 (scripts, logs, stores). OUT = R/docs/validation/neighborhoods-2026-12-26 (your texts). S8 = /home/user/maps-scratch/waves/build-e04s8:
probe/ holds S8's census probes (six.mts, run.sh, fold.py, run305.sh, after.py, ward.py), all.txt the 425 towns, census-final its figures. Read them before writing your own.
YOU MAY READ: plat/ of W and R; OUT; S8; tools/session/; the entry M0-e-04 S8 in R/workflows/lane-prompts/session-fix-cloud/specs.json (as the pattern of form).
NEVER: research/, captures/, reference/, anything else under docs/validation/, docs/calibration/, docs/design/. No git command. Nothing written in R outside OUT.
No personal or project detail goes to an outside service. Four cores: at most three heavy processes. Two hours at the most; what is unfinished then is named.

## The four faults (whole rows: OUT/queue-rows.md; N-s8-3 in plat/docs/build/checks/M0-e-04-notes.md)
1. Q376 (a): a loose group with a main road through it is cut in two quarters. Within ONE ring outside the last wall the merge may cross a street (`alone`, districts/grow.ts).
   (b) flat CITY 9: one row of plots along the wall gets no quarter; `meetsWall` is to take such a row. (c) A quarter outside is cut like one inside where the law's top is passed.
2. N-s8-3: 30 of 422 towns have a district outside the wall above the band's top and floor together (largest 43.6 ha, river 5 at 400 ha). One line with 1 (c).
3. Q305: town land no quarter owns, inside a main road's corridor (22 towns, 4 354 m). FIRST look at the pieces by place, before any cure: relief-3000 `coarse` 100 at (446.6, 824.5) m, 1.62 ha,
   and 49 at (871.5, 50.6) m, 4.59 ha; relief-60 4 at (-518, 781) m, 1.5 ha. Second known cause: a line of the piece's outline lies inside the corridor of a main road that is not on the outline itself.
4. Q306: a scrap of a quarter beside the market goes to the quarter it shares most border with.

## What to do
A. Count each fault on the base, S1 to S6 (S8 as well where Q305 needs it), over the towns of S8's census that show it AND a hundred others. The base has moved since S8: count anew, do not carry old figures over.
B. For each fault that still shows, the LEAST cure as a prototype in W, each one switchable alone. Count again. A town without the fault must keep every byte of its S6 output: compare digests, and name any town that does not.
   Refusals before and after (never rising); the count of districts inside the last wall against the law; every district one face-connected piece; two runs give one digest.
C. A fault that no longer shows is closed with its count and gets no line.
D. NOT THIS ROUND'S FILES: districts/perimeter.ts, pipeline/base.ts, growth/, enceinte/, siting/, bench/, and M0-b-03's cutter. If a cure belongs there, say so with the evidence, and write no line for it.

## What to leave in OUT
- README.md: per fault the count before and after, the towns by name, the cause as read in the code (file:line), the cure and what it costs, what you did NOT check. Plain words; a figure read from a store is said to be read.
- trial/: the prototype as one diff per cure (plat/ paths), the probes, the figures as small tables.
- round-e04-s9.json in the form of tools/session/compose_entry.py: {"id": "M0-e-04", "tag": "s9", "rows", "this", "scan": "packages/layout/test", "lines": [{line, evidence, required_change}]}.
  Each line: the law in words another builder can follow without your diff, where in the code, the bar with its towns and numbers, and the mutants that must die.
Write README.md early and add to it as you go: the branch is snapshotted every ten minutes, and another seat must be able to go on from it.
Your final answer: at most 40 lines: counts before and after per fault, which get a line, what surprised you, what is unchecked.
