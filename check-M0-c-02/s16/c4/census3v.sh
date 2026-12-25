echo $$ > /home/user/maps-scratch/waves/check-M0-c-02/s16/c4/census3v.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-02/s16
until [ -e "$D/c4/fuzz-3v-always-from-first-shape-stop.rc" ]; do sleep 5; done
python3 "$D/mutcensus.py" "$D/mA" 3v-always-from-first-shape-stop "$D/jobs-named" > "$D/c4/census3v.log" 2>&1
touch "$D/c4/census3v.done"
