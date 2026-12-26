#!/usr/bin/env bash
# The checker's mirrors of the tree (no node_modules), each installed --frozen-lockfile.
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
S=/home/user/maps-scratch/waves/check-M0-c-05/s10
for m in T B M1 M2 M3 D; do
  [ -f $S/install-$m.rc ] && continue
  mkdir -p $S/$m
  tar -C /home/user/maps-architecture --exclude=node_modules -cf - plat | tar -C $S/$m -xf -
  ( cd $S/$m/plat && PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 corepack pnpm install --frozen-lockfile > $S/install-$m.log 2>&1; echo $? > $S/install-$m.rc )
done
touch $S/mirrors.done
