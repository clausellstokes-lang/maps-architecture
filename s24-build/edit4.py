R='/home/user/maps-architecture/plat/packages/kernel/test/insert/step3-5/'
def ed(f,subs):
    s=open(R+f).read()
    for a,b in subs:
        assert s.count(a)==1,(f,s.count(a),a[:90])
        s=s.replace(a,b)
    open(R+f,'w').write(s)
ed('bfuzz.test.ts',[
("import { asked, CERTIFY_COMMITS, certifyChain, cutText, soundness } from './certifyChain.js';","import { asked, CERTIFY_COMMITS, cutText, soundness, verdictOf, type RefusalVerdict } from './certifyChain.js';"),
("""  // A refusal the bound caused (round S18, LINE 3; N-58): proven by the band certificate, or open.
  const cut = certifyChain(p, c.level, c.cls, c.points, opts);
  caseLog.refused(entity, r.code, r.detail, cutText(cut));
  return { ok: false, code: r.code, detail: r.detail, certified: cut !== null };""","""  // A refusal the bound caused (rounds S18, LINE 3, and S24, LINE 2; N-58): proven by the band certificate, made by step 2
  // alone, or open.
  const said = verdictOf(p, c.level, c.cls, c.points, opts);
  caseLog.refused(entity, r.code, r.detail, cutText(said));
  return { ok: false, code: r.code, detail: r.detail, verdict: said.verdict };"""),
("this.classes.add(o.detail ?? '', o.certified === true);","this.classes.add(o.detail ?? '', o.verdict ?? 'open');"),
("certified ${this.classes.certified}, open ${this.classes.open})","certified ${this.classes.certified}, step 2 ${this.classes.step2}, open ${this.classes.open})"),
])
ed('fidelity.test.ts',[
("import { asked, CERTIFY_COMMITS, certifyChain, cutText, soundness } from './certifyChain.js';","import { asked, CERTIFY_COMMITS, cutText, soundness, verdictOf } from './certifyChain.js';"),
("""              const cut = certifyChain(p, level, 'mandatory', c, {});
              caseLog.refused(entity, r.code, r.detail, cutText(cut));
              classes.add(r.detail, cut !== null);""","""              const said = verdictOf(p, level, 'mandatory', c, {});
              caseLog.refused(entity, r.code, r.detail, cutText(said));
              classes.add(r.detail, said.verdict);"""),
("certified ${classes.certified}, open ${classes.open};","certified ${classes.certified}, step 2 ${classes.step2}, open ${classes.open};"),
])
