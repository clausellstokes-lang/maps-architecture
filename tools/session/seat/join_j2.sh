# join_j2.sh : the next common base of the wall chain, merges alone (link3.py resolves the ledgers); stops at the first conflict it cannot settle
set -e
W=/home/user/wt-join; L=/home/user/maps-scratch/link3.py; AT=60930ffb9f3afaf086b2a156b6dae9a7ba5db5a1
step(){ MSG="$2" python3 $L $W $AT $1 - - ; AT=$(git -C $W rev-parse HEAD); echo "== $2: ${AT:0:9}"; }
step 9f3b0f77b1bd3249df422718cfcbffbccc4ffd31 "The wall group, J2: M0-c-01 S11 and M0-c-03 S7 as built (child GJ)"
step de0cd5ce9f4b492c165b753cd42ae022dc2a344c "The wall group, J2: M0-c-02 S16 as built (child GU)"
step 7d41009d89159bb085f3b5f179d510c97f027f1b "The wall group, J2: M0-c-04 S9 as built (child GW)"
step ca8a5b6aa192b3abbe6ec037b36e0e9166a0e008 "The wall group, J2: the closing check of M0-c-01 S15 (child GR; one test owed, laid by the session)"
step 344c4027cc0562bc04964bb7ed624bf57ee2fc9b "The wall group, J2: the managing branch joined"
