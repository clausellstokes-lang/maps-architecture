exec(open('/home/user/maps-scratch/waves/build-M0-b-03-s13/work/e1.py').read().split("p=R+'packages")[0])
L='packages/layout/src/infill/plan/'
t=open(R+L+'ladder.ts').read()
i=t.index('/**\n * The least share of the class floor'); j=t.index('const LEAST_CIRCLE = 0.58;\n')+len('const LEAST_CIRCLE = 0.58;\n\n')
t=t[:i]+t[j:]
i=t.index('  /** Is a child under the class floor: by'); j=t.index('  /** Forgets the names of the junctions',i)
t=t[:i]+t[j:]
t=t.replace("this.tooThin(ringPoints(town, parts, c))","underFloor(ringPoints(town, parts, c), this.floor.minWidthCm, this.how.ground)")
t=t.replace("import { circleOf, interiorOf, judgeCut, needleSuspected, poleOf, shortSide } from './judge.js';","import { interiorOf, judgeCut, needleSuspected, poleOf, underFloor } from './judge.js';")
t=t.replace("A child must pass the class floor by its largest circle as well as by its box (`LEAST_CIRCLE`;\n//                queue row Q291).","A child must pass the class floor by its largest circle as well as by its box (judge.ts\n//                `underFloor`; queue row Q291).")
open(R+L+'ladder.ts','w').write(t)
t=open(R+L+'judge.ts').read()
k=t.index("/** deepInterior.ts `deepInterior` on `circleOf`")
t=t[:k]+'''/**
 * The least share of the class floor a child's largest circle spans (`underFloor`). A box is as wide as a bent sliver's bend; the
 * circle is as wide as the sliver. The share is below 2 − √2 = 0.586, the least a triangle's circle spans of the short side of the
 * box `obb` gives (half a square, its box on its legs), so no triangle that passes by its box is refused for its circle.
 */
const LEAST_CIRCLE = 0.58;

/**
 * Is a child of a cut under the class floor: by the short side of its smallest box, as the arena's ladder asks, or, with `ground`
 * (ladder.ts), by the largest circle of the land between its rings?
 */
export function underFloor(rings: Rings, minWidthCm: number, ground: boolean): boolean {
  return !(shortSide(rings[0]) >= minWidthCm) || (ground && circleOf(rings).thicknessCm < LEAST_CIRCLE * minWidthCm);
}

'''+t[k:]
t=t.replace('''// the largest inscribed circle, the short side of the smallest box, `judge` of a cut and the needle's pre-test. Each is
''','''// the largest inscribed circle, the short side of the smallest box, `judge` of a cut and the needle's pre-test. Each is
''')
open(R+L+'judge.ts','w').write(t)
