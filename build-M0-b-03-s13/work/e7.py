exec(open('/home/user/maps-scratch/waves/build-M0-b-03-s13/work/e1.py').read().split("p=R+'packages")[0])
f='bench/src/fusion/measure.ts'
sub(f,[
('''/**
 * A planted change for the contract test (the tests' 1 cm shift)''','''/** A piece of a block's land with the road edge it stopped on. */
export interface LandPiece {
  readonly seed: LatticePoint;
  readonly stop: readonly LatticePoint[];
}

/**
 * The pieces of a block that has a list of its land (`BlockFaces.land`), each with the edge that is its own: seed i with the i-th
 * half its spine left, or with the block's one edge where it has no halves; then each further part of its face. Null for a
 * block without the list (the arena's ladder cut its district), whose halves have no edge of their own.
 */
export function landPieces(b: Pick<BlockFaces, 'seeds' | 'kerb' | 'land'>): LandPiece[] | null {
  if (b.land === undefined) return null;
  const halves = b.land.filter((x) => x.kind === 'half');
  const further = b.land.filter((x) => x.kind === 'further');
  return [...b.seeds.map((seed, i) => ({ seed, stop: halves.length > 0 ? (halves[i]?.kerb ?? []) : b.kerb })), ...further.map((x) => ({ seed: x.seed, stop: x.kerb }))];
}

/**
 * A planted change for the contract test (the tests' 1 cm shift)'''),
('''`blockDrift`): the kerb S8 stopped on against the working block's outer ring — the''','''`blockDrift`): the kerb S8 stopped on, piece by piece where the block lists its land (`landPieces`), against the working block's outer ring — the'''),
('''  const blocks: { block: Id; stop: readonly LatticePoint[]; own: boolean; seeds: { seed: LatticePoint; stop: readonly LatticePoint[]; working''','''  const blocks: { block: Id; stop: readonly LatticePoint[]; pieces: readonly LandPiece[] | null; seeds: { seed: LatticePoint; working'''),
('''      // A piece of land with an edge of its own (`BlockFaces.land`): each half a spine left, and each further part.
      const halves = (b.land ?? []).filter((x) => x.kind === 'half');
      const pieces = [...b.seeds.map((seed, i) => ({ seed, stop: halves[i]?.kerb ?? b.kerb })), ...(b.land ?? []).filter((x) => x.kind === 'further').map((x) => ({ seed: x.seed, stop: x.kerb }))];
      for (const { seed: s, stop } of pieces) {
''','''      const pieces = landPieces(b);
      for (const s of pieces === null ? b.seeds : pieces.map((x) => x.seed)) {
'''),
('        seeds.push({ seed: s, stop, working, holes });','        seeds.push({ seed: s, working, holes });'),
('stop: stopKerb(b), own: b.land !== undefined, seeds });','stop: stopKerb(b), pieces, seeds });'),
('''    const each = b.own ? b.seeds.map((w, i) => blockDrift(w.stop, [planted[i]], [], [w.seed])) : null;
    const drift = each === null ? blockDrift(b.stop, planted, lanes, b.seeds.map((w) => w.seed)) : { rows: each.flatMap((x) => x.rows), spines: [], seedless: 0 };
''','''    // A piece with an edge of its own is compared with that edge as it stands: no lane is taken out of it.
    const drift: BlockDrift = b.pieces === null ? blockDrift(b.stop, planted, lanes, b.seeds.map((w) => w.seed)) : { rows: b.pieces.flatMap((x, i) => blockDrift(x.stop, [planted[i]], []).rows), spines: [], seedless: 0 };
'''),
])
