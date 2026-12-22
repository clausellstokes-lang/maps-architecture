#!/bin/bash
# tests.sh <plat dir> <name> tests... : one vitest run, its JSON beside its exit code
cd $1; n=$2; shift 2; PLAT_FUZZ_RUNS=${RUNS:-100} timeout ${LIM:-175} node_modules/.bin/vitest run "$@" --reporter=json --outputFile=/home/user/maps-scratch/fa/tl/$n.json > /home/user/maps-scratch/fa/tl/$n.log 2>&1; echo "$n exit $?"
