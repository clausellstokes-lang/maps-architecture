#!/usr/bin/env bash
T=/home/user/maps-scratch/waves/trial
$T/all.sh proto proto-count 3
LIST=ep20:61-300,smallriver:101-300,rivert:1-100,r60t:1-60,r3000t:1-100,r3000:41-100 $T/all.sh proto proto-more 3
