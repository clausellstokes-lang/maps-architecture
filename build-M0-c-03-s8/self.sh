#!/usr/bin/env bash
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
cd /home/user/maps-scratch/waves/build-M0-c-03-s8/c/self && exec node --conditions=plat-source --import /home/user/maps-scratch/waves/build-M0-c-03-s8/base/plat/node_modules/.pnpm/tsx@4.23.15/node_modules/tsx/dist/loader.mjs "$@"
