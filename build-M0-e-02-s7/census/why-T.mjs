import{createRequire as __cr}from'node:module';const require=__cr(import.meta.url);

// packages/kernel/src/num/result.ts
function ok(value, warnings = []) {
  return { ok: true, value, warnings };
}
function err(code, detail, partial) {
  return partial === void 0 ? { ok: false, code, detail } : { ok: false, code, detail, partial };
}
function degenerate(detail, partial) {
  return err("E_DEGENERATE", detail, partial);
}

// packages/kernel/src/num/ratio.ts
var RATIO_FLOOR = Object.freeze({ length: 1, area: 1, angle: 1, count: 1 });
function ratio(num, den, kind) {
  if (!(Math.abs(den) >= RATIO_FLOOR[kind])) return degenerate("ratio");
  return ok(num / den);
}

// packages/site/src/hydro/course.ts
function lengthQuotient(num, den) {
  const r = ratio(num, den, "length");
  if (!r.ok) throw new RangeError(`course: a length of ${String(den)} cm`);
  return r.value;
}
function arcLengths(points) {
  const out = new Float64Array(points.length);
  for (let i = 1; i < points.length; i += 1) {
    const dx = points[i].x - points[i - 1].x;
    const dy = points[i].y - points[i - 1].y;
    out[i] = out[i - 1] + Math.sqrt(dx * dx + dy * dy);
  }
  return out;
}
function pointAtArc(points, arcs, s) {
  const n = points.length;
  if (s <= 0 || n === 1) return { x: points[0].x, y: points[0].y };
  if (s >= arcs[n - 1]) return { x: points[n - 1].x, y: points[n - 1].y };
  let i = 1;
  while (i < n - 1 && arcs[i] < s) i += 1;
  const a = points[i - 1];
  const b = points[i];
  const len = arcs[i] - arcs[i - 1];
  const t = len >= 1 ? lengthQuotient(s - arcs[i - 1], len) : 0;
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}
function segParam(p, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len2 = dx * dx + dy * dy;
  let t = 0;
  if (len2 >= 1) {
    const r = ratio((p.x - a.x) * dx + (p.y - a.y) * dy, len2, "area");
    t = r.ok ? r.value : 0;
    if (t < 0) t = 0;
    if (t > 1) t = 1;
  }
  return t;
}
function pointSegDist2(p, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const t = segParam(p, a, b);
  const x = a.x + dx * t - p.x;
  const y = a.y + dy * t - p.y;
  return x * x + y * y;
}
function cross(ax, ay, bx, by) {
  return ax * by - ay * bx;
}
function segmentsCross(a, b, c, d) {
  const d1 = cross(b.x - a.x, b.y - a.y, c.x - a.x, c.y - a.y);
  const d2 = cross(b.x - a.x, b.y - a.y, d.x - a.x, d.y - a.y);
  const d3 = cross(d.x - c.x, d.y - c.y, a.x - c.x, a.y - c.y);
  const d4 = cross(d.x - c.x, d.y - c.y, b.x - c.x, b.y - c.y);
  return (d1 > 0 && d2 < 0 || d1 < 0 && d2 > 0) && (d3 > 0 && d4 < 0 || d3 < 0 && d4 > 0);
}
function segSegDist2(a, b, c, d) {
  if (segmentsCross(a, b, c, d)) return 0;
  return Math.min(pointSegDist2(a, c, d), pointSegDist2(b, c, d), pointSegDist2(c, a, b), pointSegDist2(d, a, b));
}
function firstSelfTouch(points, clearanceCm) {
  const arcs = arcLengths(points);
  const c2 = clearanceCm * clearanceCm;
  const gap = 2 * clearanceCm;
  const segs = points.length - 1;
  if (segs < 3) return null;
  let longest = 0;
  let minX = Infinity;
  let minY = Infinity;
  for (let s = 0; s < segs; s += 1) {
    const len = arcs[s + 1] - arcs[s];
    if (len > longest) longest = len;
    const mx = (points[s].x + points[s + 1].x) * 0.5;
    const my = (points[s].y + points[s + 1].y) * 0.5;
    if (mx < minX) minX = mx;
    if (my < minY) minY = my;
  }
  const side = Math.max(1, longest + clearanceCm);
  const keyOf = (s) => ({
    bx: Math.floor(lengthQuotient((points[s].x + points[s + 1].x) * 0.5 - minX, side)),
    by: Math.floor(lengthQuotient((points[s].y + points[s + 1].y) * 0.5 - minY, side))
  });
  const buckets = /* @__PURE__ */ new Map();
  const STRIDE = 1 << 20;
  const put = (s) => {
    const { bx, by } = keyOf(s);
    const key = bx * STRIDE + by;
    const list = buckets.get(key);
    if (list === void 0) buckets.set(key, [s]);
    else list.push(s);
  };
  for (let j = 1; j < segs; j += 1) {
    if (j >= 2) put(j - 2);
    const { bx, by } = keyOf(j);
    let best = -1;
    for (let dx = -1; dx <= 1; dx += 1) {
      for (let dy = -1; dy <= 1; dy += 1) {
        const list = buckets.get((bx + dx) * STRIDE + by + dy);
        if (list === void 0) continue;
        for (const i of list) {
          if (best >= 0 && i >= best) continue;
          if (arcs[j] - arcs[i + 1] <= gap) continue;
          if (segSegDist2(points[i], points[i + 1], points[j], points[j + 1]) < c2) best = i;
        }
      }
    }
    if (best >= 0) return { i: best, j };
  }
  return null;
}

