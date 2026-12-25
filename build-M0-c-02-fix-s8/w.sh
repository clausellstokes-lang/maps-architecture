#!/bin/bash
# w.sh <name>: wait up to 225 s for logs/<name>.rc
L=/home/user/maps-scratch/waves/build-M0-c-02-fix-s8/logs
timeout ${S:-225} bash -c "until [ -e $L/$1.rc ]; do sleep 3; done"; echo "rc: $(cat $L/$1.rc 2>/dev/null)"; grep -v '^$' $L/$1.log | cut -c1-${C:-220} | tail -n ${N:-40}
