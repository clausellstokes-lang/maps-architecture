// The scratch overlay is gone and one engine cuts every region (M0-a-08's hardening round S7): no source of the product
// or of the bench names a piece of it, no call chooses an engine (`by: '…'`), and cutRegion is asked by onePass.ts,
// tileRings.ts and kerb.ts alone. The sources are read as code by the TypeScript scanner, so a name in a comment is none.
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

const ROOT = fileURLToPath(new URL('../../../../../', import.meta.url));

/** What stood in winding.ts and buffer.ts for the overlay, and in kerb.ts for its own arrangement. */
const GONE = [
  'SCRATCH_KEY', 'SCRATCH_ROLE', 'ScratchOverlay', 'WindingLabels', 'gridCellFor', 'buildOverlay', 'bridgeGaps', 'orientSegments', 'pathFlow', 'addPath', 'shortestPath',
  'glueWalks', 'balanceFlow', 'windingLabels', 'UNCLOSED_BOUNDARY', 'traceKept', 'overlayRegion', 'overlayOnly', 'RegionBy', 'regionBy', 'unionParts', 'UNION_FAN_IN',
  'EXACT_REFUSALS', 'roundQuotientHalfAway', 'exactCrossingRounded', 'exactPieces', 'exactPieceCrossings', 'exactProperCross', 'exactBoxPairs', 'exactPointKey', 'exactTraceKept', 'exactLeftWinding',
];

/** The tokens of a source, comments and blanks left out; a template's text is read whole, its expressions as code. */
function tokensOf(source: string): { kind: ts.SyntaxKind; text: string }[] {
  const out: { kind: ts.SyntaxKind; text: string }[] = [];
  const visit = (node: ts.Node): void => {
    if (node.getChildCount(sf) === 0) out.push({ kind: node.kind, text: node.getText(sf) });
    else for (const c of node.getChildren(sf)) if (!ts.isJSDoc(c)) visit(c);
  };
  const sf = ts.createSourceFile('x.ts', source, ts.ScriptTarget.Latest, true);
  visit(sf);
  return out;
}

/** The faults of a source: a name that is gone, or a property `by` given as a string. */
function faults(source: string): string[] {
  const t = tokensOf(source);
  const out: string[] = [];
  t.forEach((x, i) => {
    if (GONE.includes(x.text)) out.push(x.text);
    if (x.text === 'by' && t[i + 1]?.text === ':' && t[i + 2]?.kind === ts.SyntaxKind.StringLiteral) out.push(`by: ${t[i + 2].text}`);
  });
  return out;
}

/** Every .ts file under the folder. */
function sourcesUnder(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? sourcesUnder(`${dir}/${e.name}`) : e.name.endsWith('.ts') ? [`${dir}/${e.name}`] : []));
}

const SOURCES = [...readdirSync(`${ROOT}packages`).map((p) => `${ROOT}packages/${p}/src`), `${ROOT}bench/src`].flatMap(sourcesUnder);

describe('one region engine: the scratch overlay and the choice between two are gone', () => {
  it('no source of packages/*/src or bench/src holds a deleted name or names an engine', { timeout: 120_000 }, () => {
    expect(SOURCES.length).toBeGreaterThan(300);
    for (const area of ['packages/kernel/src/arr/onePass.ts', 'packages/layout/src/enceinte/rungs.ts', 'packages/testkit/src/invariants/primitives.ts', 'bench/src/profile/counts.ts']) expect(SOURCES).toContain(`${ROOT}${area}`);
    const found = SOURCES.map((f) => ({ file: f.slice(ROOT.length), faults: faults(readFileSync(f, 'utf8')) })).filter((x) => x.faults.length > 0);
    expect(found).toEqual([]);
  });

  it('the scan sees a planted name and a planted engine, and neither in a comment', () => {
    const plain = "// buildOverlay, { by: 'overlay' }\n/** overlayRegion */\nexport const a = 1;\n";
    expect(faults(plain)).toEqual([]);
    expect(faults(`${plain}import { buildOverlay } from './winding.js';`)).toEqual(['buildOverlay']);
    expect(faults(`${plain}const r = booleans('union', a, [], 'nonzero', { by: 'exact' });`)).toEqual(["by: 'exact'"]);
    expect(faults("type O = { readonly by?: 'x' }; const by = 'x'; const s = `${unionParts(a)}`;")).toEqual(['unionParts']);
  });

  it('the names COUNT_FNS lists for the profile hold none of them', () => {
    const counts = readFileSync(`${ROOT}bench/src/profile/counts.ts`, 'utf8');
    const listed = /COUNT_FNS[^']*'([^']*)'/.exec(counts)?.[1].split(',') ?? [];
    expect(listed.length).toBeGreaterThan(20);
    expect(listed.filter((n) => GONE.includes(n))).toEqual([]);
  });

  it('cutRegion is called by onePass.ts, tileRings.ts and kerb.ts, regionOf by the four region operations', () => {
    const callers = (name: string): string[] =>
      SOURCES.filter((f) => f.includes('/packages/kernel/src/arr/')).filter((f) => {
        const t = tokensOf(readFileSync(f, 'utf8'));
        return t.some((x, i) => x.text === name && t[i + 1]?.text === '(' && t[i - 1]?.text !== 'function');
      })
        .map((f) => f.slice(ROOT.length))
        .sort();
    const arr = (names: string[]): string[] => names.map((n) => `packages/kernel/src/arr/${n}.ts`);
    expect(callers('cutRegion')).toEqual(arr(['kerb', 'onePass', 'tileRings']));
    expect(callers('regionOf')).toEqual(arr(['booleans', 'buffer', 'insetRing', 'offsetFace']));
  });
});
