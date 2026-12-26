#!/bin/bash
# batch.sh <parallel> : reads "name probe args" lines, one output and exit file a line, resumable
B=/home/user/maps-scratch/waves/build-a06s15; one() { set -- $1; n=$1; shift; [ "$(cat $B/out/$n.rc 2>/dev/null)" = 0 ] && return; bash $B/probe/go.sh "$@" > $B/out/$n.json 2> $B/out/$n.err; echo $? > $B/out/$n.rc; }; export -f one; export B
xargs -P $1 -I{} bash -c 'one "{}"'
