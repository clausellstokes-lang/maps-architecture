# LINE 4's measurement (Q217, M0-e-04 S7)

`base/` is the half before the change: J833's tree (0dc914fa), 40 seeds of relief-60 and relief-3000 in the default and
the coarse configuration (160 derivations), and four towns run through S8 (`s8-*.json`). One file per derivation:
M0-e-06's own record, the districts' areas and kinds, each ward's distance from its gate, and every stage's time.

The half after it: `run.sh <the round's plat> <a store of its own>`. It can be started again after a restart; a record on
disk is never run twice. Re-run nothing of the base.

**Both halves must be taken three derivations at a time**, as `run.sh` does, on a machine doing nothing else heavy. The
stage times are contended figures and compare only with each other. While the base's first records were taken, a fourth
process ran beside the three (18:27 – 18:42Z: test runs and the second reader's); S6's times of relief-60 and relief-3000
seed 1 and of the four S8 towns are therefore a little high.

The base's figures are in `base.txt` (`fold.py <store>` prints them for any store). relief-3000 seed 32 yields no S6 in either
configuration. The store's last 15 records were taken from 20:29Z on, beside the round's build seat: their stage times are a
little high too.
