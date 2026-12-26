import re,glob
exec(open('/home/user/maps-scratch/waves/build-M0-b-03-s13/work/e1.py').read().split("p=R+'packages")[0])
for f in 'judge commit refused town ladder write groups'.split():
    p=R+f'packages/layout/test/infill/plan/{f}.test.ts'; t=open(p).read()
    m=re.search(r"import \{([^}]*)\} from './support\.js';\n",t)
    names=[x.strip() for x in m[1].split(',') if x.strip() and x.strip()!='PARTS']
    line=f"import {{ {', '.join(names)} }} from './support.js';\n" if names else ''
    t=t[:m.start()]+line+t[m.end():]
    m2=re.search(r"import type \{([^}]*)\} from '../../../src/infill/plan/parts\.js';\n",t)
    if m2: t=t[:m2.start()]+"import { PARTS, "+', '.join('type '+x.strip() for x in m2[1].split(','))+" } from '../../../src/infill/plan/parts.js';\n"+t[m2.end():]
    else:
        # before prove/refused/town/write import or the fabric support import
        k=min(i for i in (t.find("import { "+x) for x in []) ) if False else None
        ims=[m.end() for m in re.finditer(r"^import .*?;\n",t,re.M)]
        src=[(m.start(),m[0]) for m in re.finditer(r"^import .*?;\n",t,re.M) if '/src/infill/plan/' in m[0]]
        after=[s for s,l in src if l.split('/plan/')[1]>'parts']
        pos=after[0] if after else (src[-1][0]+len(src[-1][1]) if src else ims[-1])
        t=t[:pos]+"import { PARTS } from '../../../src/infill/plan/parts.js';\n"+t[pos:]
    open(p,'w').write(t)
