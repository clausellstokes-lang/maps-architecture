echo $$ > /home/user/maps-scratch/waves/check-M0-c-02/s16/fuzz.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-02/s16
cd /home/user/maps-architecture/plat
nice -n 19 corepack pnpm exec tsx --conditions=plat-source "$D/fuzz.mts" /home/user/maps-architecture/plat "$D/fuzz2-new.jsonl" 0 600 > "$D/fuzz2-new.log" 2>&1; echo $? > "$D/fuzz2-new.rc"
cd /home/user/maps-scratch/base-f5983c63/plat
nice -n 19 corepack pnpm exec tsx --conditions=plat-source "$D/fuzz.mts" /home/user/maps-scratch/base-f5983c63/plat "$D/fuzz2-base.jsonl" 0 600 > "$D/fuzz2-base.log" 2>&1; echo $? > "$D/fuzz2-base.rc"
touch "$D/fuzz.done"
