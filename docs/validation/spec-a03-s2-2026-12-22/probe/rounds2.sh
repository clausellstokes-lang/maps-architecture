F="BC ABC DBC BCe12 ABCe12"; R="ABCe12 BCe12 DBC ABC BC"
for i in 11 12 13 14 15; do [ $((i%2)) = 1 ] && L=$F || L=$R; bash /home/user/maps-scratch/probe/time.sh fusion 1 $i $L; done
cd /home/user/maps-scratch/prof
for r in "fusion 1" "integrated 1" "fusion 4" "integrated 4"; do set -- $r; for v in BC ABC ABCe12; do node ../probe/$v.mjs $1 $2 cpu ./$v-$1-$2-cpu; done; done
