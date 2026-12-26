import{createRequire as __cr}from'node:module';const require=__cr(import.meta.url);

// ../../s9-wt/plat/packages/kernel/src/num/lattice.ts
var LATTICE = Object.freeze({
  unitCm: 1,
  minEdgeCm: 25,
  attractCm: 26,
  minFaceAngleCdeg: 500,
  rangeCm: 8388608
});

// ../../s9-wt/plat/packages/kernel/src/num/result.ts
function ok(value, warnings = []) {
  return { ok: true, value, warnings };
}
function err(code, detail, partial) {
  return partial === void 0 ? { ok: false, code, detail } : { ok: false, code, detail, partial };
}
function degenerate(detail, partial) {
  return err("E_DEGENERATE", detail, partial);
}

// ../../s9-wt/plat/packages/kernel/src/num/ratio.ts
var RATIO_FLOOR = Object.freeze({ length: 1, area: 1, angle: 1, count: 1 });
function ratio(num, den, kind) {
  if (!(Math.abs(den) >= RATIO_FLOOR[kind])) return degenerate("ratio");
  return ok(num / den);
}

// ../../s9-wt/plat/packages/site/src/hydro/course.ts
function segParam(p2, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len2 = dx * dx + dy * dy;
  let t = 0;
  if (len2 >= 1) {
    const r = ratio((p2.x - a.x) * dx + (p2.y - a.y) * dy, len2, "area");
    t = r.ok ? r.value : 0;
    if (t < 0) t = 0;
    if (t > 1) t = 1;
  }
  return t;
}
function pointSegDist2(p2, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const t = segParam(p2, a, b);
  const x = a.x + dx * t - p2.x;
  const y = a.y + dy * t - p2.y;
  return x * x + y * y;
}

// ../../s9-wt/plat/packages/site/src/water/geometry.ts
function lp(q) {
  return { x: Math.round(q.x), y: Math.round(q.y) };
}
function onRing(reach, q) {
  return Math.abs(q.x) === reach.x || Math.abs(q.y) === reach.y;
}
function quot(n, d) {
  const r = ratio(n, d, "length");
  return r.ok ? r.value : 0;
}
function area2(ring) {
  let s = 0;
  const n = ring.length;
  for (let i = 0; i < n; i += 1) {
    const a = ring[i];
    const b = ring[i + 1 === n ? 0 : i + 1];
    s += a.x * b.y - b.x * a.y;
  }
  return s;
}
function insideRings(rings, q) {
  let inside = false;
  for (const ring of rings) {
    const n = ring.length;
    for (let i = 0; i < n; i += 1) {
      const a = ring[i];
      const b = ring[i + 1 === n ? 0 : i + 1];
      const o = (b.x - a.x) * (q.y - a.y) - (b.y - a.y) * (q.x - a.x);
      if (o === 0 && Math.min(a.x, b.x) <= q.x && q.x <= Math.max(a.x, b.x) && Math.min(a.y, b.y) <= q.y && q.y <= Math.max(a.y, b.y)) return false;
      if (a.y > q.y !== b.y > q.y && (b.y > a.y ? o > 0 : o < 0)) inside = !inside;
    }
  }
  return inside;
}
function segDist2(q, a, b) {
  return pointSegDist2(q, a, b);
}
function footOn(q, a, b) {
  const t = Math.max(0, segParam(q, a, b));
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}
function ringsDist2(rings, q) {
  let best = Infinity;
  for (const ring of rings) {
    const n = ring.length;
    for (let i = 0; i < n; i += 1) {
      const d = segDist2(q, ring[i], ring[i + 1 === n ? 0 : i + 1]);
      if (d < best) best = d;
    }
  }
  return best;
}

// ../../s9-wt/plat/packages/site/src/water/params.ts
var SLIVER_AREA_CM2 = 4e4;
var SEED_DEPTH_CM = 100;

