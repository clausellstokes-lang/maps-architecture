import{createRequire as __cr}from'node:module';const require=__cr(import.meta.url);

// ../../s9-wt/plat/packages/site/src/hydro/params.ts
var ESTUARY_LENGTH_M = 400;

// ../../s9-wt/plat/packages/site/src/water/params.ts
var SLIVER_AREA_CM2 = 4e4;
var SEED_DEPTH_CM = 100;
var ESTUARY_SPLIT_M = ESTUARY_LENGTH_M;

// ../../s9-wt/plat/packages/kernel/src/num/lattice.ts
var LATTICE = Object.freeze({
  unitCm: 1,
  minEdgeCm: 25,
  attractCm: 26,
  minFaceAngleCdeg: 500,
  rangeCm: 8388608
});
function roundHalfAway(v) {
  return (v < 0 ? -Math.round(-v) : Math.round(v)) + 0;
}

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

// ../../s9-wt/plat/packages/kernel/src/num/snap.ts
function snap(x, y2) {
  const sx = roundHalfAway(x);
  if (!(Math.abs(sx) < 8388608)) return err("E_OUT_OF_RANGE", "x");
  const sy = roundHalfAway(y2);
  if (!(Math.abs(sy) < 8388608)) return err("E_OUT_OF_RANGE", "y");
  return ok({ x: sx, y: sy });
}

// ../../s9-wt/plat/packages/kernel/src/num/predicates.ts
var FLUSH = 4503599627370496;
function orient2d(ax, ay, bx, by, cx, cy) {
  return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax) + 0;
}
function minCorner(ring) {
  let minX = ring[0].x;
  let minY = ring[0].y;
  for (let i = 1; i < ring.length; i += 1) {
    if (ring[i].x < minX) minX = ring[i].x;
    if (ring[i].y < minY) minY = ring[i].y;
  }
  return [minX, minY];
}
function area2(ring) {
  const n = ring.length;
  if (n < 3) return 0;
  const [minX, minY] = minCorner(ring);
  let px = ring[n - 1].x - minX;
  let py = ring[n - 1].y - minY;
  let s = 0;
  let acc = 0n;
  let flushed = false;
  for (let i = 0; i < n; i += 1) {
    const qx = ring[i].x - minX;
    const qy = ring[i].y - minY;
    s += px * qy - qx * py;
    if (s >= FLUSH || s <= -FLUSH) {
      acc += BigInt(s);
      s = 0;
      flushed = true;
    }
    px = qx;
    py = qy;
  }
  return flushed ? Number(acc + BigInt(s)) + 0 : s + 0;
}

// ../../s9-wt/plat/packages/kernel/src/dmath/words.ts
var F64 = new Float64Array(1);
var I32 = new Int32Array(F64.buffer);
var U32 = new Uint32Array(F64.buffer);
F64[0] = 1;
var HI = I32[1] === 1072693248 ? 1 : 0;
var LO = 1 - HI;
function hi(x) {
  F64[0] = x;
  return I32[HI];
}
function lo(x) {
  F64[0] = x;
  return U32[LO];
}
function fromWords(h, l) {
  I32[HI] = h;
  I32[LO] = l;
  return F64[0];
}
function withHi(x, h) {
  F64[0] = x;
  I32[HI] = h;
  return F64[0];
}
function withLo(x, l) {
  F64[0] = x;
  I32[LO] = l;
  return F64[0];
}

// ../../s9-wt/plat/packages/kernel/src/dmath/atan.ts
var atanhi = [
  0.4636476090008061,
  /* atan(0.5)hi 0x3FDDAC67, 0x0561BB4F */
  0.7853981633974483,
  /* atan(1.0)hi 0x3FE921FB, 0x54442D18 */
  0.982793723247329,
  /* atan(1.5)hi 0x3FEF730B, 0xD281F69B */
  1.5707963267948966
  /* atan(inf)hi 0x3FF921FB, 0x54442D18 */
];
var atanlo = [
  22698777452961687e-33,
  /* atan(0.5)lo 0x3C7A2B7F, 0x222F65E2 */
  3061616997868383e-32,
  /* atan(1.0)lo 0x3C81A626, 0x33145C07 */
  13903311031230998e-33,
  /* atan(1.5)lo 0x3C700788, 0x7AF0CBBD */
  6123233995736766e-32
  /* atan(inf)lo 0x3C91A626, 0x33145C07 */
];
var aT = [
  0.3333333333333293,
  /* 0x3FD55555, 0x5555550D */
  -0.19999999999876483,
  /* 0xBFC99999, 0x9998EBC4 */
  0.14285714272503466,
  /* 0x3FC24924, 0x920083FF */
  -0.11111110405462356,
  /* 0xBFBC71C6, 0xFE231671 */
  0.09090887133436507,
  /* 0x3FB745CD, 0xC54C206E */
  -0.0769187620504483,
  /* 0xBFB3B0F2, 0xAF749A6D */
  0.06661073137387531,
  /* 0x3FB10D66, 0xA0D03D51 */
  -0.058335701337905735,
  /* 0xBFADDE2D, 0x52DEFD9A */
  0.049768779946159324,
  /* 0x3FA97B4B, 0x24760DEB */
  -0.036531572744216916,
  /* 0xBFA2B444, 0x2C6A6C2F */
  0.016285820115365782
  /* 0x3F90AD3A, 0xE322DA11 */
];
var one = 1;
var huge = 1e300;
var tiny = 1e-300;
var zero = 0;
var pi_o_4 = 0.7853981633974483;
var pi_o_2 = 1.5707963267948966;
var pi = 3.141592653589793;
var pi_lo = 12246467991473532e-32;
function atan(x) {
  let id;
  const hx = hi(x);
  const ix = hx & 2147483647;
  if (ix >= 1141899264) {
    if (ix > 2146435072 || ix === 2146435072 && lo(x) !== 0) return x + x;
    if (hx > 0) return atanhi[3] + atanlo[3];
    else return -atanhi[3] - atanlo[3];
  }
  if (ix < 1071382528) {
    if (ix < 1042284544) {
      if (huge + x > one) return x;
    }
    id = -1;
  } else {
    x = Math.abs(x);
    if (ix < 1072889856) {
      if (ix < 1072037888) {
        id = 0;
        x = (2 * x - one) / (2 + x);
      } else {
        id = 1;
        x = (x - one) / (x + one);
      }
    } else {
      if (ix < 1073971200) {
        id = 2;
        x = (x - 1.5) / (one + 1.5 * x);
      } else {
        id = 3;
        x = -1 / x;
      }
    }
  }
  let z = x * x;
  const w = z * z;
  const s1 = z * (aT[0] + w * (aT[2] + w * (aT[4] + w * (aT[6] + w * (aT[8] + w * aT[10])))));
  const s2 = w * (aT[1] + w * (aT[3] + w * (aT[5] + w * (aT[7] + w * aT[9]))));
  if (id < 0) return x - x * (s1 + s2);
  z = atanhi[id] - (x * (s1 + s2) - atanlo[id] - x);
  return hx < 0 ? -z : z;
}
function atan2(y2, x) {
  let z;
  const hx = hi(x);
  const ix = hx & 2147483647;
  const lx = lo(x);
  const hy = hi(y2);
  const iy = hy & 2147483647;
  const ly = lo(y2);
  if ((ix | (lx | -lx) >>> 31) > 2146435072 || (iy | (ly | -ly) >>> 31) > 2146435072) {
    return x + y2;
  }
  if ((hx - 1072693248 | lx) === 0) return atan(y2);
  const m = hy >> 31 & 1 | hx >> 30 & 2;
  if ((iy | ly) === 0) {
    switch (m) {
      case 0:
      case 1:
        return y2;
      /* atan(+-0,+anything)=+-0 */
      case 2:
        return pi + tiny;
      /* atan(+0,-anything) = pi */
      case 3:
        return -pi - tiny;
    }
  }
  if ((ix | lx) === 0) return hy < 0 ? -pi_o_2 - tiny : pi_o_2 + tiny;
  if (ix === 2146435072) {
    if (iy === 2146435072) {
      switch (m) {
        case 0:
          return pi_o_4 + tiny;
        /* atan(+INF,+INF) */
        case 1:
          return -pi_o_4 - tiny;
        /* atan(-INF,+INF) */
        case 2:
          return 3 * pi_o_4 + tiny;
        /*atan(+INF,-INF)*/
        case 3:
          return -3 * pi_o_4 - tiny;
      }
    } else {
      switch (m) {
        case 0:
          return zero;
        /* atan(+...,+INF) */
        case 1:
          return -zero;
        /* atan(-...,+INF) */
        case 2:
          return pi + tiny;
        /* atan(+...,-INF) */
        case 3:
          return -pi - tiny;
      }
    }
  }
  if (iy === 2146435072) return hy < 0 ? -pi_o_2 - tiny : pi_o_2 + tiny;
  const k = iy - ix >> 20;
  if (k > 60) z = pi_o_2 + 0.5 * pi_lo;
  else if (hx < 0 && k < -60) z = 0;
  else z = atan(Math.abs(y2 / x));
  switch (m) {
    case 0:
      return z;
    /* atan(+,+) */
    case 1:
      return withHi(z, hi(z) ^ 2147483648);
    /* atan(-,+) */
    case 2:
      return pi - (z - pi_lo);
    /* atan(+,-) */
    default:
      return z - pi_lo - pi;
  }
}

// ../../s9-wt/plat/packages/kernel/src/dmath/exp.ts
var one2 = 1;
var halF = [0.5, -0.5];
var huge2 = 1e300;
var twom1000 = 9332636185032189e-317;
var o_threshold = 709.782712893384;
var u_threshold = -745.1332191019411;
var ln2HI = [
  0.6931471803691238,
  -0.6931471803691238
  /* 0xbfe62e42, 0xfee00000 */
];
var ln2LO = [
  19082149292705877e-26,
  -19082149292705877e-26
  /* 0xbdea39ef, 0x35793c76 */
];
var invln2 = 1.4426950408889634;
var P1 = 0.16666666666666602;
var P2 = -0.0027777777777015593;
var P3 = 6613756321437934e-20;
var P4 = -16533902205465252e-22;
var P5 = 41381367970572385e-24;
function exp(x) {
  let y2;
  let hi_ = 0;
  let lo_ = 0;
  let t;
  let k = 0;
  let hx = hi(x) >>> 0;
  const xsb = hx >>> 31 & 1;
  hx &= 2147483647;
  if (hx >= 1082535490) {
    if (hx >= 2146435072) {
      if ((hx & 1048575 | lo(x)) !== 0) return x + x;
      else return xsb === 0 ? x : 0;
    }
    if (x > o_threshold) return huge2 * huge2;
    if (x < u_threshold) return twom1000 * twom1000;
  }
  if (hx > 1071001154) {
    if (hx < 1072734898) {
      hi_ = x - ln2HI[xsb];
      lo_ = ln2LO[xsb];
      k = 1 - xsb - xsb;
    } else {
      k = invln2 * x + halF[xsb] | 0;
      t = k;
      hi_ = x - t * ln2HI[0];
      lo_ = t * ln2LO[0];
    }
    x = hi_ - lo_;
  } else if (hx < 1043333120) {
    if (huge2 + x > one2) return one2 + x;
  } else k = 0;
  t = x * x;
  const c2 = x - t * (P1 + t * (P2 + t * (P3 + t * (P4 + t * P5))));
  if (k === 0) return one2 - (x * c2 / (c2 - 2) - x);
  else y2 = one2 - (lo_ - x * c2 / (2 - c2) - hi_);
  if (k >= -1021) {
    return withHi(y2, hi(y2) + (k << 20) | 0);
  } else {
    y2 = withHi(y2, hi(y2) + (k + 1e3 << 20) | 0);
    return y2 * twom1000;
  }
}

// ../../s9-wt/plat/packages/kernel/src/dmath/log.ts
var ln2_hi = 0.6931471803691238;
var ln2_lo = 19082149292705877e-26;
var two54 = 18014398509481984;
var Lg1 = 0.6666666666666735;
var Lg2 = 0.3999999999940942;
var Lg3 = 0.2857142874366239;
var Lg4 = 0.22222198432149784;
var Lg5 = 0.1818357216161805;
var Lg6 = 0.15313837699209373;
var Lg7 = 0.14798198605116586;
var zero2 = 0;
function log(x) {
  let hfsq;
  let R2;
  let dk;
  let k;
  let i;
  let hx = hi(x);
  const lx = lo(x);
  k = 0;
  if (hx < 1048576) {
    if ((hx & 2147483647 | lx) === 0) return -two54 / zero2;
    if (hx < 0) return (x - x) / zero2;
    k -= 54;
    x *= two54;
    hx = hi(x);
  }
  if (hx >= 2146435072) return x + x;
  k += (hx >> 20) - 1023;
  hx &= 1048575;
  i = hx + 614244 & 1048576;
  x = withHi(x, hx | i ^ 1072693248);
  k += i >> 20;
  const f2 = x - 1;
  if ((1048575 & 2 + hx) < 3) {
    if (f2 === zero2) {
      if (k === 0) return zero2;
      dk = k;
      return dk * ln2_hi + dk * ln2_lo;
    }
    R2 = f2 * f2 * (0.5 - 0.3333333333333333 * f2);
    if (k === 0) return f2 - R2;
    dk = k;
    return dk * ln2_hi - (R2 - dk * ln2_lo - f2);
  }
  const s = f2 / (2 + f2);
  dk = k;
  const z = s * s;
  i = hx - 398458;
  const w = z * z;
  const j = 440401 - hx;
  const t1 = w * (Lg2 + w * (Lg4 + w * Lg6));
  const t2 = z * (Lg1 + w * (Lg3 + w * (Lg5 + w * Lg7)));
  i |= j;
  R2 = t2 + t1;
  if (i > 0) {
    hfsq = 0.5 * f2 * f2;
    if (k === 0) return f2 - (hfsq - s * (hfsq + R2));
    return dk * ln2_hi - (hfsq - (s * (hfsq + R2) + dk * ln2_lo) - f2);
  }
  if (k === 0) return f2 - s * (f2 - R2);
  return dk * ln2_hi - (s * (f2 - R2) - dk * ln2_lo - f2);
}

// ../../s9-wt/plat/packages/kernel/src/dmath/scalbn.ts
var two542 = 18014398509481984;
var twom54 = 5551115123125783e-32;
var huge3 = 1e300;
var tiny2 = 1e-300;
function copysign(x, y2) {
  return withHi(x, hi(x) & 2147483647 | hi(y2) & 2147483648);
}
function scalbn(x, n) {
  let hx = hi(x);
  const lx = lo(x) | 0;
  let k = (hx & 2146435072) >> 20;
  if (k === 0) {
    if ((lx | hx & 2147483647) === 0) return x;
    x *= two542;
    hx = hi(x);
    k = ((hx & 2146435072) >> 20) - 54;
    if (n < -5e4) return tiny2 * x;
  }
  if (k === 2047) return x + x;
  k = k + n;
  if (k > 2046) return huge3 * copysign(huge3, x);
  if (k > 0) return withHi(x, hx & 2148532223 | k << 20);
  if (k <= -54) {
    if (n > 5e4) return huge3 * copysign(huge3, x);
    return tiny2 * copysign(tiny2, x);
  }
  k += 54;
  x = withHi(x, hx & 2148532223 | k << 20);
  return x * twom54;
}

