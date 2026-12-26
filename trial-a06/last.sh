#!/bin/bash
# last.sh: the counts on the final source, one after another, each with its exit code; resumable
O=/home/user/maps-scratch/waves/trial-a06/last; P=/home/user/maps-scratch/waves/trial-a06/probe; mkdir -p $O; cd /home/user/maps-scratch/trial-wt/plat
r() { [ -f $O/$1.rc ] && return; n=$1; shift; timeout 1500 corepack pnpm exec tsx --conditions=plat-source "$@" > $O/$n.json 2>&1; echo $? > $O/$n.rc; }
export -f r; export O P
cat > $O/jobs <<J
str-tree-1 $P/str.mts trial-wt 2000 1 v
str-base-1 $P/str.mts base 2000 1 v
str-tree-2 $P/str.mts trial-wt 2000 2 v
str-base-2 $P/str.mts base 2000 2 v
str-tree-3 $P/str.mts trial-wt 2000 3 v
str-base-3 $P/str.mts base 2000 3 v
net-tree-3 $P/net.mts trial-wt 2500 3
net-tree-4 $P/net.mts trial-wt 2500 4
net-base-4 $P/net.mts base 2500 4
rest-tree-one $P/rest3.mts trial-wt 4000 1 one
rest-tree-many $P/rest3.mts trial-wt 4000 2 many
rest-tree-all $P/rest3.mts trial-wt 2500 11 all
mid-tree $P/mid.mts trial-wt 1500 2
J
xargs -P ${1:-1} -L1 bash -c 'r "$@"' _ < $O/jobs
