# shard.sh <bundle> <out> <last> <workers> towns...  one process per 5 towns; re-entrant (skips towns present in out)
b=$1; o=$2; l=$3; w=$4; shift 4; touch $o
for t in "$@"; do grep -q "\"town\":\"$t\"," $o || echo $t; done | xargs -P $w -n 4 node $b $o $l
echo done >> $o.done
