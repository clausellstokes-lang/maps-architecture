echo $$ > /home/user/maps-scratch/waves/e03s6/chain.pid
for p in 0 1 2; do bash /home/user/maps-scratch/waves/e03s6/part.sh $p & done
wait
touch /home/user/maps-scratch/waves/e03s6/chain.done
