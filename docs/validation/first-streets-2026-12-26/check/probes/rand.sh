export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-03
L=/home/user/maps-scratch/waves/check-M0-c-03/tree/plat/node_modules/.pnpm/tsx@4.23.15/node_modules/tsx/dist/loader.mjs
( cd /home/user/maps-scratch/waves/check-M0-c-03/run/tree && node --conditions=plat-source --import "$L" commit2.mts /home/user/maps-scratch/waves/check-M0-c-03/rand.jsonl /home/user/maps-scratch/waves/check-M0-c-03/rand-tree.jsonl ) > /home/user/maps-scratch/waves/check-M0-c-03/rand-tree.log 2>&1
( cd /home/user/maps-scratch/waves/check-M0-c-03/run/base && node --conditions=plat-source --import "$L" commit2.mts /home/user/maps-scratch/waves/check-M0-c-03/rand.jsonl /home/user/maps-scratch/waves/check-M0-c-03/rand-base.jsonl ) > /home/user/maps-scratch/waves/check-M0-c-03/rand-base.log 2>&1
touch /home/user/maps-scratch/waves/check-M0-c-03/rand.done
