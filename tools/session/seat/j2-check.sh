# j2-check.sh : install, build, scan on /home/user/wt-join; codes in /home/user/maps-scratch/j2check/
export PATH=/root/.local/bin:/opt/node24/bin:$PATH; O=/home/user/maps-scratch/j2check; mkdir -p $O; cd /home/user/wt-join/plat || exit 1
corepack pnpm install --offline --frozen-lockfile > $O/install.log 2>&1; echo "install $?"
corepack pnpm build > $O/build.log 2>&1; echo "build $?"
corepack pnpm scan > $O/scan.log 2>&1; echo "scan $?"; tail -2 $O/scan.log | cut -c1-200
cp /tmp/plat-bench/scan-report.json $O/scan-report.json
grep -h "error TS" $O/build.log | head -20 | cut -c1-240
