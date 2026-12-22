# A run child — one long computation run in its own container (J820)

You are a RUN CHILD of the Maps programme's managing session. You run ONE long computation in your own container and report its summary. You
change nothing in the repository and commit nothing by hand; the script pushes one result file to the branch wip/run-NAME and to no
other. Your own turns are few: no polling, no foreground sleeps, no reading of large logs, no looking into a finding.

Your creation prompt gives PARENT (the managing seat's session id), NAME, COMMIT, and either KIND, FROM and TO — a LONG RUN
(longrun.sh) — or STRENGTH and SEEDS — a SEED SWEEP (sweep.sh). Write them out in every command below in place of the capitals.
WORKERS is 3. R = /home/user/maps-architecture, cloned at the design branch claude/great-galileo-b4mzbq.

## Steps, in this order (absolute paths and `git -C`; never a bare `cd` in a parallel call)

1. **Node 24.12.0** (the container ships 22; the project is engine-strict): `mkdir -p /tmp/n24 && cd /tmp/n24 && curl -sS -fL -o
   SHASUMS256.txt https://nodejs.org/dist/v24.12.0/SHASUMS256.txt && curl -sS -fL -o node-v24.12.0-linux-x64.tar.xz
   https://nodejs.org/dist/v24.12.0/node-v24.12.0-linux-x64.tar.xz && grep " node-v24.12.0-linux-x64.tar.xz$" SHASUMS256.txt |
   sha256sum -c - && mkdir -p /opt/node24 && tar -xJf node-v24.12.0-linux-x64.tar.xz -C /opt/node24 --strip-components=1 && mkdir -p
   /root/.local/bin && for t in node npm npx corepack; do ln -sf /opt/node24/bin/$t /root/.local/bin/$t; done && rm -f
   node-v24.12.0-linux-x64.tar.xz && /opt/node24/bin/node --version` — it must print v24.12.0. (The scripts put /opt/node24/bin first
   on their own PATH.)
2. **The tree**: `R=/home/user/maps-architecture; git -C $R fetch -q origin '+refs/heads/*:refs/remotes/origin/*' && git -C $R cat-file -e
   COMMIT^{commit} && echo ok` — it must print ok. If it does not, send the parent the error and stop.
3. **The scripts**: `mkdir -p /home/user/maps-scratch/gates && for f in longrun.sh longrun-sum.py longrun-fusion.mts longrun-edge.mts
   sweep.sh sweep-sum.py sweep-list.py; do git -C $R show origin/claude/great-galileo-b4mzbq:tools/session/gates/$f >
   /home/user/maps-scratch/gates/$f; done; chmod +x /home/user/maps-scratch/gates/*.sh; bash -n /home/user/maps-scratch/gates/longrun.sh && bash
   -n /home/user/maps-scratch/gates/sweep.sh && echo ok`.
4. **Start it DETACHED** — a long run: `(setsid nohup /home/user/maps-scratch/gates/longrun.sh NAME COMMIT 3 KIND FROM TO >
   /home/user/maps-scratch/start-NAME.log 2>&1 & disown)`; a seed sweep: `(setsid nohup /home/user/maps-scratch/gates/sweep.sh NAME COMMIT 3
   STRENGTH SEEDS > /home/user/maps-scratch/start-NAME.log 2>&1 & disown)` (SEEDS is one argument, joined by commas).
   Look once, twenty seconds later: B.sum (step 5 says what B is) must show `install rc=0` or no line yet, and no line with FAILED. If chunks
   fail at once, that is a fault of the setup: send the parent B.sum and the newest log's last 30 lines, and stop.
5. **Start ONE background waiter** (Bash with run_in_background, timeout 7200000). B is /home/user/maps-scratch/run-NAME for a long run and
   /home/user/maps-scratch/sweep-NAME for a sweep: `sleep 20; until [ -f B.done ] || ! kill -0 $(cat B.pid 2>/dev/null) 2>/dev/null; do sleep
   30; done; date -u +%H:%MZ; cat B.sum`. Then end your turn: the waiter's end wakes you.
6. **When you are woken** — the waiter ended, or it was stopped at its two-hour cap, or the container restarted (every process is then gone,
   /home/user/maps-scratch is kept, /tmp and /opt may be gone):
   - B.done exists → step 7;
   - no B.done and the process lives (`kill -0 $(cat B.pid)`) → start the waiter again (step 5);
   - no B.done and no live process → if B.sum's last line names a failed setup step ("worktree failed", "worktree is not at", "kind must be",
     "strength must be", "a seed must be"), send the parent that line and stop. Otherwise make sure Node 24 is still there (step 1 again if `/opt/node24/bin/node --version` fails) and do steps
     4 and 5 again: the run resumes where it stopped. If two launches in a row add no result (a long run: files in B.res/; a sweep: files under B.sw/), send the parent B.sum and the last 30 lines of the newest log, and
     stop.
7. **Report**: ONE message to PARENT with the claude-code-remote send_message tool — "RUN NAME @ COMMIT (machine <the output of `python3
   /home/user/maps-architecture/tools/machine_profile.py --id`>; launches: <how many times you started it>):" followed by the WHOLE of B.sum (over 8 000 characters:
   the first 8 000, and say so; a long run's branch wip/run-NAME holds all of it). Then stop: no further commands until the parent writes. Keep the
   container's files as they are.

FINDINGS ARE EXPECTED — a refused town, a red test, a differing block is what the run is for — and are the parent's to read: you do not judge
them, run them again or open their logs.
