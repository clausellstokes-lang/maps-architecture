# Child HY: the 300 towns whole on the tree that holds every piece built so far (a run child)

You are a RUN CHILD. You run ONE long computation in your own container, push its small result to ONE branch and report its table. You change
no source, judge no finding, open no large log, and read nothing of the repository but this file and what a step below names. Your own turns
are few: no polling, no foreground sleeps.

- PARENT = the session id in your creation prompt.
- COMMIT = dfe839b3c87ecb0b839d036e46f034b6ac87b786 (branch `wip/whole-ahead-5`; a preview for looking, it never lands).
- R = /home/user/maps-architecture, your clone of `claude/youthful-rubin-nvkvm0`. T = R/tools/session/towns.
- Your one branch: `wip/run-whole-5`. Push to no other.

## Steps (absolute paths, `git -C`; write R, T and COMMIT out in every command)

1. **Node 24.12.0**, the command of step 1 in `R/tools/session/gates/run-child.md`, word for word. It must print v24.12.0. Every later shell
   begins with `export PATH=/root/.local/bin:/opt/node24/bin:$PATH`.
2. **The tree:** `git -C R fetch -q origin COMMIT`, then `git -C R worktree add --detach /home/user/wt-w5 COMMIT`, then in
   `/home/user/wt-w5/plat`: `corepack pnpm install --frozen-lockfile`. No build is needed.
3. **The probe:** `mkdir -p /home/user/wt-w5/plat/bench/fr`, copy `T/town.mts` and `R/tools/session/seat/cmp.ts` into it.
   `python3 -c "import shapely"` must run; if not, `python3 -m pip install shapely`.
4. **Two towns first:** write a list with the lines `river 1` and `flat 1` to /home/user/maps-scratch/w5-two.txt and run
   `bash T/lay.sh /home/user/wt-w5 /home/user/maps-scratch/w5 2 /home/user/maps-scratch/w5-two.txt full`. Two `.jsonl` files and no `.dead`
   file: go on. Otherwise send the parent the last lines of the `.log` and stop.
5. **All 300**, as ONE background task (Bash with run_in_background, timeout 7200000):
   `bash T/lay.sh /home/user/wt-w5 /home/user/maps-scratch/w5 4 T/towns300.txt full > /home/user/maps-scratch/w5.log 2>&1; ls /home/user/maps-scratch/w5/*.jsonl | wc -l; ls /home/user/maps-scratch/w5/*.dead 2>/dev/null | head`.
   Then end your turn; its end wakes you. It is resumable: if it was stopped at its cap or the container restarted, start the same command
   again. A town that throws or dies is a result, not a fault of yours.
6. **The sheet:** `python3 T/sheet.py /home/user/maps-scratch/w5 /home/user/maps-scratch/w5-out --jobs 4 > /home/user/maps-scratch/w5-table.md`.
7. **Push the small rows and the table** (not the raw folder): copy `w5-out` and `w5-table.md` to
   `/home/user/wt-w5/docs/validation/whole-towns-2026-12-26/whole-5/`; if that folder is over 20 MB, the table alone. Then `git -C /home/user/wt-w5 add`
   that folder, commit as `Claude <noreply@anthropic.com>` with the message "300 whole towns on wip/whole-ahead-5: rows and table" and the two
   closing lines your harness asks for, and `git -C /home/user/wt-w5 push origin HEAD:refs/heads/wip/run-whole-5`.
8. **Report** in ONE message to PARENT (claude-code-remote send_message): how many towns of 300 have a map, the names of those that have
   none with the stage and the first line of the reason (at most ten), the hash you pushed, the seconds the run took, and the table's rows in
   which the total is not zero, at most 60 lines. Then stop until the parent writes. Leave the container's files as they are: the parent may ask
   for a picture of a town (`T/draw.py`).
