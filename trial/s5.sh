#!/usr/bin/env bash
T=/home/user/maps-scratch/waves/trial; export UPTO=S5
L=r60t:1-60,rivert:1-60,smallriver:1-60,river:1-10,river:21,flat:1-5,r3000t:1-20
$T/run.sh base count.mts $T/s5-base $L > $T/s5-base.log 2>&1 & $T/run.sh proto count.mts $T/s5-proto $L > $T/s5-proto.log 2>&1 & wait; echo done > $T/s5.done
