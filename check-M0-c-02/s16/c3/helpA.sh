# When the first list is through in mA, the second list's tail is taken there too, from its end (a lock file a mutant keeps the two mirrors apart).
echo $$ > /home/user/maps-scratch/waves/check-M0-c-02/s16/c3/helpA.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-02/s16
until [ -e "$D/mut/0-base.rc" ]; do sleep 10; done
bash "$D/mutrun.sh" "$D/mA" 2k-not-in-course 2i-not-in-simplify 2g-far-bank 2e-commit-hands-none 2c2-not-in-proof-inserted-placed 2b-not-in-proof-before 1d-no-100cm 1b-nearest-corner-only 3p-ORDER-alone 3q2-HAIRPIN-alone 3q-HAIRPIN-alone 4d-alone 4d-always-empty 4b-alone 3w-old-place-not-restored 3t-old-place-gate-first-side > "$D/c3/mutA2.log" 2>&1
touch "$D/c3/helpA.done"