// ../../s9-wt/plat/packages/kernel/src/dmath/pow.ts
var bp = [1, 1.5];
var dp_h = [0, 0.5849624872207642];
var dp_l = [0, 1350039202129749e-23];
var zero3 = 0;
var one3 = 1;
var two = 2;
var two53 = 9007199254740992;
var huge4 = 1e300;
var tiny3 = 1e-300;
var L1 = 0.5999999999999946;
var L2 = 0.4285714285785502;
var L3 = 0.33333332981837743;
var L4 = 0.272728123808534;
var L5 = 0.23066074577556175;
var L6 = 0.20697501780033842;
var P12 = 0.16666666666666602;
var P22 = -0.0027777777777015593;
var P32 = 6613756321437934e-20;
var P42 = -16533902205465252e-22;
var P52 = 41381367970572385e-24;
var lg2 = 0.6931471805599453;
var lg2_h = 0.6931471824645996;
var lg2_l = -1904654299957768e-24;
var ovt = 8008566259537294e-32;
var cp = 0.9617966939259756;
var cp_h = 0.9617967009544373;
var cp_l = -7028461650952758e-24;
var ivln2 = 1.4426950408889634;
var ivln2_h = 1.4426950216293335;
var ivln2_l = 19259629911266175e-24;
function pow(x, y2) {
  let z;
  let ax;
  let z_h;
  let z_l;
  let p_h;
  let p_l;
  let y1;
  let t1;
  let t2;
  let r;
  let s;
  let t;
  let u;
  let v;
  let w;
  let i;
  let j;
  let k;
  let yisint;
  let n;
  const hx = hi(x);
  const lx = lo(x);
  const hy = hi(y2);
  const ly = lo(y2);
  let ix = hx & 2147483647;
  const iy = hy & 2147483647;
  if ((iy | ly) === 0) return one3;
  if (ix > 2146435072 || ix === 2146435072 && lx !== 0 || iy > 2146435072 || iy === 2146435072 && ly !== 0) {
    return x + y2;
  }
  yisint = 0;
  if (hx < 0) {
    if (iy >= 1128267776) yisint = 2;
    else if (iy >= 1072693248) {
      k = (iy >> 20) - 1023;
      if (k > 20) {
        j = ly >>> 52 - k;
        if (j << 52 - k >>> 0 === ly) yisint = 2 - (j & 1);
      } else if (ly === 0) {
        j = iy >> 20 - k;
        if (j << 20 - k === iy) yisint = 2 - (j & 1);
      }
    }
  }
  if (ly === 0) {
    if (iy === 2146435072) {
      if ((ix - 1072693248 | lx) === 0) return y2 - y2;
      else if (ix >= 1072693248) return hy >= 0 ? y2 : zero3;
      else return hy < 0 ? -y2 : zero3;
    }
    if (iy === 1072693248) {
      if (hy < 0) return one3 / x;
      else return x;
    }
    if (hy === 1073741824) return x * x;
    if (hy === 1071644672) {
      if (hx >= 0) return Math.sqrt(x);
    }
  }
  ax = Math.abs(x);
  if (lx === 0) {
    if (ix === 2146435072 || ix === 0 || ix === 1072693248) {
      z = ax;
      if (hy < 0) z = one3 / z;
      if (hx < 0) {
        if ((ix - 1072693248 | yisint) === 0) {
          z = (z - z) / (z - z);
        } else if (yisint === 1) z = -z;
      }
      return z;
    }
  }
  n = (hx >> 31) + 1;
  if ((n | yisint) === 0) return (x - x) / (x - x);
  s = one3;
  if ((n | yisint - 1) === 0) s = -one3;
  if (iy > 1105199104) {
    if (iy > 1139802112) {
      if (ix <= 1072693247) return hy < 0 ? huge4 * huge4 : tiny3 * tiny3;
      if (ix >= 1072693248) return hy > 0 ? huge4 * huge4 : tiny3 * tiny3;
    }
    if (ix < 1072693247) return hy < 0 ? s * huge4 * huge4 : s * tiny3 * tiny3;
    if (ix > 1072693248) return hy > 0 ? s * huge4 * huge4 : s * tiny3 * tiny3;
    t = ax - one3;
    w = t * t * (0.5 - t * (0.3333333333333333 - t * 0.25));
    u = ivln2_h * t;
    v = t * ivln2_l - w * ivln2;
    t1 = u + v;
    t1 = withLo(t1, 0);
    t2 = v - (t1 - u);
  } else {
    n = 0;
    if (ix < 1048576) {
      ax *= two53;
      n -= 53;
      ix = hi(ax);
    }
    n += (ix >> 20) - 1023;
    j = ix & 1048575;
    ix = j | 1072693248;
    if (j <= 235662) k = 0;
    else if (j < 767610) k = 1;
    else {
      k = 0;
      n += 1;
      ix -= 1048576;
    }
    ax = withHi(ax, ix);
    u = ax - bp[k];
    v = one3 / (ax + bp[k]);
    const ss = u * v;
    const s_h = withLo(ss, 0);
    let t_h = fromWords((ix >> 1 | 536870912) + 524288 + (k << 18), 0);
    let t_l = ax - (t_h - bp[k]);
    const s_l = v * (u - s_h * t_h - s_h * t_l);
    let s2 = ss * ss;
    r = s2 * s2 * (L1 + s2 * (L2 + s2 * (L3 + s2 * (L4 + s2 * (L5 + s2 * L6)))));
    r += s_l * (s_h + ss);
    s2 = s_h * s_h;
    t_h = 3 + s2 + r;
    t_h = withLo(t_h, 0);
    t_l = r - (t_h - 3 - s2);
    u = s_h * t_h;
    v = s_l * t_h + t_l * ss;
    p_h = u + v;
    p_h = withLo(p_h, 0);
    p_l = v - (p_h - u);
    z_h = cp_h * p_h;
    z_l = cp_l * p_h + p_l * cp + dp_l[k];
    t = n;
    t1 = z_h + z_l + dp_h[k] + t;
    t1 = withLo(t1, 0);
    t2 = z_l - (t1 - t - dp_h[k] - z_h);
  }
  y1 = withLo(y2, 0);
  p_l = (y2 - y1) * t1 + y2 * t2;
  p_h = y1 * t1;
  z = p_l + p_h;
  j = hi(z);
  i = lo(z) | 0;
  if (j >= 1083179008) {
    if ((j - 1083179008 | i) !== 0) {
      return s * huge4 * huge4;
    } else {
      if (p_l + ovt > z - p_h) return s * huge4 * huge4;
    }
  } else if ((j & 2147483647) >= 1083231232) {
    if ((j - 3230714880 | i) !== 0) {
      return s * tiny3 * tiny3;
    } else {
      if (p_l <= z - p_h) return s * tiny3 * tiny3;
    }
  }
  i = j & 2147483647;
  k = (i >> 20) - 1023;
  n = 0;
  if (i > 1071644672) {
    n = j + (1048576 >> k + 1);
    k = ((n & 2147483647) >> 20) - 1023;
    t = fromWords(n & ~(1048575 >> k), 0);
    n = (n & 1048575 | 1048576) >> 20 - k;
    if (j < 0) n = -n;
    p_h -= t;
  }
  t = p_l + p_h;
  t = withLo(t, 0);
  u = t * lg2_h;
  v = (p_l - (t - p_h)) * lg2 + t * lg2_l;
  z = u + v;
  w = v - (z - u);
  t = z * z;
  t1 = z - t * (P12 + t * (P22 + t * (P32 + t * (P42 + t * P52))));
  r = z * t1 / (t1 - two) - (w + z * w);
  z = one3 - (r - z);
  j = hi(z);
  j = j + (n << 20) | 0;
  if (j >> 20 <= 0) z = scalbn(z, n);
  else z = withHi(z, hi(z) + (n << 20) | 0);
  return s * z;
}

// ../../s9-wt/plat/packages/kernel/src/dmath/k-trig.ts
var half = 0.5;
var S1 = -0.16666666666666632;
var S2 = 0.00833333333332249;
var S3 = -1984126982985795e-19;
var S4 = 27557313707070068e-22;
var S5 = -25050760253406863e-24;
var S6 = 158969099521155e-24;
var one4 = 1;
var C1 = 0.0416666666666666;
var C2 = -0.001388888888887411;
var C3 = 2480158728947673e-20;
var C4 = -27557314351390663e-23;
var C5 = 2087572321298175e-24;
var C6 = -11359647557788195e-27;
function kernelSin(x, y2, iy) {
  const ix = hi(x) & 2147483647;
  if (ix < 1044381696) {
    if ((x | 0) === 0) return x;
  }
  const z = x * x;
  const v = z * x;
  const r = S2 + z * (S3 + z * (S4 + z * (S5 + z * S6)));
  if (iy === 0) return x + v * (S1 + z * r);
  return x - (z * (half * y2 - v * r) - y2 - v * S1);
}
function kernelCos(x, y2) {
  let qx;
  const ix = hi(x) & 2147483647;
  if (ix < 1044381696) {
    if ((x | 0) === 0) return one4;
  }
  const z = x * x;
  const r = z * (C1 + z * (C2 + z * (C3 + z * (C4 + z * (C5 + z * C6)))));
  if (ix < 1070805811) {
    return one4 - (0.5 * z - (z * r - x * y2));
  }
  if (ix > 1072234496) {
    qx = 0.28125;
  } else {
    qx = fromWords(ix - 2097152, 0);
  }
  const hz = 0.5 * z - qx;
  const a = one4 - qx;
  return a - (hz - (z * r - x * y2));
}

// ../../s9-wt/plat/packages/kernel/src/dmath/rem-pio2.ts
var two_over_pi = Int32Array.of(
  10680707,
  7228996,
  1387004,
  2578385,
  16069853,
  12639074,
  9804092,
  4427841,
  16666979,
  11263675,
  12935607,
  2387514,
  4345298,
  14681673,
  3074569,
  13734428,
  16653803,
  1880361,
  10960616,
  8533493,
  3062596,
  8710556,
  7349940,
  6258241,
  3772886,
  3769171,
  3798172,
  8675211,
  12450088,
  3874808,
  9961438,
  366607,
  15675153,
  9132554,
  7151469,
  3571407,
  2607881,
  12013382,
  4155038,
  6285869,
  7677882,
  13102053,
  15825725,
  473591,
  9065106,
  15363067,
  6271263,
  9264392,
  5636912,
  4652155,
  7056368,
  13614112,
  10155062,
  1944035,
  9527646,
  15080200,
  6658437,
  6231200,
  6832269,
  16767104,
  5075751,
  3212806,
  1398474,
  7579849,
  6349435,
  12618859
);
var npio2_hw = Int32Array.of(
  1073291771,
  1074340347,
  1074977148,
  1075388923,
  1075800698,
  1076025724,
  1076231611,
  1076437499,
  1076643386,
  1076849274,
  1076971356,
  1077074300,
  1077177244,
  1077280187,
  1077383131,
  1077486075,
  1077589019,
  1077691962,
  1077794906,
  1077897850,
  1077968460,
  1078019932,
  1078071404,
  1078122876,
  1078174348,
  1078225820,
  1078277292,
  1078328763,
  1078380235,
  1078431707,
  1078483179,
  1078534651
);
var zero4 = 0;
var half2 = 0.5;
var two24 = 16777216;
var invpio2 = 0.6366197723675814;
var pio2_1 = 1.5707963267341256;
var pio2_1t = 6077100506506192e-26;
var pio2_2 = 6077100506303966e-26;
var pio2_2t = 20222662487959506e-37;
var pio2_3 = 20222662487111665e-37;
var pio2_3t = 84784276603689e-45;
var PIo2 = [
  1.570796251296997,
  /* 0x3FF921FB, 0x40000000 */
  7549789415861596e-23,
  /* 0x3E74442D, 0x00000000 */
  5390302529957765e-30,
  /* 0x3CF84698, 0x80000000 */
  3282003415807913e-37,
  /* 0x3B78CC51, 0x60000000 */
  1270655753080676e-44,
  /* 0x39F01B83, 0x80000000 */
  12293330898111133e-52,
  /* 0x387A2520, 0x40000000 */
  27337005381646456e-60,
  /* 0x36E38222, 0x80000000 */
  21674168387780482e-67
  /* 0x3569F31D, 0x00000000 */
];
var one5 = 1;
var twon24 = 5960464477539063e-23;
var JK = 4;
var iq = new Int32Array(20);
var f = new Float64Array(20);
var fq = new Float64Array(20);
var q = new Float64Array(20);
var tx = new Float64Array(3);
function kernelRemPio2(x, y2, e0, nx) {
  let jz;
  let carry;
  let n;
  let i;
  let j;
  let k;
  let q0;
  let ih;
  let z;
  let fw;
  iq.fill(0);
  f.fill(0);
  fq.fill(0);
  q.fill(0);
  const jk = JK;
  const jp = jk;
  const jx = nx - 1;
  let jv = (e0 - 3) / 24 | 0;
  if (jv < 0) jv = 0;
  q0 = e0 - 24 * (jv + 1);
  j = jv - jx;
  const m = jx + jk;
  for (i = 0; i <= m; i++, j++) f[i] = j < 0 ? zero4 : two_over_pi[j];
  for (i = 0; i <= jk; i++) {
    for (j = 0, fw = 0; j <= jx; j++) fw += x[j] * f[jx + i - j];
    q[i] = fw;
  }
  jz = jk;
  for (; ; ) {
    for (i = 0, j = jz, z = q[jz]; j > 0; i++, j--) {
      fw = twon24 * z | 0;
      iq[i] = z - two24 * fw | 0;
      z = q[j - 1] + fw;
    }
    z = scalbn(z, q0);
    z -= 8 * Math.floor(z * 0.125);
    n = z | 0;
    z -= n;
    ih = 0;
    if (q0 > 0) {
      i = iq[jz - 1] >> 24 - q0;
      n += i;
      iq[jz - 1] -= i << 24 - q0;
      ih = iq[jz - 1] >> 23 - q0;
    } else if (q0 === 0) ih = iq[jz - 1] >> 23;
    else if (z >= 0.5) ih = 2;
    if (ih > 0) {
      n += 1;
      carry = 0;
      for (i = 0; i < jz; i++) {
        j = iq[i];
        if (carry === 0) {
          if (j !== 0) {
            carry = 1;
            iq[i] = 16777216 - j;
          }
        } else iq[i] = 16777215 - j;
      }
      if (q0 > 0) {
        switch (q0) {
          case 1:
            iq[jz - 1] &= 8388607;
            break;
          case 2:
            iq[jz - 1] &= 4194303;
            break;
        }
      }
      if (ih === 2) {
        z = one5 - z;
        if (carry !== 0) z -= scalbn(one5, q0);
      }
    }
    if (z === zero4) {
      j = 0;
      for (i = jz - 1; i >= jk; i--) j |= iq[i];
      if (j === 0) {
        for (k = 1; iq[jk - k] === 0; k++) ;
        for (i = jz + 1; i <= jz + k; i++) {
          f[jx + i] = two_over_pi[jv + i];
          for (j = 0, fw = 0; j <= jx; j++) fw += x[j] * f[jx + i - j];
          q[i] = fw;
        }
        jz += k;
        continue;
      }
    }
    break;
  }
  if (z === 0) {
    jz -= 1;
    q0 -= 24;
    while (iq[jz] === 0) {
      jz--;
      q0 -= 24;
    }
  } else {
    z = scalbn(z, -q0);
    if (z >= two24) {
      fw = twon24 * z | 0;
      iq[jz] = z - two24 * fw | 0;
      jz += 1;
      q0 += 24;
      iq[jz] = fw;
    } else iq[jz] = z | 0;
  }
  fw = scalbn(one5, q0);
  for (i = jz; i >= 0; i--) {
    q[i] = fw * iq[i];
    fw *= twon24;
  }
  for (i = jz; i >= 0; i--) {
    for (fw = 0, k = 0; k <= jp && k <= jz - i; k++) fw += PIo2[k] * q[i + k];
    fq[jz - i] = fw;
  }
  fw = 0;
  for (i = jz; i >= 0; i--) fw += fq[i];
  y2[0] = ih === 0 ? fw : -fw;
  fw = fq[0] - fw;
  for (i = 1; i <= jz; i++) fw += fq[i];
  y2[1] = ih === 0 ? fw : -fw;
  return n & 7;
}
function remPio2(x, y2) {
  let z;
  let w;
  let t;
  let r;
  let i;
  let n;
  const hx = hi(x);
  const ix = hx & 2147483647;
  if (ix <= 1072243195) {
    y2[0] = x;
    y2[1] = 0;
    return 0;
  }
  if (ix < 1073928572) {
    if (hx > 0) {
      z = x - pio2_1;
      if (ix !== 1073291771) {
        y2[0] = z - pio2_1t;
        y2[1] = z - y2[0] - pio2_1t;
      } else {
        z -= pio2_2;
        y2[0] = z - pio2_2t;
        y2[1] = z - y2[0] - pio2_2t;
      }
      return 1;
    } else {
      z = x + pio2_1;
      if (ix !== 1073291771) {
        y2[0] = z + pio2_1t;
        y2[1] = z - y2[0] + pio2_1t;
      } else {
        z += pio2_2;
        y2[0] = z + pio2_2t;
        y2[1] = z - y2[0] + pio2_2t;
      }
      return -1;
    }
  }
  if (ix <= 1094263291) {
    t = Math.abs(x);
    n = t * invpio2 + half2 | 0;
    const fn = n;
    r = t - fn * pio2_1;
    w = fn * pio2_1t;
    if (n < 32 && ix !== npio2_hw[n - 1]) {
      y2[0] = r - w;
    } else {
      const j = ix >> 20;
      y2[0] = r - w;
      i = j - (hi(y2[0]) >> 20 & 2047);
      if (i > 16) {
        t = r;
        w = fn * pio2_2;
        r = t - w;
        w = fn * pio2_2t - (t - r - w);
        y2[0] = r - w;
        i = j - (hi(y2[0]) >> 20 & 2047);
        if (i > 49) {
          t = r;
          w = fn * pio2_3;
          r = t - w;
          w = fn * pio2_3t - (t - r - w);
          y2[0] = r - w;
        }
      }
    }
    y2[1] = r - y2[0] - w;
    if (hx < 0) {
      y2[0] = -y2[0];
      y2[1] = -y2[1];
      return -n;
    }
    return n;
  }
  if (ix >= 2146435072) {
    y2[0] = y2[1] = x - x;
    return 0;
  }
  const e0 = (ix >> 20) - 1046;
  z = fromWords(ix - (e0 << 20), lo(x));
  for (i = 0; i < 2; i++) {
    tx[i] = z | 0;
    z = (z - tx[i]) * two24;
  }
  tx[2] = z;
  let nx = 3;
  while (tx[nx - 1] === zero4) nx--;
  n = kernelRemPio2(tx, y2, e0, nx);
  if (hx < 0) {
    y2[0] = -y2[0];
    y2[1] = -y2[1];
    return -n;
  }
  return n;
}