sub('packages/layout/test/infill/plan/support.ts',[
('''// The plan-first tests' support (M0-b-03, hardening round S11): the kernel's functions by path, a district of a fixture as S8
// hands it to its fabric, and the arena's ladder on the exact edge beside the plan.
''','''// The plan-first tests' support (M0-b-03, hardening rounds S11 to S13): a district of a fixture as S8 hands it to its fabric, and S8
// with the arena's ladder on the exact edge beside the plan.
'''),
('''import { exactRegionOfRecord } from '../../../../kernel/src/arr/exactPlain.js';
''',''),
('''import { closeNecks } from '../../../../kernel/src/arr/necks.js';
import { loadSubdivision, proveSubdivision } from '../../../../kernel/src/faces/loadSubdivision.js';
import * as net from '../../../../kernel/src/faces/net.js';
import { judge } from '../../../../kernel/src/faces/netLand.js';
''',''),
('''import type { PlanParts } from '../../../src/infill/plan/parts.js';
''','''import { PARTS, type PlanParts } from '../../../src/infill/plan/parts.js';
'''),
('''export const PARTS: PlanParts = { ...net, judge, proveSubdivision, loadSubdivision, exactRegionOfRecord, closeNecks };

''',''),
('''  return plan.lanes.map((l) => l.on.cut.vertices.map((v) => `${String(plan.town.net.x[v])},${String(plan.town.net.y[v])}`).join(' '));
}

''','''  return plan.lanes.map((l) => l.on.cut.vertices.map((v) => `${String(plan.town.net.x[v])},${String(plan.town.net.y[v])}`).join(' '));
}
'''),
])
B='bench/test/plan-first/'
sub(B+'finished.ts',[("import { PARTS } from './support.js';\n",''),("import { insidePart, partsOf, type Rings } from '../../../packages/layout/src/infill/plan/edge.js';\n","import { insidePart, partsOf, type Rings } from '../../../packages/layout/src/infill/plan/edge.js';\nimport { PARTS } from '../../../packages/layout/src/infill/plan/parts.js';\n")])
sub(B+'fabric.ts',[("import { PARTS } from './support.js';\n",''),
("import { provePlan, recordOfPlan } from","import { PARTS } from '../../../packages/layout/src/infill/plan/parts.js';\nimport { provePlan, recordOfPlan } from"),
('''    map.set(BENT_CUT, BentCutFabric);
''','''    map.set(BENT_CUT, PlannedFabric);
'''),
('BentCutFabric, type DistrictContext, type FabricStrategy, type PartitionResult, type S8Output }','BentCutFabric, PlannedFabric, type DistrictContext, type FabricStrategy, type PartitionResult, type S8Output }'),
('''// S8's fabric in three forms, for the comparisons of the plan-first ladder (M0-b-03, hardening rounds S11 and S12), each a
// `FabricStrategy` a test puts in the place of `BentCutFabric`:
''','''// S8's fabric in three forms, for the comparisons of the plan-first ladder (M0-b-03, hardening rounds S11 to S13), each a
// `FabricStrategy` without `partitionAll` that a test puts in the place of `PlannedFabric`, so that S8 asks it district by district:
'''),
])
sub(B+'support.ts',[
('''import { exactRegionOfRecord } from '../../../packages/kernel/src/arr/exactPlain.js';
''',''),
('''import { closeNecks } from '../../../packages/kernel/src/arr/necks.js';
import { loadSubdivision, proveSubdivision } from '../../../packages/kernel/src/faces/loadSubdivision.js';
import * as net from '../../../packages/kernel/src/faces/net.js';
import { ACROSS_TIP, judge, OFF_RINGS, OUTSIDE_JOIN, SHORT_END }''','''import { OUTSIDE_JOIN, SHORT_END }'''),
('''import type { PlanParts } from '../../../packages/layout/src/infill/plan/parts.js';
''','''import { PARTS } from '../../../packages/layout/src/infill/plan/parts.js';
'''),
('''export const PARTS: PlanParts = { ...net, judge, proveSubdivision, loadSubdivision, exactRegionOfRecord, closeNecks };
''',''),
("import { compareKeys, faceRings,","import { ACROSS_TIP, compareKeys, faceRings,"),
("faceWalk, outgoing, resolve,","faceWalk, OFF_RINGS, outgoing, resolve,"),
('''import { TEST_SIZE } from '../fusion/support.js';
''','''import { TEST_SIZE } from '../fusion/support.js';
import { withFabric } from './fabric.js';
'''),
("import { chainRuns, cutCells,","import { BentCutFabric, chainRuns, cutCells,"),
('''/** Derives a town at the test size and holds the copy of every district, at its turn and with its lanes, to the arena. */
''','''/**
 * Derives a town at the test size, its districts cut by the arena's ladder one by one, and holds the copy of every district, at its
 * turn and with its lanes, to the arena.
 */
'''),
('''  derive(kind, seed, {
    ...TEST_SIZE,''','''  withFabric(BentCutFabric, () => derive(kind, seed, {
    ...TEST_SIZE,'''),
('''      };
    },
  });
  return out;
}''','''      };
    },
  }));
  return out;
}'''),
('''// with the arena's (`agree`); the batch then runs as it is; and once''','''// with the arena's (`agree`); the batch, the arena ladder's (`BentCutFabric`), then runs as it is; and once'''),
])
G='packages/layout/test/infill/plan/groups.test.ts'
sub(G,[
('''    today: () => err('E_INVARIANT', 'not asked for here'),
  }, parts, { ...AS_THE_ARENA, ...how });''','''    today: () => err('E_INVARIANT', 'not asked for here'),
    lost: () => undefined,
  }, parts, { ...AS_THE_ARENA, ...how });'''),
('''write: () => ok(null), today: () => err('E_INVARIANT', 'not asked for here'),
    }''','''write: () => ok(null), today: () => err('E_INVARIANT', 'not asked for here'), lost: () => undefined,
    }'''),
('toEqual({ read: 0, moved: 0 })','toEqual({ read: 0, moved: 0, lost: 0 })'),
])
