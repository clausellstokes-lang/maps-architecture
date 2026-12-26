#!/usr/bin/env bash
# mine.sh <cmd...>: my background census (the one that ran part.sh; node process ids in bg.pid pattern) held while the command runs
P=$(pgrep -f "^/opt/node24/bin/node .*census-s12/both.ts /home/user/maps-scratch/waves/trial-s12/$(cat /home/user/maps-scratch/waves/trial-s12/bg.name) " | tr '\n' ' ')
[ -n "$P" ] && kill -STOP $P; "$@"; R=$?; [ -n "$P" ] && kill -CONT $P; exit $R
