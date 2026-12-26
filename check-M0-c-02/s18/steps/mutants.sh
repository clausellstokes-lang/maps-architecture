. /home/user/maps-scratch/waves/check-M0-c-02/s18/steps/common.sh
cd $S || exit 2
n=$(budget --mutants)
for i in $(seq 1 "$n"); do [ -d $S/m$i/plat/node_modules ] || $S/mkmirror.sh m$i; done
for i in $(seq 0 $((n - 1))); do python3 $S/mut.py run $i "$n" > $D/mut-slot$i.log 2>&1 & done
wait
python3 $S/mut.py table > $S/mut/table.txt 2>&1
grep -c . $S/mut/table.txt; grep -c 'GREEN\|PENDING' $S/mut/table.txt
true
