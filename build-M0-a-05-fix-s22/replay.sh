W=/home/user/maps-scratch/waves/build-M0-a-05-fix-s22
{ awk -F'\t' '$4=="search"' $W/census/*.mark | cut -f1-3; awk -F'\t' 'NR>1' /home/user/maps-architecture/plat/docs/build/checks/M0-a-05-s18-evidence/moved-cases.tsv | cut -f1-3; } | grep -v fidelity | sort -u > $W/replay.in
cd $W/replay
for f in wide exact off; do rm -f $W/replay.$f.tsv; PLAT_FORM=$f REPLAY_IN=$W/replay.in REPLAY_OUT=$W/replay.$f.tsv corepack pnpm exec vitest run --project kernel --maxWorkers=1 packages/kernel/test/insert/step3-5/zzreplay.test.ts > $W/replay.$f.log 2>&1; echo $? > $W/replay.$f.rc; done
