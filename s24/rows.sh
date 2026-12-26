#!/bin/bash
W=/home/user/maps-scratch/waves/s24/towns; export PATH=/root/.local/bin:/opt/node24/bin:$PATH
while pgrep -f "s24/towns.sh" > /dev/null; do sleep 5; done
for t in fusion:3 integrated:4 relief-60:2 river:5; do node $W/rows.mjs --last S8 $t > $W/rows-${t//:/_}.txt 2>&1; done; touch $W/rows.done
