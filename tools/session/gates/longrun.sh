#!/bin/bash
# usage: longrun.sh <name> <commit> <workers> <kind: site|fusion|edge> <from> <to> [<step>]
# THE LONG RUN (J820), RESUMABLE like sweep.sh: one range of a bench's seeds (or of the edge suite's fixtures) derived in
# chunks on the tree at <commit>, every chunk's records kept as its own file, the whole result pushed as ONE file to
# wip/run-<name> while it grows (an orphan commit, replaced each time), a short summary in $G.sum. Kinds:
#   site    seeds from..to of the site bench at CITY, both relief fixtures, both configurations (step 3 seeds a chunk)
#   fusion  seeds from..to of the fusion bench at CITY, both runs, as SeedRecords (longrun-fusion.mts; step 3)
#   edge    built fixtures from..to (0-based) of the edge suite at EDGE_SEEDS (1000) seeds of their own family
#           (longrun-edge.mts; step 100 seeds a chunk, <workers> chunks at once)
# LONGRUN_SIZE=test runs the site and fusion kinds at the test size (a smoke of the script). A restart costs one chunk.
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
HERE=$(cd "$(dirname "$0")" && pwd)
N=$1; C=$2; W=$3; K=$4; FROM=$5; TO=$6; STEP=${7:-}
R=/home/user/maps-architecture
G=/home/user/maps-scratch/run-$N
[ -f $G.done ] && { cat $G.sum; exit 0; }
mkdir -p $G.res $G.logs || { echo "cannot make $G.logs" >> $G.sum; exit 1; }; touch $G.sum; echo $$ > $G.pid
has() { grep -q "^$1" $G.sum; }
case "$K" in site|fusion) STEP=${STEP:-3};; edge) STEP=${STEP:-100};; *) echo "kind must be site, fusion or edge, got: $K" >> $G.sum; exit 1;; esac
cd $R && git worktree prune
if [ ! -d $G/plat ]; then git worktree add -q --detach $G $C || { echo "worktree failed" >> $G.sum; exit 1; }; fi
[ "$(git -C $G rev-parse --short HEAD)" = "$(git rev-parse --short $C)" ] || { echo "worktree is not at $C" >> $G.sum; exit 1; }
cd $G/plat
has 'install rc=' || { corepack pnpm install --frozen-lockfile --offline > $G.log 2>&1 || PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 corepack pnpm install --frozen-lockfile >> $G.log 2>&1; echo "install rc=$?" >> $G.sum; }
has 'run:' || echo "run: $K $FROM..$TO step $STEP workers $W size ${LONGRUN_SIZE:-city} tree $(git -C $G rev-parse --short HEAD) start $(date -u +%FT%TZ)" >> $G.sum
TSX="corepack pnpm exec tsx --conditions=plat-source"
cp $HERE/longrun-fusion.mts $HERE/longrun-edge.mts $G/plat/ 2>/dev/null   # they import the tree's own bench by relative path
push() { # the results so far as one file on wip/run-<name>
  ( cd $G.res && tar czf $G.tgz . ) && cp $G.sum $G.sumcopy
  local b s t c
  b=$(git -C $R hash-object -w $G.tgz); s=$(git -C $R hash-object -w $G.sumcopy)
  t=$(printf '100644 blob %s\tresults.tgz\n100644 blob %s\tsummary.txt\n' $b $s | git -C $R mktree)
  c=$(git -C $R commit-tree $t -m "long run $N: results so far")
  for d in 0 2 4 8 16; do sleep $d; git -C $R push -q --force origin $c:refs/heads/wip/run-$N 2>> $G.log && return 0; done
  echo "push failed at $(date -u +%H:%MZ)" >> $G.log; return 1
}
n=0
if [ $K = edge ]; then
  export TSX G; export EDGE_SEEDS=${EDGE_SEEDS:-1000}
  one() { local f=$1 s=$2 n=$3 o; o=$(printf '%s/edge-%03d-%05d.json' $G.res $f $s); [ -f $o ] && return 0; $TSX longrun-edge.mts $f $s $n $o > $G.logs/edge-$f-$s.log 2>&1; }
  export -f one
  for f in $(seq $FROM $TO); do
    seq 0 $STEP $((EDGE_SEEDS - 1)) | xargs -P $W -I{} bash -c "one $f {} $STEP"
    n=$((n + 1)); [ $((n % 3)) = 0 ] && push
  done
else
  for s in $(seq $FROM $STEP $TO); do
    k=$STEP; [ $((s + k - 1)) -gt $TO ] && k=$((TO - s + 1))
    o=$(printf '%s/%s-%05d-%03d.json' $G.res $K $s $k)
    [ -f $o ] && continue
    if [ $K = site ]; then
      B=$G.logs/$s; mkdir -p $B
      PLAT_BENCH_OUT=$B corepack pnpm bench -- site --seeds $k --first $s --size ${LONGRUN_SIZE:-city} --workers $W > $B/log 2>&1   # exit 1 = a bar judged on few seeds
      f=$(find $B -name site-spike.json | head -1); [ -n "$f" ] && mv $f $o || { echo "chunk $s FAILED (no report; $B/log)" >> $G.sum; continue; }
    else
      $TSX longrun-fusion.mts $s $k $W $o ${LONGRUN_SIZE:-city} > $G.logs/$s.log 2>&1 || { echo "chunk $s FAILED ($G.logs/$s.log)" >> $G.sum; continue; }
    fi
    n=$((n + 1)); [ $((n % 4)) = 0 ] && push
  done
fi
python3 $HERE/longrun-sum.py $K $G.res >> $G.sum 2>&1
echo "end $(date -u +%FT%TZ)" >> $G.sum
push; touch $G.done