// ../../s9-wt/plat/packages/site/src/water/offset.ts
function meets(a, b, c, d) {
  const o1 = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
  const o2 = (b.x - a.x) * (d.y - a.y) - (b.y - a.y) * (d.x - a.x);
  const o3 = (d.x - c.x) * (a.y - c.y) - (d.y - c.y) * (a.x - c.x);
  const o4 = (d.x - c.x) * (b.y - c.y) - (d.y - c.y) * (b.x - c.x);
  if ((o1 > 0 && o2 < 0 || o1 < 0 && o2 > 0) && (o3 > 0 && o4 < 0 || o3 < 0 && o4 > 0)) return true;
  const on = (p2, q, r) => Math.min(p2.x, q.x) <= r.x && r.x <= Math.max(p2.x, q.x) && Math.min(p2.y, q.y) <= r.y && r.y <= Math.max(p2.y, q.y);
  return o1 === 0 && on(a, b, c) || o2 === 0 && on(a, b, d) || o3 === 0 && on(c, d, a) || o4 === 0 && on(c, d, b);
}
function boxes(ring) {
  const n = ring.length;
  const b = new Float64Array(4 * n);
  for (let i = 0; i < n; i += 1) {
    const p2 = ring[i];
    const q = ring[i + 1 === n ? 0 : i + 1];
    b[4 * i] = Math.min(p2.x, q.x);
    b[4 * i + 1] = Math.min(p2.y, q.y);
    b[4 * i + 2] = Math.max(p2.x, q.x);
    b[4 * i + 3] = Math.max(p2.y, q.y);
  }
  return b;
}
function isSimple(ring) {
  const n = ring.length;
  const b = boxes(ring);
  for (let i = 0; i < n; i += 1) {
    const a = ring[i];
    const a2 = ring[i + 1 === n ? 0 : i + 1];
    for (let j = i + 1; j < n; j += 1) {
      if (b[4 * j] > b[4 * i + 2] || b[4 * j + 2] < b[4 * i] || b[4 * j + 1] > b[4 * i + 3] || b[4 * j + 3] < b[4 * i + 1]) continue;
      const c = ring[j];
      const c2 = ring[j + 1 === n ? 0 : j + 1];
      const adjacent = j === i + 1 || i === 0 && j === n - 1;
      if (!adjacent) {
        if (meets(a, a2, c, c2)) return false;
        continue;
      }
      const mid = j === i + 1 ? a2 : a;
      const e1 = j === i + 1 ? a : a2;
      const e2 = j === i + 1 ? c2 : c;
      const o = (e1.x - mid.x) * (e2.y - mid.y) - (e1.y - mid.y) * (e2.x - mid.x);
      if (o === 0 && (e1.x - mid.x) * (e2.x - mid.x) + (e1.y - mid.y) * (e2.y - mid.y) > 0) return false;
    }
  }
  return true;
}
function meetsAny(a, others, skip) {
  const ba = boxes(a);
  for (const r of others) {
    const br = boxes(r);
    const m = r.length;
    for (let i = 0; i < a.length; i += 1) {
      if (skip?.(i) === true) continue;
      const p2 = a[i];
      const p22 = a[i + 1 === a.length ? 0 : i + 1];
      for (let j = 0; j < m; j += 1) {
        if (br[4 * j] > ba[4 * i + 2] || br[4 * j + 2] < ba[4 * i] || br[4 * j + 1] > ba[4 * i + 3] || br[4 * j + 3] < ba[4 * i + 1]) continue;
        if (meets(p2, p22, r[j], r[j + 1 === m ? 0 : j + 1])) return true;
      }
    }
  }
  return false;
}
function onRings(rings, q) {
  for (const r of rings) {
    const m = r.length;
    for (let j = 0; j < m; j += 1) {
      const a = r[j];
      const b = r[j + 1 === m ? 0 : j + 1];
      if (Math.min(a.x, b.x) - ON_CM > q.x || Math.max(a.x, b.x) + ON_CM < q.x || Math.min(a.y, b.y) - ON_CM > q.y || Math.max(a.y, b.y) + ON_CM < q.y) continue;
      if (segDist2(q, a, b) <= ON_CM * ON_CM) return true;
    }
  }
  return false;
}
var ON_CM = 2;
var SHRINK_CM = 5;
function clearOf(ring, earlier) {
  if (earlier.length === 0) return true;
  const n = ring.length;
  const on = ring.map((q) => onRings(earlier, q));
  for (let i = 0; i < n; i += 1) {
    const j = i + 1 === n ? 0 : i + 1;
    if (on[i] && on[j]) continue;
    let a = ring[i];
    let b = ring[j];
    const len = Math.sqrt((b.x - a.x) * (b.x - a.x) + (b.y - a.y) * (b.y - a.y));
    if (len <= 2 * SHRINK_CM) {
      if (on[i] || on[j]) continue;
    } else {
      const ux = quot((b.x - a.x) * SHRINK_CM, len);
      const uy = quot((b.y - a.y) * SHRINK_CM, len);
      if (on[i]) a = { x: a.x + ux, y: a.y + uy };
      if (on[j]) b = { x: b.x - ux, y: b.y - uy };
    }
    if (meetsAny([a, b], earlier, (k) => k === 1)) return false;
  }
  return true;
}
var RING_TOL_CM = 20;
var NEEDLE_COS = 0.8660254037844386;
var RING_CLEAR_CM = 60;
function barbAt(v, w, z) {
  const ax = v.x - w.x;
  const ay = v.y - w.y;
  const bx = z.x - w.x;
  const by = z.y - w.y;
  const dot = ax * bx + ay * by;
  return dot > 0 && 4 * dot * dot > (ax * ax + ay * ay) * (bx * bx + by * by) && segDist2(v, w, z) <= LATTICE.attractCm * LATTICE.attractCm;
}
function cleanRing(ring, fixed = () => false) {
  const n = ring.length;
  if (n < 4) return n === 3 ? ring.slice() : null;
  let far = 0;
  let farD = -1;
  for (let i = 1; i < n; i += 1) {
    const dx = ring[i].x - ring[0].x;
    const dy = ring[i].y - ring[0].y;
    if (dx * dx + dy * dy > farD) {
      farD = dx * dx + dy * dy;
      far = i;
    }
  }
  const keep = new Uint8Array(n);
  keep[0] = 1;
  keep[far] = 1;
  for (let i = 0; i < n; i += 1) if (fixed(ring[i])) keep[i] = 1;
  const tol2 = RING_TOL_CM * RING_TOL_CM;
  const stack = [
    [0, far],
    [far, n]
  ];
  while (stack.length > 0) {
    const [a, b] = stack.pop();
    if (b - a < 2) continue;
    const pa = ring[a];
    const pb = ring[b % n];
    let worst = -1;
    let worstD = tol2;
    for (let i = a + 1; i < b; i += 1) {
      const d = segDist2(ring[i], pa, pb);
      if (d > worstD) {
        worstD = d;
        worst = i;
      }
    }
    if (worst < 0) {
      for (let i = a + 1; i < b; i += 1) {
        if (keep[i] === 1) {
          stack.push([i, b], [a, i]);
          break;
        }
      }
      continue;
    }
    keep[worst] = 1;
    stack.push([worst, b], [a, worst]);
  }
  const out = [];
  const min2 = RING_CLEAR_CM * RING_CLEAR_CM / 4;
  for (let i = 0; i < n; i += 1) {
    if (keep[i] === 0) continue;
    const last = out[out.length - 1];
    if (last !== void 0 && !fixed(ring[i])) {
      const dx = ring[i].x - last.x;
      const dy = ring[i].y - last.y;
      if (dx * dx + dy * dy < min2) continue;
    }
    out.push(ring[i]);
  }
  for (let changed = true; changed && out.length > 3; ) {
    changed = false;
    for (let i = 0; i < out.length && out.length > 3; i += 1) {
      const v = out[i];
      if (fixed(v)) continue;
      const a = out[(i + out.length - 1) % out.length];
      const b = out[(i + 1) % out.length];
      const ax = a.x - v.x;
      const ay = a.y - v.y;
      const bx = b.x - v.x;
      const by = b.y - v.y;
      const dot = ax * bx + ay * by;
      if (dot > 0 && dot * dot > NEEDLE_COS * NEEDLE_COS * (ax * ax + ay * ay) * (bx * bx + by * by)) {
        out.splice(i, 1);
        changed = true;
        i -= 1;
      }
    }
    if (changed) continue;
    const at = out.findIndex((w, i) => {
      if (fixed(w)) return false;
      const a = out[(i + out.length - 1) % out.length];
      const b = out[(i + 1) % out.length];
      return barbAt(a, w, b) || barbAt(b, w, a);
    });
    if (at < 0) break;
    out.splice(at, 1);
    changed = true;
  }
  while (out.length > 3 && !fixed(out[out.length - 1])) {
    const dx = out[0].x - out[out.length - 1].x;
    const dy = out[0].y - out[out.length - 1].y;
    if (dx * dx + dy * dy >= min2) break;
    out.pop();
  }
  return out.length >= 3 && area2(out) !== 0 ? out : null;
}
function clearRing(ring) {
  const n = ring.length;
  const b = boxes(ring);
  const c2 = RING_CLEAR_CM * RING_CLEAR_CM;
  for (let v = 0; v < n; v += 1) {
    const q = ring[v];
    for (let s = 0; s < n; s += 1) {
      if (s === v || (s + 1) % n === v || s === (v + 1) % n || (s + 2) % n === v) continue;
      if (b[4 * s] - RING_CLEAR_CM > q.x || b[4 * s + 2] + RING_CLEAR_CM < q.x || b[4 * s + 1] - RING_CLEAR_CM > q.y || b[4 * s + 3] + RING_CLEAR_CM < q.y) continue;
      if (segDist2(q, ring[s], ring[(s + 1) % n]) < c2) return false;
    }
  }
  return true;
}
function ringsApart(a, b) {
  if (meetsAny(a, [b])) return false;
  const c2 = RING_CLEAR_CM * RING_CLEAR_CM;
  for (const [p2, q] of [
    [a, b],
    [b, a]
  ]) {
    const bq = boxes(q);
    const m = q.length;
    for (const v of p2) {
      for (let s = 0; s < m; s += 1) {
        if (bq[4 * s] - RING_CLEAR_CM > v.x || bq[4 * s + 2] + RING_CLEAR_CM < v.x || bq[4 * s + 1] - RING_CLEAR_CM > v.y || bq[4 * s + 3] + RING_CLEAR_CM < v.y) continue;
        if (segDist2(v, q[s], q[(s + 1) % m]) < c2) return false;
      }
    }
  }
  return true;
}

