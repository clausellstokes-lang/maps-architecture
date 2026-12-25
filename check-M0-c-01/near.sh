#!/usr/bin/env bash
echo $$ > /home/user/maps-scratch/waves/check-M0-c-01/near.pid
cd /home/user/maps-architecture || exit 2
bash tools/session/near.sh /home/user/maps-architecture/plat /home/user/maps-scratch/waves/check-M0-c-01/near 3 packages/layout/test/siting packages/tables/test > /home/user/maps-scratch/waves/check-M0-c-01/near.log 2>&1; echo $? > /home/user/maps-scratch/waves/check-M0-c-01/near.rc
touch /home/user/maps-scratch/waves/check-M0-c-01/near.done
