#!/bin/bash
# every ten minutes the tables of what has run, to the branch; ends when the queue does
cd /home/user/maps-scratch; R=/home/user/maps-architecture; D=docs/validation/spec-river-towns-2026-12-23/K/results; mkdir -p $R/$D
one(){ [ -f out/K2.jsonl ] && python3 fr/k.py out/K0.jsonl out/K2.jsonl -v > $R/$D/rank.txt 2>&1; [ -f out/K3.jsonl ] && python3 fr/k.py out/K3.jsonl out/K3.jsonl -v 2>&1 | grep -v "^old\|^   old" > $R/$D/rank-more-seeds.txt; [ -f out/K8.jsonl ] && python3 fr/eight.py new=out/K8.jsonl > $R/$D/blocks.txt 2>&1
for q in 30 35; do [ -f out/K$q.jsonl ] && python3 fr/k.py out/K$q.jsonl out/K$q.jsonl -v 2>&1 | grep -v "^old\|^   old" > $R/$D/share-$q.txt; done; [ -f out/K8S.jsonl ] && python3 fr/eight.py share=out/K8S.jsonl > $R/$D/blocks-share.txt 2>&1
cd $R; git add $D; git diff --cached --quiet -- $D || { git commit -q -m "Subject K: tables of the runs so far

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01FE9mEtGwivws2rTUvRwFaD" -- $D; git push -q origin HEAD:refs/heads/wip/child-river-towns; }; cd /home/user/maps-scratch; }
while pgrep -f "^xargs -P 2 -L 1" >/dev/null; do for i in $(seq 60); do sleep 10; pgrep -f "^xargs -P 2 -L 1" >/dev/null || break; done; one; pgrep -f "^xargs -P 2 -L 1" >/dev/null || break; done; one
