cd /home/user/maps-scratch/mut-wt/plat; n=$1; shift
timeout 1200 corepack pnpm exec vitest run --maxWorkers=1 --reporter=json --outputFile=/home/user/maps-scratch/probe/$n.json "$@" > /home/user/maps-scratch/probe/$n.log 2>&1; echo $? > /home/user/maps-scratch/probe/$n.exit
