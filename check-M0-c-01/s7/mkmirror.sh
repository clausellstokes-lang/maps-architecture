#!/usr/bin/env bash
# mkmirror.sh <name>: a copy of the tree's plat/ (no node_modules, no .git) in D/<name>/plat, installed offline and built.
set -u
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-01/s7; n=$1
mkdir -p $D/$n/plat
( cd /home/user/maps-architecture/plat && tar cf - --exclude=./node_modules --exclude='*/node_modules' --exclude=.git . ) | ( cd $D/$n/plat && tar xf - ) > $D/logs/copy-$n.log 2>&1
cd $D/$n/plat || exit 2
corepack pnpm install --frozen-lockfile --offline > $D/logs/install-$n.log 2>&1; echo $? > $D/logs/install-$n.rc
corepack pnpm build > $D/logs/build-$n.log 2>&1; echo $? > $D/logs/build-$n.rc
touch $D/logs/$n.done
