#!/bin/bash
# starts the chain and keeps it going until chain.done stands: setsid nohup bash /home/user/maps-scratch/hunt/start.sh > /home/user/maps-scratch/hunt/start.log 2>&1 < /dev/null &
until [ -f /home/user/maps-scratch/hunt/chain.done ]; do python3 /home/user/maps-scratch/hunt/hunt.py; echo "$(date -u +%FT%H:%MZ) ended with $?"; sleep 30; done
