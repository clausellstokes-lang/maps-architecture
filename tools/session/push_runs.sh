#!/usr/bin/env bash
# push_runs.sh — keeps the results of a child's long runs alive outside its container (J883).
#   push_runs.sh <name, e.g. child-a06s14> [minutes, 15]     loops: the small result files under $ROOT go as ONE orphan commit to wip/<name>-runs
#   push_runs.sh once <name>                                 the same, one time
#   push_runs.sh dry <name>                                  the same without the push; prints the commit
#   push_runs.sh restore <name>                              on another container: puts them back at the same paths; a file that stands is kept
# Taken: exit codes, done-files, tables, notes, scripts, logs (their last 200 kB). Not taken: mirrors of the code, node_modules, scan output, files over 5 MB.
# Start it detached: setsid nohup bash push_runs.sh <name> > /home/user/maps-scratch/push_runs.log 2>&1 < /dev/null &
set -u
REPO=${RUNS_REPO:-/home/user/maps-architecture}
ROOT=${RUNS_ROOT:-/home/user/maps-scratch/waves}
export ROOT
MODE=loop
case "${1:-}" in once|dry|restore) MODE=$1; shift;; esac
NAME=${1:?the name of the branch without wip/}
NAME=${NAME#wip/}
EVERY=${2:-15}
if [ "$MODE" = restore ]; then
  git -C "$REPO" fetch -q origin "+refs/heads/wip/$NAME-runs:refs/remotes/origin/wip/$NAME-runs" || exit 1
  mkdir -p "$ROOT"
  git -C "$REPO" archive "refs/remotes/origin/wip/$NAME-runs" | tar -x -C "$ROOT" --skip-old-files
  echo "restored $(git -C "$REPO" ls-tree -r --name-only "refs/remotes/origin/wip/$NAME-runs" | wc -l) files under $ROOT"
  exit 0
fi
one() {
  T=$(mktemp -d /tmp/push-runs.XXXXXX) || return 1
  export T
  python3 - <<'P'
import os, shutil
root, t = os.environ['ROOT'], os.environ['T'] + '/stage'
skip = {'node_modules', 'packages', 'bench', 'vendor', 'dist', '.git', 'docs', 'tools', 'baselines', 'plat', '.pnpm'}
ext = {'.rc', '.done', '.pid', '.log', '.md', '.json', '.jsonl', '.tsv', '.csv', '.txt', '.out', '.sh', '.mjs', '.mts', '.py', '.patch', '.diff', '.list'}
found = []
for d, dirs, files in os.walk(root):
    if 'pnpm-lock.yaml' in files: files = []
    dirs[:] = [x for x in dirs if x not in skip and not os.path.islink(os.path.join(d, x))]
    for f in files:
        p = os.path.join(d, f)
        if ('scan' in f.lower() and not f.endswith('.rc')) or os.path.splitext(f)[1] not in ext or os.path.islink(p): continue
        try: n = os.path.getsize(p)
        except OSError: continue
        if n > 5_000_000 and not f.endswith('.log'): continue
        found.append((-os.path.getmtime(p), min(n, 200_000) if f.endswith('.log') else n, p))
total = 0
left = 0
for _, n, p in sorted(found): # the newest first: a finished leg's stores go last
    if total + n > 60_000_000: left += 1; continue
    total += n
    q = os.path.join(t, os.path.relpath(p, root)); os.makedirs(os.path.dirname(q), exist_ok=True)
    try:
        with open(p, 'rb') as a, open(q, 'wb') as b:
            if p.endswith('.log') and os.path.getsize(p) > 200_000: a.seek(-200_000, 2)
            shutil.copyfileobj(a, b)
    except OSError: pass
print(len(found), 'files found,', left, 'left out for room,', total, 'bytes')
P
  mkdir -p "$T/stage"
  export GIT_INDEX_FILE=$T/index
  git -C "$REPO" --work-tree="$T/stage" add -A -f . 2>/dev/null
  tree=$(git -C "$REPO" write-tree)
  unset GIT_INDEX_FILE
  commit=$(git -C "$REPO" -c user.name=Claude -c user.email=noreply@anthropic.com commit-tree "$tree" -m "Results of the long runs of $NAME, $(date -u +%FT%H:%MZ) (unchecked; never merge)")
  if [ "$MODE" = dry ]; then echo "$commit"
  elif [ "$tree" != "${last:-}" ]; then
    git -C "$REPO" push -q -f origin "$commit:refs/heads/wip/$NAME-runs" && last=$tree && echo "$(date -u +%H:%MZ) pushed ${commit:0:8}"
  fi
  rm -rf "${T:?}"
}
one
while [ "$MODE" = loop ]; do sleep $((EVERY * 60)); one; done
