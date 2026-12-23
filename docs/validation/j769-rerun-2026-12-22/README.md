# S20's quoted runner on the router round's tree (J769's re-run; J820, 2026-12-22)

The tree is the design head 170fbd55 with the router round's files over it (today's branch wip/seed-router holds the same
plat/ sources). `run.sh` names the eight runs; the runner is the one M0-a-09's notes quote ('Hardening round S20').
Compared with plat/docs/build/checks/M0-a-09-s20-evidence/, line by line:

- the six plain runs (fusion 1 and 2, integrated 1 and 2 at the test size; fusion 3 and integrated 4 at CITY): 405, 410, 694, 686, 3 519 and
  4 385 lines of evidence, NOT ONE DIFFERENT once the T6 times and the wall clock are set aside; roots db72c0bf… (fusion 3) and e9e96e0e…
  (integrated 4) as recorded, served OFF and ON alike;
- the two planted controls (`cr.log`, `co.log`): both FAIL as they must, with the recorded counts (450 X-WRONG reads; oracle 239).

So the router round moves nothing that S20 measured, and M0-a-09 S22 is bound on the seed tree before the router round lands.
