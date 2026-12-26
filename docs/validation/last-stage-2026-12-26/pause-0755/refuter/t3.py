p='/home/user/maps-architecture/plat/packages/layout/test/backbone/outward.test.ts'
s=open(p,encoding='utf-8').read()
i=s.index("  it('a cut that would fall in the middle of a bridge moves on to its far bank'"); j=s.index("  /** A town through S1, S3 and S4 alone. */")
c=s[i:j]
def q(a,b,n=1):
    global c
    assert c.count(a)==n,(c.count(a),a); c=c.replace(a,b)
q("the land beyond it 45 m, a ditch 3 m wide down that land 17 m from the frame.","the land beyond it 48 m, a ditch 3 m wide down that land 17 m from the frame.")
q("[X0, X1] = [89_000, 95_500]","[X0, X1] = [88_700, 95_200]")
q("smallSite(2, undefined, LEVEL)","smallSite(1, undefined, LEVEL)",2)
q("smallSite(2, { faces","smallSite(1, { faces")
q("X1 - 1000","X1 - 600")
q("to the node nearest to 200 m on","to the node nearest to 100 m on")
q("- y + 20_000","- y + 10_000",2)
s=s[:i]+c+s[j:]
open(p,'w',encoding='utf-8').write(s)
