#!/bin/bash
# mkmirror.sh <name>: a mirror of the tree's plat/ (no node_modules), installed from the frozen lockfile
D=/home/user/maps-scratch/waves/check-M0-e-02/s6
M=$D/$1
rm -rf $M; mkdir -p $M/plat
( cd /home/user/maps-architecture/plat && tar cf - --exclude=node_modules --exclude='.vitest*' . ) | ( cd $M/plat && tar xf - )
cd $M/plat && corepack pnpm install --frozen-lockfile --prefer-offline > $M/install.log 2>&1; echo $? > $M/install.rc
