#!/bin/bash
# r.sh <plat> <script> args
P=$1; X=$2; shift 2; cd $P; L=$P/$(ls -d node_modules/.pnpm/tsx@*/node_modules/tsx/dist/loader.mjs | head -1); exec node --conditions=plat-source --import "$L" $X $P "$@"
