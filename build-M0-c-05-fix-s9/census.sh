D=/home/user/maps-scratch/waves/build-M0-c-05-fix-s9
echo $$ > $D/census.pid
python3 - > $D/census.jobs <<'P'
def ch(l,n): return [l[i:i+n] for i in range(0,len(l),n)]
j=[]
for f,r,n in (('flat',range(1,151),6),('river',range(1,13),4),('plain',range(1,81),10),('rim',range(1,61),15),('ha900',range(1,11),10),('small',range(1,11),10)):
    for c in ch(list(r),n):
        for m in ('base','tree'): j.append(m+' '+' '.join(f'{f}:{s}' for s in c))
print('\n'.join(j))
P
one() { m=$1; shift; cd $D/$m/plat/packages/layout && corepack pnpm exec tsx --conditions=plat-source census-s9/census.ts $D/c-$m "$@" >> $D/census-$m.log 2>&1; }
export -f one; export D
xargs -P 3 -I{} bash -c 'one {}' < $D/census.jobs
touch $D/census.done
