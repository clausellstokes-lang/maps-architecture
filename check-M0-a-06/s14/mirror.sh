#!/bin/bash
# mirror.sh <name> : a copy of the tree's plat/ (no node_modules, dist, build info) under S/<name>/plat
S=/home/user/maps-scratch/waves/check-M0-a-06/s14
mkdir -p $S/$1/plat
( cd /home/user/maps-architecture/plat && tar cf - --exclude=./node_modules --exclude='*/node_modules' --exclude=dist --exclude='*.tsbuildinfo' --exclude=.vite . ) | ( cd $S/$1/plat && tar xf - )
