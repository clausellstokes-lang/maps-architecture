#!/bin/bash
A="$(for i in $(seq 11 35); do echo relief-60:$i:test relief-3000:$i:test; done)"; B="$(for i in $(seq 9 48); do echo fusion:$i:test river:$i:test; done)"
C="$(for i in $(seq 1 8); do echo fusion:$i:test integrated:$i:test river:$i:test relief-60:$i:test relief-3000:$i:test; done) fusion:3 integrated:4 relief-60:2"
P=/home/user/maps-scratch/fa/proto; for v in 1 lc 0; do bash $P/ladder.sh $v hills $A; bash $P/ladder.sh $v flat $B; bash $P/ladder.sh $v mixed $C; done; echo done
