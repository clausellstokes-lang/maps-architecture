echo $$ > /home/user/maps-scratch/waves/build-e04s10/chain2.pid
S=/home/user/maps-scratch/waves/build-e04s10; R=/home/user/maps-architecture; P=/home/user/maps-architecture/plat
for l in $S/nb/chunk-*.lock; do [ -d "$l" ] && [ ! -e "${l%.lock}.rc" ] && rmdir "$l"; done
bash $S/pool.sh a & A=$!
( until [ -e $S/census.done ]; do sleep 5; done; bash $S/pool.sh b & bash $S/pool.sh c; wait ) & B=$!
wait $A $B
cd $R; PLAT_FUZZ_RUNS=10 bash tools/session/near.sh $P $S/nb 1 packages/layout/test/growth packages/layout/test/infill > $S/nb.log 2>&1; echo $? > $S/nb.rc
touch $S/chain2.done
