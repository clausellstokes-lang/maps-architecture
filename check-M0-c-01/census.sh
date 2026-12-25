#!/usr/bin/env bash
# census.sh : the checker's sample of the builder's towns (store cs/) and 40 towns of its own seeds (store own/), one process, resumable
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-01; P=$D/m3
echo $$ > $D/census.pid
cd $P || exit 2
t() { node_modules/.bin/tsx --conditions=plat-source $D/probe/town.mts $P "$@" >> $D/census.err 2>&1; }
# the declared towns and the one re-draw first
t $D/cs S5 relief60t 12 23
t $D/cs S3 rivert 149 280
t $D/cs S5 relief3000 13
# a third of the builder's towns: every third seed
t $D/cs S5 flat 1 4 7 10 13 16 19 202
t $D/cs S5 flat240 $(seq -s' ' 1 3 28)
t $D/cs S5 flat300 $(seq -s' ' 1 3 19)
t $D/cs S5 flat400 $(seq -s' ' 1 3 19)
t $D/cs S3 smallriver $(seq -s' ' 1 3 1000)
t $D/cs S3 rivert $(seq -s' ' 1 3 300)
t $D/cs S3 relief60t $(seq -s' ' 41 3 300)
t $D/cs S5 relief60t $(seq -s' ' 1 3 40)
t $D/cs S5 river 1 4 7 10 13 16 19 202
# towns of the checker's own seeds (none in the builder's lists)
t $D/own S5 flat 41 42 43 44 45
t $D/own S5 rivert 401 402 403 404 405 406 407 408 409 410 411 412
t $D/own S5 relief60t 501 502 503 504 505 506 507 508 509 510 511 512 513
t $D/own S5 river 31 32 33 34
t $D/cs S5 relief3000 1 4 7 10
t $D/cs S5 relief60 1 4 7 10 13
t $D/own S5 relief3000 21 22 23
t $D/own S5 relief60 31 32 33
t $D/cs S5 relief60c 197
touch $D/census.done
