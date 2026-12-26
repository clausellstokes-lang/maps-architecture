D='/home/user/maps-architecture/plat/packages/layout/test/growth/s5ab/'
s=open(D+'later-bank.test.ts').read()
a=s.index("/** The half side (cm) of a made river"); b=s.index("/** The made town of the round, every stage laid")
c=s.index("const bankOfTown = "); d=s.index("/** T's road set after stage `s`")
e=s.index("/** Is a stage's land the asked land to a cell?"); f=s.index("describe('a later walled stage grows on the same bank (LINE 1)'")
made,read,more=s[a:b],s[c:d],s[e:f]
s=s[:a]+s[b:c]+s[d:e]+s[f:]
s=s.replace("import { deriveToS5, roundBreaks } from './sitefix.js';","import { bankOfTown, exactLand, haOf, roadsOver, stage, town } from './bank-town.js';\nimport { deriveToS5, roundBreaks } from './sitefix.js';")
s=s.replace("import { fieldT, flatFixture, FLAT_BLUEPRINT, gateCount, growthStart, HA_CM2, levelSet, mainRoadCount, mainRoadsStep, mainRoadStream, RIVER_BLUEPRINT, spawnPrimaries, traceStep, type BaseBlueprint, type DeckSegment, type GrowthStage, type GrowthState, type Site, type StageBoundary }","import { fieldT, FLAT_BLUEPRINT, gateCount, HA_CM2, levelSet, mainRoadCount, mainRoadsStep, mainRoadStream, RIVER_BLUEPRINT, spawnPrimaries, type BaseBlueprint, type GrowthStage, type GrowthState, type StageBoundary }")
s=s.replace("import { quayCm, walledView, type Bank } from '../../../src/siting/bank.js';\nimport { handBuildRiver, runSite } from '../../backbone/support.js';\n","import { quayCm, walledView } from '../../../src/siting/bank.js';\n")
open(D+'later-bank.test.ts','w').write(s)
x=lambda t:t.replace("\nfunction ","\nexport function ").replace("\ninterface ","\nexport interface ").replace("const bankOfTown","export const bankOfTown").replace("const HIGH","export const HIGH")
h='''// The made towns by a river that bounds their walls (M0-c-04 S14 and S20): a straight river whose numbers are known by hand, east of a
// town of 220 ha, its stages laid one by one; and what the tests read of them.
import { flatFixture, growthStart, HA_CM2, mainRoadsStep, mainRoadStream, traceStep, type DeckSegment, type GrowthStage, type GrowthState, type Site, type StageBoundary } from '../../../src/index.js';
import type { Bank } from '../../../src/siting/bank.js';
import { handBuildRiver, runSite } from '../../backbone/support.js';
import { P } from './support.js';

'''
open(D+'bank-town.ts','w').write(h+x("\n"+made).lstrip()+x("\n"+read).lstrip()+x("\n"+more).lstrip().rstrip()+"\n")
