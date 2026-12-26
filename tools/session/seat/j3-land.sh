# j3-land.sh : the landed records of the integration tree made anew, in the order of the lanes, then the whole check and the scan
export PATH=/root/.local/bin:/opt/node24/bin:$PATH; O=/home/user/maps-scratch/j3check; cd /home/user/wt-c05s8-c/plat || exit 1
L(){ local i=$1 l=$2; shift 2; local a=(); for o in "$@"; do a+=(--owns "$o"); done; corepack pnpm landed -- "$i" --lane "$l" --wave flow-7 "${a[@]}" 2>&1 | tail -1 | cut -c1-170; }
N=plat/docs/build/checks
git checkout ccc53f2843bc0c0d85d34b7a015c7d82389259ea -- docs/build/landed/M0-c-02.json docs/build/landed/build-M0-c-02-notes.json docs/build/landed/check-M0-c-02-notes.json
L check-M0-c-02-notes check/M0-c-02-close-s16 $N/M0-c-02-notes.md
L M0-c-02 build/M0-c-02-fix-s17
L build-M0-c-02-notes build/M0-c-02-fix-s17 $N/M0-c-02-notes.md $N/M0-c-02-s7-evidence/census-fold.txt $N/M0-c-02-s7-evidence/related-reds.txt
S=session/wall-group-8
for i in M0-c-02 M0-a-09 M0-k-04 M0-d-07 M0-a-06 M0-e-04; do L $i $S; done
L session-appendix-b $S plat/packages/kernel/API.md
P=plat/bench/src/profile; L session-profile-tool $S $P/analyse.ts $P/bundle.ts $P/counts.ts $P/driver.ts $P/growth.ts $P/load.ts $P/sourcemap.ts $P/types.ts plat/bench/test/profile/analysers.test.ts plat/bench/test/profile/entry.test.ts plat/bench/test/profile/fixtures.ts $N/profile-tool.md
(corepack pnpm landed:verify -- flow-7 > $O/verify.log 2>&1; echo $? > $O/verify.rc) & (corepack pnpm scan > $O/scan.log 2>&1; echo $? > $O/scan.rc) & wait
grep -ha "FAIL\|: ok\|unreviewed\|unclaimed\|not claimed" $O/verify.log $O/scan.log | grep -v "landed:verify note" | cut -c1-300 | tail -40; echo "verify $(cat $O/verify.rc) scan $(cat $O/scan.rc)"
