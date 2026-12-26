export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-a-05/s22
T=packages/kernel/test/insert/step3-5
one() { ( cd "$D/$1/plat" && PROBE_OUT="$D/probes/$2.out" corepack pnpm exec vitest run --project kernel --maxWorkers=1 $T/$3 -t 'zz probe' > "$D/probes/$2.log" 2>&1 ); echo $? > "$D/probes/$2.rc"; }
one m0 pe-m0 zzProbeS22e.test.ts &
one m1 pe-b9 zzProbeS22e.test.ts &
one m2 pf-e9 zzProbeS22f.test.ts &
wait
one m0 pf-m0 zzProbeS22f.test.ts
touch "$D/probes/ef.done"
