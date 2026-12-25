echo $$ > /home/user/maps-scratch/waves/check-M0-c-04/surv/chainB.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-04/surv
P=/home/user/maps-scratch/waves/check-M0-c-04
M2=/home/user/maps-scratch/waves/check-M0-c-04/m2/plat
M3=/home/user/maps-scratch/waves/check-M0-c-04/m3/plat
# 1 the L2s mutant against the whole of later-towns (m2, one worker)
python3 $D/l2s.py apply $M2/ > $D/l2s-apply.log 2>&1 || { echo l2s-failed > $D/chainB.failed; touch $D/chainB.done; exit 1; }
cd $M2 || exit 2
corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/growth/s5ab/later-towns.test.ts --reporter=json --outputFile=$D/L2s-later-towns.json > $D/L2s-later-towns.log 2>&1; echo $? > $D/L2s-later-towns.rc
# 2 the same mutant's towns, one record each (the checker's probe), against the as-landed records
mkdir -p $D/census-L2s
while IFS= read -r line; do
  [ -z "$line" ] && continue
  n=$(echo "$line" | tr ' =' '__')
  [ -s "$D/census-L2s/$n.json" ] && continue
  # shellcheck disable=SC2086
  corepack pnpm exec tsx --conditions=plat-source $P/probe/town.mts $M2 $line > "$D/census-L2s/$n.part" 2> "$D/census-L2s/$n.err"
  if [ -s "$D/census-L2s/$n.part" ]; then cp "$D/census-L2s/$n.part" "$D/census-L2s/$n.json"; else echo "{\"name\":\"$line\",\"threw\":\"no output\"}" > "$D/census-L2s/$n.json"; fi
done < $D/list.txt
echo 0 > $D/census-L2s.rc
python3 $D/l2s.py restore $M2/; echo $? > $D/l2s-restore.rc
touch /home/user/maps-scratch/waves/check-M0-c-04/surv/chainB.done
