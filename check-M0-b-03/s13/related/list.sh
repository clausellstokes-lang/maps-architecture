export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-b-03/s13
cd /home/user/maps-architecture/plat
corepack pnpm exec vitest related --run -t '^__no_such_test__$' --reporter=json --outputFile=$D/related/list.json $(cat $D/related/src.txt) > $D/related/list.log 2>&1; echo $? > $D/related/list.rc
touch $D/related/list.done
