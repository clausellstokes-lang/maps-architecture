#!/bin/bash
echo $$ > /home/user/maps-scratch/waves/s23/base-chain.pid
B=/home/user/maps-scratch/waves/s23/base/plat
J="main:3:10000 widened:3:6000 main:20261112:10000 widened:20261112:6000 main:7:10000 widened:7:6000 main:1012:10000"
bash /home/user/maps-scratch/waves/s23/census.sh $B base base 2 $J
bash /home/user/maps-scratch/waves/s23/census.sh $B base ladder 2 $J
touch /home/user/maps-scratch/waves/s23/base-chain.done
