#!/usr/bin/env bash
# the prototype's sources (stripped of the trial's switches) against the landed S11 (s11-landed), into the output folder
T=/home/user/maps-scratch/waves/trial-s12; D=/home/user/maps-architecture/docs/validation/coarse-faces-2026-12-26/trial
for f in capacity proposals prune legality heading; do diff -u --label a/plat/packages/layout/src/growth/$f.ts --label b/plat/packages/layout/src/growth/$f.ts /home/user/maps-scratch/s11-landed/plat/packages/layout/src/growth/$f.ts $T/rebase/$f.ts; done > $D/prototype.patch; wc -l $D/prototype.patch
