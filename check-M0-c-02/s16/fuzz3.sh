echo $$ > /home/user/maps-scratch/waves/check-M0-c-02/s16/fuzz3.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-02/s16
cd /home/user/maps-architecture/plat
( nice -n 19 corepack pnpm exec tsx --conditions=plat-source "$D/fuzz.mts" /home/user/maps-architecture/plat "$D/fuzz3-new.jsonl" 0 600 > "$D/fuzz3-new.log" 2>&1; echo $? > "$D/fuzz3-new.rc" ) &
P1=$!
cd /home/user/maps-scratch/base-f5983c63/plat
nice -n 19 corepack pnpm exec tsx --conditions=plat-source "$D/fuzz.mts" /home/user/maps-scratch/base-f5983c63/plat "$D/fuzz3-base.jsonl" 0 600 > "$D/fuzz3-base.log" 2>&1; echo $? > "$D/fuzz3-base.rc"
wait $P1
touch "$D/fuzz3.done"
