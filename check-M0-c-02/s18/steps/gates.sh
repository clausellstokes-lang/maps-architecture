. /home/user/maps-scratch/waves/check-M0-c-02/s18/steps/common.sh
cd $T/plat || exit 2
g() { n=$1; shift; "$@" > "$D/g-$n.log" 2>&1; echo $? > "$D/g-$n.rc"; echo "$n exit $(cat "$D/g-$n.rc")"; }
g install corepack pnpm install --frozen-lockfile
g lint corepack pnpm lint
g build corepack pnpm build
g scan corepack pnpm scan
g verify corepack pnpm landed:verify -- flow-7 --item M0-c-02
cat $D/g-install.rc $D/g-lint.rc $D/g-build.rc $D/g-scan.rc $D/g-verify.rc | grep -vc '^0$' | grep -qx 0
