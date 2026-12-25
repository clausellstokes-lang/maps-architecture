#!/usr/bin/env bash
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
for m in m1 m2 m3; do cd /home/user/maps-scratch/waves/check-M0-c-01/$m && corepack pnpm install --frozen-lockfile --offline > /home/user/maps-scratch/waves/check-M0-c-01/$m.install.log 2>&1; echo $? > /home/user/maps-scratch/waves/check-M0-c-01/$m.install.rc; done
touch /home/user/maps-scratch/waves/check-M0-c-01/mirrors.done
