#!/usr/bin/env bash
# run.sh <base|proto> <script> <args>: a script of this folder on one of the two trees
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
T=/home/user/maps-scratch/waves/trial; side=$1; shift; s=$1; shift
cp $T/*.mts $T/$side/ 2>/dev/null
L=/home/user/maps-scratch/trial-base/plat/node_modules/.pnpm/tsx@4.23.15/node_modules/tsx/dist/loader.mjs
cd $T/$side && exec node --max-old-space-size=4000 --conditions=plat-source --import $L $s "$@"
