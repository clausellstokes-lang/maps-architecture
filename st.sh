D=/home/user/maps-scratch/waves/build-M0-c-01-s9
(cd $D/base/plat && node_modules/.bin/tsx --conditions=plat-source $D/probe/survey.mts $D/base/plat $D/st-base.jsonl strips $(seq 1 40)) &
(cd /home/user/maps-architecture/plat && node_modules/.bin/tsx --conditions=plat-source $D/probe/survey.mts $PWD $D/st-tree.jsonl strips $(seq 1 40)) & wait
