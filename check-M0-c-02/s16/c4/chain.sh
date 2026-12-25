echo $$ > /home/user/maps-scratch/waves/check-M0-c-02/s16/c4/chain.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-02/s16
until [ -e "$D/c3/helpA.done" ] && [ -e "$D/c3/chain.done" ]; do sleep 10; done
( python3 "$D/mutfuzz.py" "$D/mA" fuzz 3s-no-reach-in-again; python3 "$D/mutfuzz.py" "$D/mA" fuzz 3v-always-from-first-shape-stop ) > "$D/c4/fuzzA.log" 2>&1 &
PA=$!
( python3 "$D/mutfuzz.py" "$D/mB" fuzz 3t-old-place-gate-first-side; python3 "$D/mutfuzz.py" "$D/mB" fuzz 3w-old-place-not-restored ) > "$D/c4/fuzzB.log" 2>&1
wait $PA
python3 "$D/mutfuzz.py" "$D/mB" near 3s-no-reach-in-again 3t-old-place-gate-first-side 3v-always-from-first-shape-stop 3w-old-place-not-restored > "$D/c4/nearB.log" 2>&1
touch "$D/c4/chain.done"
