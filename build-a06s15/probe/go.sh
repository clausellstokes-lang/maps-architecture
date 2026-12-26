#!/bin/bash
# go.sh <probe> <args...> : runs one probe, output to stdout
cd /home/user/maps-scratch/waves/build-a06s15/probe; exec node --no-warnings --experimental-transform-types --import ./hook.mjs --conditions=plat-source "$@"
