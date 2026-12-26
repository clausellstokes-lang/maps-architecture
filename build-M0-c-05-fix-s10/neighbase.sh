S=/home/user/maps-scratch/waves/build-M0-c-05-fix-s10
until [ -e $S/chain.done ]; do sleep 3; done
F=$(grep '^  red: ' $S/neigh.log | sed 's/^  red: //; s/ > .*//' | sort -u)
cd /home/user/maps-architecture
[ -z "$F" ] || PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=$(cat $S/neigh/seed) bash tools/session/near.sh $S/base/plat $S/neigh-base 3 $F > $S/neigh-base.log 2>&1
touch $S/neighbase.done
