#!/usr/bin/env bash
# builds the two mirrors: tree (the tree as landed) and base (the round's base copy), each installed and built
set -u
S=/home/user/maps-scratch/waves/check-M0-c-03/s6
mkdir -p $S/tree/plat $S/base/plat
( cd /home/user/maps-architecture/plat && tar cf - --exclude=node_modules --exclude=dist --exclude='*.tsbuildinfo' . ) | ( cd $S/tree/plat && tar xf - )
( cd /home/user/maps-scratch/waves/M0-c-03-s6/base/plat && tar cf - --exclude=node_modules --exclude=dist --exclude='*.tsbuildinfo' . ) | ( cd $S/base/plat && tar xf - )
for m in tree base; do
  cd $S/$m/plat || exit 2
  PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 corepack pnpm install --frozen-lockfile > $S/$m-install.log 2>&1; echo $? > $S/$m-install.rc
  corepack pnpm build > $S/$m-build.log 2>&1; echo $? > $S/$m-build.rc
done
touch $S/mirror.done
