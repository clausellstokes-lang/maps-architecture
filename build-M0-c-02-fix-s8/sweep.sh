S=/home/user/maps-scratch/waves/build-M0-c-02-fix-s8
for fx in flat river flat120 river120; do for t in after base; do for r in "1 150" "151 300"; do set -- $r; f=$S/sweep/$t-$fx-$1.jsonl; [ -e $f.rc ] && continue; rm -f $f; (cd $S/$t/plat/packages/layout && corepack pnpm exec tsx --conditions=plat-source sweep.ts $fx $1 $2 $f); echo $? > $f.rc; done; done; done; touch $S/sweep/done
