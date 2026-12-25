#!/usr/bin/env bash
# mkmirror.sh <dest>: a copy of plat/ without node_modules, installed and built
set -u
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-b-03/s10
M=$1; N=$(basename "$M")
mkdir -p "$M" && (cd /home/user/maps-architecture/plat && tar cf - --exclude=node_modules --exclude=.git .) | (cd "$M" && tar xf -)
cd "$M" || exit 2
corepack pnpm install --frozen-lockfile > "$D/$N-install.log" 2>&1; echo $? > "$D/$N-install.rc"
corepack pnpm build > "$D/$N-build.log" 2>&1; echo $? > "$D/$N-build.rc"
touch "$D/$N.done"
