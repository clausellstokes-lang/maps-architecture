#!/bin/bash
# bg.sh <name> <cmd...>: detached, logs/<name>.log, logs/<name>.rc
L=/home/user/maps-scratch/waves/build-M0-c-02-fix-s8/logs; n=$1; shift; rm -f $L/$n.rc
( "$@" > $L/$n.log 2>&1; echo $? > $L/$n.rc ) < /dev/null &
