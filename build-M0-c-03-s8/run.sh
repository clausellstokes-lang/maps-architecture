#!/usr/bin/env bash
# run.sh <base|tree> <script> <args>
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
W=/home/user/maps-scratch/waves/build-M0-c-03-s8
side=$1; shift; s=$1; shift
cd $W/c/$side && exec node --max-old-space-size=4000 --conditions=plat-source --import $W/base/plat/node_modules/.pnpm/tsx@4.23.15/node_modules/tsx/dist/loader.mjs $s "$@"
