D='/home/user/maps-architecture/plat/packages/kernel/test/arr/bands/'
p=D+'support.ts'; s=open(p).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90])
    s=s.replace(a,b)
sub("""      if (!onKerb(c.face, c.pin)) out.push(`${at}: the slid end off kerb(F)`);
""","")
sub(""" * attractCm of it. Folded: the sliver piece within attractCm of F's boundary.
""",""" * attractCm of it. Slid (round S23): the pin and every dropped vertex within attractCm of the line from the contact to the
 * vertex kept — by the width of what is cut off, however far the pin stands. Folded: the sliver piece within attractCm of
 * F's boundary.
""")
open(p,'w').write(s)
p=D+'population.ts'; s=open(p).read()
sub("const s = secondRungProblems(build, name);","const s = secondRungProblems(build, name, plant);")
open(p,'w').write(s)
