cd /home/user/maps-scratch/waves/M0-c-03-s6/census
for p in 0 1; do ( python3 work.py new $p 2 > new/log-$p 2>&1; echo $? > new/rc-$p ) & done
wait
touch new/done
