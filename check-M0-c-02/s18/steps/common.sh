S=/home/user/maps-scratch/waves/check-M0-c-02/s18
T=/home/user/maps-architecture
D=$S/chain
E=packages/layout/test/enceinte
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
budget() { python3 $T/tools/test_budget.py "$@"; }
