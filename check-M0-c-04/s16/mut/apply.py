# apply.py <mirror dir> <id> apply|restore : puts one mutant into a mutant mirror, or the pure mirror's file back (checked byte for byte)
import sys, shutil, filecmp
sys.path.insert(0, '/home/user/maps-scratch/waves/check-M0-c-04/s16/mut')
import mutants as mm
PURE = '/home/user/maps-scratch/waves/check-M0-c-04/s16/mirror/'
root, i, what = sys.argv[1].rstrip('/') + '/', sys.argv[2], sys.argv[3]
f, pairs, t1, text = mm.M[i]
if what == 'apply':
    s = open(PURE + f).read()
    for a, b in pairs:
        assert s.count(a) == 1, (i, a[:60])
        s = s.replace(a, b)
    open(root + f, 'w').write(s)
elif what == 'restore':
    shutil.copyfile(PURE + f, root + f)
    assert filecmp.cmp(PURE + f, root + f, shallow=False)
elif what == 't1': print(' '.join(t1))
elif what == 't2': print(' '.join(x for x in mm.ALL if x not in t1))
