// The support of M0-x-04's base tests: the water mask by its definition, the oracle of `waterMask`.
import { handleOf, pointLocate, type Kernel, type LatticePoint } from '@plat/kernel';
import type { Terrain, WaterSet } from '@plat/model';
import { centreX, centreY, GROUND_KEY, LAND_CELL, resourceGrid, WATER_CELL, type TerrainParams } from '@plat/site';

/**
 * S1 (10)'s water mask by its definition (C-0165 (5)): each resource cell's centre, rounded to the lattice, is located in
 * the level-0 view; WATER_CELL where it lies inside a face a body of `water` owns, LAND_CELL elsewhere (a centre on an
 * edge or a vertex is in no face).
 */
export function maskByLocate(k: Kernel, terrain: Terrain, params: TerrainParams, water: WaterSet): Uint8Array {
  const p = k.plat(GROUND_KEY);
  const bodies = new Set<number>();
  for (const b of water.bodies) {
    const h = handleOf(p, b.id);
    if (h >= 0) bodies.add(h);
  }
  const g = resourceGrid(terrain, params);
  const out = new Uint8Array(g.cols * g.rows).fill(LAND_CELL);
  for (let j = 0; j < g.rows; j += 1) {
    const y = Math.round(centreY(g, j));
    for (let i = 0; i < g.cols; i += 1) {
      const loc = pointLocate(p, GROUND_KEY, 0, { x: Math.round(centreX(g, i)), y } as LatticePoint);
      if (loc.on === 'face' && bodies.has(p.faces[loc.level].owner[loc.face])) out[j * g.cols + i] = WATER_CELL;
    }
  }
  return out;
}
