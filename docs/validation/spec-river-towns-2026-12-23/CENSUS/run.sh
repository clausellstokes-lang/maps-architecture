#!/bin/bash
# run.sh <tree of setup.sh> <out dir> <NAME> <list file> [workers]: the towns of a work list, one town a process, every line kept.
# A work list has one town a line: <part> <fixture> <seed> [arguments of one.py]. Resumable: a line that stands in <out dir>/done.txt is not
# run again. Every ten minutes and at the end the results go as one orphan commit to the branch wip/run-NAME (NOPUSH=1: not at all).
set -u
H=$(cd "$(dirname "$0")" && pwd); R=$(git -C "$H" rev-parse --show-toplevel); T=$1; mkdir -p "$2"; O=$(cd "$2" && pwd); NAME=$3; W=${5:-3}
cp "$4" "$O/list.txt"; touch "$O/done.txt"; echo $$ > "$O/run.pid"; rm -f "$O/finished"
one(){ l="$1"; O=$2; H=$3; T=$4; grep -qxF "$l" "$O/done.txt" && exit 0; set -- $l; p=$1; f=$2; s=$3; shift 3
  x=$(timeout 1500 python3 "$H/one.py" --tree "$T" "$f" "$s" --config ribbon "$@" 2>/dev/null | tail -1); [ -n "$x" ] || x="{\"fixture\":\"$f\",\"seed\":$s,\"refusals\":[\"no line within 1500 s\"]}"
  ( flock 9; printf '%s\n' "$x" >> "$O/$p.jsonl"; printf '%s\n' "$l" >> "$O/done.txt" ) 9>"$O/lock"; }
export -f one
push(){ [ -n "${NOPUSH:-}" ] && return 0; cd "$O" || return 1; local t c
  t=$(for f in list.txt done.txt summary.txt *.jsonl; do [ -f "$f" ] && printf '100644 blob %s\t%s\n' "$(git -C "$R" hash-object -w "$O/$f")" "$f"; done | git -C "$R" mktree) || return 1
  c=$(git -C "$R" commit-tree "$t" -m "Wall census $NAME: $(wc -l < done.txt) of $(wc -l < list.txt) towns") || return 1
  for d in 0 2 4 8 16; do sleep $d; git -C "$R" push -q --force origin "$c:refs/heads/wip/run-$NAME" && return 0; done; echo "push failed at $(date -u +%H:%MZ)"; return 1; }
( while sleep 600; do push; done ) > "$O/push.log" 2>&1 & P=$!
tr '\n' '\0' < "$O/list.txt" | xargs -0 -P "$W" -I{} bash -c 'one "$@"' _ {} "$O" "$H" "$T"
kill $P 2>/dev/null; python3 "$H/fold.py" "$O" > "$O/summary.txt" 2>&1; push; touch "$O/finished"; echo "finished: $(wc -l < "$O/done.txt") of $(wc -l < "$O/list.txt") towns"
