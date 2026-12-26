import re,json,sys
D='/home/user/maps-scratch/waves/e03s6/'
N='/home/user/maps-architecture/plat/docs/build/checks/M0-e-03-notes.md'
fig=json.load(open(D+'fig.json'))
desc={
'L1-body-never-dropped':'the branch of a named body never drops','L1-riverRefused-not-set':'`riverRefused` not set','L1-no-estuary-branch':'no estuary branch',
'L1-pattern-kept-for-tributaries':'the pattern kept as a fallback for tributaries','L1-pattern-kept-for-estuaries':'the pattern kept as a fallback for estuaries',
'L1-the-old-pattern':'the base\'s pattern in place of the field','L1-role-not-read':'the role not read','L1-waterFaces-drops-the-field':'`waterFaces` drops the field','L1-attempt-drops-the-field':'the attempt drops the field',
'L2-le-for-lt':'`<=` for `<`','L2-winding-of-the-clean':'`area2(c) < 0` for `area2(r) < 0`',
'L3-no-barb':'no barb','L3-only-the-one-before':'v read before w alone','L3-only-the-one-after':'v read after w alone','L3-lt-for-le':'`<` for `<=`','L3-27-cm':'27 cm for 26','L3-no-60-degrees':'no 60 degrees','L3-fixed-not-read':'`fixed` not read','L3-barbs-with-the-needles':'the barbs in the needles\' pass, first','L3-no-needles-after-a-barb':'one barb, and no needles after it',
'L4-step-off':'the edge step off','L4-reach-60':'its reach 60 cm','L4-reach-74':'its reach 74 cm',
'L5-step-off':'the step off','L5-first-body-too':'taken for a first body too','L5-half-not-read':'the half not read','L5-half-lt-for-le':'an equal half enough','L5-part-not-named':'a part not named','L5-place-not-least-x':'the place greatest in x','L5-place-not-least-y':'the place greatest in y','L5-shards-not-named':'the shards not named','L5-two-old-causes-alone':'the two old causes alone','L5-not-proved-together':'the parts kept not proved together','L5-throughWater-not-read':'`throughWater` not read','L5-end-not-read':'the end not read','L5-no-bound':'no bound on the land at the end','L5-no-gap-allowed':'1 cm for the metre','L5-gap-101':'101 cm','L5-gap-99':'99 cm','L5-by-metres-alone':'the end found by whole metres alone','L5-walked-up':'the chain walked up','L5-edge-not-an-end':'the arena\'s edge no end','L5-chain-end-not-read':'a chain that ends in the parts not read as an end','L5-no-point-stands':'rings that hold no point of the chain walked on','L5-goes-on-never':'\'where its course goes on\' never','L5-goes-on-always':'the same always','L5-stump-not-read':'the stump not read','L5-stump-gt-for-ge':'`>` for `>=`','L5-stump-half-the-width':'one width for two','L5-stump-before-the-end':'the stump read before the end','L5-text-not-in-the-report':'the text not in the report','L5-last-text-for-first':'the last ring set\'s text for the first\'s','L6-weld-off':'the weld off'}
rows={}
for l in open(D+'mut/results.tsv'):
    x=l.rstrip('\n').split('\t')
    if x[0] in desc: rows[x[0]]=x
assert set(rows)==set(desc),set(desc)-set(rows)
assert all(int(x[3])>0 for x in rows.values())
tab=[]
for k in desc:
    x=rows[k]; t=x[4].split(' | ')[0]; t=t[:86].rsplit(' ',1)[0]+' …' if len(t)>86 else t
    tab.append(f"| {k.split('-')[0]} | {desc[k]} | {x[3]}: '{t}' |")
def runs(l): return '; '.join(l)
T=open(D+'notes.tpl').read()
T=T.replace('@@MUT@@','\n'.join(tab)).replace('@@NMUT@@',str(len(tab)))
for k,v in fig.items(): T=T.replace('@@'+k+'@@',v)
left=re.findall(r'@@\w+@@',T)
if left: print('left',left)
if len(sys.argv)>1 and not left:
    s=open(N).read(); h='## Hardening round S6 (lane `build/M0-e-03-fix-s6`'
    i=s.find(h)
    if i>=0: s=s[:i]
    open(N,'w').write(s.rstrip('\n')+'\n\n'+T.strip('\n')+'\n'); print('written')