// ../../s9-wt/plat/packages/kernel/src/dmath/trig.ts
var y = new Float64Array(2);
function sin(x) {
  const z = 0;
  const ix = hi(x) & 2147483647;
  if (ix <= 1072243195) return kernelSin(x, z, 0);
  else if (ix >= 2146435072) return x - x;
  else {
    const n = remPio2(x, y);
    switch (n & 3) {
      case 0:
        return kernelSin(y[0], y[1], 1);
      case 1:
        return kernelCos(y[0], y[1]);
      case 2:
        return -kernelSin(y[0], y[1], 1);
      default:
        return -kernelCos(y[0], y[1]);
    }
  }
}
function cos(x) {
  const z = 0;
  const ix = hi(x) & 2147483647;
  if (ix <= 1072243195) return kernelCos(x, z);
  else if (ix >= 2146435072) return x - x;
  else {
    const n = remPio2(x, y);
    switch (n & 3) {
      case 0:
        return kernelCos(y[0], y[1]);
      case 1:
        return -kernelSin(y[0], y[1], 1);
      case 2:
        return -kernelCos(y[0], y[1]);
      default:
        return kernelSin(y[0], y[1], 1);
    }
  }
}

// ../../s9-wt/plat/packages/kernel/src/dmath/index.ts
var dmath = Object.freeze({ pow, log, exp, sin, cos, atan2, atan });

// ../../s9-wt/plat/packages/kernel/src/num/exact.ts
function isLatticeCoord(v) {
  return Number.isInteger(v) && Math.abs(v) < LATTICE.rangeCm;
}
function distinctRing(ring) {
  const out = [];
  for (const p of ring) {
    const q3 = out[out.length - 1];
    if (q3 === void 0 || q3.x !== p.x || q3.y !== p.y) out.push(p);
  }
  while (out.length > 1 && out[0].x === out[out.length - 1].x && out[0].y === out[out.length - 1].y) out.pop();
  return out;
}
function halfPlaneOf(x, y2) {
  return y2 > 0 || y2 === 0 && x > 0 ? 0 : 1;
}
var PI = 3.141592653589793;
var POW2_20 = 1048576;
function divScaled(num, den, kind) {
  const r = ratio(num * POW2_20, den * POW2_20, kind);
  return r.ok ? r.value : null;
}

// ../../s9-wt/plat/packages/kernel/src/geom/common.ts
function offLattice(points) {
  for (const p of points) {
    if (!isLatticeCoord(p.x)) return err("E_OUT_OF_RANGE", "x");
    if (!isLatticeCoord(p.y)) return err("E_OUT_OF_RANGE", "y");
  }
  return null;
}
var DIR_SCALE = 1048576;
function unitOf(v) {
  const x = v.x * DIR_SCALE;
  const y2 = v.y * DIR_SCALE;
  const len = Math.sqrt(x * x + y2 * y2);
  if (!(len < Infinity)) return null;
  const ux = ratio(x, len, "length");
  const uy = ratio(y2, len, "length");
  if (!ux.ok || !uy.ok) return null;
  return { x: ux.value, y: uy.value };
}

// ../../s9-wt/plat/packages/kernel/src/tx/state.ts
function check(condition, message) {
  if (!condition) throw new Error(`tx: ${message}`);
}

// ../../s9-wt/plat/packages/kernel/src/arr/winding.ts
function before(a, b) {
  return a.y < b.y || a.y === b.y && a.x < b.x;
}
function canonicalRing(ring) {
  let s = 0;
  for (let i = 1; i < ring.length; i += 1) if (before(ring[i], ring[s])) s = i;
  return [...ring.slice(s), ...ring.slice(0, s)];
}
function compareRings(a, b) {
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i += 1) {
    if (a[i].y !== b[i].y) return a[i].y - b[i].y;
    if (a[i].x !== b[i].x) return a[i].x - b[i].x;
  }
  return a.length - b.length;
}
function dropStraight(loop, keep) {
  let pts = loop;
  let changed = true;
  while (changed && pts.length >= 3) {
    changed = false;
    const out = [];
    const n = pts.length;
    for (let i = 0; i < n; i += 1) {
      const a = out.length > 0 ? out[out.length - 1] : pts[n - 1];
      const v = pts[i];
      const b = pts[i + 1 === n ? 0 : i + 1];
      const straight = !keep(v) && orient2d(a.x, a.y, v.x, v.y, b.x, b.y) === 0 && (v.x - a.x) * (b.x - v.x) + (v.y - a.y) * (b.y - v.y) > 0;
      if (straight) changed = true;
      else out.push(v);
    }
    pts = out;
  }
  return pts;
}
function simpleLoops(cycle) {
  const loops = [];
  const stack = [];
  const at = /* @__PURE__ */ new Map();
  for (const v of cycle) {
    const i = at.get(v);
    if (i !== void 0) {
      const loop = stack.splice(i);
      for (const u of loop) at.delete(u);
      loops.push(loop);
    }
    at.set(v, stack.length);
    stack.push(v);
  }
  if (stack.length > 0) loops.push(stack);
  return loops;
}
function emptyResult() {
  return { ...degenerate("empty"), warnings: [] };
}

// ../../s9-wt/plat/packages/kernel/src/arr/onePass.ts
var CYCLE_OPEN = "cutRegion: a face cycle that does not close";
var BOUNDARY_OPEN = "cutRegion: the kept boundary does not close";
var PIECES_CROSS = "cutRegion: two pieces cross at no vertex";
var ENGINE_REFUSALS = Object.freeze([CYCLE_OPEN, BOUNDARY_OPEN, PIECES_CROSS]);
var NEAR_HALF = 1e-6;
function roundAt(base, step, num, den) {
  const t = ratio(num, den, "area");
  const v = (t.ok ? t.value : 0) * step;
  const f2 = Math.floor(v);
  const part2 = v - f2;
  if (Math.abs(part2 - 0.5) > NEAR_HALF) return base + (part2 < 0.5 ? f2 : f2 + 1);
  const twice = 2n * BigInt(num) * BigInt(step);
  const half3 = BigInt(2 * f2 + 1) * BigInt(den);
  if (twice !== half3) return base + (twice > half3 ? f2 + 1 : f2);
  return base + (base + f2 >= 0 ? f2 + 1 : f2);
}
function roundedCrossing(ax, ay, bx, by, cx, cy, dx, dy) {
  const o1 = orient2d(ax, ay, bx, by, cx, cy);
  const o2 = orient2d(ax, ay, bx, by, dx, dy);
  if (!(o1 > 0 && o2 < 0 || o1 < 0 && o2 > 0)) return null;
  const o3 = orient2d(cx, cy, dx, dy, ax, ay);
  const o4 = orient2d(cx, cy, dx, dy, bx, by);
  if (!(o3 > 0 && o4 < 0 || o3 < 0 && o4 > 0)) return null;
  const num = Math.abs(o3);
  const den = Math.abs(o3 - o4);
  return { x: roundAt(ax, bx - ax, num, den), y: roundAt(ay, by - ay, num, den) };
}
function meetsCell(ax, ay, bx, by, hx, hy) {
  const dx = bx - ax;
  const dy = by - ay;
  const s = 2 * orient2d(ax, ay, bx, by, hx, hy);
  const reach = Math.abs(dx) + Math.abs(dy);
  if (s >= reach || s <= -reach) {
    if (s !== reach && s !== -reach) return false;
    if (reach === 0) return true;
    const up = s > 0 ? 1 : -1;
    const ex = dy > 0 ? up : -up;
    const ey = dx > 0 ? -up : up;
    return ex * hx < 0 && ey * hy < 0;
  }
  return true;
}
function segmentsOf(operands) {
  const k = operands.length;
  const raw = [];
  for (let j = 0; j < k; j += 1) {
    for (const ringIn of operands[j]) {
      const ring = distinctRing(ringIn);
      const n2 = ring.length;
      if (n2 < 2) continue;
      for (let i = 0; i < n2; i += 1) {
        const a = ring[i];
        const b = ring[i + 1 === n2 ? 0 : i + 1];
        if (a.x < b.x || a.x === b.x && a.y < b.y) raw.push(a.x, a.y, b.x, b.y, j + 1);
        else raw.push(b.x, b.y, a.x, a.y, -(j + 1));
      }
    }
  }
  const order = [];
  for (let at = 0; at < raw.length; at += 5) order.push(at);
  const byPoints = (p, q3) => raw[p] - raw[q3] || raw[p + 1] - raw[q3 + 1] || raw[p + 2] - raw[q3 + 2] || raw[p + 3] - raw[q3 + 3];
  order.sort(byPoints);
  const xy = new Float64Array(4 * order.length);
  const net = new Int32Array(k * order.length);
  let n = 0;
  for (let i = 0; i < order.length; i += 1) {
    const at = order[i];
    if (i === 0 || byPoints(order[i - 1], at) !== 0) {
      for (let c2 = 0; c2 < 4; c2 += 1) xy[4 * n + c2] = raw[at + c2];
      n += 1;
    }
    const j = raw[at + 4];
    net[(n - 1) * k + Math.abs(j) - 1] += j > 0 ? 1 : -1;
  }
  return { n, xy, net };
}
function hotCentres(n, xy) {
  const pts = [];
  for (let i = 0; i < 2 * n; i += 1) pts.push(xy[2 * i], xy[2 * i + 1]);
  let open = [];
  for (let s = 0; s < n; s += 1) {
    const ax = xy[4 * s];
    const ay = xy[4 * s + 1];
    const bx = xy[4 * s + 2];
    const by = xy[4 * s + 3];
    const lo2 = Math.min(ay, by);
    const hi2 = Math.max(ay, by);
    const still = [];
    for (const t of open) {
      if (xy[4 * t + 2] < ax) continue;
      still.push(t);
      const cy = xy[4 * t + 1];
      const dy = xy[4 * t + 3];
      if (Math.max(cy, dy) < lo2 || Math.min(cy, dy) > hi2) continue;
      const q3 = roundedCrossing(ax, ay, bx, by, xy[4 * t], cy, xy[4 * t + 2], dy);
      if (q3 !== null) pts.push(q3.x, q3.y);
    }
    still.push(s);
    open = still;
  }
  const order = [];
  for (let at = 0; at < pts.length; at += 2) order.push(at);
  order.sort((p, q3) => pts[p] - pts[q3] || pts[p + 1] - pts[q3 + 1]);
  const x = [];
  const y2 = [];
  for (const at of order) {
    const m = x.length;
    if (m > 0 && x[m - 1] === pts[at] && y2[m - 1] === pts[at + 1]) continue;
    x.push(pts[at]);
    y2.push(pts[at + 1]);
  }
  return { x: Float64Array.from(x), y: Float64Array.from(y2) };
}
function firstAt(x, v) {
  let lo2 = 0;
  let hi2 = x.length;
  while (lo2 < hi2) {
    const mid = lo2 + hi2 >> 1;
    if (x[mid] < v) lo2 = mid + 1;
    else hi2 = mid;
  }
  return lo2;
}
function cut(operands) {
  const k = operands.length;
  const { n, xy, net: segNet } = segmentsOf(operands);
  const { x, y: y2 } = hotCentres(n, xy);
  const m = x.length;
  const low = [];
  const high = [];
  const seg = [];
  for (let s = 0; s < n; s += 1) {
    const ax = xy[4 * s];
    const ay = xy[4 * s + 1];
    const bx = xy[4 * s + 2];
    const by = xy[4 * s + 3];
    const lo2 = Math.min(ay, by);
    const hi2 = Math.max(ay, by);
    const met = [];
    let column = 0;
    const turn = () => {
      if (by < ay) for (let i = column, j = met.length - 1; i < j; i += 1, j -= 1) [met[i], met[j]] = [met[j], met[i]];
      column = met.length;
    };
    for (let h = firstAt(x, ax); h < m && x[h] <= bx; h += 1) {
      if (y2[h] < lo2 || y2[h] > hi2 || !meetsCell(ax, ay, bx, by, x[h], y2[h])) continue;
      if (met.length > column && x[met[column]] !== x[h]) turn();
      met.push(h);
    }
    turn();
    for (let i = 1; i < met.length; i += 1) {
      const u = met[i - 1];
      const v = met[i];
      low.push(Math.min(u, v));
      high.push(Math.max(u, v));
      seg.push(u < v ? s + 1 : -(s + 1));
    }
  }
  const order = seg.map((_, i) => i).sort((p, q3) => low[p] - low[q3] || high[p] - high[q3]);
  const from = [];
  const to = [];
  const net = [];
  const sum = new Int32Array(k);
  for (let i = 0; i < order.length; ) {
    const u = low[order[i]];
    const v = high[order[i]];
    sum.fill(0);
    for (; i < order.length && low[order[i]] === u && high[order[i]] === v; i += 1) {
      const s = seg[order[i]];
      for (let j = 0; j < k; j += 1) sum[j] += s > 0 ? segNet[(s - 1) * k + j] : -segNet[(-s - 1) * k + j];
    }
    if (sum.every((w) => w === 0)) continue;
    from.push(u);
    to.push(v);
    for (let j = 0; j < k; j += 1) net.push(sum[j]);
  }
  return { k, x, y: y2, from: Int32Array.from(from), to: Int32Array.from(to), net: Int32Array.from(net) };
}
function piecesCross(c2) {
  const { x, y: y2, from, to } = c2;
  const open = new Int32Array(from.length);
  let kept = 0;
  for (let e = 0; e < from.length; e += 1) {
    const a = from[e];
    const b = to[e];
    const ax = x[a];
    const ay = y2[a];
    const bx = x[b];
    const by = y2[b];
    const lo2 = ay < by ? ay : by;
    const hi2 = ay < by ? by : ay;
    let n = 0;
    for (let i = 0; i < kept; i += 1) {
      const t = open[i];
      const d = to[t];
      if (x[d] <= ax) continue;
      open[n] = t;
      n += 1;
      const cy = y2[from[t]];
      const dy = y2[d];
      if (cy <= lo2 && dy <= lo2 || cy >= hi2 && dy >= hi2) continue;
      const o1 = orient2d(ax, ay, bx, by, x[from[t]], cy);
      const o2 = orient2d(ax, ay, bx, by, x[d], dy);
      if (!(o1 > 0 && o2 < 0 || o1 < 0 && o2 > 0)) continue;
      const o3 = orient2d(x[from[t]], cy, x[d], dy, ax, ay);
      const o4 = orient2d(x[from[t]], cy, x[d], dy, bx, by);
      if (o3 > 0 && o4 < 0 || o3 < 0 && o4 > 0) return true;
    }
    open[n] = e;
    kept = n + 1;
  }
  return false;
}
function cyclesOf(c2) {
  const { k, x, y: y2, from, to, net } = c2;
  const pieces = from.length;
  const half3 = 2 * pieces;
  const origin = (h) => (h & 1) === 0 ? from[h >> 1] : to[h >> 1];
  const degree = new Int32Array(x.length);
  for (let h = 0; h < half3; h += 1) degree[origin(h)] += 1;
  const start = new Int32Array(x.length + 1);
  for (let v = 0; v < x.length; v += 1) start[v + 1] = start[v] + degree[v];
  const fill = start.slice();
  const round = new Int32Array(half3);
  for (let h = 0; h < half3; h += 1) {
    const v = origin(h);
    round[fill[v]] = h;
    fill[v] += 1;
  }
  const byAngle = (g, h) => {
    const v = origin(g);
    const gx = x[origin(g ^ 1)] - x[v];
    const gy = y2[origin(g ^ 1)] - y2[v];
    const hx = x[origin(h ^ 1)] - x[v];
    const hy = y2[origin(h ^ 1)] - y2[v];
    return halfPlaneOf(gx, gy) - halfPlaneOf(hx, hy) || hx * gy - hy * gx;
  };
  const next = new Int32Array(half3);
  for (let v = 0; v < x.length; v += 1) {
    if (degree[v] === 0) continue;
    const ring = round.subarray(start[v], start[v + 1]).sort(byAngle);
    for (let i = 0; i < ring.length; i += 1) next[ring[i] ^ 1] = ring[i === 0 ? ring.length - 1 : i - 1];
  }
  const cycleOf = new Int32Array(half3).fill(-1);
  const firstOf = [];
  for (let h0 = 0; h0 < half3; h0 += 1) {
    if (cycleOf[h0] >= 0) continue;
    let h = h0;
    let steps = 0;
    do {
      steps += 1;
      check(steps <= pieces, CYCLE_OPEN);
      cycleOf[h] = firstOf.length;
      h = next[h];
    } while (h !== h0);
    firstOf.push(h0);
  }
  const count = firstOf.length;
  const winding = new Int32Array(count * k);
  const known = new Uint8Array(count);
  const seen = new Uint8Array(x.length);
  for (let v = 0; v < x.length; v += 1) {
    if (degree[v] === 0 || seen[v] === 1) continue;
    let out = round[start[v]];
    for (let i = start[v] + 1; i < start[v + 1]; i += 1) {
      const h = round[i];
      const a = origin(out ^ 1);
      const b = origin(h ^ 1);
      if (orient2d(x[v], y2[v], x[a], y2[a], x[b], y2[b]) > 0) out = h;
    }
    const outer = cycleOf[out];
    for (let e = 0; e < pieces && x[from[e]] < x[v]; e += 1) {
      const ay = y2[from[e]];
      const by = y2[to[e]];
      const up = ay <= y2[v] && by > y2[v];
      if (!up && !(by <= y2[v] && ay > y2[v])) continue;
      const side = orient2d(x[from[e]], ay, x[to[e]], by, x[v], y2[v]);
      if (up ? side < 0 : side > 0) for (let j = 0; j < k; j += 1) winding[outer * k + j] += up ? -net[e * k + j] : net[e * k + j];
    }
    known[outer] = 1;
    const queue = [outer];
    for (let q3 = 0; q3 < queue.length; q3 += 1) {
      const f2 = queue[q3];
      const h0 = firstOf[f2];
      let h = h0;
      let steps = 0;
      do {
        steps += 1;
        check(steps <= pieces, CYCLE_OPEN);
        seen[origin(h)] = 1;
        const g = cycleOf[h ^ 1];
        if (known[g] === 0) {
          known[g] = 1;
          const sign = (h & 1) === 0 ? 1 : -1;
          for (let j = 0; j < k; j += 1) winding[g * k + j] = winding[f2 * k + j] - sign * net[(h >> 1) * k + j];
          queue.push(g);
        }
        h = next[h];
      } while (h !== h0);
    }
  }
  return { next, cycleOf, sides: firstOf.map((_, f2) => winding.subarray(f2 * k, (f2 + 1) * k)), degree };
}
function ringsKept(c2, cy, keep, straight) {
  const { x, y: y2, from, to } = c2;
  const { next, cycleOf, sides, degree } = cy;
  const half3 = cycleOf.length;
  const kept = Uint8Array.from(sides, (w) => keep(w) ? 1 : 0);
  const boundary = (h) => kept[cycleOf[h]] === 1 && kept[cycleOf[h ^ 1]] === 0;
  const origin = (h) => (h & 1) === 0 ? from[h >> 1] : to[h >> 1];
  const leaving = new Int32Array(x.length);
  for (let h = 0; h < half3; h += 1) if (boundary(h)) leaving[origin(h)] += 1;
  const stays = (v) => straight === "boundary" ? leaving[v] > 1 : degree[v] > 2;
  const seen = new Uint8Array(half3);
  const rings = [];
  for (let h0 = 0; h0 < half3; h0 += 1) {
    if (seen[h0] === 1 || !boundary(h0)) continue;
    const walk = [];
    let h = h0;
    let steps = 0;
    do {
      steps += 1;
      seen[h] = 1;
      walk.push(origin(h));
      let g = next[h];
      while (!boundary(g)) {
        steps += 1;
        check(steps <= 4 * half3, BOUNDARY_OPEN);
        g = next[g ^ 1];
      }
      check(steps <= 4 * half3, BOUNDARY_OPEN);
      h = g;
    } while (h !== h0);
    for (const loop of simpleLoops(walk)) {
      const fixed = /* @__PURE__ */ new Set();
      const pts = loop.map((v) => {
        const p = { x: x[v], y: y2[v] };
        if (stays(v)) fixed.add(p);
        return p;
      });
      const ring = dropStraight(pts, (p) => fixed.has(p));
      if (ring.length < 3 || area2(ring) === 0) continue;
      rings.push(canonicalRing(ring));
    }
  }
  return rings.sort(compareRings);
}
function cutRegion(operands, keeps2, straight = "boundary") {
  for (const rings of operands) {
    for (const ring of rings) {
      const bad = offLattice(ring);
      if (bad !== null) return err(bad.code, bad.detail);
    }
  }
  try {
    const c2 = cut(operands);
    check(!piecesCross(c2), PIECES_CROSS);
    const cy = cyclesOf(c2);
    return ok(keeps2.map((keep) => ringsKept(c2, cy, keep, straight)), []);
  } catch (e) {
    const failed = ENGINE_REFUSALS.find((text) => e instanceof Error && e.message === `tx: ${text}`);
    if (failed === void 0) throw e;
    return err("E_INVARIANT", failed);
  }
}
function regionOf(operands, keep) {
  const r = cutRegion(operands, [keep]);
  return r.ok ? ok(r.value[0], []) : err(r.code, r.detail);
}

