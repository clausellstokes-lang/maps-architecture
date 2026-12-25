echo $$ > /home/user/maps-scratch/waves/check-M0-c-02/s16/c3/wide.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-02/s16
until [ -e "$D/c3/helpA.done" ]; do sleep 10; done
python3 "$D/mutwide.py" "$D/mA" 3s-no-reach-in-again > "$D/c3/wideA.log" 2>&1
python3 "$D/mutwide.py" "$D/mA" 3v-always-from-first-shape-stop >> "$D/c3/wideA.log" 2>&1
touch "$D/c3/wide.done"
