D=/home/user/maps-scratch/waves/build-M0-c-01-s11; S=/home/user/maps-scratch/waves/selfcheck-build-M0-c-01-fix-s11/plat
one() { cd $1; corepack pnpm exec vitest run --maxWorkers=1 --reporter=json --outputFile=$D/t/w70-$2.json packages/layout/test/backbone/wide20.test.ts -t 'no way crosses|13.2|junctions . none' > $D/t/w70-$2.log 2>&1; echo $? > $D/t/w70-$2.rc; }
one $D/base base & one $S tree & wait
