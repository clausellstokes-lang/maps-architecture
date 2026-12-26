#!/bin/bash
# prev2.sh : the preview with the joining round's five rules as a prototype: roads and walls S1 to S5, then the quarters S1 to S6
export PATH=/opt/node24/bin:$PATH
mapfile -t T < <(for i in $(seq 1 45) 76 84 91 190 207 239 413; do echo "river $i"; done; for i in $(seq 1 12); do echo "flat $i"; done; for i in $(seq 1 20) 38 83; do echo "relief-60 $i"; done; for i in $(seq 1 12); do echo "relief-60c $i"; done; for i in 1 3 11 16 79; do echo "relief-3000 $i"; done)
echo "${#T[@]} towns"
bash /home/user/maps-scratch/j2towns.sh /home/user/wt-prev /home/user/maps-scratch/prev2 2 "${T[@]}" 2>&1 | tail -2 | cut -c1-200
cd /home/user/wt-prev/plat/bench
printf '%s\n' "${T[@]}" | sed 's/ /:/' > /home/user/maps-scratch/prev2.list; for i in $(seq 1 24); do echo "river:$i:30:6"; done >> /home/user/maps-scratch/prev2.list; for i in $(seq 1 8); do echo "river:$i:240"; done | sed 's/$/:160/' >> /home/user/maps-scratch/prev2.list
split -n r/2 -d /home/user/maps-scratch/prev2.list /home/user/maps-scratch/prev2.part.
for q in 00 01; do FORMS=1 node --max-old-space-size=3500 --conditions=plat-source --import tsx fr/six.mts /home/user/maps-scratch/six-prev2-$q.jsonl $(cat /home/user/maps-scratch/prev2.part.$q) > /home/user/maps-scratch/six-prev2-$q.log 2>&1 & done; wait; echo SIX DONE
