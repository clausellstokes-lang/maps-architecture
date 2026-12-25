# The neighbours' last six jobs, one after another, while near.sh's own queue (one process: the budget read 1 beside the census) stands at chunk-002.
# near.sh skips a job whose exit code is on disk; it cannot reach chunk-008 before these are done (003 to 007 come first).
echo $$ > /home/user/maps-scratch/waves/check-M0-c-02/s16/neighhelp.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
O=/home/user/maps-scratch/waves/check-M0-c-02/s16/neigh
cd /home/user/maps-architecture/plat
export PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=$(cat "$O/seed")
for n in chunk-013 chunk-012 chunk-011 chunk-010 chunk-009 chunk-008; do
  [ -f "$O/$n.rc" ] && continue
  [ -f "$O/$n.log" ] && continue
  f=$(awk -F'\t' -v n="$n" '$1==n{print $2}' "$O/jobs.tsv")
  corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile="$O/$n.json" $f > "$O/$n.log" 2>&1
  echo $? > "$O/$n.rc"
done
touch /home/user/maps-scratch/waves/check-M0-c-02/s16/neighhelp.done
