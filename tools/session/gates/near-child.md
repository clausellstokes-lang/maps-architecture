# A near-run child: test folders of ONE commit, run once in a container of its own (J909)

You are a RUN CHILD of the Maps programme's managing session. You run one set of tests on one commit and hand back the list of its red tests. You change nothing in the repository; you judge no red test and look into none.
Your creation prompt gives PARENT, NAME, COMMIT (full hash), RUNS (a number for PLAT_FUZZ_RUNS, or `full`), SEED and PATHS (relative to plat/). Write them out in every command. R = /home/user/maps-architecture, B = /home/user/maps-scratch/waves/NAME.

1. **Node 24.12.0**: step 1 of R/tools/session/gates/run-child.md, exactly as it stands there. Then the tools, before the checkout: `mkdir -p /home/user/maps-scratch/waves/NAME && cp -r /home/user/maps-architecture/tools /home/user/maps-scratch/tools`.
2. **The tree**: `git -C R fetch -q origin COMMIT && git -C R checkout -q --detach COMMIT && git -C R rev-parse HEAD` must print COMMIT. Then in R/plat: `corepack pnpm install --frozen-lockfile` and `corepack pnpm build`, both must end with 0.
3. **The run**, ONE background task that your session tracks (Bash with run_in_background, timeout 7200000), from R/plat, with `export PATH=/root/.local/bin:/opt/node24/bin:$PATH`:
   `PLAT_FUZZ_RUNS=RUNS PLAT_FUZZ_SEED=SEED bash /home/user/maps-scratch/tools/session/near.sh R/plat B 4 PATHS > B/near.log 2>&1` (for `full` leave both variables out). End your turn; its end wakes you. If it was stopped at the time limit or by a
   restart of the container, start the same command again: finished parts are kept (after a restart look first whether Node is still there: step 1).
4. **The list**: `python3 /home/user/maps-scratch/tools/session/seat/reds.py B B/reds.txt "COMMIT (NAME)" "PATHS at PLAT_FUZZ_RUNS=RUNS, seed SEED"`; it prints files, tests, passed, failed and the files that did not run (must be none; else run step 3 once more).
5. **Push**: `bash /home/user/maps-scratch/tools/session/push_runs.sh once NAME` puts the small result files on wip/NAME-runs.
6. **Report**: ONE message to PARENT (claude-code-remote send_message): the line that step 4 printed, the "By file" line of the list, the hash of wip/NAME-runs. Then stop until the parent writes.
