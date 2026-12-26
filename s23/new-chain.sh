#!/bin/bash
echo $$ > /home/user/maps-scratch/waves/s23/new-chain.pid
B=/home/user/maps-scratch/waves/s23/new/plat
J="main:3:10000 widened:3:6000 main:20261112:10000 widened:20261112:6000 main:7:10000 widened:7:6000 main:1012:10000"
bash /home/user/maps-scratch/waves/s23/census.sh $B new base 1 $J
bash /home/user/maps-scratch/waves/s23/census.sh $B new ladder 2 $J main:11:10000 main:12:10000 main:13:10000 widened:11:6000
touch /home/user/maps-scratch/waves/s23/new-chain.done
