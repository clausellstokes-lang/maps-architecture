S=/home/user/maps-scratch/waves/build-M0-c-05-fix-s10
m=$1; shift; mkdir -p "$S/c-$m"; cd "$S/$m/plat/packages/layout" && timeout 1500 corepack pnpm exec tsx --conditions=plat-source census-s9/census.ts "$S/c-$m" "$@" >> "$S/$m.log" 2>&1
