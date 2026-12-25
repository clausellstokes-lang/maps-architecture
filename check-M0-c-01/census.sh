#!/usr/bin/env bash
# census.sh <jobs file> <processes>: every town of the jobs, one JSON a town in census/<family>/, resumable (a town with its JSON is skipped)
D=/home/user/maps-scratch/waves/check-M0-c-01
export D
cd "$D/m3" || exit 2
xargs -P "$2" -I{} bash -c 'set -- {}; node_modules/.bin/tsx --conditions=plat-source "$D/probe/town.mts" "$D/m3" "$D/census" "$@" >> "$D/census/err.log" 2>&1' < "$1"
