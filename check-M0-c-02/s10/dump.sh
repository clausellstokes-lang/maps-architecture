export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-02/s10
cd /home/user/maps-architecture/plat || exit 2
DUMP=1 xargs -P 3 -L1 node_modules/.bin/tsx --conditions=plat-source "$D/probe/dump.mts" "$D/dump" < "$D/dump-groups.txt" > "$D/dump.log" 2>&1; echo $? > "$D/dump.rc"
touch "$D/dump.done"
