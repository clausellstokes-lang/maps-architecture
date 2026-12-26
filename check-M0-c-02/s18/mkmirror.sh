#!/bin/bash
# mkmirror.sh <name>: a mirror of the tree at /home/user/maps-scratch/waves/check-M0-c-02/s18/<name>/plat, installed offline
set -e
S=/home/user/maps-scratch/waves/check-M0-c-02/s18
n=$1
[ -n "$n" ] || exit 2
mkdir -p "$S/$n"
tar -C /home/user/maps-architecture -cf - --exclude=node_modules --exclude='plat/packages/*/dist' --exclude='plat/bench/dist' --exclude='*.tsbuildinfo' plat | tar -C "$S/$n" -xf -
cd "$S/$n/plat"
corepack pnpm install --frozen-lockfile --offline > "$S/$n/install.log" 2>&1
echo "$n: $(tail -1 "$S/$n/install.log")"
