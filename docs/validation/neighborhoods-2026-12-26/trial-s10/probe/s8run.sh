#!/usr/bin/env bash
# s8run.sh <plat> <commit variant> <out> <town args...>
D=/home/user/maps-scratch/waves/trial-e04s10; P=$1; V=$2; o=$3; shift 3
cd "$P" || exit 1
corepack pnpm exec tsx --conditions=plat-source $D/probe/s10.mts "$P" "$@" v=$V commit=$V s8=1 > $D/s8/$o.new 2> $D/s8/$o.err; mv $D/s8/$o.new $D/s8/$o.json
