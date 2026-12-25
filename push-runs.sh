#!/usr/bin/env bash
# (child GJ) one orphan commit of the lane's small results, rewritten, to wip/child-c01s9-runs only
R=/home/user/maps-architecture; D=/home/user/maps-scratch/waves/build-M0-c-01-s9; W=/home/user/maps-scratch/runs-stage; B=wip/child-c01s9-runs
rm -rf /home/user/maps-scratch/runs-stage; mkdir -p $W/mut $W/near10
cp $D/mut/*.rc $W/mut/
( cd $D/mut && for f in *.rc; do printf '%s\t%s\n' "${f%.rc}" "$(cat $f)"; done ) > $W/mut-summary.tsv
cp -r $D/census-before $D/census-after $D/s3-before $D/s3-after $D/gates $D/probe $W/
cp $D/*.sh $D/*.py $D/*.txt $D/notes.md $W/
[ -f $D/near10.out ] && cp $D/near10.out $W/
if [ -d $D/near10 ]; then
  cp $D/near10/{seed,files,jobs.tsv,*.rc} $W/near10/ 2>/dev/null
  find $D/near10 -name '*.json' -size -2M -exec cp {} $W/near10/ \;
  for f in $D/near10/*.log; do [ -f "$f" ] && { tail -n 15 "$f"; } > $W/near10/$(basename "$f").tail; done
  grep -h "FAIL " $D/near10/*.log > $W/near10/reds.txt 2>/dev/null
fi
export GIT_INDEX_FILE=/home/user/maps-scratch/runs-index; rm -f /home/user/maps-scratch/runs-index
git --git-dir=$R/.git --work-tree=$W -C $W add -A -f . || exit 1
c=$(git -C $R commit-tree $(git -C $R write-tree) -m "child-c01s9 lane results $(date -u +%FT%TZ) (never merge)") || exit 1
git -C $R push -q --force origin $c:refs/heads/$B && echo "$(date -u +%FT%TZ) $c $(du -sh $W | cut -f1)" || echo "push FAILED"
