#!/usr/bin/env bash
echo $$ > /home/user/maps-scratch/waves/check-M0-c-02/s10/mut.pid
D=/home/user/maps-scratch/waves/check-M0-c-02/s10
python3 $D/mut.py m1 C20 A1 A2 A3 A4 A5 B1 B2 C1 C1b C2 C3 C3b C3c C4 C4b C5 C6 C6b C7 C8 C9 > $D/mut-m1.log 2>&1 &
P1=$!
python3 $D/mut.py m2 C10 C11 C14 C15 C16 C17 C19 C21 D1 D2 D3 D4 E1 E2 E3 E4 E5 E6 E7 E8 E9 F1 > $D/mut-m2.log 2>&1 &
P2=$!
wait $P1; wait $P2
touch $D/mut.done
