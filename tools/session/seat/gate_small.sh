#!/usr/bin/env bash
# gate_small.sh <plat dir> <out dir> <part> [<part> ...] — the managing seat's own gate of a small landing: the whole
# landed:verify, lint and build side by side, then the given test parts side by side (each a quoted list of paths, one worker each).
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
P=$1; O=$2; shift 2; mkdir -p "$O"; cd "$P" || exit 2
step() { local n=$1; shift; "$@" > "$O/$n.log" 2>&1; echo $? > "$O/$n.rc"; }
step verify corepack pnpm landed:verify -- flow-7 &
step lint corepack pnpm lint &
step build corepack pnpm build &
wait
i=0; for part in "$@"; do i=$((i+1)); step "t$i" corepack pnpm vitest run $part --maxWorkers=1 & done; wait
echo "head $(git rev-parse --short HEAD) $(date -u +%H:%MZ)"
for f in "$O"/*.rc; do n=$(basename "$f" .rc); echo "$n exit $(cat "$f"): $(grep -E 'Tests  |landed:verify flow|whole-tree checks|testkit -> ' "$O/$n.log" | tail -1 | cut -c1-160)"; done
grep -hE "^ (FAIL|×)|FAIL " "$O"/t*.log | sort -u | head -20 | cut -c1-240
