D=/home/user/maps-scratch/waves/check-M0-c-04
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
cd /home/user/maps-architecture/plat
PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 corepack pnpm install --frozen-lockfile > $D/g-install.log 2>&1; echo $? > $D/g-install.rc
corepack pnpm lint > $D/g-lint.log 2>&1; echo $? > $D/g-lint.rc
corepack pnpm build > $D/g-build.log 2>&1; echo $? > $D/g-build.rc
corepack pnpm scan > $D/g-scan.log 2>&1; echo $? > $D/g-scan.rc
corepack pnpm landed:verify -- flow-7 --item M0-c-04 > $D/g-verify-c04.log 2>&1; echo $? > $D/g-verify-c04.rc
corepack pnpm landed:verify -- flow-7 --item M0-c-05 > $D/g-verify-c05.log 2>&1; echo $? > $D/g-verify-c05.rc
corepack pnpm landed:verify -- flow-7 --item build-M0-c-04-notes > $D/g-verify-notes.log 2>&1; echo $? > $D/g-verify-notes.rc
touch $D/gates.done
