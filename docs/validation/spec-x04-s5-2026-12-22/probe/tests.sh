cd /home/user/maps-scratch/spec-wt/plat; n=$1; shift
timeout 900 corepack pnpm exec vitest run --maxWorkers=2 --reporter=json --outputFile=/home/user/maps-scratch/probe/$n.json "$@" > /home/user/maps-scratch/probe/$n.log 2>&1; echo $? > /home/user/maps-scratch/probe/$n.exit
