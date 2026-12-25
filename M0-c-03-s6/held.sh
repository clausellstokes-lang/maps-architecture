S=/home/user/maps-scratch/waves/M0-c-03-s6; cd $S/census/dbg; L=$(ls -d $S/dbg-tree/plat/node_modules/.pnpm/tsx@*/node_modules/tsx/dist/loader.mjs|head -1)
A=$(for i in $(seq 1 60); do printf 'smallriver:%s,small:%s,' $i $i; done; for i in $(seq 1 30); do printf 'river900:%s,' $i; done; for i in $(seq 1 25); do printf 'r3000t:%s,' $i; done; echo r60t:1)
node --conditions=plat-source --import $L towns.mts held.jsonl $A S4 > $S/held.out 2>&1; touch $S/held.done
