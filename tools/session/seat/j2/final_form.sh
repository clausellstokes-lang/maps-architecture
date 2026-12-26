#!/bin/bash
export PATH=/root/.local/bin:/opt/node24/bin:$PATH; O=/home/user/maps-scratch/j2
cd /home/user/wt-group/plat || exit 1
corepack pnpm exec tsc -p packages/layout --noEmit > $O/final-tsc.log 2>&1; echo "tsc $? (only outward.test.ts may complain)"; grep -c "error TS" $O/final-tsc.log; grep "error TS" $O/final-tsc.log | grep -v "outward.test" | head -5
corepack pnpm exec eslint packages/layout/src/backbone/stage.ts packages/layout/src/growth/mainRoads.ts > $O/final-eslint.log 2>&1; echo "eslint $?"
bash /home/user/maps-scratch/j2towns.sh /home/user/wt-group $O/ends-final 3 "flat 9" "flat 21" "river 190" "relief-3000 24" "relief-60c 197" "flat 2" "relief-60 44" "river 5" "river 45 30:6" "river 9 30:6" "flat 4 30:6" "relief-60 9 30:6" "relief-60 22 30:6" > $O/ends-final.log 2>&1; echo "towns $?"
echo DONE
