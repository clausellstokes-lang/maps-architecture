echo $$ > /home/user/maps-scratch/waves/check-M0-c-02/s16/chain.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-02/s16
T=/home/user/maps-architecture/plat
cd "$T"
[ -f "$D/install.rc" ] || { corepack pnpm install --frozen-lockfile > "$D/install.log" 2>&1; echo $? > "$D/install.rc"; }
[ -f "$D/lint.rc" ] || { corepack pnpm lint > "$D/lint.log" 2>&1; echo $? > "$D/lint.rc"; }
[ -f "$D/build.rc" ] || { corepack pnpm build > "$D/build.log" 2>&1; echo $? > "$D/build.rc"; }
[ -f "$D/verify.rc" ] || { corepack pnpm landed:verify -- flow-7 --item M0-c-02 > "$D/verify.log" 2>&1; echo $? > "$D/verify.rc"; }
cd /home/user/maps-architecture
[ -f "$D/near.rc" ] || { P=$(python3 tools/test_budget.py); PLAT_SITE_SEEDS=full bash tools/session/near.sh "$T" "$D/near" "$P" packages/layout/test/enceinte > "$D/near.log" 2>&1; echo $? > "$D/near.rc"; }
cd "$T"
[ -f "$D/scan1000.rc" ] || { PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest run --maxWorkers=$(python3 /home/user/maps-architecture/tools/test_budget.py) $(grep -rlE 'createProgram|readdirSync|readFileSync' --include='*.test.ts' packages/layout/test/enceinte) > "$D/scan1000.log" 2>&1; echo $? > "$D/scan1000.rc"; }
cd /home/user/maps-architecture
[ -f "$D/neigh.rc" ] || { P=$(python3 tools/test_budget.py); PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=553005306 bash tools/session/near.sh "$T" "$D/neigh" "$P" packages/layout/test/siting packages/layout/test/backbone packages/layout/test/growth packages/layout/test/pipeline > "$D/neigh.log" 2>&1; echo $? > "$D/neigh.rc"; }
cd "$T"
[ -f "$D/pnpmscan.rc" ] || { corepack pnpm scan > "$D/pnpmscan.log" 2>&1; echo $? > "$D/pnpmscan.rc"; }
touch "$D/chain.done"
