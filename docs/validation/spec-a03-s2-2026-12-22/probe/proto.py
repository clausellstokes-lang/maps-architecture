import sys
B='packages/'
def sub(f,a,b):
    t=open(B+f).read(); assert t.count(a)==1,(f,a,t.count(a)); open(B+f,'w').write(t.replace(a,b))
G='kernel/src/index/grid.ts'; Q='kernel/src/index/query.ts'; S='layout/src/infill/stage.ts'
parts=sys.argv[1]
if 'A' in parts:   # large items in a coarse grid (16x) kept in the same cells map under negative keys
    sub(G,"/** The packed cells a box meets, or null when they are more than `limit`. */","""const COARSE = 16;
function coarseOf(g: UniformGrid, box: Box, limit: number): number[] | null {
  const x0 = Math.floor(cellOf(g, box.minX) / COARSE);
  const x1 = Math.floor(cellOf(g, box.maxX) / COARSE);
  const y0 = Math.floor(cellOf(g, box.minY) / COARSE);
  const y1 = Math.floor(cellOf(g, box.maxY) / COARSE);
  if ((x1 - x0 + 1) * (y1 - y0 + 1) > limit) return null;
  const out: number[] = [];
  for (let cx = x0; cx <= x1; cx++) for (let cy = y0; cy <= y1; cy++) out.push(-((cx + CELL_OFFSET) * CELL_STRIDE + (cy + CELL_OFFSET)));
  return out;
}

/** The packed cells a box meets, or null when they are more than `limit`. */""")
    sub(G,"  const cells = cellsOf(g, box, MAX_ITEM_CELLS);","  const cells = cellsOf(g, box, MAX_ITEM_CELLS) ?? coarseOf(g, box, MAX_ITEM_CELLS);")
if 'B' in parts:   # generation stamp, no Set, no cell array
    old=open(B+G).read(); i=old.index("  const cells = cellsOf(g, box, g.entries.size);"); j=old.index("  for (const k of g.large) {\n",i)
    coarse = """  if (true) {
    const a0 = Math.floor(x0 / COARSE);
    const a1 = Math.floor(x1 / COARSE);
    const b0 = Math.floor(y0 / COARSE);
    const b1 = Math.floor(y1 / COARSE);
    for (let cx = a0; cx <= a1; cx++) for (let cy = b0; cy <= b1; cy++) visitCell(g, -((cx + CELL_OFFSET) * CELL_STRIDE + (cy + CELL_OFFSET)), box, gen, out);
  }
""" if 'A' in parts else ""
    new="""  const x0 = cellOf(g, box.minX);
  const x1 = cellOf(g, box.maxX);
  const y0 = cellOf(g, box.minY);
  const y1 = cellOf(g, box.maxY);
  if ((x1 - x0 + 1) * (y1 - y0 + 1) > g.entries.size) {
    for (const e of g.entries.values()) if (boxesMeet(e.box, box)) out.push(e.key);
    return out;
  }
  if (generation === 2147483647) { for (const a of STAMPS) a.fill(0); generation = 0; }
  const gen = ++generation;
  for (let cx = x0; cx <= x1; cx++) for (let cy = y0; cy <= y1; cy++) visitCell(g, (cx + CELL_OFFSET) * CELL_STRIDE + (cy + CELL_OFFSET), box, gen, out);
"""+coarse
    old=old[:i]+new+old[j:]
    old=old.replace("/** The keys of the entries whose boxes meet `box`","""const STAMPS: Int32Array[] = [new Int32Array(1024), new Int32Array(1024), new Int32Array(1024)];
let generation = 0;
function visitCell(g: UniformGrid, c: number, box: Box, gen: number, out: number[]): void {
  const s = g.cells.get(c);
  if (s === undefined) return;
  for (const k of s) {
    const kind = Math.floor(k / 4_294_967_296);
    const slot = k - kind * 4_294_967_296;
    let a = STAMPS[kind];
    if (slot >= a.length) { const b = new Int32Array(Math.max(2 * a.length, slot + 1)); b.set(a); STAMPS[kind] = b; a = b; }
    if (a[slot] === gen) continue;
    a[slot] = gen;
    const e = g.entries.get(k);
    if (e !== undefined && boxesMeet(e.box, box)) out.push(k);
  }
}

/** The keys of the entries whose boxes meet `box`""")
    open(B+G,'w').write(old)
elif 'A' in parts:
    sub(G,"  const seen = new Set<number>();\n  for (const c of cells) {","  const seen = new Set<number>();\n  for (const c of [...cells, ...(coarseOf(g, box, Infinity) as number[])]) {")
if 'C' in parts:   # faces-only: one level
    sub(Q,"  for (let m = 0; m <= level; m++) {","  for (let m = wantV || wantE ? 0 : level; m <= level; m++) {")
if 'D' in parts:   # rebuild after each district
    sub(S,"    const v: PartitionResult = r.value;","    input.kernel.index.rebuildAtStageEnd(key);\n    const v: PartitionResult = r.value;")
