echo $$ > /home/user/maps-scratch/waves/check-M0-c-02/s16/c4/census3w.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-02/s16
python3 "$D/mutcensus3.py" "$D/mA" 3w-old-place-not-restored "$D/jobs-named" > "$D/c4/census3w.log" 2>&1
touch "$D/c4/census3w.done"
