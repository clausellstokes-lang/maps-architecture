# The managing seat's own working scripts

They lie here so that a new container has them. They run from `/home/user/maps-scratch`: `mkdir -p /home/user/maps-scratch && cp -r tools/session/seat/. /home/user/maps-scratch/`. Paths inside them name that folder and the worktrees `/home/user/wt-land`, `/home/user/wt-group`, `/home/user/wt-amend9` (`git worktree add --detach <dir> <commit>`, then an offline install in its `plat/`).

| script | use |
|---|---|
| `landgo.sh <child> <base> <item> <tag> <records>` | makes a round's landing form (`landform.py`; `landform2.py` for another worktree), prints the land command; `renum.py` renames ledger ids |
| `rec.py`, `respec.py`, `foldedits.py`, `owners.py`, `overlap.py`, `scanq.sh`, `tailtx.py` | a ledger row; a bound entry changed; exact edits folded into a round; who owns a path; overlaps; the content scan on single files; a transcript's end |
| `cells1/lay.py`, `cells1/go.sh` | the pattern of a session seam (row, log line, record, checks) |
| `gate_small.sh`, `groupland.sh`, `probe-run.sh`, `q230-town.mts` | a small gate here; the chain's landing form; a kernel probe; the wide row of M0-a-06 S14 on a whole town |
| `nextlink.py`, `nextlink-land.sh`, `mk-gl-gm.py` | the wall chain's next link, tried whole on 7c1bbb34: section "THE CHAIN" of the hand-off |
| `mk-gn.py <base>` | the launch of the next kernel builder (M0-a-05 S21, S22), after M0-a-05 S18 has landed |
| `creates-all.json` | the newest launch of each kind of child, as patterns |
| `busy.txt` | the items that may not land from elsewhere |
| `chk34.mjs` | runs the two round scripts with stand-in agents |
| `gate7.py '<full-only cells of part 1>'` | writes the section of gate main7 into plat/docs/build/checks/session-gates.md (J885: after the pause) |
| `j885.py` | the newest record script, as a pattern: every text is computed first, then row, queue, tables, hand-off and live.json are written |
