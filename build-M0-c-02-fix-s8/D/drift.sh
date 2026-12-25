S=/home/user/maps-scratch/waves/build-M0-c-02-fix-s8; O=$S/D/replay; export PATH=/root/.local/bin:/opt/node24/bin:$PATH
until [ -e $O/done ]; do sleep 5; done
for s in 4 2 1 3 5 6 7 8 9 10 11 12; do for t in after base; do [ -e $O/dp-$t-$s.rc ] && continue; (cd $S/$t/plat/bench && corepack pnpm exec tsx --conditions=plat-source drift-probe.ts $O/dp-$t-$s.jsonl river $s > $O/dp-$t-$s.log 2>&1); echo $? > $O/dp-$t-$s.rc; done; done; touch $O/dp.done
