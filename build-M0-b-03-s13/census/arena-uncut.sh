cd /home/user/maps-scratch/waves/build-M0-b-03-s13/probe/plat
C=/home/user/maps-scratch/waves/build-M0-b-03-s13/census
for s in 7 16 26; do node --conditions=plat-source --import tsx bench/test/zz/uncut.mts relief-3000 $s arena > $C/uncut-arena-$s.txt 2>&1; done
for s in 16 26; do node --conditions=plat-source --import tsx bench/test/zz/uncut.mts relief-3000 $s new > $C/uncut-new-$s.txt 2>&1; done
touch $C/arena-uncut.done
