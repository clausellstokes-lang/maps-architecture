export PATH=/root/.local/bin:/opt/node24/bin:$PATH
G=/home/user/maps-scratch/waves/check-M0-c-01/gates
cd /home/user/maps-architecture/plat
PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 corepack pnpm install --frozen-lockfile > /home/user/maps-scratch/waves/check-M0-c-01/gates/install.log 2>&1; echo $? > /home/user/maps-scratch/waves/check-M0-c-01/gates/install.rc
corepack pnpm lint > /home/user/maps-scratch/waves/check-M0-c-01/gates/lint.log 2>&1; echo $? > /home/user/maps-scratch/waves/check-M0-c-01/gates/lint.rc
corepack pnpm build > /home/user/maps-scratch/waves/check-M0-c-01/gates/build.log 2>&1; echo $? > /home/user/maps-scratch/waves/check-M0-c-01/gates/build.rc
for it in M0-c-01 M0-c-02 M0-c-03 M0-c-04 build-M0-c-01-notes; do corepack pnpm landed:verify -- flow-7 --item $it > /home/user/maps-scratch/waves/check-M0-c-01/gates/verify-$it.log 2>&1; echo $? > /home/user/maps-scratch/waves/check-M0-c-01/gates/verify-$it.rc; done
corepack pnpm scan > /home/user/maps-scratch/waves/check-M0-c-01/gates/scan.log 2>&1; echo $? > /home/user/maps-scratch/waves/check-M0-c-01/gates/scan.rc
touch /home/user/maps-scratch/waves/check-M0-c-01/gates/gates.done
