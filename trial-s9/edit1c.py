import sys
# whole-ring steps in both forms before the parts: v = source variant dir, o = out dir
v,o=sys.argv[1:3]; s=open(f'var/{v}/polygons.ts').read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
r('''  const m = rung(tries, simple, frameRing, reach, covered, false);
  return covered.length === 0 || (m !== null && typeof m !== 'string') ? m : rung(tries, simple, frameRing, reach, covered, true);
}

/** The three steps of `mendedRings`, once: with `every`, each `mendStep` cuts the sharp corners off too. */
function rung(
''','''  const whole = wholeRings(tries, simple, frameRing, reach, covered, false);
  if (covered.length === 0 || whole !== null) return whole;
  const cut = wholeRings(tries, simple, frameRing, reach, covered, true);
  if (cut !== null) return cut;
  const parts = stepThree(tries, simple, reach, covered, false);
  return parts !== null && typeof parts !== 'string' ? parts : stepThree(tries, simple, reach, covered, true);
}

/** The first two steps of `mendedRings`; with `every`, each `mendStep` cuts the sharp corners off too. */
function wholeRings(
''')
r('''  every: boolean,
): { rings: Ring[]; how: string[]; warnings: readonly Warning[] } | string | null {''','''  every: boolean,
): { rings: Ring[]; how: string[]; warnings: readonly Warning[] } | null {''')
r('''  let short: string | null = null;
  if (covered.length > 0) {
    for (const t of tries) {
      const s = mendStep(t.rings, reach, covered, every);
      const kept = soundParts(s.rings, simple, reach, covered);
      if (typeof kept === 'string') short ??= kept;
      else if (kept !== null) return { rings: kept.rings, how: [...s.how, ...kept.how], warnings: [] };
    }
  }
  return short;
''','''  return null;
}

/** The third step of `mendedRings`; `every` as in `wholeRings`. */
function stepThree(
  tries: readonly { rings: readonly Ring[]; cause: string }[],
  simple: { pts: LatticePoint[]; half: number[] },
  reach: Reach,
  covered: readonly Ring[],
  every: boolean,
): { rings: Ring[]; how: string[]; warnings: readonly Warning[] } | string | null {
  let short: string | null = null;
  for (const t of tries) {
    const s = mendStep(t.rings, reach, covered, every);
    const kept = soundParts(s.rings, simple, reach, covered);
    if (typeof kept === 'string') short ??= kept;
    else if (kept !== null) return { rings: kept.rings, how: [...s.how, ...kept.how], warnings: [] };
  }
  return short;
''')
r(''' * Beside an earlier body all three keep the sharp corners first (`dropFolds`); only where no ring set stands so are they taken
 * once more with those corners cut off, their water named, and the refusal is that second pass's (round S9; N-s6-6).
''',''' * Beside an earlier body the sharp corners are kept first (`dropFolds`); where no ring set stands so by the first two steps,
 * these are taken once more with those corners cut off and their water named, and the third likewise after them: the whole body
 * short of a corner before its parts. A refusal's text is the last pass's (round S9; N-s6-6).
''')
import os,shutil,glob
os.makedirs(f'var/{o}',exist_ok=True)
for f in glob.glob(f'var/{v}/*.ts'): shutil.copy(f,f'var/{o}/')
open(f'var/{o}/polygons.ts','w').write(s)
