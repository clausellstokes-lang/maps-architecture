echo $$ > /home/user/maps-scratch/waves/check-M0-c-02/s16/c3/chain.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-02/s16
C=/home/user/maps-scratch/waves/check-M0-c-02/s16/c3
budget() { python3 /home/user/maps-architecture/tools/test_budget.py "$@"; }
A="3a-not-again 3c-from-the-other-stop 3e-once-after-loop 3g-next-gate-only 3i-point-between-two-gates 3j2-beyond-last-only 3l-list-order 3n-entry-stays 3p-streets-order 3q2-first-cut-in-again-alone 3s-no-reach-in-again 3v-always-from-first-shape-stop 4a-alone 4c-alone 3q-AGAIN-alone 3q2-AGAIN-alone 3r-AGAIN-alone 1a-middle-on-short 1c-corners-of-edge-given 1e-no-corner-at-the-cut 2a-whole-crossed-edge 2c1-not-in-proof-inserted-run 2d-closed-ring 2f-band-widened 2h-a-crossing-gives-one 2j-not-in-rung 0-base"
Bm="3b-middle-beside-gate 3d-no-24m 3f-own-side-alone 3h-band-asked 3j1-beyond-first-only 3k-beyond-however-short 3m-keeps-its-place-along-edge 3o-entries-before-loop 3q-first-lawful-cut 3r-nearest-to-where-it-stands 3t-old-place-gate-first-side 3w-old-place-not-restored 4b-alone 4d-always-empty 4d-alone 3q-HAIRPIN-alone 3q2-HAIRPIN-alone 3p-ORDER-alone 1b-nearest-corner-only 1d-no-100cm 2b-not-in-proof-before 2c2-not-in-proof-inserted-placed 2e-commit-hands-none 2g-far-bank 2i-not-in-simplify 2k-not-in-course"
bash "$D/mutrun.sh" "$D/mA" $A > "$C/mutA.log" 2>&1 &
PA=$!
# the second mirror starts when two workers are free, or when the first list is through
until [ "$(budget)" -ge 2 ] || ! kill -0 $PA 2>/dev/null; do sleep 30; done
bash "$D/mutrun.sh" "$D/mB" $Bm > "$C/mutB.log" 2>&1 &
PB=$!
wait $PA; wait $PB
touch "$C/chain.done"
