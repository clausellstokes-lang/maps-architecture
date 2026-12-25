D=/home/user/maps-scratch/waves/build-M0-c-01-s9
run() { P=$1; O=$2; shift 2; cd $P; node_modules/.bin/tsx --conditions=plat-source $D/probe/survey.mts $P $O "$@" >> $O.err 2>&1; }
export -f run; export D
for t in base tree; do [ $t = base ] && P=$D/base/plat || P=/home/user/maps-architecture/plat
echo "run $P $D/sv-$t.jsonl strips $(seq -s' ' 1 40)"; echo "run $P $D/sv-$t.jsonl water $(seq -s' ' 1 12)"; echo "run $P $D/sv-$t.jsonl trace $(seq -s' ' 1 12)"
echo "run $P $D/sv-$t.jsonl spines $(seq -s' ' 1 12)"; echo "run $P $D/sv-$t.jsonl capacity 1 2 3"; echo "run $P $D/sv-$t.jsonl capacity 4 5 6"; done | xargs -P 3 -I{} bash -c '{}'
touch $D/sv.done
