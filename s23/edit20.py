A='/home/user/maps-architecture/plat/packages/kernel/src/arr/'
def ed(f,subs):
    s=open(A+f).read()
    for a,b in subs:
        assert s.count(a)==1,(f,s.count(a),a[:80]); s=s.replace(a,b)
    open(A+f,'w').write(s)
ed('bandUnion.ts',[("""// pinned-first contact that can be neither placed within attractCm nor slid, refuses the op E_INVARIANT, naming the piece, the batch put back — never a
// merged face or a chord off kerb(F) committed. A short spur left inside a piece where attraction folded a sliver or a
// spike thinner than attractCm (C-0212 (8)'s KI) has its ends on F's boundary and passes. `bandClosings` reads back the
// closings of an arena's last band op (B-FUZZ's bound on them; no stage reads it).
""","""// pinned-first contact that can be neither placed within attractCm nor slid, refuses the op E_INVARIANT, naming the
// piece, the batch put back — never a merged face or a chord off kerb(F) committed. A short spur left inside a piece where
// attraction folded a sliver or a spike thinner than attractCm (C-0212 (8)'s KI) has its ends on F's boundary and passes.
// `bandClosings` reads back the closings of an arena's last band op (B-FUZZ's bound on them; no stage reads it).
""")])
s=open(A+'kerb.ts').read()
i=s.index(" * THE DEBUG SWITCH (round S22)"); j=s.index(" */",i)
s=s[:i]+""" * THE DEBUG SWITCH (round S22): serve the ladder on ONE arena — `kerb` the exact read (the construction's where it
 * refuses), the band engine the commit ladder — or, with null, the construction again. Honoured only in a debug build
 * (returns whether it was); the state is the arena's, so two arenas in one process never see each other's mode. Absent,
 * every arena is served the construction in one rung.
"""+s[j:]
open(A+'kerb.ts','w').write(s)