// ../../s9-wt/plat/packages/kernel/src/arr/booleans.ts
function insideBy(fill, w) {
  return fill === "nonzero" ? w !== 0 : (w & 1) !== 0;
}
function keeps(op, inA, inB) {
  switch (op) {
    case "union":
      return inA || inB;
    case "intersection":
      return inA && inB;
    case "difference":
      return inA && !inB;
    case "xor":
      return inA !== inB;
  }
}
function booleans(op, a, b, fill) {
  if (op !== "union" && op !== "intersection" && op !== "difference" && op !== "xor") throw new RangeError(`booleans: unknown operation ${String(op)}`);
  if (fill !== "nonzero" && fill !== "evenodd") throw new RangeError(`booleans: unknown fill rule ${String(fill)}`);
  const r = regionOf([a, b], (w) => keeps(op, insideBy(fill, w[0]), insideBy(fill, w[1])));
  return r.ok && r.value.length === 0 ? emptyResult() : r;
}

// ../../s9-wt/plat/packages/kernel/src/arr/buffer.ts
var SAGITTA_CM = 2;
function maxArcStep(r) {
  const q3 = divScaled(SAGITTA_CM, r, "length");
  if (q3 === null) return PI;
  const c2 = 1 - q3;
  if (c2 <= -1) return PI;
  const s = Math.sqrt(Math.max(0, 1 - c2 * c2));
  return Math.min(PI, 2 * dmath.atan2(s, c2));
}
function arcSteps(theta, r) {
  const steps = divScaled(theta, maxArcStep(r), "length");
  return Math.max(1, Math.ceil((steps ?? 1) - 1e-12));
}
function right(p, u, w) {
  return { x: p.x + u.y * w, y: p.y - u.x * w };
}
function left(p, u, w) {
  return { x: p.x - u.y * w, y: p.y + u.x * w };
}
function rot(n, phi) {
  const c2 = dmath.cos(phi);
  const s = dmath.sin(phi);
  return { x: n.x * c2 - n.y * s, y: n.x * s + n.y * c2 };
}
function part(points) {
  const out = [];
  for (const q3 of points) {
    const s = snap(q3.x, q3.y);
    if (!s.ok) return "range";
    const last = out[out.length - 1];
    if (last === void 0 || last.x !== s.value.x || last.y !== s.value.y) out.push(s.value);
  }
  while (out.length > 1 && out[0].x === out[out.length - 1].x && out[0].y === out[out.length - 1].y) out.pop();
  if (out.length < 3) return null;
  const a = area2(out);
  if (a === 0) return null;
  return a > 0 ? out : out.reverse();
}
function arcPoints(v, w, n1, sweep, first, last, fromCentre) {
  const m = arcSteps(Math.abs(sweep), w);
  const pts = fromCentre ? [v, first] : [first];
  for (let k = 1; k < m; k += 1) {
    const t = ratio(sweep * k, m, "count");
    const n = rot(n1, t.ok ? t.value : 0);
    pts.push({ x: v.x + n.x * w, y: v.y + n.y * w });
  }
  pts.push(last);
  return pts;
}
function joinPoints(v, u1, u2, turn, w, joins) {
  const outerRight = turn >= 0;
  const n1 = outerRight ? { x: u1.y, y: -u1.x } : { x: -u1.y, y: u1.x };
  const n2 = outerRight ? { x: u2.y, y: -u2.x } : { x: -u2.y, y: u2.x };
  const e1 = outerRight ? right(v, u1, w) : left(v, u1, w);
  const e2 = outerRight ? right(v, u2, w) : left(v, u2, w);
  const cross = u1.x * u2.y - u1.y * u2.x;
  const dot = u1.x * u2.x + u1.y * u2.y;
  const theta = turn === 0 ? PI : dmath.atan2(Math.abs(cross), dot);
  if (joins === "round") return arcPoints(v, w, n1, outerRight ? theta : -theta, e1, e2, true);
  const b = turn === 0 ? { x: u1.x, y: u1.y } : unitOf({ x: n1.x + n2.x, y: n1.y + n2.y }) ?? { x: u1.x, y: u1.y };
  const cosHalf = n1.x * b.x + n1.y * b.y;
  if (joins === "miter" && cosHalf >= 0.5) {
    const d = divScaled(w, cosHalf, "length") ?? 2 * w;
    return [v, e1, { x: v.x + b.x * d, y: v.y + b.y * d }, e2];
  }
  const cut2 = joins === "square" ? w : 2 * w;
  const t1 = divScaled(cut2 - w * cosHalf, u1.x * b.x + u1.y * b.y, "length") ?? 0;
  const t2 = divScaled(w * (n2.x * b.x + n2.y * b.y) - cut2, u2.x * b.x + u2.y * b.y, "length") ?? 0;
  const c1 = { x: e1.x + u1.x * t1, y: e1.y + u1.y * t1 };
  const c2 = { x: e2.x - u2.x * t2, y: e2.y - u2.y * t2 };
  return [v, e1, c1, c2, e2];
}
function endPoints(p, d, w, ends) {
  if (ends === "flat") return null;
  const r = right(p, d, w);
  const l = left(p, d, w);
  if (ends === "square") return [r, { x: r.x + d.x * w, y: r.y + d.y * w }, { x: l.x + d.x * w, y: l.y + d.y * w }, l, p];
  return [...arcPoints(p, w, { x: d.y, y: -d.x }, PI, r, l, false), p];
}
function widthsPerChain(chains, halfWidthCm) {
  const bad = () => {
    throw new RangeError("buffer: a half-width is a finite number \u2265 0 \u2014 one for every point, or one per input point of the chains in order");
  };
  if (typeof halfWidthCm === "number") {
    if (!(halfWidthCm >= 0 && halfWidthCm < Infinity)) bad();
    return chains.map((c2) => c2.map(() => halfWidthCm));
  }
  const total = chains.reduce((s, c2) => s + c2.length, 0);
  if (halfWidthCm.length !== total) bad();
  const out = [];
  let k = 0;
  for (const c2 of chains) {
    const ws = [];
    for (let i = 0; i < c2.length; i += 1) {
      const w = halfWidthCm[k];
      k += 1;
      if (!(w >= 0 && w < Infinity)) bad();
      ws.push(w);
    }
    out.push(ws);
  }
  return out;
}
function bufferParts(chains, halfWidthCm, joins, ends) {
  if (joins !== "round" && joins !== "square" && joins !== "miter") throw new RangeError(`buffer: unknown join ${String(joins)}`);
  if (ends !== "round" && ends !== "square" && ends !== "flat") throw new RangeError(`buffer: unknown end ${String(ends)}`);
  for (const c2 of chains) {
    const bad = offLattice(c2);
    if (bad !== null) return bad;
  }
  const widths = widthsPerChain(chains, halfWidthCm);
  const parts = [];
  let range = false;
  const push = (pts) => {
    if (pts === null) return;
    const r = part(pts);
    if (r === "range") range = true;
    else if (r !== null) parts.push(r);
  };
  chains.forEach((chain, ci) => {
    const pts = [];
    const ws = [];
    chain.forEach((p, i) => {
      const q3 = pts[pts.length - 1];
      if (q3 !== void 0 && q3.x === p.x && q3.y === p.y) return;
      pts.push({ x: p.x, y: p.y });
      ws.push(widths[ci][i]);
    });
    const n = pts.length;
    if (n < 2) return;
    const dirs = [];
    for (let i = 0; i + 1 < n; i += 1) dirs.push(unitOf({ x: pts[i + 1].x - pts[i].x, y: pts[i + 1].y - pts[i].y }));
    if (ws[0] > 0) push(endPoints(pts[0], { x: -dirs[0].x, y: -dirs[0].y }, ws[0], ends));
    for (let i = 0; i + 1 < n; i += 1) {
      const p = pts[i];
      const q3 = pts[i + 1];
      const u = dirs[i];
      if (i > 0 && ws[i] > 0) {
        const a = pts[i - 1];
        const o = orient2d(a.x, a.y, p.x, p.y, q3.x, q3.y);
        const forward = (p.x - a.x) * (q3.x - p.x) + (p.y - a.y) * (q3.y - p.y);
        if (!(o === 0 && forward > 0)) push(joinPoints(p, dirs[i - 1], u, o > 0 ? 1 : o < 0 ? -1 : 0, ws[i], joins));
      }
      push([left(p, u, ws[i]), p, right(p, u, ws[i]), right(q3, u, ws[i + 1]), q3, left(q3, u, ws[i + 1])]);
    }
    if (ws[n - 1] > 0) push(endPoints(pts[n - 1], dirs[n - 2], ws[n - 1], ends));
  });
  if (range) return { ok: false, code: "E_OUT_OF_RANGE", detail: "buffer" };
  return ok(parts);
}
function buffer(chains, halfWidthCm, joins, ends) {
  const parts = bufferParts(chains, halfWidthCm, joins, ends);
  if (!parts.ok) return parts;
  const r = regionOf([parts.value], (w) => w[0] !== 0);
  return r.ok && r.value.length === 0 ? emptyResult() : r;
}

// ../../s9-wt/plat/packages/site/src/hydro/course.ts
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
  const y2 = a.y + dy * t - p.y;
  return x * x + y2 * y2;
}

