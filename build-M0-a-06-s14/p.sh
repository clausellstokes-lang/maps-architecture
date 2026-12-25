#!/bin/bash
# p.sh <plat> <probe> args...
P=$1; shift; cd $P; L=$P/$(ls -d node_modules/.pnpm/tsx@*/node_modules/tsx/dist/loader.mjs | head -1); X=$1; shift
exec node --conditions=plat-source --import "$L" /home/user/maps-architecture/docs/validation/spec-a06-s14-2026-12-23/probe/$X $P/packages/kernel "$@"
