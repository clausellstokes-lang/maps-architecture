cd /home/user/maps-architecture/plat
W=$(python3 /home/user/maps-architecture/tools/test_budget.py); echo "workers $W"
corepack pnpm exec vitest run --maxWorkers=$W --reporter=default --reporter=json --outputFile=/home/user/maps-scratch/waves/check-M0-e-02/s6/chain/02-near.json packages/site/test/hydro
