#!/bin/bash
D=/home/user/maps-scratch/waves/build-M0-c-03-s12
until [ -e $D/towns.done ]; do sleep 3; done
[ -e $D/mut.done ] || bash $D/mut.sh
