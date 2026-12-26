while [ ! -f /home/user/maps-scratch/waves/build-M0-b-03-s13/census/arena-uncut.done ]; do sleep 5; done
cd /home/user/maps-scratch/waves/build-M0-b-03-s13/probe/plat
node --conditions=plat-source --import tsx bench/test/zz/ats.mts relief-3000 16 -65336,-7388 > /home/user/maps-scratch/waves/build-M0-b-03-s13/census/at-relief-3000-16.txt 2>&1
node --conditions=plat-source --import tsx bench/test/zz/ats.mts relief-3000 3 63853,18334 56625,-35134 > /home/user/maps-scratch/waves/build-M0-b-03-s13/census/at-relief-3000-3.txt 2>&1
node --conditions=plat-source --import tsx bench/test/zz/ats.mts relief-3000 26 -53302,-5016 62630,-10205 > /home/user/maps-scratch/waves/build-M0-b-03-s13/census/at-relief-3000-26.txt 2>&1
node --conditions=plat-source --import tsx bench/test/zz/ats.mts relief-3000 7 -58043,23472 17195,-62360 > /home/user/maps-scratch/waves/build-M0-b-03-s13/census/at-relief-3000-7.txt 2>&1
node --conditions=plat-source --import tsx bench/test/zz/ats.mts relief-3000c 49 block:d0a23das4bw2h -32058,49292 > /home/user/maps-scratch/waves/build-M0-b-03-s13/census/at-relief-3000c-49.txt 2>&1
node --conditions=plat-source --import tsx bench/test/zz/ats.mts relief-3000c 100 -62092,-19899 4910,-55246 > /home/user/maps-scratch/waves/build-M0-b-03-s13/census/at-relief-3000c-100.txt 2>&1
touch /home/user/maps-scratch/waves/build-M0-b-03-s13/census/ats.done
