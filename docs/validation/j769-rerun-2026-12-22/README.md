# S20's quoted runner on the router round's tree (J769's re-run; J820, 2026-12-22)

The tree is the design head 170fbd55 with the router round's files over it (today's branch wip/seed-router holds the same
plat/ sources). `run.sh` names the eight runs; the runner is the one M0-a-09's notes quote ('Hardening round S20').
Compared with plat/docs/build/checks/M0-a-09-s20-evidence/, line by line:

- integrated 1 and 2 at the test size (`i1.log`, `i2.log`): tables T1 to T5 and the verdicts IDENTICAL; T6 (the times) differs, as
  it must; roots equal, NO-SHIFT ok.
- fusion 3 and integrated 4 at CITY: the served runs commit the recorded roots (db72c0bf…, e9e96e0e…); their tables follow here when the runs end.

So the router round moves nothing that S20 measured, and M0-a-09 S22 is bound on the seed tree before the router round lands.