// ../../s9-wt/plat/packages/site/src/water/geometry.ts
function outerRing(reach) {
  const p = (x, y2) => ({ x, y: y2 });
  return [p(-reach.x, -reach.y), p(reach.x, -reach.y), p(reach.x, reach.y), p(-reach.x, reach.y)];
}
function lp2(q3) {
  return { x: Math.round(q3.x), y: Math.round(q3.y) };
}
function onRing(reach, q3) {
  return Math.abs(q3.x) === reach.x || Math.abs(q3.y) === reach.y;
}
function ringGap(reach, q3) {
  return Math.min(reach.x - Math.abs(q3.x), reach.y - Math.abs(q3.y));
}
function quot(n, d) {
  const r = ratio(n, d, "length");
  return r.ok ? r.value : 0;
}
function area22(ring) {
  let s = 0;
  const n = ring.length;
  for (let i = 0; i < n; i += 1) {
    const a = ring[i];
    const b = ring[i + 1 === n ? 0 : i + 1];
    s += a.x * b.y - b.x * a.y;
  }
  return s;
}
function insideRings(rings, q3) {
  let inside = false;
  for (const ring of rings) {
    const n = ring.length;
    for (let i = 0; i < n; i += 1) {
      const a = ring[i];
      const b = ring[i + 1 === n ? 0 : i + 1];
      const o = (b.x - a.x) * (q3.y - a.y) - (b.y - a.y) * (q3.x - a.x);
      if (o === 0 && Math.min(a.x, b.x) <= q3.x && q3.x <= Math.max(a.x, b.x) && Math.min(a.y, b.y) <= q3.y && q3.y <= Math.max(a.y, b.y)) return false;
      if (a.y > q3.y !== b.y > q3.y && (b.y > a.y ? o > 0 : o < 0)) inside = !inside;
    }
  }
  return inside;
}
function segDist2(q3, a, b) {
  return pointSegDist2(q3, a, b);
}
function footOn(q3, a, b) {
  const t = Math.max(0, segParam(q3, a, b));
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}
function ringsDist2(rings, q3) {
  let best = Infinity;
  for (const ring of rings) {
    const n = ring.length;
    for (let i = 0; i < n; i += 1) {
      const d = segDist2(q3, ring[i], ring[i + 1 === n ? 0 : i + 1]);
      if (d < best) best = d;
    }
  }
  return best;
}
function lineOf(points) {
  return { points, arcs: arcLengths(points) };
}
function nearestOnLine(line, q3) {
  const pts = line.points;
  let best = Infinity;
  let arc = 0;
  let side = 0;
  for (let i = 0; i + 1 < pts.length; i += 1) {
    const a = pts[i];
    const b = pts[i + 1];
    const f2 = footOn(q3, a, b);
    const dx = f2.x - q3.x;
    const dy = f2.y - q3.y;
    const d = dx * dx + dy * dy;
    if (d < best) {
      best = d;
      const ex = f2.x - a.x;
      const ey = f2.y - a.y;
      arc = line.arcs[i] + Math.sqrt(ex * ex + ey * ey);
      const o = (b.x - a.x) * (q3.y - a.y) - (b.y - a.y) * (q3.x - a.x);
      side = o > 0 ? 1 : o < 0 ? -1 : 0;
    }
  }
  if (pts.length === 1) {
    const dx = pts[0].x - q3.x;
    const dy = pts[0].y - q3.y;
    best = dx * dx + dy * dy;
  }
  return { arc, dist2: best, side };
}
var RAY_SCALE = 1048576;
function rayHit(rings, o, u) {
  let best = null;
  const ux = u.x * RAY_SCALE;
  const uy = u.y * RAY_SCALE;
  for (let r = 0; r < rings.length; r += 1) {
    const ring = rings[r];
    const n = ring.length;
    for (let i = 0; i < n; i += 1) {
      const a = ring[i];
      const b = ring[i + 1 === n ? 0 : i + 1];
      const ex = b.x - a.x;
      const ey = b.y - a.y;
      const den = ux * ey - uy * ex;
      const wx = a.x - o.x;
      const wy = a.y - o.y;
      const tr = ratio(wx * ey - wy * ex, den, "length");
      const sr = ratio(wx * uy - wy * ux, den, "length");
      if (!tr.ok || !sr.ok) continue;
      const t = tr.value * RAY_SCALE;
      const s = sr.value;
      if (t <= 0 || s < 0 || s > 1) continue;
      if (best === null || t < best.t) best = { ring: r, seg: i, t, at: { x: o.x + u.x * t, y: o.y + u.y * t } };
    }
  }
  return best;
}

// ../../s9-wt/plat/packages/site/src/terrain/primitives.ts
var PI2 = 3.141592653589793;
var RAD_PER_CDEG = PI2 / 18e3;
function bump(t2) {
  if (!(t2 < 1)) return 0;
  const u = 1 - t2;
  return u * u;
}
function smoothstep(t) {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  return t * t * (3 - 2 * t);
}
function inverse(v, what) {
  if (!(v >= 1)) throw new RangeError(`site primitive: ${what} must be at least 1 cm, got ${String(v)}`);
  const r = ratio(1, v, "length");
  if (!r.ok) throw new RangeError(`site primitive: ${what} must be at least 1 cm, got ${String(v)}`);
  return r.value;
}
function finite(v, what) {
  if (!Number.isFinite(v)) throw new RangeError(`site primitive: ${what} is not finite`);
  return v;
}
function prepareHill(p) {
  const h = finite(p.heightM, "hill heightM") * 100;
  const r = finite(p.radiusM, "hill radiusM") * 100;
  const invR = inverse(r, "hill radiusM");
  const ax = p.at.x;
  const ay = p.at.y;
  return {
    kind: "hill",
    offsetCm(x, y2) {
      const dx = (x - ax) * invR;
      const dy = (y2 - ay) * invR;
      return h * bump(dx * dx + dy * dy);
    }
  };
}
function direction(bearingCdeg) {
  const th = finite(bearingCdeg, "bearingCdeg") * RAD_PER_CDEG;
  return { sx: dmath.sin(th), cy: dmath.cos(th) };
}
function prepareValley(p) {
  const d = finite(p.depthM, "valley depthM") * 100;
  const invHalf = inverse(finite(p.widthM, "valley widthM") * 50, "valley widthM \xF7 2");
  const { sx, cy } = direction(p.bearingCdeg);
  const ax = p.at.x;
  const ay = p.at.y;
  return {
    kind: "valley",
    offsetCm(x, y2) {
      const s = ((x - ax) * cy - (y2 - ay) * sx) * invHalf;
      const b = bump(s * s);
      return b === 0 ? 0 : -d * b;
    }
  };
}
function prepareTerrace(p) {
  const h = finite(p.heightM, "terrace heightM") * 100;
  const invR = inverse(finite(p.radiusM, "terrace radiusM") * 100, "terrace radiusM");
  if (!(Number.isInteger(p.steps) && p.steps >= 1)) throw new RangeError(`site primitive: terrace steps must be an integer \u2265 1, got ${String(p.steps)}`);
  const steps = p.steps;
  const invSteps = inverse(steps, "terrace steps");
  const ax = p.at.x;
  const ay = p.at.y;
  return {
    kind: "terrace",
    offsetCm(x, y2) {
      const dx = (x - ax) * invR;
      const dy = (y2 - ay) * invR;
      return h * Math.floor(steps * bump(dx * dx + dy * dy)) * invSteps;
    }
  };
}
function prepareCliff(p) {
  const h = finite(p.heightM, "cliff heightM") * 100;
  const w = finite(p.widthM, "cliff widthM") * 100;
  const invW = inverse(w, "cliff widthM");
  const half3 = finite(p.lengthM, "cliff lengthM") * 50;
  if (!(half3 >= 0)) throw new RangeError("site primitive: cliff lengthM must not be negative");
  const { sx, cy } = direction(p.bearingCdeg);
  const ax = p.at.x;
  const ay = p.at.y;
  return {
    kind: "cliff",
    offsetCm(x, y2) {
      const rx = x - ax;
      const ry = y2 - ay;
      const along = rx * sx + ry * cy;
      const across = rx * cy - ry * sx;
      const end = (half3 + w - Math.abs(along)) * invW;
      if (!(end > 0)) return 0;
      return h * smoothstep(across * invW + 0.5) * (end < 1 ? end : 1);
    }
  };
}
var sitePrimitives = Object.freeze({
  hill: prepareHill,
  valley: prepareValley,
  terrace: prepareTerrace,
  cliff: prepareCliff
});

