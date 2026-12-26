g='/home/user/maps-scratch/s12-wt/plat/packages/layout/src/growth/'
s=open(g+'capacity.ts').read()
i=s.index("// ---- the close of S5:"); j=s.index("/** What S5d's Stage reads:")
s=s[:i]+open('/home/user/maps-scratch/waves/trial-s12/close2.ts.part').read()+"\n"+s[j:]
s=s.replace("rowKey, rowsOn, STAGES, type FaceId, type KernelResult, type Knot, type LatticePoint, type Plat,","rowKey, rowsOn, STAGES, type FaceId, type KernelResult, type Knot, type LatticePoint, type Overlay, type Plat,") if 'type Overlay, type Plat' not in s else s
s=s.replace("type EndKind, type LegalityContext","type EndKind, type Feature, type LegalityContext") if 'type EndKind, type Feature' not in s else s
s=s.replace("type GrownStreet, type StreetLine, type","type GrownStreet, type")
s=s.replace("type GrowthRuleOptions, type","type GrowthRuleOptions, type GrowthRules, type") if 'type GrowthRules,' not in s else s
s=s.replace("idOf, isFaceLive, ok, orient2d, rowKey","idOf, isFaceLive, LATTICE, ok, orient2d, outgoing, rowKey") if 'LATTICE, ok' not in s else s
s=s.replace("import { PI, quot } from","import { insideRing, PI, quot } from")
s=s.replace("import { HA_CM2, stageBoundary, type StageBoundary }","import { HA_CM2, stageBoundary, wayLines, type StageBoundary }")
s=s.replace('type StreetOrigin, type XY','type StreetOrigin, type Verdict, type XY')
s=s.replace('isFaceLive, LATTICE, ok','isFaceLive, ok')
open(g+'capacity.ts','w').write(s)
