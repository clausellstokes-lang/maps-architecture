# census8.sh (the whole pipeline) <side name> <ROOT plat dir> <jobs prefix>: three processes over <jobs prefix>-{0,1,2}.json, each record appended as its town ends
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-04/s16
mkdir -p "$D/c/$1"; cd "$D/mirror" || exit 2
export ROOT=$2
pids=""
for i in 0 1 2; do "$D/mirror/node_modules/.bin/tsx" --conditions=plat-source "$D/probe/census8.mts" "$D/c/$1/r-$i.jsonl" "$3-$i.json" > "$D/c/$1/r-$i.log" 2>&1 & pids="$pids $!"; done
rc=0; for p in $pids; do wait "$p" || rc=1; done
want=$(python3 -c "import json,sys; print(sum(len(json.load(open('$3-%d.json' % i))) for i in range(3)))")
have=$(cat "$D/c/$1"/r-*.jsonl | wc -l)
echo "$1: $have of $want towns, rc $rc"
[ "$have" = "$want" ] && [ "$rc" = 0 ]
