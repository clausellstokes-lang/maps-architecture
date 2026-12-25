# j2-land.sh : the landed records of J2 made anew, in the order of the lanes, then the whole check and the scan
export PATH=/root/.local/bin:/opt/node24/bin:$PATH; O=/home/user/maps-scratch/j2check; cd /home/user/wt-join/plat || exit 1
L(){ corepack pnpm landed -- "$1" --lane "$2" --wave flow-7 ${3:+--owns $3} 2>&1 | tail -1 | cut -c1-170; }
N=plat/docs/build/checks
L M0-c-01 build/M0-c-01-fix-s11
L build-M0-c-01-notes build/M0-c-01-fix-s11 $N/M0-c-01-notes.md
L check-M0-c-01-notes check/M0-c-01-close-s15 $N/M0-c-01-notes.md
L check-M0-c-01-notes check/M0-c-01-close-s11 $N/M0-c-01-notes.md
L M0-c-03 build/M0-c-03-fix-s7
L build-M0-c-03-notes build/M0-c-03-fix-s7 $N/M0-c-03-notes.md
L check-M0-c-03-notes check/M0-c-03-close-s6 $N/M0-c-03-notes.md
L M0-c-02 build/M0-c-02-fix-s16
L M0-c-04 build/M0-c-04-fix-s9
for i in M0-c-01 M0-c-02 M0-c-03 M0-c-04 M0-c-05 M0-c-06 M0-d-01 M0-d-09 M0-e-06 M0-s-02 M0-x-04 M0-x-05 M0-x-06; do L $i session/wall-group-7; done
(corepack pnpm landed:verify -- flow-7 > $O/verify.log 2>&1; echo $? > $O/verify.rc) & (corepack pnpm scan > $O/scan.log 2>&1; echo $? > $O/scan.rc) & wait
grep -h "FAIL\|: ok\|unreviewed\|unclaimed\|not claimed" $O/verify.log $O/scan.log | cut -c1-300 | tail -40; echo "verify $(cat $O/verify.rc) scan $(cat $O/scan.rc)"
