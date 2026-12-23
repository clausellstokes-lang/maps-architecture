sleep 45
for i in 21 22 23 24 25; do [ $((i%2)) = 1 ] && L="base final" || L="final base"; bash /home/user/maps-scratch/probe/time.sh fusion 1 $i $L; bash /home/user/maps-scratch/probe/time.sh integrated 4 $i $L; done
cd /home/user/maps-scratch/prof; for r in "integrated 1" "fusion 4"; do set -- $r; echo "$1 $2"; done | xargs -P2 -L1 bash -c 'node ../probe/final.mjs $0 $1 cpu ./final-$0-$1-cpu'
