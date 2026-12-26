echo $$ > /home/user/maps-scratch/waves/s20-build/chain2.pid
B=/home/user/maps-scratch/waves/s20-build
while [ ! -e $B/chain1.done ]; do sleep 5; done
P=/home/user/maps-scratch/s20-new/plat; cd $P
for c in zero-area self-touching; do
 for i in 0 1; do a=$((i*500)); [ -e $B/ep-$c-$i.rc ] || { corepack pnpm exec tsx --conditions=plat-source $B/zero.mts $P EP-01/S6/$c $a $((a+500)) $B/ep-$c-$i.out > $B/ep-$c-$i.log 2>&1; echo $? > $B/ep-$c-$i.rc; } & done; wait
done
touch $B/chain2.done
