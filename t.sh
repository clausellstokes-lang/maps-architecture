# t.sh <name> <files...>
D=/home/user/maps-scratch/waves/build-M0-c-01-s11; n=$1; shift; cd ${P:-/home/user/maps-architecture/plat}
timeout ${T:-250} corepack pnpm exec vitest run --maxWorkers=${W:-2} --reporter=json --outputFile=$D/t/$n.json "$@" > $D/t/$n.log 2>&1; python3 $D/reds.py $D/t/$n.json
