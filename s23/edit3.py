K='/home/user/maps-architecture/plat/packages/kernel/src/arr/kerb.ts'
s=open(K).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90])
    s=s.replace(a,b)
sub("""    // the pixel's sides on this axis: C − 1 closed where C > 0, C + 1 closed where C < 0 (a half rounds away from zero)
""","""    // the pixel's sides on this axis: C − 1 closed where C > 0, C + 1 closed where C < 0 (a half rounds away from zero).
    // THREE EQUIVALENTS, on record so that no one hunts them again (notes row 196). PX0a (`loIn = C >= 0`) and PX0b
    // (`hiIn = C <= 0`), the pixel at 0 closed on one side: a lattice segment meets a side of the open pixel (−½, ½)² only
    // by crossing it inside the other axis's open range, so it enters the interior anyway, and the corners stay excluded
    // by the other axis. CHK, `exactRegion`'s two planarity checks removed: with every segment routed through every hot
    // pixel it meets, rounded pieces meet at hot-pixel centres alone (Hobby), so on every input neither check fires; they
    // stay as the guard that refuses, should that law ever be broken.
""")
sub(" * own record where the shadow calls it (no second readFace, so the caller's widths callback is not asked again)."," * record (`exactRead`'s, a test's), read once: the caller's widths callback is not asked again.")
open(K,'w').write(s)
