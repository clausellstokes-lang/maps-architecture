#!/bin/bash
# timeall.sh : today's tree and the three forms in turn, one process at a time, three rounds, S1 to S6; then S8 once each on one CITY town. Rows: "<form> <drv row>"
cd /home/user/maps-scratch/fa; L=measured/timeall.txt; : > $L; T="fusion:3 integrated:4 relief-60:2 relief-60:1"
for i in 1 2 3; do for t in $T; do
  node base-late.mjs --last S6 $t | sed 's/^/today /' >> $L
  for v in 0 lc 1; do FA_PLAIN=$v node fast-late.mjs --last S6 $t | sed "s/^/$v /" >> $L; done
done; done
node base-late.mjs --last S8 fusion:3 | sed 's/^/today-S8 /' >> $L; node fast-late.mjs --last S8 fusion:3 | sed 's/^/0-S8 /' >> $L; echo done