// ../../s9-wt/plat/packages/site/src/water/offset.ts
var CAP_STEPS = 12;
function sub(a, b) {
  return { x: a.x - b.x, y: a.y - b.y };
}
function unitOf2(v) {
  const len = Math.sqrt(v.x * v.x + v.y * v.y);
  if (len < 1) return null;
  return { x: quot(v.x, len), y: quot(v.y, len) };
}
function segCross(a, b, c2, d) {
  const rx = b.x - a.x;
  const ry = b.y - a.y;
  const sx = d.x - c2.x;
  const sy = d.y - c2.y;
  const den = rx * sy - ry * sx;
  const qx = c2.x - a.x;
  const qy = c2.y - a.y;
  const scaled = den * 1024;
  if (!(Math.abs(scaled) >= 1)) return null;
  const t = quot((qx * sy - qy * sx) * 1024, scaled);
  const u = quot((qx * ry - qy * rx) * 1024, scaled);
  if (t < 0 || t > 1 || u < 0 || u > 1) return null;
  return { t, at: { x: a.x + rx * t, y: a.y + ry * t } };
}
function offsets(pts, half3, startNormal, endNormal) {
  const n = pts.length;
  const dirs = [];
  for (let i = 0; i + 1 < n; i += 1) {
    const u = unitOf2(sub(pts[i + 1], pts[i]));
    if (u === null) return null;
    dirs.push(u);
  }
  const left2 = [];
  const right2 = [];
  for (let i = 0; i < n; i += 1) {
    const h = half3[i];
    const p = pts[i];
    let nPrev = i > 0 ? { x: -dirs[i - 1].y, y: dirs[i - 1].x } : null;
    let nNext = i < n - 1 ? { x: -dirs[i].y, y: dirs[i].x } : null;
    if (i === 0 && startNormal !== void 0) nNext = startNormal;
    if (i === n - 1 && endNormal !== void 0) nPrev = endNormal;
    if (nPrev === null || nNext === null) {
      const m = nPrev ?? nNext;
      left2.push({ x: p.x + m.x * h, y: p.y + m.y * h });
      right2.push({ x: p.x - m.x * h, y: p.y - m.y * h });
      continue;
    }
    const sum = unitOf2({ x: (nPrev.x + nNext.x) * 1024, y: (nPrev.y + nNext.y) * 1024 });
    const cosHalf = sum === null ? 0 : sum.x * nNext.x + sum.y * nNext.y;
    if (sum === null || cosHalf < 0.5) {
      left2.push({ x: p.x + nPrev.x * h, y: p.y + nPrev.y * h }, { x: p.x + nNext.x * h, y: p.y + nNext.y * h });
      right2.push({ x: p.x - nPrev.x * h, y: p.y - nPrev.y * h }, { x: p.x - nNext.x * h, y: p.y - nNext.y * h });
      continue;
    }
    const len = quot(h * 1024, cosHalf * 1024);
    left2.push({ x: p.x + sum.x * len, y: p.y + sum.y * len });
    right2.push({ x: p.x - sum.x * len, y: p.y - sum.y * len });
  }
  return { left: left2, right: right2 };
}
function eraseLoops(line, chain, maxHalf, depth = 0) {
  let q3 = line.slice();
  const holes = [];
  for (let guard = 0; guard < 1e4; guard += 1) {
    let cut2 = null;
    const closed = q3.length > 3 && q3[0].x === q3[q3.length - 1].x && q3[0].y === q3[q3.length - 1].y;
    outer: for (let i = 0; i + 1 < q3.length; i += 1) {
      for (let j = i + 2; j + 1 < q3.length; j += 1) {
        if (closed && i === 0 && j === q3.length - 2) continue;
        const x = segCross(q3[i], q3[i + 1], q3[j], q3[j + 1]);
        if (x !== null) {
          cut2 = { i, j, at: x.at };
          break outer;
        }
      }
    }
    if (cut2 === null) return { line: q3, holes };
    const loop = [cut2.at, ...q3.slice(cut2.i + 1, cut2.j + 1)];
    if (!covered(loop, chain, maxHalf)) {
      if (depth > 0) return { refused: "a pocket inside a pocket" };
      const inner = eraseLoops([...loop, cut2.at], chain, maxHalf, depth + 1);
      if ("refused" in inner) return inner;
      holes.push(inner.line.slice(0, inner.line.length - 1));
    }
    q3 = [...q3.slice(0, cut2.i + 1), cut2.at, ...q3.slice(cut2.j + 1)];
  }
  return { refused: "too many loops" };
}
function covered(loop, chain, h) {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const p of loop) {
    x0 = Math.min(x0, p.x);
    y0 = Math.min(y0, p.y);
    x1 = Math.max(x1, p.x);
    y1 = Math.max(y1, p.y);
  }
  const lim = 2.25 * h * h;
  for (let a = 1; a <= 5; a += 1) {
    for (let b = 1; b <= 5; b += 1) {
      const p = { x: x0 + (x1 - x0) * a / 6, y: y0 + (y1 - y0) * b / 6 };
      if (!insideRings([loop], p)) continue;
      let best = Infinity;
      for (let k = 0; k + 1 < chain.length && best > lim; k += 1) best = Math.min(best, segDist2(p, chain[k], chain[k + 1]));
      if (best > lim) return false;
    }
  }
  return true;
}
function cap(c2, from, h, outward) {
  const out = [];
  const a = { x: quot(from.x - c2.x, h), y: quot(from.y - c2.y, h) };
  const turn = a.x * outward.y - a.y * outward.x >= 0 ? 1 : -1;
  for (let k = 1; k < CAP_STEPS; k += 1) {
    const th = turn * PI2 * k / CAP_STEPS;
    const cs = dmath.cos(th);
    const sn = dmath.sin(th);
    out.push({ x: c2.x + (a.x * cs - a.y * sn) * h, y: c2.y + (a.x * sn + a.y * cs) * h });
  }
  return out;
}
function offsetRing(pts, half3, caps, normals = {}) {
  const n = pts.length;
  if (n < 2) return { refused: "fewer than two points" };
  const off = offsets(pts, half3, normals.start, normals.end);
  if (off === null) return { refused: "a repeated point" };
  let maxH = 0;
  for (const h of half3) if (h > maxH) maxH = h;
  const l = eraseLoops(off.left, pts, maxH);
  const r = eraseLoops(off.right, pts, maxH);
  if ("refused" in r) return r;
  if ("refused" in l) return l;
  const left2 = l.line;
  const right2 = r.line;
  const ring = [...right2];
  const endDir = unitOf2(sub(pts[n - 1], pts[n - 2]));
  if (caps[1] === "round") ring.push(...cap(pts[n - 1], right2[right2.length - 1], half3[n - 1], endDir));
  for (let i = left2.length - 1; i >= 0; i -= 1) ring.push(left2[i]);
  const startDir = unitOf2(sub(pts[0], pts[1]));
  if (caps[0] === "round") ring.push(...cap(pts[0], left2[0], half3[0], startDir));
  return { ring: area22(ring) < 0 ? ring.reverse() : ring, holes: [...l.holes, ...r.holes] };
}
function clipToArena(ring, reach) {
  let pts = ring.slice();
  const sides = [
    [1, 0, reach.x],
    [-1, 0, reach.x],
    [0, 1, reach.y],
    [0, -1, reach.y]
  ];
  for (const [ax, ay, lim] of sides) {
    if (pts.length === 0) break;
    const out = [];
    for (let i = 0; i < pts.length; i += 1) {
      const p = pts[i];
      const q3 = pts[i + 1 === pts.length ? 0 : i + 1];
      const dp = ax * p.x + ay * p.y - lim;
      const dq = ax * q3.x + ay * q3.y - lim;
      if (dp <= 0) out.push(p);
      if (dp < 0 && dq > 0 || dp > 0 && dq < 0) {
        const t = quot(dp * 1024, (dp - dq) * 1024);
        const x = p.x + (q3.x - p.x) * t;
        const y2 = p.y + (q3.y - p.y) * t;
        out.push(ax !== 0 ? { x: ax * lim, y: y2 } : { x, y: ay * lim });
      }
    }
    pts = out;
  }
  return pts;
}
function snapRing(ring) {
  const out = [];
  for (const q3 of ring) {
    const p = lp2(q3);
    const last = out[out.length - 1];
    if (last !== void 0 && last.x === p.x && last.y === p.y) continue;
    out.push(p);
    while (out.length >= 3) {
      const a = out[out.length - 3];
      const c2 = out[out.length - 1];
      if (a.x !== c2.x || a.y !== c2.y) break;
      out.splice(out.length - 2, 2);
    }
  }
  while (out.length > 1 && out[0].x === out[out.length - 1].x && out[0].y === out[out.length - 1].y) out.pop();
  if (out.length < 3 || area22(out) === 0) return null;
  return out;
}
function meets(a, b, c2, d) {
  const o1 = (b.x - a.x) * (c2.y - a.y) - (b.y - a.y) * (c2.x - a.x);
  const o2 = (b.x - a.x) * (d.y - a.y) - (b.y - a.y) * (d.x - a.x);
  const o3 = (d.x - c2.x) * (a.y - c2.y) - (d.y - c2.y) * (a.x - c2.x);
  const o4 = (d.x - c2.x) * (b.y - c2.y) - (d.y - c2.y) * (b.x - c2.x);
  if ((o1 > 0 && o2 < 0 || o1 < 0 && o2 > 0) && (o3 > 0 && o4 < 0 || o3 < 0 && o4 > 0)) return true;
  const on = (p, q3, r) => Math.min(p.x, q3.x) <= r.x && r.x <= Math.max(p.x, q3.x) && Math.min(p.y, q3.y) <= r.y && r.y <= Math.max(p.y, q3.y);
  return o1 === 0 && on(a, b, c2) || o2 === 0 && on(a, b, d) || o3 === 0 && on(c2, d, a) || o4 === 0 && on(c2, d, b);
}
function boxes(ring) {
  const n = ring.length;
  const b = new Float64Array(4 * n);
  for (let i = 0; i < n; i += 1) {
    const p = ring[i];
    const q3 = ring[i + 1 === n ? 0 : i + 1];
    b[4 * i] = Math.min(p.x, q3.x);
    b[4 * i + 1] = Math.min(p.y, q3.y);
    b[4 * i + 2] = Math.max(p.x, q3.x);
    b[4 * i + 3] = Math.max(p.y, q3.y);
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
      const c2 = ring[j];
      const c22 = ring[j + 1 === n ? 0 : j + 1];
      const adjacent = j === i + 1 || i === 0 && j === n - 1;
      if (!adjacent) {
        if (meets(a, a2, c2, c22)) return false;
        continue;
      }
      const mid = j === i + 1 ? a2 : a;
      const e1 = j === i + 1 ? a : a2;
      const e2 = j === i + 1 ? c22 : c2;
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
      const p = a[i];
      const p2 = a[i + 1 === a.length ? 0 : i + 1];
      for (let j = 0; j < m; j += 1) {
        if (br[4 * j] > ba[4 * i + 2] || br[4 * j + 2] < ba[4 * i] || br[4 * j + 1] > ba[4 * i + 3] || br[4 * j + 3] < ba[4 * i + 1]) continue;
        if (meets(p, p2, r[j], r[j + 1 === m ? 0 : j + 1])) return true;
      }
    }
  }
  return false;
}
function onRings(rings, q3) {
  for (const r of rings) {
    const m = r.length;
    for (let j = 0; j < m; j += 1) {
      const a = r[j];
      const b = r[j + 1 === m ? 0 : j + 1];
      if (Math.min(a.x, b.x) - ON_CM > q3.x || Math.max(a.x, b.x) + ON_CM < q3.x || Math.min(a.y, b.y) - ON_CM > q3.y || Math.max(a.y, b.y) + ON_CM < q3.y) continue;
      if (segDist2(q3, a, b) <= ON_CM * ON_CM) return true;
    }
  }
  return false;
}
var ON_CM = 2;
var SHRINK_CM = 5;
function clearOf(ring, earlier) {
  if (earlier.length === 0) return true;
  const n = ring.length;
  const on = ring.map((q3) => onRings(earlier, q3));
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
function mouthRing(pts, half3, startCap, earlier) {
  const n = pts.length;
  if (n < 2) return { refused: "fewer than two points" };
  const off = offsets(pts, half3);
  if (off === null) return { refused: "a repeated point" };
  let maxH = 0;
  for (const h of half3) if (h > maxH) maxH = h;
  const l = eraseLoops(off.left, pts, maxH);
  const rr = eraseLoops(off.right, pts, maxH);
  if ("refused" in rr) return rr;
  if ("refused" in l) return l;
  const left2 = l.line;
  const right2 = rr.line;
  const first = (line) => {
    for (let i = 0; i + 1 < line.length; i += 1) {
      let best = null;
      for (let r = 0; r < earlier.length; r += 1) {
        const ring2 = earlier[r];
        const m2 = ring2.length;
        for (let s = 0; s < m2; s += 1) {
          const x = segCross(line[i], line[i + 1], ring2[s], ring2[s + 1 === m2 ? 0 : s + 1]);
          if (x !== null && (best === null || x.t < best.t)) best = { ring: r, seg: s, t: x.t, at: x.at };
        }
      }
      if (best !== null) return { i, ring: best.ring, seg: best.seg, at: best.at };
    }
    return null;
  };
  const hl = first(left2);
  const hr = first(right2);
  if (hl === null || hr === null || hl.ring !== hr.ring) return { refused: "no mouth" };
  const river = earlier[hl.ring];
  const m = river.length;
  const fwd = [];
  for (let k = (hr.seg + 1) % m, guard = 0; guard < m; k = (k + 1) % m, guard += 1) {
    if (hr.seg === hl.seg) break;
    fwd.push(river[k]);
    if (k === hl.seg) break;
  }
  const bwd = [];
  for (let k = hr.seg, guard = 0; guard < m; k = (k - 1 + m) % m, guard += 1) {
    if (hr.seg === hl.seg) break;
    bwd.push(river[k]);
    if (k === (hl.seg + 1) % m) break;
  }
  const path = hr.seg === hl.seg ? [] : fwd.length <= bwd.length ? fwd : bwd;
  const ring = [...right2.slice(0, hr.i + 1), hr.at, ...path, hl.at];
  for (let i = hl.i; i >= 0; i -= 1) ring.push(left2[i]);
  const startDir = unitOf2(sub(pts[0], pts[1]));
  if (startCap === "round") ring.push(...cap(pts[0], left2[0], half3[0], startDir));
  return { ring: area22(ring) < 0 ? ring.reverse() : ring, holes: [...l.holes, ...rr.holes] };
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
  return out.length >= 3 && area22(out) !== 0 ? out : null;
}
function clearRing(ring) {
  const n = ring.length;
  const b = boxes(ring);
  const c2 = RING_CLEAR_CM * RING_CLEAR_CM;
  for (let v = 0; v < n; v += 1) {
    const q3 = ring[v];
    for (let s = 0; s < n; s += 1) {
      if (s === v || (s + 1) % n === v || s === (v + 1) % n || (s + 2) % n === v) continue;
      if (b[4 * s] - RING_CLEAR_CM > q3.x || b[4 * s + 2] + RING_CLEAR_CM < q3.x || b[4 * s + 1] - RING_CLEAR_CM > q3.y || b[4 * s + 3] + RING_CLEAR_CM < q3.y) continue;
      if (segDist2(q3, ring[s], ring[(s + 1) % n]) < c2) return false;
    }
  }
  return true;
}
function nearMiddles(ring) {
  const n = ring.length;
  const c2 = RING_CLEAR_CM * RING_CLEAR_CM;
  const out = [];
  for (let v = 0; v < n; v += 1) {
    const q3 = ring[v];
    for (let s = 0; s < n; s += 1) {
      if (s === v || (s + 1) % n === v || s === (v + 1) % n || (s + 2) % n === v) continue;
      const f2 = footOn(q3, ring[s], ring[(s + 1) % n]);
      if ((f2.x - q3.x) * (f2.x - q3.x) + (f2.y - q3.y) * (f2.y - q3.y) < c2) out.push({ x: (f2.x + q3.x) * 0.5, y: (f2.y + q3.y) * 0.5 });
    }
  }
  return out;
}
function ringsApart(a, b) {
  if (meetsAny(a, [b])) return false;
  const c2 = RING_CLEAR_CM * RING_CLEAR_CM;
  for (const [p, q3] of [
    [a, b],
    [b, a]
  ]) {
    const bq = boxes(q3);
    const m = q3.length;
    for (const v of p) {
      for (let s = 0; s < m; s += 1) {
        if (bq[4 * s] - RING_CLEAR_CM > v.x || bq[4 * s + 2] + RING_CLEAR_CM < v.x || bq[4 * s + 1] - RING_CLEAR_CM > v.y || bq[4 * s + 3] + RING_CLEAR_CM < v.y) continue;
        if (segDist2(v, q3[s], q3[(s + 1) % m]) < c2) return false;
      }
    }
  }
  return true;
}

// ../../s9-wt/plat/packages/site/src/water/polygons.ts
function estuaryId(river) {
  const n = river.lastIndexOf(":");
  return `water:estuary:${n >= 0 ? river.slice(n + 1) : "0"}`;
}
function splitEstuary(bodies, reach, mouth) {
  if (mouth !== "estuary" && mouth !== "delta") return bodies.slice();
  const out = [];
  let done = false;
  for (const b of bodies) {
    const course = b.course ?? [];
    const widths = b.widthProfile;
    if (done || b.kind !== "river" || course.length < 2 || widths === void 0 || widths.length !== course.length || !onRing(reach, course[course.length - 1])) {
      out.push(b);
      continue;
    }
    const arcs = arcLengths(course);
    const total = arcs[arcs.length - 1];
    const cut2 = total - ESTUARY_SPLIT_M * 100;
    if (cut2 < ESTUARY_SPLIT_M * 100) {
      out.push(b);
      continue;
    }
    done = true;
    let k = 1;
    while (k < course.length - 1 && arcs[k] <= cut2) k += 1;
    const { river: up, at, wAt } = upTo(b, course, widths, arcs, k, cut2);
    const tail = [at, ...course.slice(k)];
    const tailW = [wAt, ...Array.from(widths.slice(k))];
    if (tail.length > 1 && tail[1].x === at.x && tail[1].y === at.y) {
      tail.splice(1, 1);
      tailW.splice(1, 1);
    }
    const id = estuaryId(b.id);
    const river = { ...up, flowTo: id };
    const estuary = {
      id,
      kind: "estuary",
      face: { owner: id, level: 0 },
      shore: { role: "shore", entity: id },
      course: tail,
      widthProfile: Int32Array.from(tailW),
      flowFrom: b.id,
      ...b.flowTo !== void 0 ? { flowTo: b.flowTo } : {},
      lifecycle: b.lifecycle
    };
    out.push(river, estuary);
  }
  return out;
}
function upTo(b, course, widths, arcs, k, cut2) {
  const at = lp2(pointAtArc(course, arcs, cut2));
  const seg = arcs[k] - arcs[k - 1];
  const share = seg >= 1 ? quot(cut2 - arcs[k - 1], seg) : 0;
  const wAt = Math.round(widths[k - 1] + (widths[k] - widths[k - 1]) * share);
  const head = course.slice(0, k);
  const headW = Array.from(widths.slice(0, k));
  const last = head[head.length - 1];
  if (last.x !== at.x || last.y !== at.y) {
    head.push(at);
    headW.push(wAt);
  }
  const river = { ...b, course: head, widthProfile: Int32Array.from(headW) };
  if (b.controls !== void 0) {
    river.controls = b.controls.filter((c2) => nearestOnLine(lineOf(course), c2.at).arc <= cut2);
    river.nextControl = b.nextControl ?? river.controls.length;
  }
  return { river, at, wAt };
}
function unit(a, b) {
  return unitOf2({ x: b.x - a.x, y: b.y - a.y });
}
function chainOf(body, reach, earlier) {
  const course = body.course ?? [];
  const widths = body.widthProfile;
  if (course.length < 2 || widths === void 0 || widths.length !== course.length) return null;
  const pts = course.map((q3) => lp2(q3));
  const half3 = Array.from(widths, (w) => w * 0.5);
  let startOut = false;
  let endOut = false;
  let joined = false;
  const first = unit(course[1], course[0]);
  if (first !== null && onRing(reach, course[0])) {
    startOut = true;
    pts.unshift(prolonged(course[0], first, widths[0] + 100, half3[0], reach));
    half3.unshift(half3[0]);
  }
  const n = course.length;
  const lastDir = unit(course[n - 2], course[n - 1]);
  if (lastDir !== null && onRing(reach, course[n - 1])) {
    endOut = true;
    pts.push(prolonged(course[n - 1], lastDir, widths[n - 1] + 100, half3[half3.length - 1], reach));
    half3.push(half3[half3.length - 1]);
  } else if (body.flowTo !== void 0) {
    let best = null;
    for (const e of earlier) {
      const line = e.course;
      if (line === void 0 || line.length < 2) continue;
      const near = nearestOnLine(lineOf(line), course[n - 1]);
      if (best === null || near.dist2 < best.d2) best = { p: pointAtArc(line, arcLengths(line), near.arc), d2: near.dist2 };
    }
    if (best !== null && best.d2 <= JOIN_REACH_CM * JOIN_REACH_CM) {
      pts.push(lp2(best.p));
      half3.push(half3[half3.length - 1]);
      joined = true;
    }
  }
  return { pts, half: half3, startOut, endOut, joined };
}
function prolonged(at, dir, ext0, h, reach) {
  let ext = ext0;
  for (let i = 0; i < PROLONG_DOUBLINGS; i += 1) {
    const x = at.x + dir.x * ext;
    const y2 = at.y + dir.y * ext;
    if (ringGap(reach, { x: x - dir.y * h, y: y2 + dir.x * h }) < 0 && ringGap(reach, { x: x + dir.y * h, y: y2 - dir.x * h }) < 0) break;
    ext *= 2;
  }
  return lp2({ x: at.x + dir.x * ext, y: at.y + dir.y * ext });
}
var PROLONG_DOUBLINGS = 6;
var JOIN_REACH_CM = 1e4;
function simplifyChain(pts, half3) {
  const n = pts.length;
  if (n <= 2) return { pts: pts.slice(), half: half3.slice() };
  const keep = new Uint8Array(n);
  keep[0] = 1;
  keep[n - 1] = 1;
  const stack = [[0, n - 1]];
  const tol2 = SIMPLIFY_CM * SIMPLIFY_CM;
  while (stack.length > 0) {
    const [a, b] = stack.pop();
    if (b - a < 2) continue;
    const pa = pts[a];
    const pb = pts[b];
    const len = Math.sqrt((pb.x - pa.x) * (pb.x - pa.x) + (pb.y - pa.y) * (pb.y - pa.y));
    let worst = -1;
    let worstD = 0;
    for (let i = a + 1; i < b; i += 1) {
      const d2 = segDist2(pts[i], pa, pb);
      const t = len >= 1 ? Math.min(1, Math.max(0, quot((pts[i].x - pa.x) * (pb.x - pa.x) + (pts[i].y - pa.y) * (pb.y - pa.y), len * len))) : 0;
      const dw = Math.abs(half3[a] + (half3[b] - half3[a]) * t - half3[i]);
      const over = Math.max(d2 > tol2 ? d2 : 0, dw > SIMPLIFY_CM ? dw * dw : 0);
      if (over > worstD) {
        worstD = over;
        worst = i;
      }
    }
    if (worst < 0) continue;
    keep[worst] = 1;
    stack.push([worst, b], [a, worst]);
  }
  const out = [];
  const hw = [];
  for (let i = 0; i < n; i += 1) {
    if (keep[i] === 0) continue;
    out.push(pts[i]);
    hw.push(half3[i]);
  }
  return { pts: out, half: hw };
}
var SIMPLIFY_CM = 50;
function partsOf(rings) {
  const outers = [];
  const holes = [];
  for (const r of rings) {
    const a = area22(r);
    if (Math.abs(a) < 2 * SLIVER_AREA_CM2) continue;
    if (a > 0) outers.push({ ring: r.slice(), area: a, holes: [] });
    else holes.push(r.slice());
  }
  for (const h of holes) {
    let best = -1;
    for (let i = 0; i < outers.length; i += 1) {
      if (!insideRings([outers[i].ring], h[0]) && !onBoundary(outers[i].ring, h[0])) continue;
      if (best < 0 || outers[i].area < outers[best].area) best = i;
    }
    if (best >= 0) outers[best].holes.push(h);
  }
  return outers.map((o) => [o.ring, ...o.holes]);
}
function onBoundary(ring, q3) {
  return ringsDist2([ring], q3) === 0;
}
function partsWithSeeds(body, rings) {
  const course = body.course ?? [];
  const depth2 = SEED_DEPTH_CM * SEED_DEPTH_CM;
  const parts = [];
  const lost = [];
  for (const part2 of partsOf(rings)) {
    const seeds = [];
    for (const q3 of course) {
      if (!insideRings(part2, q3)) continue;
      if (ringsDist2(part2, q3) < depth2) continue;
      seeds.push(lp2(q3));
    }
    if (seeds.length === 0) {
      const q3 = interiorSeed(part2);
      if (q3 !== null) seeds.push(q3);
    }
    if (seeds.length > 0) parts.push({ rings: part2, seeds });
    else {
      let a2 = 0;
      for (const r of part2) a2 += area22(r);
      lost.push(Math.abs(a2) * 0.5);
    }
  }
  return { parts, lost };
}
function interiorSeed(part2) {
  const outer = part2[0];
  const n = outer.length;
  const depth2 = SEED_DEPTH_CM * SEED_DEPTH_CM;
  for (let i = 0; i < n; i += 1) {
    const a = outer[i];
    const b = outer[i + 1 === n ? 0 : i + 1];
    const u = unit(a, b);
    if (u === null) continue;
    for (let d = SEED_DEPTH_CM + 1, k = 0; k < 4; d *= 2, k += 1) {
      const q3 = lp2({ x: (a.x + b.x) * 0.5 - u.y * d, y: (a.y + b.y) * 0.5 + u.x * d });
      if (insideRings(part2, q3) && ringsDist2(part2, q3) >= depth2) return q3;
    }
  }
  return null;
}
var PART_DROPPED = `a part with no point ${String(SEED_DEPTH_CM)} cm inside, dropped: `;
function withVertex(ring, seg, q3) {
  const n = ring.length;
  const a = ring[seg];
  const b = ring[(seg + 1) % n];
  if (a.x === q3.x && a.y === q3.y) return { ring: ring.slice(), at: seg };
  if (b.x === q3.x && b.y === q3.y) return { ring: ring.slice(), at: (seg + 1) % n };
  return { ring: [...ring.slice(0, seg + 1), q3, ...ring.slice(seg + 1)], at: seg + 1 };
}
function estuaryPair(river, estuary, reach, earlier, covered2) {
  const rc = river.course ?? [];
  const ec = estuary.course ?? [];
  const rw = river.widthProfile;
  const ew = estuary.widthProfile;
  if (rc.length < 2 || ec.length < 2 || rw === void 0 || ew === void 0) return "course";
  const joined = { ...river, course: [...rc, ...ec.slice(1)], widthProfile: Int32Array.from([...Array.from(rw), ...Array.from(ew).slice(1)]) };
  if (estuary.flowTo !== void 0) joined.flowTo = estuary.flowTo;
  else delete joined.flowTo;
  const chain = chainOf(joined, reach, earlier);
  if (chain === null) return "course";
  const simple = simplifyChain(chain.pts, chain.half);
  const fast = fastRings(joined, simple, chain, [], reach, covered2);
  if (typeof fast === "string") return fast;
  const cut2 = ec[0];
  const n = leftNormal(rc[rc.length - 2], ec[1]);
  if (n === void 0) return "cut";
  const outer = fast[0];
  const l = rayHit([outer], cut2, n);
  const r = rayHit([outer], cut2, { x: -n.x, y: -n.y });
  if (l === null || r === null) return "cut";
  const L = lp2(l.at);
  const R2 = lp2(r.at);
  let ring = outer;
  let iL;
  let iR;
  if (l.seg > r.seg) {
    const a2 = withVertex(ring, l.seg, L);
    const b2 = withVertex(a2.ring, r.seg, R2);
    ring = b2.ring;
    iR = b2.at;
    iL = a2.at + (b2.ring.length > a2.ring.length && b2.at <= a2.at ? 1 : 0);
  } else {
    const a2 = withVertex(ring, r.seg, R2);
    const b2 = withVertex(a2.ring, l.seg, L);
    ring = b2.ring;
    iL = b2.at;
    iR = a2.at + (b2.ring.length > a2.ring.length && b2.at <= a2.at ? 1 : 0);
  }
  if (iL === iR) return "cut";
  const m = ring.length;
  const side = (from, to) => {
    const out2 = [];
    for (let k = from; ; k = (k + 1) % m) {
      out2.push(ring[k]);
      if (k === to) break;
    }
    return out2;
  };
  const a = side(iL, iR);
  const b = side(iR, iL);
  const mid = rc[rc.length >> 1];
  const riverSide = insideRings([a], mid) ? a : insideRings([b], mid) ? b : null;
  if (riverSide === null) return "cut";
  const estSide = riverSide === a ? b : a;
  const holes = fast.slice(1);
  const out = { river: [riverSide], estuary: [estSide] };
  for (const h of holes) (insideRings([riverSide], h[0]) ? out.river : out.estuary).push(h);
  for (const q3 of [riverSide, estSide]) {
    if (area22(q3) === 0 || !isSimple(q3) || !clearRing(q3)) return "cut";
  }
  return out;
}
function waterPolygons(bodies, reach, opts = {}) {
  const frameRing = [outerRing(reach)];
  const reaches = [];
  const dropped = [];
  const fallbacks = [];
  const warnings = [];
  let covered2 = [];
  const earlier = [];
  const split = splitEstuary(bodies, reach, opts.mouth);
  const keep = (body, made) => {
    const rings = tipsCut(made, reach, covered2);
    const { parts, lost } = partsWithSeeds(body, rings);
    if (parts.length === 0) {
      dropped.push({ id: body.id, reason: "empty" });
      return false;
    }
    for (const a of lost) fallbacks.push({ id: body.id, why: `${PART_DROPPED}${String(Math.round(a * 1e-4))} m\xB2` });
    reaches.push({ body: endedAtWater(body, parts.flatMap((p) => p.rings), reaches, reach), parts });
    covered2 = [...covered2, ...parts.flatMap((p) => p.rings)];
    return true;
  };
  for (let bi = 0; bi < split.length; bi += 1) {
    let body = split[bi];
    const next = split[bi + 1];
    if (next !== void 0 && next.kind === "estuary" && next.flowFrom === body.id && body.flowTo === next.id) {
      bi += 1;
      const original = bodies.find((b) => b.id === body.id);
      const fallbacksBefore = fallbacks.length;
      const pair = opts.slowOnly === true ? "slow only" : estuaryPair(body, next, reach, earlier, covered2);
      if (typeof pair !== "string") {
        earlier.push(body, next);
        const before2 = reaches.length;
        if (keep(body, pair.river) && keep(next, pair.estuary)) continue;
        reaches.length = before2;
        fallbacks.length = fallbacksBefore;
        const others = dropped.filter((d) => d.id !== body.id && d.id !== next.id);
        dropped.length = 0;
        dropped.push(...others);
        covered2 = reaches.flatMap((r) => r.parts.flatMap((p) => p.rings));
        earlier.length -= 2;
      }
      fallbacks.push({ id: next.id, why: `estuary not split: ${typeof pair === "string" ? pair : "a side without a seed"}` });
      body = original;
    }
    const chain = chainOf(body, reach, earlier);
    earlier.push(body);
    if (chain === null) {
      dropped.push({ id: body.id, reason: "course" });
      continue;
    }
    const simple = simplifyChain(chain.pts, chain.half);
    const fast = opts.slowOnly === true ? "slow only" : fastRings(body, simple, chain, split, reach, covered2);
    let rings;
    if (typeof fast !== "string") rings = fast;
    else {
      fallbacks.push({ id: body.id, why: fast });
      const slow = slowRings(simple, frameRing, covered2);
      if (!slow.ok) {
        if (slow.code === "E_DEGENERATE") {
          dropped.push({ id: body.id, reason: "empty" });
          continue;
        }
        return err(slow.code, `water ${body.id}: ${slow.detail}`);
      }
      warnings.push(...slow.warnings);
      const edged = provedOnEdge(slow.value, reach, covered2);
      let proved;
      if ("rings" in edged) proved = edged.rings;
      else {
        proved = edged.tries[edged.tries.length - 1].cause;
        const m = mendedRings(edged.tries, simple, frameRing, reach, covered2);
        if (typeof m === "string") proved = `${proved}; ${m}`;
        else if (m !== null) {
          fallbacks.push({ id: body.id, why: `${MENDED}${m.how.join(", ")}` });
          warnings.push(...m.warnings);
          proved = m.rings;
        }
      }
      if (typeof proved === "string") {
        fallbacks[fallbacks.length - 1] = { id: body.id, why: `${fast}${KERNEL_RING}${proved}` };
        dropped.push({ id: body.id, reason: "refused" });
        continue;
      }
      rings = proved;
    }
    if (keep(body, rings)) earlier[earlier.length - 1] = reaches[reaches.length - 1].body;
  }
  return ok({ reaches, dropped, fallbacks }, foldWarnings(warnings));
}
var KERNEL_RING = "; the kernel's ring: ";
function proveRings(rings, covered2) {
  for (let i = 0; i < rings.length; i += 1) {
    if (!isSimple(rings[i])) return "not simple";
    if (!clearRing(rings[i])) return "near-touch";
    for (let j = i + 1; j < rings.length; j += 1) if (!ringsApart(rings[i], rings[j])) return "rings meet";
    if (!clearOf(rings[i], covered2)) return "meets an earlier body";
  }
  return null;
}
var FIXED_BAND_CM = 2;
function fixedVertices(reach, covered2, cuts = []) {
  return (q3) => onRing(reach, q3) || cuts.some((c2) => Math.abs(c2.x - q3.x) <= FIXED_BAND_CM && Math.abs(c2.y - q3.y) <= FIXED_BAND_CM) || covered2.length > 0 && ringsDist2(covered2, q3) <= FIXED_BAND_CM * FIXED_BAND_CM;
}
function provedRings(rings, reach, covered2) {
  const fixed = fixedVertices(reach, covered2);
  const out = [];
  for (const r of rings) {
    const c2 = cleanRing(r, fixed);
    if (c2 === null || area22(r) < 0 && Math.abs(area22(c2)) < 2 * SLIVER_AREA_CM2) continue;
    out.push(c2);
  }
  const cause = proveRings(out, covered2);
  return cause === null ? out : `not clear (${cause})`;
}
var OVERLAY_REACH_CM = 37;
var MENDED = "mended on the kernel's rings: ";
function withoutRepeats(ring) {
  const out = ring.filter((q3, i) => i === 0 || q3.x !== ring[i - 1].x || q3.y !== ring[i - 1].y);
  while (out.length > 1 && out[0].x === out[out.length - 1].x && out[0].y === out[out.length - 1].y) out.pop();
  return out;
}
function edgeRings(rings, reach) {
  const onto = (v, lim) => {
    const gap = Math.abs(lim - Math.abs(v));
    return gap > 0 && gap <= OVERLAY_REACH_CM ? Math.sign(v) * lim : v;
  };
  const out = rings.map((r) => {
    if (r.every((q3) => onto(q3.x, reach.x) === q3.x && onto(q3.y, reach.y) === q3.y)) return r;
    const moved = withoutRepeats(r.map((q3) => ({ x: onto(q3.x, reach.x), y: onto(q3.y, reach.y) })));
    return moved.length >= 3 ? moved : r;
  });
  return out.every((r, i) => r === rings[i]) ? rings : out;
}
function provedOnEdge(made, reach, covered2) {
  const tries = [];
  const edged = edgeRings(made, reach);
  for (const rings of edged === made ? [made] : [edged, made]) {
    const proved = provedRings(rings, reach, covered2);
    if (typeof proved !== "string") return { rings: proved };
    tries.push({ rings, cause: proved });
  }
  return { tries };
}
function mendStep(rings, reach, covered2, every = false) {
  const fixed = fixedVertices(reach, covered2);
  const out = [];
  const how = /* @__PURE__ */ new Set();
  for (const r of rings) {
    const c2 = cleanRing(r, fixed);
    if (c2 === null || area22(r) < 0 && Math.abs(area22(c2)) < 2 * SLIVER_AREA_CM2) continue;
    const welded = weldRing(c2, covered2, reach);
    const w = covered2.length === 0 ? c2 : dropFolds(welded, reach, every);
    if (welded !== c2) how.add("its banks drawn onto the shore they lie beside");
    else if (w.length < c2.length) how.add("a fold along the shore dropped");
    if (every && covered2.length > 0) {
      const kept = dropFolds(welded, reach);
      const lost = Math.round((area22(kept) - area22(w)) * 5e-5);
      const gone = kept.filter((q3) => !w.includes(q3));
      if (lost > 0 && gone.length > 0) {
        const at = gone.reduce((m, q3) => q3.x < m.x || q3.x === m.x && q3.y < m.y ? q3 : m);
        how.add(`corners of ${String(lost)} m\xB2 in all from (${String(at.x)}, ${String(at.y)}) cut off`);
      }
    }
    const j = dropJogs(w, fixed);
    if (j.length < w.length) how.add("a jog of the bank dropped");
    out.push(j);
  }
  return { rings: out, how: [...how], left: proveRings(out, covered2) ?? (throughWater(out, covered2) ? "through an earlier body" : null) };
}
function mendedRings(tries, simple, frameRing, reach, covered2) {
  const whole = wholeRings(tries, simple, frameRing, reach, covered2, false);
  if (covered2.length === 0 || whole !== null) return whole;
  const cut2 = wholeRings(tries, simple, frameRing, reach, covered2, true);
  if (cut2 !== null) return cut2;
  const parts = stepThree(tries, simple, reach, covered2, false);
  return parts !== null && typeof parts !== "string" ? parts : stepThree(tries, simple, reach, covered2, true);
}
function wholeRings(tries, simple, frameRing, reach, covered2, every) {
  let narrow = null;
  for (const t of tries) {
    if (t.cause !== NEAR_TOUCH && t.cause !== MEETS_EARLIER) continue;
    const s = mendStep(t.rings, reach, covered2, every);
    if (s.left === null) return { rings: s.rings, how: s.how, warnings: [] };
    if (s.left === "near-touch" && narrow === null) narrow = s.rings;
  }
  const half3 = narrow === null ? null : neckHalf(simple, narrow);
  const again = half3 === null ? null : slowRings({ pts: simple.pts, half: half3 }, frameRing, covered2.slice());
  if (again !== null && again.ok) {
    const edged = edgeRings(again.value, reach);
    for (const rings of edged === again.value ? [edged] : [edged, again.value]) {
      const s = mendStep(rings, reach, covered2, every);
      if (s.left === null) return { rings: s.rings, how: ["a neck of land cut through", ...s.how], warnings: again.warnings };
    }
  }
  return null;
}
function stepThree(tries, simple, reach, covered2, every) {
  let short = null;
  for (const t of tries) {
    const s = mendStep(t.rings, reach, covered2, every);
    const kept = soundParts(s.rings, simple, reach, covered2);
    if (typeof kept === "string") short ??= kept;
    else if (kept !== null) return { rings: kept.rings, how: [...s.how, ...kept.how], warnings: [] };
  }
  return short;
}
var END_GAP_CM = 100;
function lastInside(rings, line, arcs) {
  const length = arcs[arcs.length - 1];
  let at = Math.floor(length * 0.01) * 100;
  while (at >= 0 && !insideRings(rings, pointAtArc(line, arcs, at))) at -= 100;
  while (at >= 0 && at + 1 < length && insideRings(rings, pointAtArc(line, arcs, at + 1))) at += 1;
  return at;
}
function endedAtWater(body, rings, earlier, reach) {
  const course = body.course ?? [];
  const widths = body.widthProfile;
  if (earlier.length === 0 || course.length < 2 || widths === void 0 || widths.length !== course.length || insideRings(rings, course[course.length - 1])) return body;
  const arcs = arcLengths(course);
  const length = arcs[arcs.length - 1];
  const own = lastInside(rings, course, arcs);
  if (own < 0) return body;
  for (let cut2 = own + 1; cut2 <= Math.min(own + END_GAP_CM, length); cut2 += 1) {
    const q3 = pointAtArc(course, arcs, cut2);
    const into = earlier.find((e) => insideRings(e.parts.flatMap((p) => p.rings), q3));
    if (into === void 0) continue;
    const water = earlier.flatMap((e) => e.parts.flatMap((p) => p.rings));
    let land = false;
    for (let s = cut2; !land && s < length + 100; s += 100) {
      const z = pointAtArc(course, arcs, s);
      land = !insideRings(water, z) && Math.abs(z.x) < reach.x && Math.abs(z.y) < reach.y;
    }
    if (!land) return body;
    let k = 1;
    while (k < course.length - 1 && arcs[k] <= cut2) k += 1;
    return { ...upTo(body, course, widths, arcs, k, cut2).river, flowTo: into.body.id };
  }
  return body;
}
function endsInLand(rings, chain, reach, covered2) {
  if (insideRings(rings, chain[chain.length - 1])) return false;
  const arcs = arcLengths(chain);
  const at = lastInside(rings, chain, arcs);
  if (at < 0) return true;
  for (let d = 1; d <= END_GAP_CM; d += 1) {
    const q3 = pointAtArc(chain, arcs, at + d);
    if (insideRings(covered2, q3) || Math.abs(q3.x) >= reach.x || Math.abs(q3.y) >= reach.y) return false;
  }
  return true;
}
function soundParts(rings, simple, reach, covered2) {
  const line = lineOf(simple.pts);
  const kept = [];
  const left2 = [];
  let keptArea = 0;
  let leftArea = 0;
  let keptTo = 0;
  let longest = 0;
  for (const part2 of partsOf(rings)) {
    const area = part2.reduce((s, r) => s + area22(r), 0) * 0.5;
    const arcs = part2[0].map((q3) => nearestOnLine(line, q3).arc);
    const to = arcs.reduce((m, v) => Math.max(m, v));
    if (proveRings(part2, covered2) === null && !throughWater(part2, covered2)) {
      kept.push(...part2);
      keptArea += area;
      keptTo = Math.max(keptTo, to);
      longest = Math.max(longest, to - arcs.reduce((m, v) => Math.min(m, v)));
    } else {
      leftArea += area;
      left2.push({ area, at: part2[0].reduce((m, q3) => q3.x < m.x || q3.x === m.x && q3.y < m.y ? q3 : m), to });
    }
  }
  if (keptArea <= leftArea || proveRings(kept, covered2) !== null) return null;
  if (endsInLand(kept, simple.pts, reach, covered2)) return "its sound parts end in dry land";
  const width = 2 * simple.half.reduce((m, h) => Math.max(m, h), 0);
  if (longest < 2 * width) return `no sound part as long as twice its width of ${String(Math.round(width))} cm`;
  const how = rings.some((r) => Math.abs(area22(r)) < 2 * SLIVER_AREA_CM2) ? ["shards dropped"] : [];
  for (const p of left2) how.push(`a part of ${String(Math.round(p.area * 1e-4))} m\xB2 at (${String(p.at.x)}, ${String(p.at.y)}) left out${p.to > keptTo ? ", where its course goes on" : ""}`);
  return { rings: kept, how };
}
var NEAR_TOUCH = "not clear (near-touch)";
var MEETS_EARLIER = "not clear (meets an earlier body)";
function neckHalf(simple, rings) {
  const { pts, half: half3 } = simple;
  const wide = new Uint8Array(pts.length);
  let any = false;
  for (const m of rings.flatMap((r) => nearMiddles(r))) {
    if (insideRings(rings, m)) continue;
    any = true;
    for (let i = 0; i + 1 < pts.length; i += 1) {
      const d = Math.max(half3[i], half3[i + 1]) + 2 * RING_CLEAR_CM;
      if (segDist2(m, pts[i], pts[i + 1]) <= d * d) wide[i] = wide[i + 1] = 1;
    }
  }
  return any ? half3.map((h, i) => wide[i] === 1 ? h + RING_CLEAR_CM : h) : null;
}
function weldRing(ring, covered2, reach) {
  let any = false;
  const out = ring.map((q3) => {
    if (onRing(reach, q3)) return q3;
    let best = null;
    let bestD = Infinity;
    for (const r of covered2) {
      for (let i = 0; i < r.length; i += 1) {
        const f2 = footOn(q3, r[i], r[i + 1 === r.length ? 0 : i + 1]);
        const d = (f2.x - q3.x) * (f2.x - q3.x) + (f2.y - q3.y) * (f2.y - q3.y);
        if (d < bestD) {
          bestD = d;
          best = f2;
        }
      }
    }
    if (best === null || bestD <= FIXED_BAND_CM * FIXED_BAND_CM || bestD > OVERLAY_REACH_CM * OVERLAY_REACH_CM) return q3;
    any = true;
    return lp2(best);
  });
  if (!any) return ring;
  const kept = withoutRepeats(out);
  return kept.length >= 3 ? kept : ring;
}
function dropFolds(ring, reach, every = false) {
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
    if (!every && (a2 <= b2 ? segDist2(a, v, b) : segDist2(b, v, a)) > OVERLAY_REACH_CM * OVERLAY_REACH_CM) continue;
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
function throughWater(rings, covered2) {
  const on = (q3) => ringsDist2(covered2, q3) <= FIXED_BAND_CM * FIXED_BAND_CM;
  return rings.some(
    (r) => r.some((a, i) => {
      const b = r[i + 1 === r.length ? 0 : i + 1];
      const m = { x: (a.x + b.x) * 0.5, y: (a.y + b.y) * 0.5 };
      return insideRings(covered2, m) && ringsDist2(covered2, m) > OVERLAY_REACH_CM * OVERLAY_REACH_CM && on(a) && on(b);
    })
  );
}
var TIP_TAN = 0.017455064928217585;
var TIP_CUT_CM = 100;
function squareTips(ring, reach) {
  let out = ring;
  for (let pass = 0; pass <= ring.length; pass += 1) {
    const next = cutTip(out, reach) ?? cutTip(out.slice().reverse(), reach)?.reverse();
    if (next === void 0) break;
    out = next;
  }
  return out;
}
function tipsCut(rings, reach, covered2) {
  const cut2 = rings.map((r) => squareTips(r, reach));
  return cut2.some((r, i) => r !== rings[i]) && proveRings(cut2, covered2) === null ? cut2 : rings;
}
function cutTip(r, reach) {
  const n = r.length;
  const at = (k) => r[(k % n + n) % n];
  for (let i = 0; i < n; i += 1) {
    const v = r[i];
    const q3 = at(i - 1);
    const p = at(i + 1);
    const ax = Math.abs(v.x) === reach.x && q3.x === v.x ? "x" : Math.abs(v.y) === reach.y && q3.y === v.y ? "y" : null;
    if (ax === null || p[ax] === v[ax]) continue;
    const dot = (q3.x - v.x) * (p.x - v.x) + (q3.y - v.y) * (p.y - v.y);
    const cross = (q3.x - v.x) * (p.y - v.y) - (q3.y - v.y) * (p.x - v.x);
    if (dot <= 0 || Math.abs(cross) >= TIP_TAN * dot) continue;
    const depth = (z) => Math.abs(z[ax] - v[ax]);
    let k = 1;
    while (k < n - 1 && depth(at(i + k)) <= TIP_CUT_CM) k += 1;
    const a = at(i + k - 1);
    const b = at(i + k);
    if (depth(b) <= TIP_CUT_CM) continue;
    const al = ax === "x" ? "y" : "x";
    const way = Math.sign(q3[al] - v[al]);
    const foot = Math.round(a[al] + (b[al] - a[al]) * quot(TIP_CUT_CM - depth(a), depth(b) - depth(a)));
    let back = 1;
    while (back < n - k && at(i - back)[ax] === v[ax] && (at(i - back)[al] - foot) * way < TIP_CUT_CM) back += 1;
    if ((foot - v[al]) * way <= 0 || at(i - back)[ax] !== v[ax]) continue;
    const on = { ...v, [al]: foot };
    const inside = { ...on, [ax]: v[ax] - Math.sign(v[ax]) * TIP_CUT_CM };
    const out = [on, inside];
    for (let j = k; j <= n - back; j += 1) out.push(at(i + j));
    return out;
  }
  return void 0;
}
function slowRings(simple, frameRing, covered2) {
  const warnings = [];
  const buf = buffer([simple.pts], simple.half, "round", "round");
  if (!buf.ok) return buf;
  warnings.push(...buf.warnings);
  const clip = booleans("intersection", buf.value, frameRing, "nonzero");
  if (!clip.ok) return clip;
  warnings.push(...clip.warnings);
  if (covered2.length === 0) return ok(clip.value, warnings);
  const diff = booleans("difference", clip.value, covered2, "nonzero");
  if (!diff.ok) return diff;
  warnings.push(...diff.warnings);
  return ok(diff.value, warnings);
}
function leftNormal(a, b) {
  const u = unit(a, b);
  return u === null ? void 0 : { x: -u.y, y: u.x };
}
function fastRings(body, simple, chain, bodies, reach, covered2) {
  const course = body.course ?? [];
  let startNormal;
  let endNormal;
  const estuary = body.flowTo === void 0 ? void 0 : bodies.find((b) => b.id === body.flowTo && b.kind === "estuary" && b.flowFrom === body.id);
  if (estuary !== void 0 && estuary.course !== void 0 && estuary.course.length >= 2 && course.length >= 2) endNormal = leftNormal(course[course.length - 2], estuary.course[1]);
  const from = body.kind === "estuary" && body.flowFrom !== void 0 ? bodies.find((b) => b.id === body.flowFrom) : void 0;
  if (from !== void 0 && from.course !== void 0 && from.course.length >= 2 && course.length >= 2) startNormal = leftNormal(from.course[from.course.length - 2], course[1]);
  const startCap = chain.startOut || startNormal !== void 0 ? "flat" : "round";
  const endCap = chain.endOut || endNormal !== void 0 ? "flat" : "round";
  const raw = chain.joined ? mouthRing(simple.pts, simple.half, startCap, covered2) : offsetRing(simple.pts, simple.half, [startCap, endCap], { ...startNormal !== void 0 ? { start: startNormal } : {}, ...endNormal !== void 0 ? { end: endNormal } : {} });
  if ("refused" in raw) return `${chain.joined ? "mouth" : "offset"}: ${raw.refused}`;
  const snapped = snapRing(clipToArena(raw.ring, reach));
  const cuts = [];
  const n = simple.pts.length;
  if (endNormal !== void 0) for (const sgn of [1, -1]) cuts.push({ x: Math.round(simple.pts[n - 1].x + sgn * endNormal.x * simple.half[n - 1]), y: Math.round(simple.pts[n - 1].y + sgn * endNormal.y * simple.half[n - 1]) });
  if (startNormal !== void 0) for (const sgn of [1, -1]) cuts.push({ x: Math.round(simple.pts[0].x + sgn * startNormal.x * simple.half[0]), y: Math.round(simple.pts[0].y + sgn * startNormal.y * simple.half[0]) });
  const ring = snapped === null ? null : cleanRing(snapped, fixedVertices(reach, covered2, cuts));
  if (ring === null) return "empty";
  if (ring.some((q3) => !onRing(reach, q3) && ringGap(reach, q3) < RING_CLEAR_CM)) return "near the edge";
  const rings = [ring];
  for (const h of raw.holes) {
    if (h.some((q3) => Math.abs(q3.x) >= reach.x || Math.abs(q3.y) >= reach.y)) return "hole at the edge";
    const sh = snapRing(h);
    const hole = sh === null ? null : cleanRing(sh);
    if (hole === null || Math.abs(area22(hole)) < 2 * SLIVER_AREA_CM2) continue;
    if (!insideRings([ring], hole[0])) return "hole outside";
    rings.push(area22(hole) > 0 ? hole.reverse() : hole);
  }
  return proveRings(rings, covered2) ?? rings;
}
function foldWarnings(ws) {
  const out = [];
  for (const w of ws) {
    const same = out.find((o) => o.code === w.code);
    if (same === void 0) out.push({ code: w.code, count: w.count });
    else same.count += w.count;
  }
  return out;
}

// fuzz.mts
var pt = (x, y2) => ({ x, y: y2 });
var R = { x: 8e4, y: 8e4 };
var wb = (id, kind, c2, w, e = {}) => ({ id, kind, course: c2, widthProfile: Int32Array.from(c2.map(() => w)), ...e });
for (const d of [4e4, 300, 150, 110, 100, 90, 60, 35]) {
  const n = Math.min(400, Math.ceil(3e4 / d));
  const sh = [pt(-4e4, -2e3), pt(4e4, -2e3), pt(4e4, 0), ...Array.from({ length: n }, (_, i) => pt((n - i) * d, i % 2 === 0 ? 0 : 0)), pt(-4e4, 0)];
  const far = [pt(-4e4, 4e3), pt(4e4, 4e3), pt(4e4, 6e3), pt(-4e4, 6e3)];
  const w = 2924, dx = 10990;
  const ring = [pt(0, 0), ...Array.from({ length: Math.ceil(w / d) - 1 }, (_, i) => pt((i + 1) * d, 0)), pt(w, 0), pt(w + dx, 4e3), pt(dx, 4e3)];
  const m = mendStep([ring], R, [sh, far]);
  console.log("shore vertices", d, "cm apart: made", area22(ring) / 2e4, "left", m.rings.map((q3) => area22(q3) / 2e4), m.how, m.left);
}
var q2 = 11;
var rnd = (n) => {
  q2 = q2 * 48271 % 2147483647;
  return q2 % n;
};
var t0 = Date.now();
var c = { runs: 0, bodies: 0, cut: 0, kept: 0, endOff: 0, notInto: 0, ownBeyond: 0, landEndNear: 0 };
var odd = [];
while (Date.now() - t0 < 6e4) {
  const nT = 2;
  const river = wb("water:river:0", "river", [pt(-8e4, 0), pt(8e4, 0)], 2e3);
  const ts = Array.from({ length: nT }, (_, i) => wb("water:tributary:" + i, "tributary", Array.from({ length: 2 + rnd(5) }, (_x, j) => pt(100 * (rnd(300) - 150), j === 0 ? 100 * (40 + rnd(200)) : 100 * (rnd(200) - 100))), 300 + 100 * rnd(20), rnd(2) ? { flowTo: "water:river:0" } : {}));
  const p = waterPolygons([river, ...ts], R);
  if (!p.ok) continue;
  c.runs += 1;
  p.value.reaches.forEach((r, k) => {
    if (k === 0) return;
    c.bodies += 1;
    const o = ts.find((t) => t.id === r.body.id);
    if (r.body === o) {
      c.kept += 1;
      return;
    }
    c.cut += 1;
    const e = r.body.course.at(-1);
    const into = p.value.reaches.find((z) => z.body.id === r.body.flowTo);
    const ir = into.parts.flatMap((z) => z.rings);
    const own = r.parts.flatMap((z) => z.rings);
    if (Math.sqrt(ringsDist2(ir, e)) > 101) {
      c.endOff += 1;
      const L0 = arcLengths(r.body.course).at(-1), oa0 = arcLengths(o.course);
      console.log(JSON.stringify([river, ...ts].map((t) => [t.course.map((z) => [z.x, z.y]), t.widthProfile[0], t.flowTo])), k, JSON.stringify(e), Math.sqrt(ringsDist2(ir, e)), r.body.flowTo, [-3, -2, -1, 0, 1].map((d) => p.value.reaches.map((z) => insideRings(z.parts.flatMap((y2) => y2.rings), pointAtArc(o.course, oa0, L0 + d)) ? 1 : 0).join("")).join(" "), Math.round(Math.sqrt(ringsDist2(own, e))));
    }
    if (!insideRings(ir, e) && ringsDist2(ir, e) > 2) c.notInto += 1;
    if (p.value.reaches.indexOf(into) >= k) c.notInto += 1;
    const oa = arcLengths(o.course), L = arcLengths(r.body.course).at(-1);
    for (let s = L + 5; s < oa.at(-1); s += 50) if (insideRings(own, pointAtArc(o.course, oa, s))) {
      c.ownBeyond += 1;
      odd.push([o.course.map((z) => [z.x, z.y]), ts.indexOf(o)]);
      break;
    }
    if (r.body.course.length !== r.body.widthProfile.length || r.body.course.length < 2) c.endOff += 1e3;
  });
}
console.log(JSON.stringify(c), JSON.stringify(odd.slice(0, 2)));
/*!
 * ====================================================
 * Copyright (C) 1993 by Sun Microsystems, Inc. All rights reserved.
 *
 * Developed at SunSoft, a Sun Microsystems, Inc. business.
 * Permission to use, copy, modify, and distribute this
 * software is freely granted, provided that this notice
 * is preserved.
 * ====================================================
 */
/*!
 * ====================================================
 * Copyright (C) 2004 by Sun Microsystems, Inc. All rights reserved.
 *
 * Permission to use, copy, modify, and distribute this
 * software is freely granted, provided that this notice
 * is preserved.
 * ====================================================
 */
