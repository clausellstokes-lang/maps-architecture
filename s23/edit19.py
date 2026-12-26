B='/home/user/maps-architecture/plat/packages/kernel/src/arr/bandUnion.ts'
s=open(B).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
sub(""" * (a tip is cut by its width, however long it is); `folded` — a sliver piece no closing could close, every point of it within `widthCm` ≤ attractCm of F's boundary, left out (its kerb sliver folded onto F's
 * boundary, C-0218 (7)).
""",""" * (a tip is cut by its width, however long it is); `folded` — a sliver piece no closing could close, every point of it
 * within `widthCm` ≤ attractCm of F's boundary, left out (its kerb sliver folded onto F's boundary, C-0218 (7)).
""")
i=s.index("// pinned-first contact that can be neither placed"); j=s.index("// An along" if "// An along" in s[i:i+2000] else "// merged face",i)
print(repr(s[i:i+520]))
open(B,'w').write(s)