// packages/site/src/hydro/params.ts
var BANK_ARM_CM = 3e3;
var BANK_POINT_COS = 0;
var BANK_EASED_COS = 0.17;
var BANK_CLEAR_COS = 0.05;
var EASE_STEP_CM = 500;
var EASE_SPANS = Object.freeze([3, 5, 8, 12]);
var EASE_ROUNDS = Object.freeze([4, 8, 16, 32, 64, 128, 256, 512, 1024]);
var EASE_PLACES = 64;
var LOOSE_SCALES = Object.freeze([1, 0.5, 0.25]);

// packages/site/src/hydro/ease.ts
var SAME_PLACE2 = 5e3 * 5e3;
var COVER_SLACK_CM = 50;
function sampled(course, arcs, widths, from, to) {
  const out = { p: [], half: [], arc: [] };
  let i = 0;
  for (let s = from; s <= to; s += EASE_STEP_CM) {
    while (i < arcs.length - 2 && arcs[i + 1] < s) i += 1;
    const len = arcs[i + 1] - arcs[i];
    const t = len >= 1 ? Math.min(1, Math.max(0, lengthQuotient(s - arcs[i], len))) : 0;
    out.p.push({ x: course[i].x + (course[i + 1].x - course[i].x) * t, y: course[i].y + (course[i + 1].y - course[i].y) * t });
    out.half.push((widths[i] + (widths[i + 1] - widths[i]) * t) * 0.5);
    out.arc.push(s);
  }
  return out;
}
function bankOf(p, half, side) {
  const q = [];
  const at = [];
  const n = p.length;
  for (let i = 1; i + 1 < n; i += 1) {
    const dx = p[i + 1].x - p[i - 1].x;
    const dy = p[i + 1].y - p[i - 1].y;
    const len = Math.sqrt(dx * dx + dy * dy);
    if (len < 1) continue;
    const m = { x: p[i].x - lengthQuotient(dy * side * half[i], len), y: p[i].y + lengthQuotient(dx * side * half[i], len) };
    const reach = Math.ceil(lengthQuotient(4 * half[i], EASE_STEP_CM)) + 4;
    let covered = false;
    for (let k = Math.max(0, i - reach); k + 1 < n && k <= i + reach && !covered; k += 1) {
      const c = Math.min(half[k], half[k + 1]) - COVER_SLACK_CM;
      covered = pointSegDist2(m, p[k], p[k + 1]) < c * c;
    }
    if (covered) continue;
    q.push(m);
    at.push(i);
  }
  return { q, at };
}
function sharpest(bank, from, to, bar) {
  const { q, at } = bank;
  if (q.length < 3) return null;
  const arcs = arcLengths(q);
  const total = arcs[arcs.length - 1];
  let best = null;
  for (let i = 1; i + 1 < q.length; i += 1) {
    if (at[i] < from || at[i] > to || arcs[i] < BANK_ARM_CM || total - arcs[i] < BANK_ARM_CM) continue;
    const places = at[i + 1] - at[i] > 1 ? [arcs[i], (arcs[i] + arcs[i + 1]) * 0.5] : [arcs[i]];
    for (const s of places) {
      const v = pointAtArc(q, arcs, s);
      const a = pointAtArc(q, arcs, s - BANK_ARM_CM);
      const b = pointAtArc(q, arcs, s + BANK_ARM_CM);
      const ux = v.x - a.x;
      const uy = v.y - a.y;
      const wx = b.x - v.x;
      const wy = b.y - v.y;
      const l = Math.sqrt((ux * ux + uy * uy) * (wx * wx + wy * wy));
      const cos = l < 1 ? 1 : lengthQuotient(ux * wx + uy * wy, l);
      if (cos < bar && (best === null || cos < best.cos)) best = { at: at[i], cos };
    }
  }
  return best;
}
function bankPoints(course, widths, sees, bar = BANK_POINT_COS, from = 0, to = Infinity) {
  if (course.length < 3) return [];
  const arcs = arcLengths(course);
  const { p, half, arc } = sampled(course, arcs, widths, Math.max(0, from), Math.min(arcs[arcs.length - 1], to));
  const n = p.length;
  const found = [];
  let i = 0;
  while (i < n) {
    const arm = Math.max(2, Math.round(lengthQuotient(half[i] + BANK_ARM_CM, EASE_STEP_CM)));
    const a = p[Math.max(0, i - arm)];
    const b = p[Math.min(n - 1, i + arm)];
    const ux = p[i].x - a.x;
    const uy = p[i].y - a.y;
    const wx = b.x - p[i].x;
    const wy = b.y - p[i].y;
    const dot = ux * wx + uy * wy;
    const slight = dot > 0 && dot * dot > 0.5 * (ux * ux + uy * uy) * (wx * wx + wy * wy);
    if (slight || !sees(p[i])) {
      i += 1;
      continue;
    }
    const lo = Math.max(0, i - 5 * arm);
    const hi = Math.min(n, i + 6 * arm);
    let hit = null;
    for (const side of [1, -1]) {
      const x = sharpest(bankOf(p.slice(lo, hi), half.slice(lo, hi), side), i - lo - 1, i - lo + arm, bar);
      if (x !== null && (hit === null || x.cos < hit.cos)) hit = x;
    }
    if (hit !== null) found.push({ arc: arc[lo + hit.at], cos: hit.cos });
    i += arm;
  }
  return found;
}
function spliced(course, widths, arcs, a, b, p, half) {
  const out = { course: [], widths: [] };
  const put = (q, width) => {
    const x = Math.round(q.x);
    const y = Math.round(q.y);
    const last = out.course[out.course.length - 1];
    if (last !== void 0 && last.x === x && last.y === y) return;
    out.course.push({ x: x === 0 ? 0 : x, y: y === 0 ? 0 : y });
    out.widths.push(width);
  };
  course.forEach((q, k) => {
    if (arcs[k] < a) put(q, widths[k]);
  });
  p.forEach((q, k) => {
    put(q, Math.round(2 * half[k]));
  });
  course.forEach((q, k) => {
    if (arcs[k] > b) put(q, widths[k]);
  });
  return out;
}
function easedAt(course, widths, arcs, place, sees, fits) {
  const total = arcs[arcs.length - 1];
  const half = sampled(course, arcs, widths, place, place).half[0];
  for (const bar of [BANK_EASED_COS, BANK_CLEAR_COS]) {
    for (const arms of EASE_SPANS) {
      const span = 2 * half + arms * BANK_ARM_CM;
      const cut = sampled(course, arcs, widths, Math.max(EASE_STEP_CM, place - span), Math.min(total - EASE_STEP_CM, place + span));
      const m = cut.p.length;
      if (m < 5) break;
      const a = cut.arc[0];
      const b = cut.arc[m - 1];
      const give = cut.p.map((_, k) => {
        const t = Math.min(1, lengthQuotient(Math.min(k, m - 1 - k) * EASE_STEP_CM, 0.5 * span));
        return 0.5 * t * t * t * (3 - 2 * t);
      });
      let p = cut.p;
      let rounds = 0;
      for (const upTo of EASE_ROUNDS) {
        for (; rounds < upTo; rounds += 1) {
          const q = p;
          p = q.map((v, k) => k === 0 || k === m - 1 ? v : { x: v.x + ((q[k - 1].x + q[k + 1].x) * 0.5 - v.x) * give[k], y: v.y + ((q[k - 1].y + q[k + 1].y) * 0.5 - v.y) * give[k] });
        }
        const next = spliced(course, widths, arcs, a, b, p, cut.half);
        const length = arcLengths(next.course)[next.course.length - 1];
        const end = b + half + length - total;
        const about = 6 * (half + BANK_ARM_CM);
        if (bankPoints(next.course, next.widths, sees, bar, a - about, end + about).some((q) => q.arc > a - half && q.arc < end)) continue;
        if (fits(next.course)) return next;
        break;
      }
    }
  }
  return null;
}
function easeBends(course, widths, sees, fits) {
  const out = { course, widths, eased: 0, left: 0 };
  const left = [];
  for (let tried = 0; tried < EASE_PLACES; tried += 1) {
    const arcs = arcLengths(out.course);
    const place = bankPoints(out.course, out.widths, sees).find((q) => {
      const at = pointAtArc(out.course, arcs, q.arc);
      return !left.some((l) => (l.x - at.x) * (l.x - at.x) + (l.y - at.y) * (l.y - at.y) < SAME_PLACE2);
    });
    if (place === void 0) break;
    const next = easedAt(out.course, out.widths, arcs, place.arc, sees, fits);
    if (next === null) {
      left.push(pointAtArc(out.course, arcs, place.arc));
      continue;
    }
    out.course = next.course;
    out.widths = next.widths;
    out.eased += 1;
  }
  out.left = left.length;
  return out;
}

