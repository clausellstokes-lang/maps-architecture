#!/bin/bash
# run.sh : the count of standing corners on the other side of a line, real towns on J2 (wt-join with patch.py), two at a time
export PATH=/opt/node24/bin:$PATH; cd /home/user/wt-join/plat/bench || exit 1; export D=/home/user/maps-scratch/sides
one(){ f="$D/out/$1-$2"; [ -s "$f.sides.jsonl" ] && exit 0; if [ "$3" = whole ]; then S="$D/whole.mts $1 $2"; else S="fr/town.mts $1 $2 0 $f.town.jsonl j2"; fi
 SIDES_OUT="$f.sides.jsonl" timeout 1500 node --max-old-space-size=4500 --conditions=plat-source --import tsx --import $D/hook.mts $S > "$f.log" 2>&1; echo "$1 $2 rc $?" >> $D/out/done.txt; }
export -f one
printf '%s\n' "$@" | xargs -P 2 -L 1 bash -c 'one $0 $1 $2'
echo ALL DONE