// ../../s9-wt/plat/packages/site/src/water/polygons.ts
var PART_DROPPED = `a part with no point ${String(SEED_DEPTH_CM)} cm inside, dropped: `;
function proveRings(rings, covered) {
  for (let i = 0; i < rings.length; i += 1) {
    if (!isSimple(rings[i])) return "not simple";
    if (!clearRing(rings[i])) return "near-touch";
    for (let j = i + 1; j < rings.length; j += 1) if (!ringsApart(rings[i], rings[j])) return "rings meet";
    if (!clearOf(rings[i], covered)) return "meets an earlier body";
  }
  return null;
}
var FIXED_BAND_CM = 2;
function fixedVertices(reach, covered, cuts = []) {
  return (q) => onRing(reach, q) || cuts.some((c) => Math.abs(c.x - q.x) <= FIXED_BAND_CM && Math.abs(c.y - q.y) <= FIXED_BAND_CM) || covered.length > 0 && ringsDist2(covered, q) <= FIXED_BAND_CM * FIXED_BAND_CM;
}
function provedRings(rings, reach, covered) {
  const fixed = fixedVertices(reach, covered);
  const out = [];
  for (const r of rings) {
    const c = cleanRing(r, fixed);
    if (c === null || area2(r) < 0 && Math.abs(area2(c)) < 2 * SLIVER_AREA_CM2) continue;
    out.push(c);
  }
  const cause = proveRings(out, covered);
  return cause === null ? out : `not clear (${cause})`;
}
var OVERLAY_REACH_CM = 37;
function withoutRepeats(ring) {
  const out = ring.filter((q, i) => i === 0 || q.x !== ring[i - 1].x || q.y !== ring[i - 1].y);
  while (out.length > 1 && out[0].x === out[out.length - 1].x && out[0].y === out[out.length - 1].y) out.pop();
  return out;
}
function mendStep(rings, reach, covered) {
  const fixed = fixedVertices(reach, covered);
  const out = [];
  const how = /* @__PURE__ */ new Set();
  for (const r of rings) {
    const c = cleanRing(r, fixed);
    if (c === null || area2(r) < 0 && Math.abs(area2(c)) < 2 * SLIVER_AREA_CM2) continue;
    const welded = weldRing(c, covered, reach);
    const w = covered.length === 0 ? c : dropFolds(welded, reach);
    if (welded !== c) how.add("its banks drawn onto the shore they lie beside");
    else if (w.length < c.length) how.add("a fold along the shore dropped");
    const j = dropJogs(w, fixed);
    if (j.length < w.length) how.add("a jog of the bank dropped");
    out.push(j);
  }
  return { rings: out, how: [...how], left: proveRings(out, covered) ?? (throughWater(out, covered) ? "through an earlier body" : null) };
}
function weldRing(ring, covered, reach) {
  let any = false;
  const out = ring.map((q) => {
    if (onRing(reach, q)) return q;
    let best = null;
    let bestD = Infinity;
    for (const r of covered) {
      for (let i = 0; i < r.length; i += 1) {
        const f = footOn(q, r[i], r[i + 1 === r.length ? 0 : i + 1]);
        const d = (f.x - q.x) * (f.x - q.x) + (f.y - q.y) * (f.y - q.y);
        if (d < bestD) {
          bestD = d;
          best = f;
        }
      }
    }
    if (best === null || bestD <= FIXED_BAND_CM * FIXED_BAND_CM || bestD > OVERLAY_REACH_CM * OVERLAY_REACH_CM) return q;
    any = true;
    return lp(best);
  });
  if (!any) return ring;
  const kept = withoutRepeats(out);
  return kept.length >= 3 ? kept : ring;
}
function dropFolds(ring, reach) {
  globalThis.__folds = (globalThis.__folds ?? 0) + 1;
  const out = ring.slice();
  for (let i = 0; i < out.length && out.length > 3; i += 1) {
    const v = out[i];
    if (onRing(reach, v)) continue;
    const a = out[(i + out.length - 1) % out.length];
    const b = out[(i + 1) % out.length];
    const ax = a.x - v.x;
    const ay = a.y - v.y;
    const bx = b.x - v.x;
    const by = b.y - v.y;
    const dot = ax * bx + ay * by;
    const a2 = ax * ax + ay * ay;
    const b2 = bx * bx + by * by;
    if (dot <= 0 || dot * dot <= NEEDLE_COS * NEEDLE_COS * a2 * b2) continue;
    if ((a2 <= b2 ? segDist2(a, v, b) : segDist2(b, v, a)) > OVERLAY_REACH_CM * OVERLAY_REACH_CM) continue;
    out.splice(i, 1);
    i = -1;
  }
  return out;
}
function dropJogs(ring, fixed) {
  const out = ring.slice();
  const c2 = RING_CLEAR_CM * RING_CLEAR_CM;
  for (let changed = true; changed; ) {
    changed = false;
    for (let i = 0; i < out.length && out.length > 4; i += 1) {
      const n = out.length;
      const m = out[i];
      const a = out[(i + n - 1) % n];
      const b = out[(i + 1) % n];
      if (segDist2(a, b, out[(i + 2) % n]) >= c2 && segDist2(b, out[(i + n - 2) % n], a) >= c2) continue;
      if (segDist2(m, a, b) > c2 || fixed(m)) continue;
      out.splice(i, 1);
      i -= 1;
      changed = true;
    }
  }
  return out;
}
function throughWater(rings, covered) {
  const on = (q) => ringsDist2(covered, q) <= FIXED_BAND_CM * FIXED_BAND_CM;
  return rings.some(
    (r) => r.some((a, i) => {
      const b = r[i + 1 === r.length ? 0 : i + 1];
      const m = { x: (a.x + b.x) * 0.5, y: (a.y + b.y) * 0.5 };
      return insideRings(covered, m) && ringsDist2(covered, m) > OVERLAY_REACH_CM * OVERLAY_REACH_CM && on(a) && on(b);
    })
  );
}

// fold.mts
var R = { x: 8e4, y: 8e4 };
var p = (a) => a.map(([x, y]) => ({ x, y }));
var cov = [p([[-4e4, -2e3], [4e4, -2e3], [4e4, 0], [-4e4, 0]]), p([[-4e4, 4e3], [4e4, 4e3], [4e4, 6e3], [-4e4, 6e3]])];
for (const deg of [20, 25, 29, 31, 40]) {
  const dx = Math.round(4e3 / Math.tan(deg * Math.PI / 180));
  const w = Math.round(1e3 / Math.sin(deg * Math.PI / 180));
  const r = p([[0, 0], [w, 0], [w + dx, 4e3], [dx, 4e3]]);
  const m = mendStep([r], R, cov);
  const pr = provedRings([r], R, cov);
  console.log(deg, "area", area2(r) / 2e4, "mended", m.rings.map((q) => area2(q) / 2e4), m.how, m.left, "proved without the mend:", typeof pr === "string" ? pr : "yes");
}
