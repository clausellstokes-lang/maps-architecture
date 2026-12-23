from whatif import *
def item(i,title,h,wave,deps,owns,moves=False,takes=None,**k):
    d=dict(id=i,title=title,package='@plat/bench',group='plots',kind='bars',hours=h,wave=wave,dependsOn=['M1-'+x for x in deps],owns=owns,restates=[],takesOver=takes or [],waitsFor=[],movesOutput=moves,choices=[],clauses=[],handdowns=[],compounding=[],gaps=[],shares=[],bars=[],firstPicture=False,visible='',note='n')
    d.update(k); return d
def quiet(W,tag):
    import io,contextlib
    b=io.StringIO()
    with contextlib.redirect_stdout(b): W.report()
    out=b.getvalue().split('\n')
    print('###',tag)
    for l in out:
        if l.startswith('moved') or l.startswith('RED') or 'red; waves' in l or l.startswith('longest') or l.startswith('M1-gold-03') or l.startswith('M1-pic'): print('  ',l[:420])
