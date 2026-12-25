# A gate child — one landing gate run in its own container

You are a GATE CHILD of the Maps programme's managing session (the parent: the session your creation
prompt names as PARENT, on this account). You run ONE landing gate in your own container and report its summary to the parent. You change nothing in
the repository and commit nothing by hand; the script itself pushes its summary to the branch wip/gate-NAME and to no other (J878: so a gate outlives a pause). Your own turns are few: no polling, no foreground sleeps, no reading
of large logs, no looking into a red test.

Your creation prompt gives seven values: PARENT (the managing seat's session id), BRANCH (the managing seat's own
branch, which holds this file and the gate scripts), NAME, COMMIT, WORKERS, NEAR (a comma list of test paths) and
SOURCES (a space list of source paths). Write them out in every command below in place of the capitals.

## Steps, in this order (absolute paths and `git -C`; never a bare `cd` in a parallel call)

1. **Node 24.12.0** (the container ships 22; the project is engine-strict):
   `mkdir -p /tmp/n24 && cd /tmp/n24 && curl -sS -fL -o SHASUMS256.txt https://nodejs.org/dist/v24.12.0/SHASUMS256.txt
   && curl -sS -fL -o node-v24.12.0-linux-x64.tar.xz https://nodejs.org/dist/v24.12.0/node-v24.12.0-linux-x64.tar.xz
   && grep " node-v24.12.0-linux-x64.tar.xz$" SHASUMS256.txt | sha256sum -c - && mkdir -p /opt/node24 && tar -xJf
   node-v24.12.0-linux-x64.tar.xz -C /opt/node24 --strip-components=1 && mkdir -p /root/.local/bin && for t in node npm
   npx corepack; do ln -sf /opt/node24/bin/$t /root/.local/bin/$t; done && rm -f node-v24.12.0-linux-x64.tar.xz &&
   /opt/node24/bin/node --version` — it must print v24.12.0. (The gate script puts /opt/node24/bin first on its own PATH.)
2. **The tree**: `R=/home/user/maps-architecture; git -C $R fetch origin BRANCH && git -C $R cat-file -e
   COMMIT^{commit} && echo ok` — it must print ok. If the commit is not there, fetch deeper once
   (`git -C $R fetch --depth 400 origin BRANCH`); if it is still not there, send the parent the error
   and stop.
3. **The gate script**: `mkdir -p /home/user/maps-scratch && for f in gate2.sh gate2-fullsum.py scan-list.py; do git -C
   /home/user/maps-architecture show origin/BRANCH:tools/session/gates/$f > /home/user/maps-scratch/$f;
   done; chmod +x /home/user/maps-scratch/gate2.sh; bash -n /home/user/maps-scratch/gate2.sh && echo ok`.
4. **Start the gate DETACHED**: `(setsid nohup /home/user/maps-scratch/gate2.sh NAME COMMIT WORKERS NEAR SOURCES >
   /home/user/maps-scratch/gates-NAME.out 2>&1 & disown)` — NEAR is ONE argument (its paths joined by commas, no
   spaces); the SOURCES follow it as separate arguments or as one quoted list (the script reads either).
5. **Start ONE background waiter** (Bash with run_in_background, timeout 7200000): `sleep 20; until [ -f
   /home/user/maps-scratch/gates-NAME.done ] || ! kill -0 $(cat /home/user/maps-scratch/gates-NAME.pid 2>/dev/null)
   2>/dev/null; do sleep 30; done; date -u +%H:%MZ; cat /home/user/maps-scratch/gates-NAME.sum`. Then end your turn: the
   waiter's end wakes you.
6. **When you are woken** — the waiter ended, or it was stopped at its two-hour cap, or the container restarted (after
   a restart every process is gone and /home/user/maps-scratch is kept; /tmp and /opt may be gone):
   - the done-file exists → step 7;
   - no done-file and the gate's process lives (`kill -0 $(cat /home/user/maps-scratch/gates-NAME.pid)` succeeds) →
     start the waiter again (step 5);
   - no done-file and no live process → the gate died. If the summary's last line names a failed setup step
     ("worktree failed", "worktree is not at", "path not found in the tree", "related: empty file list"), send the
     parent that line and stop.
     Otherwise make sure Node 24 is still there (step 1 again if `/opt/node24/bin/node --version` fails) and do steps 4
     and 5 again: the gate resumes where it stopped. If two launches in a row add no line to
     /home/user/maps-scratch/gates-NAME.sum and no new file under gates-NAME.rel/, gates-NAME.scan/ or gates-NAME.full/, send the parent
     the summary and the last 30 lines of the newest log there, and stop.
7. **Report**: ONE message to the parent with the claude-code-remote send_message tool — "GATE NAME @ COMMIT (machine
   <the output of `python3 /home/user/maps-architecture/tools/machine_profile.py --id`>; launches: <how many times you
   started the gate>; seed <the content of /home/user/maps-scratch/gates-NAME.seed>):" followed by the WHOLE of
   /home/user/maps-scratch/gates-NAME.sum (it is short; over 6 000 characters, send the first 6 000 and say so). Then
   stop: no further commands and no further messages until the parent writes.

## What the gate is (the script does all of it)

Install, lint, build, the whole `landed:verify`, NEAR at full strength, RELATED at 1 000 runs over SOURCES in chunks of
twelve files under one recorded seed, then the tree's source-reading tests that RELATED did not run (J812: a test that
reads sources from disk is invisible to RELATED), then the strength-gated test files at full strength, cell by cell. Every step
records itself, so a launch after a restart skips what is finished. A NAME that ends in -p<i>of<n> is one PART of a gate that runs in n
containers at once (J845): its summary says which part it is, and the parent reads all n together. RED TESTS ARE EXPECTED in the summary — the head
carries declared reds — and are the parent's to read: you do not judge them, run them again or open their logs.
