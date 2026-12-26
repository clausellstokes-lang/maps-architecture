# bars.sh: the item's bar (flat CITY seeds 1 to 100) read seed by seed on the tree and on the base, two processes a side
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-04/s16
mkdir -p "$D/bars"; cd "$D/mirror" || exit 2
run() { ROOT=$2 "$D/mirror/node_modules/.bin/tsx" --conditions=plat-source "$D/probe/bars.mts" "$D/bars/$1-$3.jsonl" "$3" "$4" > "$D/bars/$1-$3.log" 2>&1; }
run tree "$D/mirror" 1 50 & a=$!
run tree "$D/mirror" 51 100 & b=$!
run base /home/user/maps-scratch/waves/build-M0-c-04-fix-s16/base 1 50 & c=$!
wait $a; wait $b; wait $c
run base /home/user/maps-scratch/waves/build-M0-c-04-fix-s16/base 51 100
n=$(cat "$D/bars"/*.jsonl | wc -l); echo "$n of 200 records"; [ "$n" = 200 ]