// ../../maps-scratch/waves/build-M0-e-02-s7/census/why-T.mts
import { readFileSync } from "node:fs";
var [id, which] = process.argv.slice(2);
for (const t of ["B", "T"]) for (const p of [0, 1]) for (const l of readFileSync(`c400-${t}-${p}.jsonl`, "utf8").split("\n")) if (l.includes(`"id":"${id}"`)) {
  const d = JSON.parse(l);
  const c = d.course[0].map(([x, y]) => ({ x, y }));
  const w = d.widths[0];
  const h = d.frame[0];
  const sees = (q) => Math.abs(q.x) <= h && Math.abs(q.y) <= h;
  console.log(t, "attempt", d.rivers[0].attempt, "cut", d.rivers[0].maxCarveCm, "points", bankPoints(c, w, sees).map((q) => [Math.round(q.arc / 100), q.cos.toFixed(2)]).join(" "), "below 0.1", bankPoints(c, w, sees, 0.1).map((q) => [Math.round(q.arc / 100), q.cos.toFixed(3)]).join(" "));
  const e = easeBends(c, w, sees, (k) => firstSelfTouch(k, 1500) === null);
  console.log("   easing with the touch alone", e.eased, e.left);
  const f = easeBends(c, w, sees, () => true);
  console.log("   with nothing", f.eased, f.left);
}
