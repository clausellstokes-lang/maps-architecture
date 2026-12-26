# j3-check.sh : install, build, lint on the integration tree
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
cd /home/user/wt-c05s8-c/plat && git log -1 --format=%h
corepack pnpm install --offline --frozen-lockfile > /home/user/maps-scratch/j3-inst.log 2>&1; echo "install $?"
nice -n 5 corepack pnpm build > /home/user/maps-scratch/j3-build.log 2>&1; echo "build $?"
nice -n 5 corepack pnpm lint > /home/user/maps-scratch/j3-lint.log 2>&1; echo "lint $?"
