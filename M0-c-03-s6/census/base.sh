cd /home/user/maps-scratch/waves/M0-c-03-s6/census
for p in 0 1; do ( python3 work.py base $p 2 > base/log-$p 2>&1; echo $? > base/rc-$p ) & done
wait
touch base/done
