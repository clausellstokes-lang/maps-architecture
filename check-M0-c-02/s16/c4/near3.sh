echo $$ > /home/user/maps-scratch/waves/check-M0-c-02/s16/c4/near3.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-02/s16
python3 "$D/mutnear3.py" "$D/mB" near 3s-no-reach-in-again 3v-always-from-first-shape-stop 3w-old-place-not-restored > "$D/c4/near3B.log" 2>&1
touch "$D/c4/near3.done"
