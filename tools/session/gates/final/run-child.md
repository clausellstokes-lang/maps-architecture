# A run child of the final pass (run.py) — the differences to tools/session/gates/run-child.md

You are a RUN CHILD as that file says, and its rules, its steps 1 (Node 24.12.0) and 2 (the tree) and its closing paragraph (findings are
expected, you judge none) hold unchanged. Your creation prompt gives PARENT, NAME, COMMIT, TOOLS (the branch that holds this folder), KIND and ARGS (one or more `key=value`,
`part=i/n` among them). S = /home/user/maps-scratch, B = S/run-NAME, R = /home/user/maps-architecture.

3. **The scripts**: `mkdir -p S/final && git -C R archive origin/TOOLS tools/session/gates/final | tar x -C S/final --strip-components=4 && python3 S/final/run.py
   2>&1 | head -2` — it must print the first line of its usage.
4. **Start it DETACHED**: `(setsid nohup python3 S/final/run.py NAME COMMIT 3 KIND ARGS > S/start-NAME.log 2>&1 & disown)`. Look once, a minute
   later: `cat B/sum S/start-NAME.log` must show a line `run NAME: … jobs … to run`. "setup FAILED", "is taken", "is not the commit", "part must be"
   or "no …" are faults of the setup: send the parent that line and stop. NEVER choose another name yourself.
5. **ONE background waiter** (run_in_background, timeout 7200000): `sleep 60; until [ -f B/done ] || ! kill -0 $(cat B/pid) 2>/dev/null; do sleep 30; done;
   date -u +%H:%MZ; cat B/done; tail -c 3000 B/sum`. Then end your turn.
6. **When you are woken**: B/done says COMPLETE → step 7. No B/done and the process lives → the waiter again. Otherwise (no live process, or done says
   INCOMPLETE) → steps 4 and 5 again with the SAME command: it runs only what has no piece yet. If two launches in a row add no folder to B/pieces, send the
   parent the last 30 lines of B/sum and of the newest file in B/logs, and stop. A fresh container started with the same prompt takes the pieces up from
   the branch wip/run-NAME by itself.
7. **Report**: ONE message to PARENT: "RUN NAME @ COMMIT (machine <python3 R/tools/machine_profile.py --id>; launches: n):" and the whole of B/sum (over
   8 000 characters: the last 8 000). Then stop. Keep the files.
