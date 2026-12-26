#!/bin/bash
# setup.sh <empty dir>: the joint trial tree (walls of FQ, courses, land, ribbon) as a worktree of its own. Run from the repository.
set -e
R=$(git rev-parse --show-toplevel); H=$(cd "$(dirname "$0")" && pwd); T=$1
git -C "$R" worktree add --detach "$T" 0164e91a
git -C "$T" apply "$H/joint.diff"
cd "$T/plat"; pnpm install --frozen-lockfile
echo "ready: python3 $H/one.py --tree $T flat 1"
