import{createRequire}from'node:module';const require=createRequire(import.meta.url);

// ../../../maps-architecture/plat/packages/kernel/src/num/lattice.ts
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

// ../../../maps-architecture/plat/packages/kernel/src/num/result.ts
function ok(value, warnings = []) {
  return { ok: true, value, warnings };
}
function err(code, detail, partial) {
  return partial === void 0 ? { ok: false, code, detail } : { ok: false, code, detail, partial };
}
function degenerate(detail, partial) {
  return err("E_DEGENERATE", detail, partial);
}

// ../../../maps-architecture/plat/packages/kernel/src/num/ratio.ts
var RATIO_FLOOR = Object.freeze({ length: 1, area: 1, angle: 1, count: 1 });
function ratio(num, den, kind) {
  if (!(Math.abs(den) >= RATIO_FLOOR[kind])) return degenerate("ratio");
  return ok(num / den);
}

// ../../../maps-architecture/plat/packages/kernel/src/num/frame.ts
function frameOf(areaM2, aspect, marginShare) {
  if (!(Number.isFinite(areaM2) && areaM2 > 0)) return err("E_OUT_OF_RANGE", "area");
  if (!(aspect >= 0.5 && aspect <= 2)) return err("E_OUT_OF_RANGE", "aspect");
  if (!(Number.isFinite(marginShare) && marginShare >= 0)) return err("E_OUT_OF_RANGE", "margin");
  const areaCm2 = areaM2 * 1e4;
  const w = Math.sqrt(areaCm2 * aspect);
  const h = ratio(areaCm2, w, "length");
  if (!h.ok) return err(h.code, h.detail);
  const widthCm = roundHalfAway(w);
  const heightCm = roundHalfAway(h.value);
  const reach = 0.5 + marginShare;
  if (!(Math.ceil(widthCm * reach) < 8388608 && Math.ceil(heightCm * reach) < 8388608)) {
    return err("E_OUT_OF_RANGE", "range");
  }
  return ok({ widthCm, heightCm, aspect, marginShare });
}

// ../../../maps-architecture/plat/packages/kernel/src/num/snap.ts
function snap(x, y2) {
  const sx = roundHalfAway(x);
  if (!(Math.abs(sx) < 8388608)) return err("E_OUT_OF_RANGE", "x");
  const sy = roundHalfAway(y2);
  if (!(Math.abs(sy) < 8388608)) return err("E_OUT_OF_RANGE", "y");
  return ok({ x: sx, y: sy });
}

// ../../../maps-architecture/plat/packages/kernel/src/num/predicates.ts
function orient2d(ax, ay, bx, by, cx, cy) {
  return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax) + 0;
}

// ../../../maps-architecture/plat/packages/kernel/src/hash/murmur3.ts
var C1 = 597399067;
var C2 = 2869860233;
var C3 = 951274213;
var C4 = 2716044179;
function rotl(x, r) {
  return x << r | x >>> 32 - r;
}
function fmix32(h) {
  let x = h | 0;
  x ^= x >>> 16;
  x = Math.imul(x, 2246822507);
  x ^= x >>> 13;
  x = Math.imul(x, 3266489909);
  x ^= x >>> 16;
  return x >>> 0;
}
function assertU32(v, what) {
  if (v >>> 0 !== v) throw new RangeError(`${what} must be an integer in 0 \u2026 2\xB3\xB2 \u2212 1, got ${String(v)}`);
}
var Murmur128 = class {
  h1 = 0;
  h2 = 0;
  h3 = 0;
  h4 = 0;
  /** The current block's four words, filled little-endian; bytes beyond `pos` are zero. */
  k = new Int32Array(4);
  /** Bytes in the current block, 0 … 15. */
  pos = 0;
  /** Bytes fed in total. */
  len = 0;
  constructor(seed = 0) {
    this.reset(seed);
  }
  /** Restarts the hash under `seed` (a u32). */
  reset(seed = 0) {
    assertU32(seed, "seed");
    this.h1 = seed | 0;
    this.h2 = seed | 0;
    this.h3 = seed | 0;
    this.h4 = seed | 0;
    this.k.fill(0);
    this.pos = 0;
    this.len = 0;
    return this;
  }
  /** The number of bytes fed so far. */
  get byteLength() {
    return this.len;
  }
  /** Feeds one byte (its low eight bits). */
  byte(b) {
    const p = this.pos;
    this.k[p >> 2] |= (b & 255) << ((p & 3) << 3);
    this.len += 1;
    if (p === 15) this.flush();
    else this.pos = p + 1;
    return this;
  }
  /** Feeds one 32-bit word as its four little-endian bytes. */
  word(w) {
    const p = this.pos;
    if ((p & 3) === 0) {
      this.k[p >> 2] = w | 0;
      this.len += 4;
      if (p === 12) this.flush();
      else this.pos = p + 4;
      return this;
    }
    this.byte(w);
    this.byte(w >>> 8);
    this.byte(w >>> 16);
    return this.byte(w >>> 24);
  }
  /** Feeds `bytes[start … end)`. */
  update(bytes, start = 0, end = bytes.length) {
    if (!(Number.isInteger(start) && Number.isInteger(end) && start >= 0 && start <= end && end <= bytes.length)) {
      throw new RangeError(`update: the range [${String(start)}, ${String(end)}) is not inside 0 \u2026 ${String(bytes.length)}`);
    }
    let i = start;
    while (i < end && this.pos !== 0) {
      this.byte(bytes[i]);
      i += 1;
    }
    while (end - i >= 16) {
      this.block(
        bytes[i] | bytes[i + 1] << 8 | bytes[i + 2] << 16 | bytes[i + 3] << 24,
        bytes[i + 4] | bytes[i + 5] << 8 | bytes[i + 6] << 16 | bytes[i + 7] << 24,
        bytes[i + 8] | bytes[i + 9] << 8 | bytes[i + 10] << 16 | bytes[i + 11] << 24,
        bytes[i + 12] | bytes[i + 13] << 8 | bytes[i + 14] << 16 | bytes[i + 15] << 24
      );
      this.len += 16;
      i += 16;
    }
    while (i < end) {
      this.byte(bytes[i]);
      i += 1;
    }
    return this;
  }
  /** The hash of everything fed so far (the tail and the finalisation applied to a copy of the state). */
  digest() {
    let h1 = this.h1;
    let h2 = this.h2;
    let h3 = this.h3;
    let h4 = this.h4;
    const n = this.pos;
    if (n > 12) {
      let k4 = this.k[3];
      k4 = Math.imul(k4, C4);
      k4 = rotl(k4, 18);
      k4 = Math.imul(k4, C1);
      h4 ^= k4;
    }
    if (n > 8) {
      let k3 = this.k[2];
      k3 = Math.imul(k3, C3);
      k3 = rotl(k3, 17);
      k3 = Math.imul(k3, C4);
      h3 ^= k3;
    }
    if (n > 4) {
      let k2 = this.k[1];
      k2 = Math.imul(k2, C2);
      k2 = rotl(k2, 16);
      k2 = Math.imul(k2, C3);
      h2 ^= k2;
    }
    if (n > 0) {
      let k1 = this.k[0];
      k1 = Math.imul(k1, C1);
      k1 = rotl(k1, 15);
      k1 = Math.imul(k1, C2);
      h1 ^= k1;
    }
    const len = this.len >>> 0;
    h1 ^= len;
    h2 ^= len;
    h3 ^= len;
    h4 ^= len;
    h1 = h1 + h2 | 0;
    h1 = h1 + h3 | 0;
    h1 = h1 + h4 | 0;
    h2 = h2 + h1 | 0;
    h3 = h3 + h1 | 0;
    h4 = h4 + h1 | 0;
    h1 = fmix32(h1);
    h2 = fmix32(h2);
    h3 = fmix32(h3);
    h4 = fmix32(h4);
    h1 = h1 + h2 | 0;
    h1 = h1 + h3 | 0;
    h1 = h1 + h4 | 0;
    h2 = h2 + h1 | 0;
    h3 = h3 + h1 | 0;
    h4 = h4 + h1 | 0;
    return [h1 >>> 0, h2 >>> 0, h3 >>> 0, h4 >>> 0];
  }
  flush() {
    const k = this.k;
    this.block(k[0], k[1], k[2], k[3]);
    k.fill(0);
    this.pos = 0;
  }
  /** One 16-byte block of the body. */
  block(k1, k2, k3, k4) {
    let h1 = this.h1;
    let h2 = this.h2;
    let h3 = this.h3;
    let h4 = this.h4;
    k1 = Math.imul(k1, C1);
    k1 = rotl(k1, 15);
    k1 = Math.imul(k1, C2);
    h1 ^= k1;
    h1 = rotl(h1, 19);
    h1 = h1 + h2 | 0;
    h1 = Math.imul(h1, 5) + 1444728091 | 0;
    k2 = Math.imul(k2, C2);
    k2 = rotl(k2, 16);
    k2 = Math.imul(k2, C3);
    h2 ^= k2;
    h2 = rotl(h2, 17);
    h2 = h2 + h3 | 0;
    h2 = Math.imul(h2, 5) + 197830471 | 0;
    k3 = Math.imul(k3, C3);
    k3 = rotl(k3, 17);
    k3 = Math.imul(k3, C4);
    h3 ^= k3;
    h3 = rotl(h3, 15);
    h3 = h3 + h4 | 0;
    h3 = Math.imul(h3, 5) + 2530024501 | 0;
    k4 = Math.imul(k4, C4);
    k4 = rotl(k4, 18);
    k4 = Math.imul(k4, C1);
    h4 ^= k4;
    h4 = rotl(h4, 13);
    h4 = h4 + h1 | 0;
    h4 = Math.imul(h4, 5) + 850148119 | 0;
    this.h1 = h1;
    this.h2 = h2;
    this.h3 = h3;
    this.h4 = h4;
  }
};
function H128(bytes) {
  return new Murmur128(0).update(bytes).digest();
}

// ../../../maps-architecture/plat/packages/kernel/src/hash/utf8.ts
function loneSurrogate(s, i) {
  return new RangeError(`UTF-8: lone surrogate 0x${s.charCodeAt(i).toString(16)} at index ${String(i)}`);
}
function utf8Length(s) {
  let n = 0;
  const len = s.length;
  for (let i = 0; i < len; i += 1) {
    const c = s.charCodeAt(i);
    if (c < 128) n += 1;
    else if (c < 2048) n += 2;
    else if (c >= 55296 && c <= 56319) {
      const d = i + 1 < len ? s.charCodeAt(i + 1) : 0;
      if (!(d >= 56320 && d <= 57343)) throw loneSurrogate(s, i);
      n += 4;
      i += 1;
    } else if (c >= 56320 && c <= 57343) throw loneSurrogate(s, i);
    else n += 3;
  }
  return n;
}
function encodeUtf8Into(s, out, at) {
  let j = at;
  const len = s.length;
  for (let i = 0; i < len; i += 1) {
    const c = s.charCodeAt(i);
    if (c < 128) {
      out[j] = c;
      j += 1;
    } else if (c < 2048) {
      out[j] = 192 | c >> 6;
      out[j + 1] = 128 | c & 63;
      j += 2;
    } else if (c >= 55296 && c <= 56319) {
      const d = i + 1 < len ? s.charCodeAt(i + 1) : 0;
      if (!(d >= 56320 && d <= 57343)) throw loneSurrogate(s, i);
      const cp2 = (c - 55296 << 10 | d - 56320) + 65536;
      out[j] = 240 | cp2 >> 18;
      out[j + 1] = 128 | cp2 >> 12 & 63;
      out[j + 2] = 128 | cp2 >> 6 & 63;
      out[j + 3] = 128 | cp2 & 63;
      j += 4;
      i += 1;
    } else if (c >= 56320 && c <= 57343) {
      throw loneSurrogate(s, i);
    } else {
      out[j] = 224 | c >> 12;
      out[j + 1] = 128 | c >> 6 & 63;
      out[j + 2] = 128 | c & 63;
      j += 3;
    }
  }
  return j;
}
function utf8Bytes(s) {
  const out = new Uint8Array(utf8Length(s));
  encodeUtf8Into(s, out, 0);
  return out;
}

// ../../../maps-architecture/plat/packages/kernel/src/dmath/words.ts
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

// ../../../maps-architecture/plat/packages/kernel/src/dmath/atan.ts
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

// ../../../maps-architecture/plat/packages/kernel/src/dmath/exp.ts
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
  const c = x - t * (P1 + t * (P2 + t * (P3 + t * (P4 + t * P5))));
  if (k === 0) return one2 - (x * c / (c - 2) - x);
  else y2 = one2 - (lo_ - x * c / (2 - c) - hi_);
  if (k >= -1021) {
    return withHi(y2, hi(y2) + (k << 20) | 0);
  } else {
    y2 = withHi(y2, hi(y2) + (k + 1e3 << 20) | 0);
    return y2 * twom1000;
  }
}

// ../../../maps-architecture/plat/packages/kernel/src/dmath/log.ts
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
  let R;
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
    R = f2 * f2 * (0.5 - 0.3333333333333333 * f2);
    if (k === 0) return f2 - R;
    dk = k;
    return dk * ln2_hi - (R - dk * ln2_lo - f2);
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
  R = t2 + t1;
  if (i > 0) {
    hfsq = 0.5 * f2 * f2;
    if (k === 0) return f2 - (hfsq - s * (hfsq + R));
    return dk * ln2_hi - (hfsq - (s * (hfsq + R) + dk * ln2_lo) - f2);
  }
  if (k === 0) return f2 - s * (f2 - R);
  return dk * ln2_hi - (s * (f2 - R) - dk * ln2_lo - f2);
}

// ../../../maps-architecture/plat/packages/kernel/src/dmath/scalbn.ts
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

// ../../../maps-architecture/plat/packages/kernel/src/dmath/pow.ts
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

// ../../../maps-architecture/plat/packages/kernel/src/dmath/k-trig.ts
var half = 0.5;
var S1 = -0.16666666666666632;
var S2 = 0.00833333333332249;
var S3 = -1984126982985795e-19;
var S4 = 27557313707070068e-22;
var S5 = -25050760253406863e-24;
var S6 = 158969099521155e-24;
var one4 = 1;
var C12 = 0.0416666666666666;
var C22 = -0.001388888888887411;
var C32 = 2480158728947673e-20;
var C42 = -27557314351390663e-23;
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
  const r = z * (C12 + z * (C22 + z * (C32 + z * (C42 + z * (C5 + z * C6)))));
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

// ../../../maps-architecture/plat/packages/kernel/src/dmath/rem-pio2.ts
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

// ../../../maps-architecture/plat/packages/kernel/src/dmath/trig.ts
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

// ../../../maps-architecture/plat/packages/kernel/src/dmath/index.ts
var dmath = Object.freeze({ pow, log, exp, sin, cos, atan2, atan });

// ../../../maps-architecture/plat/packages/kernel/src/rng/stream.ts
var ZERO_STATE_NUDGE = Object.freeze([1779033703, 3144134277, 1013904242, 2773480762]);
var TWO_POW_M24 = 5960464477539063e-23;
var TWO_POW_32 = 4294967296;
function rotl2(x, k) {
  return x << k | x >>> 32 - k;
}
function u32Of(words, i) {
  const v = words[i];
  if (v >>> 0 !== v) throw new RangeError(`Stream: key word ${String(i)} is not a u32: ${String(v)}`);
  return v;
}
var Stream = class {
  /** The stream key it was seeded from (§6.1). */
  key;
  s0;
  s1;
  s2;
  s3;
  /** Seeds the state with the key's four u32 words directly; the all-zero key takes ZERO_STATE_NUDGE. */
  constructor(key) {
    if (key.length !== 4) throw new RangeError(`Stream: a stream key has four u32 words, got ${String(key.length)}`);
    const k = [u32Of(key, 0), u32Of(key, 1), u32Of(key, 2), u32Of(key, 3)];
    this.key = Object.freeze(k);
    const zero5 = (k[0] | k[1] | k[2] | k[3]) === 0;
    const s = zero5 ? ZERO_STATE_NUDGE : k;
    this.s0 = s[0] | 0;
    this.s1 = s[1] | 0;
    this.s2 = s[2] | 0;
    this.s3 = s[3] | 0;
  }
  /** The next 32-bit output (xoshiro128**'s `next()`): a u32. */
  u32() {
    const s0 = this.s0;
    const s1 = this.s1;
    const result = Math.imul(rotl2(Math.imul(s1, 5), 7), 9) >>> 0;
    const t = s1 << 9;
    let s2 = this.s2 ^ s0;
    let s3 = this.s3 ^ s1;
    this.s1 = s1 ^ s2;
    this.s0 = s0 ^ s3;
    s2 ^= t;
    s3 = rotl2(s3, 11);
    this.s2 = s2;
    this.s3 = s3;
    return result;
  }
  /** A uniform in [0, 1): the top 24 bits of one output, `(u32 >>> 8) · 2⁻²⁴` (§6.1). */
  float01() {
    return (this.u32() >>> 8) * TWO_POW_M24;
  }
  /**
   * A uniform integer in [lo, hi], both ends included (C-0143): `lo` and `hi` safe integers, hi − lo < 2³². Unbiased
   * by rejection: an output at or above the largest multiple of the range below 2³² is drawn again, so a call usually
   * draws one output and draws more with chance below (hi − lo + 1) / 2³².
   */
  int(lo2, hi2) {
    if (!(Number.isSafeInteger(lo2) && Number.isSafeInteger(hi2) && lo2 <= hi2 && hi2 - lo2 < TWO_POW_32)) {
      throw new RangeError(`Stream.int: [${String(lo2)}, ${String(hi2)}] is not an integer range of at most 2\xB3\xB2 values`);
    }
    const span = hi2 - lo2 + 1;
    if (span === TWO_POW_32) return lo2 + this.u32();
    const limit = TWO_POW_32 - TWO_POW_32 % span;
    let u = this.u32();
    while (u >= limit) u = this.u32();
    return lo2 + u % span;
  }
  /** True with chance p: one uniform, `float01() < p` (p ≤ 0 never, p ≥ 1 always). */
  bool(p) {
    if (Number.isNaN(p)) throw new RangeError("Stream.bool: p is NaN");
    return this.float01() < p;
  }
  /** A standard normal by Irwin–Hall: the sum of twelve uniforms less 6 — mean 0, variance 1, range [−6, 6] (§6.1). */
  normal() {
    let sum = 0;
    for (let i = 0; i < 12; i += 1) sum += this.float01();
    return sum - 6;
  }
  /** The folded bell |(u₁ + u₂ + u₃ + u₄) / 2 − 1| on [0, 1], mean seven thirtieths — the stop test's draw (§6.1, §4.6). */
  bell4() {
    const sum = this.float01() + this.float01() + this.float01() + this.float01();
    return Math.abs(sum * 0.5 - 1);
  }
  /** Three uniforms averaged — §4.6's position and corner draws (§6.1). */
  mean3() {
    return (this.float01() + this.float01() + this.float01()) / 3;
  }
  /**
   * A value about the middle of [0, 1] whose spread grows with f ∈ [0, 1] (C-0143): 0.5 + f · (mean3() − 0.5) — the
   * centre at f = 0, mean3() at f = 1, in [0.5 − f/2, 0.5 + f/2]. It always draws mean3()'s three uniforms, so f never
   * changes how many draws a stream makes.
   */
  fuzzy(f2) {
    if (!(f2 >= 0 && f2 <= 1)) throw new RangeError(`Stream.fuzzy: f must lie in [0, 1], got ${String(f2)}`);
    return 0.5 + f2 * (this.mean3() - 0.5);
  }
  /**
   * An index into `weights` drawn with chance proportional to its weight (C-0143): one uniform scaled by the total and
   * walked through the running sums in index order; a zero weight is never drawn. Weights finite and ≥ 0, total > 0.
   */
  weighted(weights) {
    let total = 0;
    let last = -1;
    for (let i = 0; i < weights.length; i += 1) {
      const w = weights[i];
      if (!(w >= 0 && w < Infinity)) throw new RangeError(`Stream.weighted: weight ${String(i)} is not finite and \u2265 0: ${String(w)}`);
      total += w;
      if (w > 0) last = i;
    }
    if (!(total > 0 && total < Infinity)) throw new RangeError("Stream.weighted: the weights must have a finite positive total");
    const u = this.float01() * total;
    let acc = 0;
    for (let i = 0; i < weights.length; i += 1) {
      acc += weights[i];
      if (u < acc) return i;
    }
    return last;
  }
  /** A deck over `table` (§6.1: draw without replacement); each `draw()` takes one uniform card off this stream. */
  deck(table) {
    return new Deck(table, this);
  }
};
var Deck = class {
  cards;
  left;
  stream;
  constructor(table, stream) {
    this.cards = table.slice();
    this.left = this.cards.length;
    this.stream = stream;
  }
  /** The number of cards left. */
  get size() {
    return this.left;
  }
  /** Takes one card, uniformly among those left. */
  draw() {
    if (this.left === 0) throw new RangeError("Deck.draw: the deck is empty");
    const j = this.stream.int(0, this.left - 1);
    const card = this.cards[j];
    this.left -= 1;
    this.cards[j] = this.cards[this.left];
    this.cards[this.left] = card;
    return card;
  }
};

// ../../../maps-architecture/plat/packages/kernel/src/registry/concerns.json
var concerns_default = {
  $comment: 'The concern registry of \xA76.1 (G-P6) \u2014 versioned data inside @plat/kernel (C-0005), append-only: each row keeps the u16 id it was appended with; ids are never renumbered or reused; a new concern is a reviewed change appended at the end (C-0020). Rows in \xA76.1\'s table order, one per concern; `row` is the table row it shares; `cap` the attempt cap as the table writes it ("default" or a number; null for a retired id); `keyedBy` the table cell verbatim, the one statement of how its draws are keyed; `readers` the reader stages or programs the cell names; `reservedUntil` the milestone whose item lands the first reader (no field: read at M0). ConcernId constants are generated from this file into ids.ts (test/rng/gen-registry.ts). Item M0-d-01.',
  registry: "concerns",
  version: 3,
  rows: [
    {
      id: 0,
      name: "terrain.noise",
      row: 1,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S1"
      ],
      keyedBy: "the town root's key: S1's terrain (\xA74.2 S1)"
    },
    {
      id: 1,
      name: "terrain.controls",
      row: 1,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S1"
      ],
      keyedBy: "the town root's key: S1's terrain (\xA74.2 S1)"
    },
    {
      id: 2,
      name: "water.coast",
      row: 2,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S1"
      ],
      keyedBy: "the town root's key: S1's water (\xA74.2 S1)",
      reservedUntil: "M1"
    },
    {
      id: 3,
      name: "water.river",
      row: 2,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S1"
      ],
      keyedBy: "the town root's key: S1's water (\xA74.2 S1)"
    },
    {
      id: 4,
      name: "water.islands",
      row: 2,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S1"
      ],
      keyedBy: "the town root's key: S1's water (\xA74.2 S1)",
      reservedUntil: "M1"
    },
    {
      id: 5,
      name: "water.delta",
      row: 2,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S1"
      ],
      keyedBy: "the town root's key: S1's water (\xA74.2 S1)",
      reservedUntil: "M1"
    },
    {
      id: 6,
      name: "site.centre",
      row: 3,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S3"
      ],
      keyedBy: "the town root's key: S3's siting (\xA74.2 S3)",
      reservedUntil: "M1"
    },
    {
      id: 7,
      name: "blueprint.features",
      row: 4,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S0",
        "S1"
      ],
      keyedBy: "the town root's key: S0's per-rung feature draws (\xA74.2 S0); then, appended after them in this order, the geology flag's uniform (\xA74.2 S1 (10), item 65; J-A65.49) and the relief toggle's `auto` pick (\xA74.2 S0; S1 (1) reads the class), each drawn whether its toggle is `auto` or set (a set toggle ignores its draw), so setting either moves no other draw; the sewer layer's existence draw (II.7.1)",
      reservedUntil: "M1"
    },
    {
      id: 8,
      name: "intent.surprise",
      row: 5,
      cap: 0,
      rerollable: false,
      retired: false,
      readers: [
        "Surprise me (\xA77.7 layer 1)"
      ],
      keyedBy: "a fresh seed's town root: Surprise me's intent draw (\xA77.7 layer 1)",
      reservedUntil: "M3b"
    },
    {
      id: 9,
      name: "gate.pick",
      row: 6,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S3"
      ],
      keyedBy: "S3's gate picks (\xA74.2 S3 (7)); a trade partner's bearing where the blueprint gives none (\xA77.7 layer 2, item 77; no host input gives one, item 125 (b)), the partner's binding key hashed as the derivation unit, so the bearing never moves when unrelated facts change"
    },
    {
      id: 10,
      name: "reserve.plaza",
      row: 7,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S3"
      ],
      keyedBy: "S3's reservations (\xA74.2 S3)"
    },
    {
      id: 11,
      name: "reserve.castle",
      row: 7,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S3"
      ],
      keyedBy: "S3's reservations (\xA74.2 S3)",
      reservedUntil: "M1"
    },
    {
      id: 12,
      name: "reserve.precinct",
      row: 7,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S3"
      ],
      keyedBy: "S3's reservations (\xA74.2 S3)",
      reservedUntil: "M1"
    },
    {
      id: 13,
      name: "reserve.water",
      row: 7,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S3"
      ],
      keyedBy: "S3's reservations (\xA74.2 S3)",
      reservedUntil: "M1"
    },
    {
      id: 14,
      name: "roster",
      row: 8,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S2"
      ],
      keyedBy: "S2's roster, with the ordinal-keyed `roster/<class>/<ordinal>` draws (\xA710.2)",
      reservedUntil: "M1"
    },
    {
      id: 15,
      name: "route",
      row: 9,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S4"
      ],
      keyedBy: "S4's router (\xA74.3)"
    },
    {
      id: 16,
      name: "growth.heading",
      row: 10,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S5"
      ],
      keyedBy: "S5's growth (\xA74.4)"
    },
    {
      id: 17,
      name: "growth.branch",
      row: 10,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S5"
      ],
      keyedBy: "S5's growth (\xA74.4)"
    },
    {
      id: 18,
      name: "growth.mainroad",
      row: 10,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S5"
      ],
      keyedBy: "S5's growth (\xA74.4)"
    },
    {
      id: 19,
      name: "growth.curvature",
      row: 10,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S5"
      ],
      keyedBy: "S5's growth (\xA74.4)"
    },
    {
      id: 20,
      name: "district.seed",
      row: 11,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S6"
      ],
      keyedBy: "S6's seeds (\xA74.5); each grower's turn skips and its absorbed neighbour (item 47), keyed by the grower's seed lineage (its feature's; a remainder seed's first face) with the turn number as the creation index, so \xA77.3's S6 operator re-grows a scoped regroup exactly"
    },
    {
      id: 21,
      name: "district.type",
      row: 12,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S6"
      ],
      keyedBy: "S6's typing (\xA74.5)"
    },
    {
      id: 22,
      name: "alloc.district",
      row: 13,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S7b"
      ],
      keyedBy: "S7b's allocation (\xA74.5 S7b), including its edge-green-or-orchard choice per district and dispersal's controlled random share (item 72)",
      reservedUntil: "M1"
    },
    {
      id: 23,
      name: "alloc.block",
      row: 14,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S10a"
      ],
      keyedBy: "S10a's block allocation (\xA74.7); item 105 (f)'s relaxation pass (\u2264 2)",
      reservedUntil: "M1"
    },
    {
      id: 24,
      name: "field.chance",
      row: 15,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S6"
      ],
      keyedBy: "the prosperity field's \u03B5 (\xA74.5)"
    },
    {
      id: 25,
      name: "cut.t",
      row: 16,
      cap: 2,
      rerollable: false,
      retired: false,
      readers: [
        "S8"
      ],
      keyedBy: "the bent cut (\xA74.6, items 34\u201340): twice per attempt \u2014 step 2's position bell and step 4's corner bell, three uniforms each; step 8's turned frames on the `attempt` component (item 39)"
    },
    {
      id: 26,
      name: "cut.side",
      row: 17,
      cap: null,
      rerollable: false,
      retired: true,
      readers: [],
      keyedBy: "retired: the start run is a deterministic rule (\xA74.6 step 3); the id reserved, no reader, never reused (J-A41.61)"
    },
    {
      id: 27,
      name: "cut.arc",
      row: 18,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S8"
      ],
      keyedBy: "one uniform per corner \xA74.6 step 5 keeps on a lane or street cut \u2014 the fillet predictor's one test (step 6); stage 2's ring courses (II.2, item 58 (a): the district's one shared phase, each vertex's jitter, each ring's spacing factor), keyed by the district with the ring's ordinal as the creation index"
    },
    {
      id: 28,
      name: "cut.width",
      row: 19,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S8"
      ],
      keyedBy: "one uniform u per district, the exponent `p` = `4^u` \xF7 2 through `dmath.pow` (\xA74.6)"
    },
    {
      id: 29,
      name: "cut.farSideAlt",
      row: 20,
      cap: null,
      rerollable: false,
      retired: true,
      readers: [],
      keyedBy: "retired: the far side is a deterministic rule (\xA74.6 step 5); the id reserved, no reader, never reused (J-A41.61)"
    },
    {
      id: 30,
      name: "plot.width",
      row: 21,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S10"
      ],
      keyedBy: "S10's plots (\xA74.7 S10); a plot fusion or splitting (item 31), keyed from the due block's lineage, the members' buildings keeping their streams because their lineage continues (\xA76.3)",
      reservedUntil: "M1"
    },
    {
      id: 31,
      name: "plot.vacancy",
      row: 21,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S10"
      ],
      keyedBy: "S10's plots (\xA74.7 S10); a plot fusion or splitting (item 31), keyed from the due block's lineage, the members' buildings keeping their streams because their lineage continues (\xA76.3)",
      reservedUntil: "M1"
    },
    {
      id: 32,
      name: "plot.bounds",
      row: 21,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S10"
      ],
      keyedBy: "S10's plots (\xA74.7 S10); a plot fusion or splitting (item 31), keyed from the due block's lineage, the members' buildings keeping their streams because their lineage continues (\xA76.3)",
      reservedUntil: "M1"
    },
    {
      id: 33,
      name: "plot.join",
      row: 22,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S10",
        "S11"
      ],
      keyedBy: "S10's joins (\xA74.7 S10); the cluster row's `wholeBlock` pick (\xA74.7 S11, item 70), keyed by the block; the fractional join bonus of \xA77.7 layer 1",
      reservedUntil: "M1"
    },
    {
      id: 34,
      name: "siting",
      row: 23,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S10b"
      ],
      keyedBy: "S10b (\xA74.7): a concealed institution's default mode and its cover (item 63), keyed by the institution's lineage; a residential plot's building class from the class mix (item 71), keyed by the plot and its request; a post-build placement \u2014 an `assign`, a dossier event, a positive placement or a relocation (\xA77.7) \u2014 with the causing event's `seq` as its creation index (\xA76.3); the members of a collective dossier record a status reaches (\xA77.7 item 14, item 80), keyed by the record's assignment with the dossier event's `seq` as its creation index",
      reservedUntil: "M1"
    },
    {
      id: 35,
      name: "siteplan",
      row: 24,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S11"
      ],
      keyedBy: "S11 (\xA74.7): a plot's front recession (item 43) and a cluster's packing (item 70), keyed by the plot",
      reservedUntil: "M1"
    },
    {
      id: 36,
      name: "siteplan.template",
      row: 25,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S11"
      ],
      keyedBy: "S11's template choice (\xA74.7)",
      reservedUntil: "M1"
    },
    {
      id: 37,
      name: "heights",
      row: 26,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S11"
      ],
      keyedBy: "S11 (\xA74.7, \xA72.6)",
      reservedUntil: "M1"
    },
    {
      id: 38,
      name: "material",
      row: 26,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S11"
      ],
      keyedBy: "S11 (\xA74.7, \xA72.6)",
      reservedUntil: "M1"
    },
    {
      id: 39,
      name: "greenery",
      row: 27,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S12a",
        "S12b"
      ],
      keyedBy: "S12 (\xA74.9)",
      reservedUntil: "M1"
    },
    {
      id: 40,
      name: "fields",
      row: 27,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S12a",
        "S12b"
      ],
      keyedBy: "S12 (\xA74.9)",
      reservedUntil: "M1"
    },
    {
      id: 41,
      name: "crop",
      row: 27,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S12a",
        "S12b"
      ],
      keyedBy: "S12 (\xA74.9)",
      reservedUntil: "M1"
    },
    {
      id: 42,
      name: "forest",
      row: 27,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S12a",
        "S12b"
      ],
      keyedBy: "S12 (\xA74.9)",
      reservedUntil: "M1"
    },
    {
      id: 43,
      name: "hinterland.outside",
      row: 28,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S12a"
      ],
      keyedBy: "S12a (\xA74.9); a listed deposit's bearing, which no input gives (DR19; item 88, staged; item 125 (b)), its binding key hashed as the derivation unit",
      reservedUntil: "M1"
    },
    {
      id: 44,
      name: "hinterland.decor",
      row: 29,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S12a"
      ],
      keyedBy: "S12a's decoration (\xA74.9)",
      reservedUntil: "M1"
    },
    {
      id: 45,
      name: "pin.centrepiece",
      row: 30,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S11"
      ],
      keyedBy: "pins (\xA74.7, II.3)",
      reservedUntil: "M1"
    },
    {
      id: 46,
      name: "pin.stall",
      row: 30,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S11"
      ],
      keyedBy: "pins (\xA74.7, II.3)",
      reservedUntil: "M1"
    },
    {
      id: 47,
      name: "pin.decor",
      row: 31,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S11"
      ],
      keyedBy: "pins (\xA74.7); the neighbourhood tier's pin picks with their weight decay (II.3, item 58 (c)), keyed by the block with the pick's ordinal",
      reservedUntil: "M1"
    },
    {
      id: 48,
      name: "people",
      row: 32,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "derivePerson (\xA710.3)"
      ],
      keyedBy: "`derivePerson` (\xA710.3)",
      reservedUntil: "M4b"
    },
    {
      id: 49,
      name: "content/relations",
      row: 33,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "the relations (\xA710)"
      ],
      keyedBy: "the relations (\xA710)",
      reservedUntil: "M4b"
    },
    {
      id: 50,
      name: "naming",
      row: 34,
      cap: 8,
      rerollable: true,
      retired: false,
      readers: [
        "S13a"
      ],
      keyedBy: "rerollable. S13a (\xA79.6); an epoch's district rename (\xA76.3 case (5), item 72), with the renaming epoch's component",
      reservedUntil: "M1"
    },
    {
      id: 51,
      name: "naming.quarter",
      row: 35,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S13a"
      ],
      keyedBy: "S13a's quarter names (\xA79.6); non-rerollable",
      reservedUntil: "M1"
    },
    {
      id: 52,
      name: "naming.emblem",
      row: 36,
      cap: "default",
      rerollable: true,
      retired: false,
      readers: [
        "the emblem generator (\xA79.5)"
      ],
      keyedBy: "rerollable. The emblem generator (\xA79.5)",
      reservedUntil: "M3b"
    },
    {
      id: 53,
      name: "warp.jitter",
      row: 37,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "the warp jitter kernel (\xA77.1)"
      ],
      keyedBy: "the warp's `jitter` kernel (\xA77.1)",
      reservedUntil: "M3a"
    },
    {
      id: 54,
      name: "epoch.transform",
      row: 38,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "the epoch transform (\xA74.11)"
      ],
      keyedBy: "\xA74.11: the strike pool's `u` (V06 \xA73.5.2) and each entity's dwell spans, keyed by the entity's lineage and the epoch; the terrain and water conversions (reclamation, silting, a course shift), keyed by the water body's or land-use face's lineage (J-A25.61); a churn cap's extra \u2014 the chance of one more carried by a cap scaled by a fractional `years` (J-A76.44) \u2014 keyed by the district's lineage with the cap's kind as the creation index and the epoch component",
      reservedUntil: "M4"
    },
    {
      id: 55,
      name: "island.place",
      row: 39,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S7b",
        "SKY"
      ],
      keyedBy: "S7b (5) and V05: the island count, each slot's reason, and per island its template, bearing, outline, placement, own relief, river, underside, access kinds and dwell spans, by V05 \xA73.18's creation indices (item 476)",
      reservedUntil: "M4"
    },
    {
      id: 56,
      name: "sewer",
      row: 40,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "the underground network stage (II.7)"
      ],
      keyedBy: "the network stage's routing, connection and `pit` draws (II.7.2); the basement access lottery (II.7.3, item 64), keyed by the building's lineage; every draw of the layer's other systems (II.7.6, item 65), keyed by the system's lineage \u2014 its part in the arena key \u2014 and the element's source; the undercity's existence and size (II.7.5), keyed by the settlement's lineage; the connection stage's links; an underground closure's generators (\xA77.3 item 9), keyed by the edited entity's lineage \u2014 the building's, or an undercity lifeline's neighbourhood `District` \u2014 the target's and the event's `seq` (a closure's other generators draw on the concerns of the stage they call, keyed the same way); V04's fixed-key draws (above). The underground stage and the undercity's neighbourhoods draw on the ordinary `plot.*`, `siting`, `siteplan` and `heights` concerns keyed from the underground pseudo-district's or their own lineage (II.7, \xA76.3)",
      reservedUntil: "M6-U"
    },
    {
      id: 57,
      name: "style.jitter",
      row: 41,
      cap: "default",
      rerollable: true,
      retired: false,
      readers: [
        "the paint programs (\xA78.2)"
      ],
      keyedBy: "rerollable. The paint programs and the compass furniture (\xA78.2, \xA79.5)",
      reservedUntil: "M1"
    },
    {
      id: 58,
      name: "style.crowns",
      row: 41,
      cap: "default",
      rerollable: true,
      retired: false,
      readers: [
        "the paint programs (\xA78.2)"
      ],
      keyedBy: "rerollable. The paint programs and the compass furniture (\xA78.2, \xA79.5)",
      reservedUntil: "M1"
    },
    {
      id: 59,
      name: "style.compass",
      row: 41,
      cap: "default",
      rerollable: true,
      retired: false,
      readers: [
        "the compass furniture (\xA79.5)"
      ],
      keyedBy: "rerollable. The paint programs and the compass furniture (\xA78.2, \xA79.5)",
      reservedUntil: "M1"
    },
    {
      id: 60,
      name: "render.instances",
      row: 42,
      cap: "default",
      rerollable: true,
      retired: false,
      readers: [
        "the instance function (\xA78.10)"
      ],
      keyedBy: "rerollable. The instance function (\xA78.10)",
      reservedUntil: "M1"
    },
    {
      id: 61,
      name: "style.random",
      row: 43,
      cap: 2,
      rerollable: false,
      retired: false,
      readers: [
        "the random style (\xA78.2)"
      ],
      keyedBy: "the random-style draw of \xA78.2: creation index = the `setStyle` event's `seq`",
      reservedUntil: "M3b"
    },
    {
      id: 62,
      name: "render.stampTiles",
      row: 44,
      cap: 0,
      rerollable: false,
      retired: false,
      readers: [
        "the stamp-tile builder (\xA78.10)"
      ],
      keyedBy: "the stamp-tile library (\xA78.10): a constant entity key \u2014 the four 32-bit-lane finalisers (as for the seed key) over the words (stamp-tile domain, decoration class index, the reference spacing 400 cm, creation index: 0\u20133 for the class's four tiles, 4 for their shared border band) \u2014 with `STAGE_VIEW` and reroll, attempt, epoch and salt 0; read by `@plat/kernel`'s `poisson` builder when `plat/tools/stamptiles/` builds the shipped asset, and in a worker only by the fallback rebuild of a tile whose hash differs",
      reservedUntil: "M1"
    },
    {
      id: 63,
      name: "siteplan.mutate",
      row: 45,
      cap: 2,
      rerollable: false,
      retired: false,
      readers: [
        "S11"
      ],
      keyedBy: "geometry. \xA74.7 S11's designation mutator, keyed by the plot's lineage; an added main slot",
      reservedUntil: "M3a"
    },
    {
      id: 64,
      name: "use.relocate",
      row: 46,
      cap: 0,
      rerollable: false,
      retired: false,
      readers: [
        "the use step (\xA74.11)"
      ],
      keyedBy: "\xA74.11's use step on the use's `\u2026/epoch=e` stream",
      reservedUntil: "M4"
    },
    {
      id: 65,
      name: "siteplan.entrance",
      row: 47,
      cap: 2,
      rerollable: false,
      retired: false,
      readers: [
        "S11"
      ],
      keyedBy: "geometry. The side, rear and yard door draws and the basement decision of \xA72.6, keyed by the building's lineage, so re-deriving the entrances after a mutation or a terrain change disturbs no site-plan draw (J-A29.61)",
      reservedUntil: "M2b"
    },
    {
      id: 66,
      name: "plan.program",
      row: 48,
      cap: 0,
      rerollable: false,
      retired: false,
      readers: [
        "BuildingGenerator.plan (\xA72.6)"
      ],
      keyedBy: "geometry; non-rerollable by salt. `BuildingGenerator.plan` (\xA72.6), keyed with the rung counters (above); `plan.roles` re-derives what hangs off roles (window demand, door kinds, furniture)",
      reservedUntil: "M6-P"
    },
    {
      id: 67,
      name: "plan.roles",
      row: 48,
      cap: 0,
      rerollable: false,
      retired: false,
      readers: [
        "BuildingGenerator.plan (\xA72.6)"
      ],
      keyedBy: "geometry; non-rerollable by salt. `BuildingGenerator.plan` (\xA72.6), keyed with the rung counters (above); `plan.roles` re-derives what hangs off roles (window demand, door kinds, furniture)",
      reservedUntil: "M6-P"
    },
    {
      id: 68,
      name: "plan.furnish",
      row: 48,
      cap: 0,
      rerollable: false,
      retired: false,
      readers: [
        "BuildingGenerator.plan (\xA72.6)"
      ],
      keyedBy: "geometry; non-rerollable by salt. `BuildingGenerator.plan` (\xA72.6), keyed with the rung counters (above); `plan.roles` re-derives what hangs off roles (window demand, door kinds, furniture)",
      reservedUntil: "M6-P"
    },
    {
      id: 69,
      name: "plan.layout",
      row: 49,
      cap: 2,
      rerollable: false,
      retired: false,
      readers: [
        "BuildingGenerator.plan (\xA72.6)"
      ],
      keyedBy: "geometry; non-rerollable by salt. `BuildingGenerator.plan` (\xA72.6), F-PLAN's tier 3; keyed with the rung counters; it keeps the wings, the entrances and the stair core",
      reservedUntil: "M6-P"
    },
    {
      id: 70,
      name: "reserve.market",
      row: 50,
      cap: 0,
      rerollable: false,
      retired: false,
      readers: [
        "S3"
      ],
      keyedBy: "geometry. \xA74.2 S3 (12)'s trade-convergence random term, keyed by the town root's entity key",
      reservedUntil: "M1"
    },
    {
      id: 71,
      name: "cut.interior",
      row: 51,
      cap: 0,
      rerollable: false,
      retired: false,
      readers: [
        "S8"
      ],
      keyedBy: "geometry. \xA74.6's deep-interior draw, one (treatment, reach) pair per deep block, keyed by the block's lineage"
    },
    {
      id: 72,
      name: "cut.stop",
      row: 52,
      cap: 0,
      rerollable: false,
      retired: false,
      readers: [
        "S8"
      ],
      keyedBy: "geometry. The per-face stop threshold of \xA74.6's first step, one draw of four uniforms per face, keyed by the face's lineage; not retried \u2014 a turned frame re-plans steps 2\u20137 only"
    },
    {
      id: 73,
      name: "works",
      row: 53,
      cap: 0,
      rerollable: false,
      retired: false,
      readers: [
        "the Works step (\xA74.11)"
      ],
      keyedBy: "for a Works an epoch starts: keyed by its target's lineage with the epoch's week as the creation index and the epoch component \u2014 the start offset within the epoch's span (\xA74.11 *Works* (10)) drawn first, the duration inside its `WorksTable` row's range second; for a Works a dated change or a scheduled edit starts: keyed by its target's lineage with its given start week as the creation index \u2014 the duration alone (J-A67.61)",
      reservedUntil: "M4"
    },
    {
      id: 74,
      name: "pin.light",
      row: 54,
      cap: 0,
      rerollable: false,
      retired: false,
      readers: [
        "S11"
      ],
      keyedBy: "geometry. S11's placement of the light sources (\xA74.7), keyed by the host's lineage with the light rule row as the creation index; a light's flicker is never a stream \u2014 a pure function of its render key and the view's time (\xA78.4; J-A68.61)",
      reservedUntil: "M3b"
    },
    {
      id: 75,
      name: "raised.reason",
      row: 55,
      cap: 0,
      rerollable: false,
      retired: false,
      readers: [
        "the raised-way generator (\xA74.3, \xA74.6)"
      ],
      keyedBy: "geometry. The raised-way generator (item 110 (b); \xA74.3, \xA74.6; item 290): one uniform per `RaisedReasonKey` (\xA72.7) with epoch component 0, in the kind order aqueduct, viaduct, elevated \u2014 the gate `u < p` at every generation and epoch, the same draw each time, never re-drawn; a raised part's pier pitch where no `spanSpacingCm` is edited, keyed by (the way's lineage, `pitch`) (\xA72.7's support step (1)); a span's open-or-vault draw, keyed by (the way's lineage, the span's stations `a`, `b`) (\xA72.7's span rule (3)); V06's `EVO_RAISED` phase draws its gates here",
      reservedUntil: "M3a"
    },
    {
      id: 76,
      name: "fabric.select",
      row: 56,
      cap: 0,
      rerollable: false,
      retired: false,
      readers: [
        "S7c"
      ],
      keyedBy: "V01 \xA73.12 (S7c's draw); reserved at M1, drawing nothing before M5 (item 340)",
      reservedUntil: "M5"
    },
    {
      id: 77,
      name: "hood.dispatch",
      row: 57,
      cap: 0,
      rerollable: false,
      retired: false,
      readers: [
        "S9b"
      ],
      keyedBy: "V01 \xA73.12 (S9b's picks); reserved at M1 (item 340)",
      reservedUntil: "M5"
    },
    {
      id: 78,
      name: "hood.template",
      row: 58,
      cap: 3,
      rerollable: false,
      retired: false,
      readers: [
        "the stage-2 seed primitives (V01 \xA73.12)"
      ],
      keyedBy: "V01 \xA73.12 (the seed primitives; F-TEMPLATE's redraw rung); reserved at M1 (item 340)",
      reservedUntil: "M5"
    },
    {
      id: 79,
      name: "massing",
      row: 59,
      cap: 2,
      rerollable: false,
      retired: false,
      readers: [
        "S11"
      ],
      keyedBy: "geometry. S11's `outline()` and every operator that re-derives S11 on a plot, keyed by the building's lineage (V02 \xA73.12; item 341)",
      reservedUntil: "M6"
    },
    {
      id: 80,
      name: "compose.dormers",
      row: 60,
      cap: 0,
      rerollable: false,
      retired: false,
      readers: [
        "the composition (V02 \xA73.12)"
      ],
      keyedBy: "geometry. Keyed with `#wings` (V02 \xA73.12)",
      reservedUntil: "M6"
    },
    {
      id: 81,
      name: "compose.porch",
      row: 60,
      cap: 0,
      rerollable: false,
      retired: false,
      readers: [
        "the composition (V02 \xA73.12)"
      ],
      keyedBy: "geometry. Keyed with `#wings` (V02 \xA73.12)",
      reservedUntil: "M6"
    },
    {
      id: 82,
      name: "compose.rooms",
      row: 61,
      cap: 0,
      rerollable: false,
      retired: false,
      readers: [
        "the composition (V02 \xA73.12)"
      ],
      keyedBy: "keyed with `#wings` and `#rooms` (V02 \xA73.12)",
      reservedUntil: "M6"
    },
    {
      id: 83,
      name: "village.plan",
      row: 62,
      cap: 0,
      rerollable: false,
      retired: false,
      readers: [
        "the village stages (V07 \xA73.14)"
      ],
      keyedBy: "the village product's stages (V07 \xA73.14; item 344); `village.track` rerollable",
      reservedUntil: "V-M1"
    },
    {
      id: 84,
      name: "village.density",
      row: 62,
      cap: 0,
      rerollable: false,
      retired: false,
      readers: [
        "the village stages (V07 \xA73.14)"
      ],
      keyedBy: "the village product's stages (V07 \xA73.14; item 344); `village.track` rerollable",
      reservedUntil: "V-M1"
    },
    {
      id: 85,
      name: "village.palisade",
      row: 62,
      cap: 0,
      rerollable: false,
      retired: false,
      readers: [
        "the village stages (V07 \xA73.14)"
      ],
      keyedBy: "the village product's stages (V07 \xA73.14; item 344); `village.track` rerollable",
      reservedUntil: "V-M1"
    },
    {
      id: 86,
      name: "village.track",
      row: 62,
      cap: 0,
      rerollable: true,
      retired: false,
      readers: [
        "VS4 (V07 \xA74.3)"
      ],
      keyedBy: "the village product's stages (V07 \xA73.14; item 344); `village.track` rerollable",
      reservedUntil: "V-M1"
    },
    {
      id: 87,
      name: "village.open",
      row: 62,
      cap: 0,
      rerollable: false,
      retired: false,
      readers: [
        "the village stages (V07 \xA73.14)"
      ],
      keyedBy: "the village product's stages (V07 \xA73.14; item 344); `village.track` rerollable",
      reservedUntil: "V-M1"
    },
    {
      id: 88,
      name: "village.slot",
      row: 62,
      cap: 0,
      rerollable: false,
      retired: false,
      readers: [
        "the village stages (V07 \xA73.14)"
      ],
      keyedBy: "the village product's stages (V07 \xA73.14; item 344); `village.track` rerollable",
      reservedUntil: "V-M1"
    },
    {
      id: 89,
      name: "village.fields",
      row: 62,
      cap: 0,
      rerollable: false,
      retired: false,
      readers: [
        "the village stages (V07 \xA73.14)"
      ],
      keyedBy: "the village product's stages (V07 \xA73.14; item 344); `village.track` rerollable",
      reservedUntil: "V-M1"
    },
    {
      id: 90,
      name: "walls.condition",
      row: 63,
      cap: 0,
      rerollable: false,
      retired: false,
      readers: [
        "S3",
        "S7"
      ],
      keyedBy: "S3's and S7's generation-time condition of each enceinte run (\xA77.7 DR41, item 114 (d); a village palisade's in VS3, V07 \xA73.4 (8)): keyed by the enceinte's lineage with the stretch's index along the trace (V06 \xA73.7.2 (2)'s cut at `walls.dismantleStretchM`) as the creation index \u2014 one uniform choosing the run's condition by V11's `walls.condition` generation shares, then, for a `patched` run, one choosing its material among the `walls.patchMaterials` rows admitted for the enceinte's kind and culture by weight; no draw while `walls.condition.atGeneration` is false, and none under history-first generation, whose replay gives the condition (V06 \xA73.7.7 (5))",
      reservedUntil: "M3b"
    },
    {
      id: 91,
      name: "plan.damage",
      row: 64,
      cap: 0,
      rerollable: false,
      retired: false,
      readers: [
        "the plan damage layer (\xA72.6 step 7)"
      ],
      keyedBy: "geometry-free; non-rerollable by salt; epoch component 0. Item 123's damage thresholds (\xA76.3 *Plan damage*): one uniform per plan element, keyed by (the building's lineage, the element's id) at the stage id its `plan.*` concerns carry, no rung counter, reroll or salt entering \u2014 fixed for the element's life, never re-drawn; read by every reader that draws a plan's damage: \xA72.6 step 7's damage layer, V03 (the plan's drawing per state, its exports, the panel lines), V02 (the exterior), V04 (cellars, crypts and underground buildings), \xA78.6 and \xA711.1",
      reservedUntil: "M6-P"
    },
    {
      id: 92,
      name: "view.weather",
      row: 65,
      cap: 0,
      rerollable: false,
      retired: false,
      readers: [
        "the weather layer (\xA78.4)"
      ],
      keyedBy: "view only; non-rerollable. The weather timeline (item 124; *The weather stream*, below): keyed from the session seed by the spell index, never from the seed key; the spell's marks (\xA78.2's *Weather effects*: positions, lengths and sways) on further keys of the same concern \u2014 the spell's entity key folded through the one mixer with the frame's world-aligned cell as structured components \u2014 so a mark stays put while its spell lasts; read by \xA78.4's per-frame weather layer and \xA78.2's effect marks, which \xA78.8 places above the tiles \u2014 never by a stage, a digest, a tile key or an export",
      reservedUntil: "M3b"
    },
    {
      id: 93,
      name: "site.land",
      row: 66,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S3"
      ],
      keyedBy: "S3's land (\xA74.3 *Lattice and costs*): the grain and the quality of the ground that an edge's cost is multiplied by, keyed by the root's key \u2014 drawn once, before the lattice's first edge and in one fixed order, their count set by the frame alone; no draw while both strengths of the `graph` row are 0"
    },
    {
      id: 94,
      name: "stages.rings",
      row: 67,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S2"
      ],
      keyedBy: "S2's enclosing rings (\xA71.1's stage rows), keyed by the root's key \u2014 five uniforms once, always all and in this order: the first says one ring or two, the second how much the enclosed land grew between them, the third what share of the whole stands outside the last, the fourth how broad a barrier the rings still cross, the fifth whether land is to lie between two rings that end at one such barrier; none reads the size. The site fixture draws them at M0 under S2's stage id"
    },
    {
      id: 95,
      name: "growth.weight",
      row: 68,
      cap: "default",
      rerollable: false,
      retired: false,
      readers: [
        "S5"
      ],
      keyedBy: "S5's last stage outside the enclosure (\xA74.4 S5a *Boundary*): how strongly each course that leaves it draws the stage's land, keyed by the root's key \u2014 65 uniforms at once, the first the root's and number i course i's, so that one course more moves no other's number; then 193 at once, the first the root's and three for each stretch between two of those courses: where the stage's land lies along the enclosure too; then 632 at once, eight the root's and 26 for each of 24 places in a fixed order: where some of that land lies apart from the rest"
    }
  ]
};

// ../../../maps-architecture/plat/packages/kernel/src/registry/stages.json
var stages_default = {
  $comment: "The stage-id registry of \xA76.1 \u2014 versioned data inside @plat/kernel (C-0005), append-only: stage ids are u16, each row keeps the id it was appended with, never renumbered or reused; adding one moves no existing key. M0 registers the base's stages in \xA74.1's drawn order, then S7c, S9b and S8.seed (C-0020); the evolution engine's EVO_* stages and the village product's VS* stages are appended when their milestones land. STAGE_VIEW (0xffff) is reserved for paint programs and furniture and is no row. `title` is \xA74.1's; `reservedUntil` is set where the design itself places a stage's registration or first user after M0 (\xA74.1: S7c and S9b are stage 2's, M5; SKY is the sky layer's, M6-sky; \xA76.1: S8.seed's first user M5). Item M0-d-01.",
  registry: "stages",
  version: 1,
  view: { name: "STAGE_VIEW", id: 65535, title: "paint programs and furniture (\xA76.1, \xA714 Rng.stream)" },
  rows: [
    { id: 0, name: "S0", title: "Blueprint" },
    { id: 1, name: "S1", title: "Site" },
    { id: 2, name: "S2", title: "Programme" },
    { id: 3, name: "S3", title: "Siting, reservations, stage-1 boundary + trace" },
    { id: 4, name: "S4", title: "Backbone" },
    { id: 5, name: "S5", title: "Stage k (S5a boundary + trace + gates, S5b main roads, S5c secondaries, S5d capacity check)" },
    { id: 6, name: "S6", title: "Districts, quarters, field pass 1" },
    { id: 7, name: "S7", title: "Wall strips + fortification lines" },
    { id: 8, name: "S7b", title: "Allocation + district claims" },
    { id: 9, name: "SKY", title: "Islands and their ground landing claims (staged)", reservedUntil: "M6-sky" },
    { id: 10, name: "S12a", title: "Hinterland siting" },
    { id: 11, name: "S8", title: "Infill (per district)" },
    { id: 12, name: "S9", title: "Corridors (L2; districts + hinterland)" },
    { id: 13, name: "S10a", title: "Block allocation + field pass 2" },
    { id: 14, name: "S10", title: "Plots (with step (0), the shared-edge bands)" },
    { id: 15, name: "S10b", title: "Placement" },
    { id: 16, name: "S11", title: "Site plans + footprints" },
    { id: 17, name: "S12b", title: "Greenery" },
    { id: 18, name: "S12c", title: "Character" },
    { id: 19, name: "S13a", title: "Names + label candidates" },
    { id: 20, name: "S14", title: "Display list" },
    { id: 21, name: "S15", title: "Simulation (optional module)" },
    { id: 22, name: "S7c", title: "Fabric selection (S7b's hook; stage 2)", reservedUntil: "M5" },
    { id: 23, name: "S9b", title: "Block dispatch (S10a's hook after step (i); stage 2)", reservedUntil: "M5" },
    { id: 24, name: "S8.seed", title: "A template's seed ways and plazas (distinct from S8's lanes)", reservedUntil: "M5" }
  ]
};

// ../../../maps-architecture/plat/packages/kernel/src/registry/ids.ts
var CONCERNS = Object.freeze({
  "terrain.noise": 0,
  "terrain.controls": 1,
  "water.coast": 2,
  "water.river": 3,
  "water.islands": 4,
  "water.delta": 5,
  "site.centre": 6,
  "blueprint.features": 7,
  "intent.surprise": 8,
  "gate.pick": 9,
  "reserve.plaza": 10,
  "reserve.castle": 11,
  "reserve.precinct": 12,
  "reserve.water": 13,
  "roster": 14,
  "route": 15,
  "growth.heading": 16,
  "growth.branch": 17,
  "growth.mainroad": 18,
  "growth.curvature": 19,
  "district.seed": 20,
  "district.type": 21,
  "alloc.district": 22,
  "alloc.block": 23,
  "field.chance": 24,
  "cut.t": 25,
  "cut.side": 26,
  "cut.arc": 27,
  "cut.width": 28,
  "cut.farSideAlt": 29,
  "plot.width": 30,
  "plot.vacancy": 31,
  "plot.bounds": 32,
  "plot.join": 33,
  "siting": 34,
  "siteplan": 35,
  "siteplan.template": 36,
  "heights": 37,
  "material": 38,
  "greenery": 39,
  "fields": 40,
  "crop": 41,
  "forest": 42,
  "hinterland.outside": 43,
  "hinterland.decor": 44,
  "pin.centrepiece": 45,
  "pin.stall": 46,
  "pin.decor": 47,
  "people": 48,
  "content/relations": 49,
  "naming": 50,
  "naming.quarter": 51,
  "naming.emblem": 52,
  "warp.jitter": 53,
  "epoch.transform": 54,
  "island.place": 55,
  "sewer": 56,
  "style.jitter": 57,
  "style.crowns": 58,
  "style.compass": 59,
  "render.instances": 60,
  "style.random": 61,
  "render.stampTiles": 62,
  "siteplan.mutate": 63,
  "use.relocate": 64,
  "siteplan.entrance": 65,
  "plan.program": 66,
  "plan.roles": 67,
  "plan.furnish": 68,
  "plan.layout": 69,
  "reserve.market": 70,
  "cut.interior": 71,
  "cut.stop": 72,
  "works": 73,
  "pin.light": 74,
  "raised.reason": 75,
  "fabric.select": 76,
  "hood.dispatch": 77,
  "hood.template": 78,
  "massing": 79,
  "compose.dormers": 80,
  "compose.porch": 81,
  "compose.rooms": 82,
  "village.plan": 83,
  "village.density": 84,
  "village.palisade": 85,
  "village.track": 86,
  "village.open": 87,
  "village.slot": 88,
  "village.fields": 89,
  "walls.condition": 90,
  "plan.damage": 91,
  "view.weather": 92,
  "site.land": 93,
  "stages.rings": 94,
  "growth.weight": 95
});
var STAGES = Object.freeze({
  "S0": 0,
  "S1": 1,
  "S2": 2,
  "S3": 3,
  "S4": 4,
  "S5": 5,
  "S6": 6,
  "S7": 7,
  "S7b": 8,
  "SKY": 9,
  "S12a": 10,
  "S8": 11,
  "S9": 12,
  "S10a": 13,
  "S10": 14,
  "S10b": 15,
  "S11": 16,
  "S12b": 17,
  "S12c": 18,
  "S13a": 19,
  "S14": 20,
  "S15": 21,
  "S7c": 22,
  "S9b": 23,
  "S8.seed": 24
});

// ../../../maps-architecture/plat/packages/kernel/src/registry/index.ts
var STAGE_VIEW = 65535;
var DEFAULT_ATTEMPT_CAP = 2;
var REGISTRY_MILESTONES = Object.freeze([
  "M-1",
  "M0",
  "M1",
  "M2a",
  "M2b",
  "M3a",
  "M3b",
  "M3c",
  "M4",
  "M4b",
  "M5",
  "V-M0",
  "V-M1",
  "V-M2",
  "V-M2u",
  "V-M3",
  "V-M4",
  "M6-E",
  "M6-P",
  "M6",
  "M6-U",
  "M6-sky",
  "M-CAL",
  "M-SF"
]);
function isU16(v) {
  return typeof v === "number" && (v & 65535) === v;
}
function isMilestone(v) {
  return v === void 0 || typeof v === "string" && REGISTRY_MILESTONES.includes(v);
}
function checkFile(file, kind) {
  if (file.registry !== kind || !(Number.isInteger(file.version) && file.version >= 1)) {
    throw new Error(`registry ${kind}: bad header`);
  }
  const names = /* @__PURE__ */ new Set();
  file.rows.forEach((row, i) => {
    if (row.id !== i || !isU16(row.id) || typeof row.name !== "string" || names.has(row.name) || !isMilestone(row.reservedUntil)) {
      throw new Error(`registry ${kind}: bad row ${String(i)}`);
    }
    names.add(row.name);
  });
}
var CONCERN_REGISTRY = concerns_default;
var STAGE_REGISTRY = stages_default;
checkFile(CONCERN_REGISTRY, "concerns");
checkFile(STAGE_REGISTRY, "stages");
for (const row of CONCERN_REGISTRY.rows) {
  const capOk = row.retired ? row.cap === null : row.cap === "default" || Number.isInteger(row.cap) && row.cap >= 0 && row.cap <= 255;
  if (!capOk || typeof row.rerollable !== "boolean" || !Array.isArray(row.readers) || row.retired && row.readers.length > 0) {
    throw new Error(`registry concerns: bad row ${row.name}`);
  }
}
if (STAGE_REGISTRY.view.id !== STAGE_VIEW || STAGE_REGISTRY.rows.length >= STAGE_VIEW) throw new Error("registry stages: bad view id");
var CAPS = new Int16Array(CONCERN_REGISTRY.rows.length);
for (const row of CONCERN_REGISTRY.rows) {
  CAPS[row.id] = row.cap === null ? -1 : row.cap === "default" ? DEFAULT_ATTEMPT_CAP : row.cap;
}
var CONCERN_COUNT = CONCERN_REGISTRY.rows.length;
function attemptCap(id) {
  return id >= 0 && id < CONCERN_COUNT && (id & 65535) === id ? CAPS[id] : -1;
}
var STAGE_COUNT = STAGE_REGISTRY.rows.length;
function isStreamStage(id) {
  return (id === STAGE_VIEW || id >= 0 && id < STAGE_COUNT) && (id & 65535) === id;
}

// ../../../maps-architecture/plat/packages/kernel/src/rng/text.ts
var R_SEED = 1;
var R_SEED_KEY = 2;
var R_LINEAGE = 3;
var R_ARENA_LAYER = 4;
var R_ARENA_PART = 5;
var R_ENTITY_KEY = 6;
var R_STAGE = 7;
var R_CONCERN = 8;
var R_REROLL = 9;
var R_ATTEMPT = 10;
var R_EPOCH = 11;
var R_SALT = 12;
var WHAT = [
  "",
  "the seed must be a u32 (\xA72.9)",
  "a seed key is four u32 words",
  "a lineage hash is two u32 words (\xA76.3)",
  "an arena key's layer is 'ground', 'underground' or 'sky' (\xA72.1)",
  "an arena key's part must be a u32 (\xA72.2)",
  "an entity key is four u32 words (\xA76.1)",
  "the stage must be a registered u16 stage id or STAGE_VIEW (\xA76.1)",
  "the concern must be a registered, unretired u16 concern id \u2014 a retired id has no reader (\xA76.1, T41-1)",
  "reroll must be a u16 (\xA76.1)",
  "attempt must be an integer from 0 to the concern's registered cap (\xA76.1)",
  "epoch must be a u32 (\xA76.1)",
  "salt must be a u16 (\xA76.1)",
  "a lane key takes at least one word",
  "a lane key word must be a u32"
];
function refuse(code, value) {
  let shown;
  try {
    shown = Array.isArray(value) ? `[${value.map((v) => String(v)).join(", ")}]` : typeof value === "string" ? JSON.stringify(value) : String(value);
  } catch {
    shown = typeof value;
  }
  throw new RangeError(`rng: ${WHAT[code] ?? "refused"}; got ${shown}`);
}

// ../../../maps-architecture/plat/packages/kernel/src/rng/layer.ts
function layerCode(layer) {
  switch (layer) {
    case "ground":
      return 0;
    case "underground":
      return 1;
    case "sky":
      return 2;
    default:
      return refuse(R_ARENA_LAYER, layer);
  }
}

// ../../../maps-architecture/plat/packages/kernel/src/rng/mixer.ts
var SEED_SALTS = Object.freeze([1116352408, 1899447441, 3049323471, 3921009573]);
var SALT0 = 1116352408;
var SALT1 = 1899447441;
var SALT2 = 3049323471;
var SALT3 = 3921009573;
function isU32(v) {
  return v >>> 0 === v;
}
function isU162(v) {
  return (v & 65535) === v;
}
function checkKey(key, words, code) {
  if (key.length !== words) refuse(code, key);
  for (let i = 0; i < words; i += 1) if (!isU32(key[i])) refuse(code, key);
}
function finaliseInto(out, a0, a1, a2, a3) {
  let h1 = a0 | 0;
  let h2 = a1 | 0;
  let h3 = a2 | 0;
  let h4 = a3 | 0;
  h1 = h1 + h2 | 0;
  h1 = h1 + h3 | 0;
  h1 = h1 + h4 | 0;
  h2 = h2 + h1 | 0;
  h3 = h3 + h1 | 0;
  h4 = h4 + h1 | 0;
  h1 = fmix32(h1);
  h2 = fmix32(h2);
  h3 = fmix32(h3);
  h4 = fmix32(h4);
  h1 = h1 + h2 | 0;
  h1 = h1 + h3 | 0;
  h1 = h1 + h4 | 0;
  h2 = h2 + h1 | 0;
  h3 = h3 + h1 | 0;
  h4 = h4 + h1 | 0;
  out[0] = h1 >>> 0;
  out[1] = h2 >>> 0;
  out[2] = h3 >>> 0;
  out[3] = h4 >>> 0;
}
function seedKey(seed) {
  if (!isU32(seed)) refuse(R_SEED, seed);
  return [fmix32(SALT0 ^ seed), fmix32(SALT1 ^ seed), fmix32(SALT2 ^ seed), fmix32(SALT3 ^ seed)];
}
function entityKey(seed, lineage, arenaKey) {
  checkKey(seed, 4, R_SEED_KEY);
  checkKey(lineage, 2, R_LINEAGE);
  const layer = layerCode(arenaKey.layer);
  const part = arenaKey.part;
  if (!isU32(part)) refuse(R_ARENA_PART, part);
  const out = [0, 0, 0, 0];
  finaliseInto(out, seed[0] ^ lineage[0], seed[1] ^ lineage[1], seed[2] ^ layer, seed[3] ^ part);
  return out;
}
function packInto(out, stage, concern, opts) {
  if (!isU162(stage) || !isStreamStage(stage)) refuse(R_STAGE, stage);
  const cap = isU162(concern) ? attemptCap(concern) : -1;
  if (cap < 0) refuse(R_CONCERN, concern);
  const { reroll, attempt, epoch, salt } = opts;
  if (!isU162(reroll)) refuse(R_REROLL, reroll);
  if (!(isU162(attempt) && attempt <= cap)) refuse(R_ATTEMPT, attempt);
  if (!isU32(epoch)) refuse(R_EPOCH, epoch);
  if (!isU162(salt)) refuse(R_SALT, salt);
  out[0] = (stage << 16 | concern) >>> 0;
  out[1] = (reroll << 16 | salt) >>> 0;
  out[2] = epoch;
  out[3] = attempt;
}
function mixInto(out, key, packed) {
  checkKey(key, 4, R_ENTITY_KEY);
  finaliseInto(out, key[0] ^ packed[0], key[1] ^ packed[1], key[2] ^ packed[2], key[3] ^ packed[3]);
}

// ../../../maps-architecture/plat/packages/kernel/src/rng/rng.ts
var DerivationRng = class {
  /** The derivation's streams by 30 bits of their key's word 0; a bucket holds every stream sharing them. */
  byWord0 = /* @__PURE__ */ new Map();
  count = 0;
  census;
  packed = new Uint32Array(4);
  key = new Uint32Array(4);
  source = new Uint32Array(8);
  constructor(options) {
    this.census = options.census;
  }
  get streams() {
    return this.count;
  }
  stream(entityKey2, stage, concern, opts) {
    const packed = this.packed;
    const key = this.key;
    packInto(packed, stage, concern, opts);
    mixInto(key, entityKey2, packed);
    const k0 = key[0] & 1073741823;
    const found = this.byWord0.get(k0);
    if (found !== void 0) {
      if (found instanceof Stream) {
        if (sameKey(found, key)) return found;
      } else {
        for (const s of found) if (sameKey(s, key)) return s;
      }
    }
    const made = new Stream(key);
    if (found === void 0) this.byWord0.set(k0, made);
    else if (found instanceof Stream) this.byWord0.set(k0, [found, made]);
    else found.push(made);
    this.count += 1;
    if (this.census !== void 0) {
      const src = this.source;
      for (let i = 0; i < 4; i += 1) {
        src[i] = entityKey2[i];
        src[4 + i] = packed[i];
      }
      this.census.add(key, src);
    }
    return made;
  }
};
function sameKey(s, key) {
  const k = s.key;
  return k[0] === key[0] && k[1] === key[1] && k[2] === key[2] && k[3] === key[3];
}
function createRng(options = {}) {
  return new DerivationRng(options);
}

// ../../../maps-architecture/plat/packages/kernel/src/arena/keys.ts
function compareKeys(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}
function sortedKeys(o) {
  const keys = [];
  const recorder = new Proxy({}, {
    set(_target, k) {
      if (typeof k === "string") keys.push(k);
      return true;
    },
    defineProperty() {
      return true;
    }
  });
  Object.assign(recorder, o);
  return keys.sort(compareKeys);
}

// ../../../maps-architecture/plat/packages/kernel/src/num/exact.ts
function inClosedBox(ax, ay, bx, by, qx, qy) {
  return Math.min(ax, bx) <= qx && qx <= Math.max(ax, bx) && Math.min(ay, by) <= qy && qy <= Math.max(ay, by);
}
function segmentsMeet(ax, ay, bx, by, cx, cy, dx, dy) {
  const o1 = orient2d(ax, ay, bx, by, cx, cy);
  const o2 = orient2d(ax, ay, bx, by, dx, dy);
  const o3 = orient2d(cx, cy, dx, dy, ax, ay);
  const o4 = orient2d(cx, cy, dx, dy, bx, by);
  if ((o1 > 0 && o2 < 0 || o1 < 0 && o2 > 0) && (o3 > 0 && o4 < 0 || o3 < 0 && o4 > 0)) return true;
  return o1 === 0 && inClosedBox(ax, ay, bx, by, cx, cy) || o2 === 0 && inClosedBox(ax, ay, bx, by, dx, dy) || o3 === 0 && inClosedBox(cx, cy, dx, dy, ax, ay) || o4 === 0 && inClosedBox(cx, cy, dx, dy, bx, by);
}
function onLatticeSegment(ax, ay, bx, by, qx, qy) {
  return orient2d(ax, ay, bx, by, qx, qy) === 0 && inClosedBox(ax, ay, bx, by, qx, qy);
}
function crossingStep(ax, ay, bx, by, qx, qy) {
  if (ay <= qy) return by > qy && orient2d(ax, ay, bx, by, qx, qy) > 0 ? 1 : 0;
  return by <= qy && orient2d(ax, ay, bx, by, qx, qy) < 0 ? -1 : 0;
}
function filled(w, fill) {
  return fill === "nonZero" ? w !== 0 : (w & 1) === 1;
}
function strictlyInsideRings(rings, qx, qy, fill) {
  let w = 0;
  for (const ring of rings) {
    const n = ring.length;
    for (let i = 0; i < n; i++) {
      const a = ring[i];
      const b = ring[(i + 1) % n];
      if (onLatticeSegment(a.x, a.y, b.x, b.y, qx, qy)) return false;
      w += crossingStep(a.x, a.y, b.x, b.y, qx, qy);
    }
  }
  return filled(w, fill);
}
function isLatticeCoord(v) {
  return Number.isInteger(v) && Math.abs(v) < LATTICE.rangeCm;
}
var PI = 3.141592653589793;

// ../../../maps-architecture/plat/vendor/flatqueue@3.1.0/index.js
var FlatQueue = class {
  /**
   * Creates an empty queue. If `capacity` is provided, the queue is backed by fixed-size typed
   * arrays for better performance and memory use, but can't grow beyond `capacity`. `values` uses
   * `ValuesArray` (default `Float64Array`) and `ids` uses `IdsArray` (default `Uint32Array`); pass
   * narrower constructors like `Uint16Array` if your values or ids are known to fit them.
   *
   * @param {number} [capacity]
   * @param {TypedArrayConstructor} [ValuesArray]
   * @param {TypedArrayConstructor} [IdsArray]
   */
  constructor(capacity = Infinity, ValuesArray = Float64Array, IdsArray = Uint32Array) {
    const fixed = capacity !== Infinity;
    this.ids = fixed ? (
      /** @type {T[]} */
      /** @type {unknown} */
      new IdsArray(capacity)
    ) : [];
    this.values = fixed ? (
      /** @type {number[]} */
      /** @type {unknown} */
      new ValuesArray(capacity)
    ) : [];
    this.capacity = capacity;
    this.length = 0;
  }
  /** Removes all items from the queue. */
  clear() {
    this.length = 0;
  }
  /**
   * Adds `item` to the queue with the specified `priority`.
   *
   * `priority` must be a number. Items are sorted and returned from low to high priority. Multiple items
   * with the same priority value can be added to the queue, but there is no guaranteed order between these items.
   *
   * For fixed-capacity queues, throws a `RangeError` if the queue is already full.
   *
   * @param {T} item
   * @param {number} priority
   */
  push(item, priority) {
    if (this.length === this.capacity) throw new RangeError("Queue is at capacity.");
    let pos = this.length++;
    while (pos > 0) {
      const parent = pos - 1 >> 1;
      const parentValue = this.values[parent];
      if (priority >= parentValue) break;
      this.ids[pos] = this.ids[parent];
      this.values[pos] = parentValue;
      pos = parent;
    }
    this.ids[pos] = item;
    this.values[pos] = priority;
  }
  /**
   * Removes and returns the item from the head of this queue, which is one of
   * the items with the lowest priority. If this queue is empty, returns `undefined`.
   */
  pop() {
    if (this.length === 0) return void 0;
    const ids = this.ids, values = this.values, top = ids[0], last = --this.length;
    if (last > 0) {
      const id = ids[last];
      const value = values[last];
      let pos = 0;
      const halfLen = last >> 1;
      while (pos < halfLen) {
        const left = (pos << 1) + 1;
        const right = left + 1;
        const child = left + (+(right < last) & +(values[right] < values[left]));
        if (values[child] >= value) break;
        ids[pos] = ids[child];
        values[pos] = values[child];
        pos = child;
      }
      ids[pos] = id;
      values[pos] = value;
    }
    return top;
  }
  /** Returns the item from the head of this queue without removing it. If this queue is empty, returns `undefined`. */
  peek() {
    return this.length > 0 ? this.ids[0] : void 0;
  }
  /**
   * Returns the priority value of the item at the head of this queue without
   * removing it. If this queue is empty, returns `undefined`.
   */
  peekValue() {
    return this.length > 0 ? this.values[0] : void 0;
  }
  /**
   * Shrinks the internal arrays to `this.length`. No-op for queues with fixed capacity.
   *
   * `pop()` and `clear()` calls don't free memory automatically to avoid unnecessary resize operations.
   * This also means that items that have been added to the queue can't be garbage collected until
   * a new item is pushed in their place, or this method is called.
   */
  shrink() {
    if (Array.isArray(this.ids)) this.ids.length = this.length;
    if (Array.isArray(this.values)) this.values.length = this.length;
  }
};

// ../../../maps-architecture/plat/vendor/flatbush@4.6.2/index.js
var ARRAY_TYPES = [Int8Array, Uint8Array, Uint8ClampedArray, Int16Array, Uint16Array, Int32Array, Uint32Array, Float32Array, Float64Array];
var VERSION = 3;
var Flatbush = class _Flatbush {
  /**
   * Recreate a Flatbush index from raw `ArrayBuffer` or `SharedArrayBuffer` data.
   * @param {ArrayBufferLike} data
   * @param {number} [byteOffset=0] byte offset to the start of the Flatbush buffer in the referenced ArrayBuffer.
   * @returns {Flatbush} index
   */
  static from(data, byteOffset = 0) {
    if (byteOffset % 8 !== 0) {
      throw new Error("byteOffset must be 8-byte aligned.");
    }
    if (!data || data.byteLength === void 0 || "buffer" in data) {
      throw new Error("Data must be an instance of ArrayBuffer or SharedArrayBuffer.");
    }
    const [magic, versionAndType] = new Uint8Array(data, byteOffset + 0, 2);
    if (magic !== 251) {
      throw new Error("Data does not appear to be in a Flatbush format.");
    }
    const version = versionAndType >> 4;
    if (version !== VERSION) {
      throw new Error(`Got v${version} data when expected v${VERSION}.`);
    }
    const ArrayType = ARRAY_TYPES[versionAndType & 15];
    if (!ArrayType) {
      throw new Error("Unrecognized array type.");
    }
    const [nodeSize] = new Uint16Array(data, byteOffset + 2, 1);
    const [numItems] = new Uint32Array(data, byteOffset + 4, 1);
    return new _Flatbush(numItems, nodeSize, ArrayType, void 0, data, byteOffset);
  }
  /**
   * Create a Flatbush index that will hold a given number of items.
   * @param {number} numItems
   * @param {number} [nodeSize=16] Size of the tree node (16 by default).
   * @param {TypedArrayConstructor} [ArrayType=Float64Array] The array type used for coordinates storage (`Float64Array` by default).
   * @param {ArrayBufferConstructor | SharedArrayBufferConstructor} [ArrayBufferType=ArrayBuffer] The array buffer type used to store data (`ArrayBuffer` by default).
   * @param {ArrayBufferLike} [data] (Only used internally)
   * @param {number} [byteOffset=0] (Only used internally)
   */
  constructor(numItems, nodeSize = 16, ArrayType = Float64Array, ArrayBufferType = ArrayBuffer, data, byteOffset = 0) {
    if (numItems === void 0) throw new Error("Missing required argument: numItems.");
    if (isNaN(numItems) || numItems <= 0) throw new Error(`Unexpected numItems value: ${numItems}.`);
    this.numItems = +numItems;
    this.nodeSize = Math.min(Math.max(+nodeSize, 2), 65535);
    this.byteOffset = byteOffset;
    let n = numItems;
    let numNodes = n;
    this._levelBounds = [n * 4];
    do {
      n = Math.ceil(n / this.nodeSize);
      numNodes += n;
      this._levelBounds.push(numNodes * 4);
    } while (n !== 1);
    this.ArrayType = ArrayType;
    this.IndexArrayType = numNodes < 16384 ? Uint16Array : Uint32Array;
    const arrayTypeIndex = ARRAY_TYPES.indexOf(ArrayType);
    const nodesByteSize = numNodes * 4 * ArrayType.BYTES_PER_ELEMENT;
    if (arrayTypeIndex < 0) {
      throw new Error(`Unexpected typed array class: ${ArrayType}.`);
    }
    const BoxCtor = ArrayType;
    const IdxCtor = this.IndexArrayType;
    if (data) {
      this.data = data;
      this._boxes = new BoxCtor(data, byteOffset + 8, numNodes * 4);
      this._indices = new IdxCtor(data, byteOffset + 8 + nodesByteSize, numNodes);
      this._pos = numNodes * 4;
      this.minX = this._boxes[this._pos - 4];
      this.minY = this._boxes[this._pos - 3];
      this.maxX = this._boxes[this._pos - 2];
      this.maxY = this._boxes[this._pos - 1];
    } else {
      const data2 = this.data = new ArrayBufferType(8 + nodesByteSize + numNodes * this.IndexArrayType.BYTES_PER_ELEMENT);
      this._boxes = new BoxCtor(data2, 8, numNodes * 4);
      this._indices = new IdxCtor(data2, 8 + nodesByteSize, numNodes);
      this._pos = 0;
      this.minX = Infinity;
      this.minY = Infinity;
      this.maxX = -Infinity;
      this.maxY = -Infinity;
      new Uint8Array(data2, 0, 2).set([251, (VERSION << 4) + arrayTypeIndex]);
      new Uint16Array(data2, 2, 1)[0] = nodeSize;
      new Uint32Array(data2, 4, 1)[0] = numItems;
    }
    this._queue = new FlatQueue();
  }
  /**
   * Add a given rectangle to the index.
   * @param {number} minX
   * @param {number} minY
   * @param {number} maxX
   * @param {number} maxY
   * @returns {number} A zero-based, incremental number that represents the newly added rectangle.
   */
  add(minX, minY, maxX = minX, maxY = minY) {
    const pos = this._pos;
    const index = pos >> 2;
    const boxes = this._boxes;
    this._indices[index] = index;
    boxes[pos] = minX;
    boxes[pos + 1] = minY;
    boxes[pos + 2] = maxX;
    boxes[pos + 3] = maxY;
    this._pos = pos + 4;
    if (minX < this.minX) this.minX = minX;
    if (minY < this.minY) this.minY = minY;
    if (maxX > this.maxX) this.maxX = maxX;
    if (maxY > this.maxY) this.maxY = maxY;
    return index;
  }
  /** Perform indexing of the added rectangles. */
  finish() {
    if (this._pos >> 2 !== this.numItems) {
      throw new Error(`Added ${this._pos >> 2} items when expected ${this.numItems}.`);
    }
    const boxes = this._boxes;
    if (this.numItems <= this.nodeSize) {
      boxes[this._pos++] = this.minX;
      boxes[this._pos++] = this.minY;
      boxes[this._pos++] = this.maxX;
      boxes[this._pos++] = this.maxY;
      return;
    }
    const { numItems, minX, minY, nodeSize, _indices: indices, _levelBounds: levelBounds } = this;
    const width = this.maxX - minX || 1;
    const height = this.maxY - minY || 1;
    const hilbertValues = new Int32Array(numItems);
    const hilbertMax = (1 << 16) - 1;
    const sx = hilbertMax / width;
    const sy = hilbertMax / height;
    for (let i = 0, pos2 = 0; i < numItems; i++) {
      const itemMinX = boxes[pos2++];
      const itemMinY = boxes[pos2++];
      const itemMaxX = boxes[pos2++];
      const itemMaxY = boxes[pos2++];
      const x = sx * ((itemMinX + itemMaxX) / 2 - minX) | 0;
      const y2 = sy * ((itemMinY + itemMaxY) / 2 - minY) | 0;
      hilbertValues[i] = hilbert(x, y2);
    }
    sort(hilbertValues, boxes, indices, 0, numItems - 1, nodeSize);
    let pos = numItems * 4;
    for (let i = 0, readPos = 0; i < levelBounds.length - 1; i++) {
      const end = levelBounds[i];
      while (readPos < end) {
        const nodeIndex = readPos;
        let nodeMinX = boxes[readPos++];
        let nodeMinY = boxes[readPos++];
        let nodeMaxX = boxes[readPos++];
        let nodeMaxY = boxes[readPos++];
        for (let j = 1; j < nodeSize && readPos < end; j++) {
          nodeMinX = Math.min(nodeMinX, boxes[readPos++]);
          nodeMinY = Math.min(nodeMinY, boxes[readPos++]);
          nodeMaxX = Math.max(nodeMaxX, boxes[readPos++]);
          nodeMaxY = Math.max(nodeMaxY, boxes[readPos++]);
        }
        indices[pos >> 2] = nodeIndex;
        boxes[pos++] = nodeMinX;
        boxes[pos++] = nodeMinY;
        boxes[pos++] = nodeMaxX;
        boxes[pos++] = nodeMaxY;
      }
    }
    this._pos = pos;
  }
  /**
   * Search the index by a bounding box.
   * @param {number} minX
   * @param {number} minY
   * @param {number} maxX
   * @param {number} maxY
   * @param {(index: number, x0: number, y0: number, x1: number, y1: number) => boolean} [filterFn] An optional function that is called on every found item; if supplied, only items for which this function returns true will be included in the results array.
   * @returns {number[]} An array of indices of items intersecting or touching the given bounding box.
   */
  search(minX, minY, maxX, maxY, filterFn) {
    if (this._pos !== this._boxes.length) {
      throw new Error("Data not yet indexed - call index.finish().");
    }
    const { _boxes: boxes, _levelBounds: levelBounds, _indices: indices, nodeSize } = this;
    const numItems4 = this.numItems * 4;
    let nodeIndex = boxes.length - 4;
    let level = levelBounds.length - 1;
    const q2 = [];
    const results = [];
    let contained = false;
    while (nodeIndex !== void 0) {
      const end = Math.min(nodeIndex + nodeSize * 4, levelBounds[level]);
      const isNode = nodeIndex >= numItems4;
      if (contained) {
        this._collectContained(nodeIndex, end, level, numItems4, results, filterFn);
      } else {
        for (let pos = nodeIndex; pos < end; pos += 4) {
          const x0 = boxes[pos];
          if (maxX < x0) continue;
          const y0 = boxes[pos + 1];
          if (maxY < y0) continue;
          const x1 = boxes[pos + 2];
          if (minX > x1) continue;
          const y1 = boxes[pos + 3];
          if (minY > y1) continue;
          const index = indices[pos >> 2] | 0;
          if (isNode) {
            const c = +(minX <= x0 && minY <= y0 && maxX >= x1 && maxY >= y1);
            q2.push(index | c, level - 1);
          } else if (filterFn === void 0 || filterFn(index, x0, y0, x1, y1)) {
            results.push(index);
          }
        }
      }
      level = /** @type {number} */
      q2.pop();
      nodeIndex = q2.pop();
      if (nodeIndex !== void 0) {
        contained = (nodeIndex & 1) === 1;
        nodeIndex &= ~1;
      }
    }
    return results;
  }
  /**
   * Collect all leaves of a subtree that's fully inside the query, skipping intersection tests.
   * Because the tree is packed bottom-up, those leaves occupy one contiguous block of the leaf
   * level, so we skip traversal entirely: descend to the first leaf, then sweep the flat range.
   * @param {number} nodeIndex
   * @param {number} end
   * @param {number} level
   * @param {number} numItems4
   * @param {number[]} results
   * @param {((index: number, x0: number, y0: number, x1: number, y1: number) => boolean) | undefined} filterFn
   */
  _collectContained(nodeIndex, end, level, numItems4, results, filterFn) {
    const boxes = this._boxes;
    const indices = this._indices;
    let pos = nodeIndex;
    for (let l = level; l > 0; l--) pos = indices[pos >> 2];
    let scale = 1;
    for (let l = level; l > 0; l--) scale *= this.nodeSize;
    const leafEnd = Math.min(pos + (end - nodeIndex) * scale, numItems4);
    if (filterFn === void 0) {
      for (; pos < leafEnd; pos += 4) results.push(indices[pos >> 2] | 0);
    } else {
      for (; pos < leafEnd; pos += 4) {
        const index = indices[pos >> 2] | 0;
        if (filterFn(index, boxes[pos], boxes[pos + 1], boxes[pos + 2], boxes[pos + 3])) results.push(index);
      }
    }
  }
  /**
   * Search items in order of distance from the given point.
   * @param {number} x
   * @param {number} y
   * @param {number} [maxResults=Infinity]
   * @param {number} [maxDistance=Infinity]
   * @param {(index: number) => boolean} [filterFn] An optional function for filtering the results.
   * @returns {number[]} An array of indices of items found.
   */
  neighbors(x, y2, maxResults = Infinity, maxDistance = Infinity, filterFn) {
    if (this._pos !== this._boxes.length) {
      throw new Error("Data not yet indexed - call index.finish().");
    }
    const { _boxes: boxes, _levelBounds: levelBounds, _indices: indices, _queue: q2, nodeSize } = this;
    const numItems4 = this.numItems * 4;
    const nodeSize4 = nodeSize * 4;
    const results = [];
    const maxDistSquared = maxDistance * maxDistance;
    const trackNearest = maxResults === 1;
    let bound = maxDistSquared;
    q2.push(boxes.length - 4 << 1, 0);
    while (q2.length) {
      const top = q2.ids[0];
      if (top & 1) {
        q2.pop();
        results.push(top >> 1);
        if (results.length === maxResults) break;
        continue;
      }
      q2.pop();
      const nodeIndex = top >> 1;
      const isLeafLevel = nodeIndex < numItems4;
      const end = Math.min(nodeIndex + nodeSize4, upperBound(nodeIndex, levelBounds));
      for (let pos = nodeIndex; pos < end; pos += 4) {
        const minX = boxes[pos];
        const minY = boxes[pos + 1];
        const maxX = boxes[pos + 2];
        const maxY = boxes[pos + 3];
        const dx = Math.max(Math.max(minX - x, x - maxX), 0);
        const dy = Math.max(Math.max(minY - y2, y2 - maxY), 0);
        const dist = dx * dx + dy * dy;
        if (dist > bound) continue;
        const childIndex = indices[pos >> 2] | 0;
        if (isLeafLevel) {
          if (filterFn === void 0 || filterFn(childIndex)) {
            q2.push(childIndex << 1 | 1, dist);
            if (trackNearest && dist < bound) bound = dist;
          }
        } else {
          q2.push(childIndex << 1, dist);
        }
      }
    }
    q2.clear();
    return results;
  }
};
function upperBound(value, arr) {
  let i = 0;
  let j = arr.length - 1;
  while (i < j) {
    const m = i + j >> 1;
    if (arr[m] > value) {
      j = m;
    } else {
      i = m + 1;
    }
  }
  return arr[i];
}
function sort(values, boxes, indices, left, right, nodeSize) {
  const stack = [left, right];
  while (stack.length) {
    const r = stack.pop() || 0;
    const l = stack.pop() || 0;
    if (r - l <= nodeSize && Math.floor(l / nodeSize) >= Math.floor(r / nodeSize)) continue;
    const a = values[l];
    const b = values[l + r >> 1];
    const c = values[r];
    const pivot = a > b !== a > c ? a : b < a !== b < c ? b : c;
    let i = l - 1;
    let j = r + 1;
    while (true) {
      do
        i++;
      while (values[i] < pivot);
      do
        j--;
      while (values[j] > pivot);
      if (i >= j) break;
      swap(values, boxes, indices, i, j);
    }
    stack.push(l, j, j + 1, r);
  }
}
function swap(values, boxes, indices, i, j) {
  const temp = values[i];
  values[i] = values[j];
  values[j] = temp;
  const k = 4 * i;
  const m = 4 * j;
  const a = boxes[k];
  const b = boxes[k + 1];
  const c = boxes[k + 2];
  const d = boxes[k + 3];
  boxes[k] = boxes[m];
  boxes[k + 1] = boxes[m + 1];
  boxes[k + 2] = boxes[m + 2];
  boxes[k + 3] = boxes[m + 3];
  boxes[m] = a;
  boxes[m + 1] = b;
  boxes[m + 2] = c;
  boxes[m + 3] = d;
  const e = indices[i];
  indices[i] = indices[j];
  indices[j] = e;
}
function hilbert(x, y2) {
  let a = x ^ y2;
  let b = 65535 ^ a;
  let c = 65535 ^ (x | y2);
  let d = x & (y2 ^ 65535);
  let A = a | b >> 1;
  let B = a >> 1 ^ a;
  let C = c ^ (c >> 1 ^ b & d >> 1);
  let D = d ^ (a & c >> 1 ^ d >> 1);
  a = A & A >> 2 ^ B & B >> 2;
  b = A & B >> 2 ^ B & (A ^ B) >> 2;
  c = C ^ (A & C >> 2 ^ B & D >> 2);
  d = D ^ (B & C >> 2 ^ (A ^ B) & D >> 2);
  A = a & a >> 4 ^ b & b >> 4;
  B = a & b >> 4 ^ b & (a ^ b) >> 4;
  C = c ^ (a & c >> 4 ^ b & d >> 4);
  D = d ^ (b & c >> 4 ^ (a ^ b) & d >> 4);
  c = C ^ (A & C >> 8 ^ B & D >> 8);
  d = D ^ (B & C >> 8 ^ (A ^ B) & D >> 8);
  c ^= c >> 1;
  d ^= d >> 1;
  a = x ^ y2;
  b = d | 65535 ^ (a | c);
  a = (a | a << 8) & 16711935;
  a = (a | a << 4) & 252645135;
  a = (a | a << 2) & 858993459;
  a = (a | a << 1) & 1431655765;
  b = (b | b << 8) & 16711935;
  b = (b | b << 4) & 252645135;
  b = (b | b << 2) & 858993459;
  b = (b | b << 1) & 1431655765;
  return ((b << 1 | a) >>> 0) - 2147483648;
}

// ../../../maps-architecture/plat/packages/kernel/src/adapters/flatbush.ts
var PACKED_NODE_SIZE = 16;
function packBoxes(boxes, n) {
  if (!(Number.isInteger(n) && n >= 1 && boxes.length >= 4 * n)) throw new Error("flatbush adapter: n \u2265 1 boxes of four numbers each");
  const fb = new Flatbush(n, PACKED_NODE_SIZE, Float64Array);
  for (let i = 0; i < n; i++) {
    const minX = boxes[4 * i];
    const minY = boxes[4 * i + 1];
    const maxX = boxes[4 * i + 2];
    const maxY = boxes[4 * i + 3];
    if (!(Number.isFinite(minX) && Number.isFinite(minY) && minX <= maxX && minY <= maxY)) {
      throw new Error(`flatbush adapter: box ${i} is not a finite box with min \u2264 max`);
    }
    fb.add(minX, minY, maxX, maxY);
  }
  fb.finish();
  const held2 = { size: n, byteLength: fb.data.byteLength, fb };
  return held2;
}
function searchPacked(tree, minX, minY, maxX, maxY) {
  return tree.fb.search(minX, minY, maxX, maxY);
}

// ../../../maps-architecture/plat/packages/kernel/src/geom/common.ts
var SQRT3 = 1.7320508075688772;

// ../../../maps-architecture/plat/packages/kernel/src/geom/hex-lattice.ts
function hexLattice(region, spacingCm, jitterCm, rng) {
  const s = spacingCm;
  if (!(s >= LATTICE.minEdgeCm && s < Infinity)) throw new RangeError(`hexLattice: spacingCm must be finite and \u2265 minEdge (${LATTICE.minEdgeCm}), got ${String(s)}`);
  if (!(jitterCm >= 0 && jitterCm < s * 0.5)) throw new RangeError(`hexLattice: jitterCm must satisfy 0 \u2264 jitter < spacing \xF7 2, got ${String(jitterCm)} at spacing ${String(s)}`);
  let xmin = Infinity;
  let xmax = -Infinity;
  let ymin = Infinity;
  let ymax = -Infinity;
  let edgeCount = 0;
  const ringLo = [];
  const ringHi = [];
  for (const ring of region) {
    let lo2 = Infinity;
    let hi2 = -Infinity;
    for (const a of ring) {
      if (!isLatticeCoord(a.x) || !isLatticeCoord(a.y)) throw new RangeError("hexLattice: a region point is not a lattice point (\xA73.2 (7))");
      if (a.x < xmin) xmin = a.x;
      if (a.x > xmax) xmax = a.x;
      if (a.y < lo2) lo2 = a.y;
      if (a.y > hi2) hi2 = a.y;
    }
    if (lo2 < ymin) ymin = lo2;
    if (hi2 > ymax) ymax = hi2;
    ringLo.push(lo2);
    ringHi.push(hi2);
    edgeCount += ring.length;
  }
  if (edgeCount < 3) return { points: [], adjacency: new Int32Array(0) };
  const h = SQRT3 * s * 0.5;
  const R = Math.min(jitterCm, h * 0.5 - 1);
  const invS = ratio(1, s, "length");
  const invH = ratio(1, h, "length");
  if (!invS.ok || !invH.ok) return { points: [], adjacency: new Int32Array(0) };
  const pad = R + 1;
  const j0 = Math.floor((ymin - pad) * invH.value) - 1;
  const j1 = Math.ceil((ymax + pad) * invH.value) + 1;
  const i0 = Math.floor((xmin - pad - s) * invS.value) - 1;
  const i1 = Math.ceil((xmax + pad) * invS.value) + 1;
  const cols = i1 - i0 + 1;
  const rows = j1 - j0 + 1;
  const index = new Int32Array(cols * rows).fill(-1);
  const points = [];
  for (let j = j0; j <= j1; j += 1) {
    const y0 = j * h;
    const ox = (j & 1) === 1 ? s * 0.5 : 0;
    const band = [];
    const lo2 = y0 - pad;
    const hi2 = y0 + pad;
    for (let r = 0; r < region.length; r += 1) if (ringHi[r] >= lo2 && ringLo[r] <= hi2) band.push(region[r]);
    for (let i = i0; i <= i1; i += 1) {
      let dx = 0;
      let dy = 0;
      if (R > 0) {
        let u = 0;
        let v = 0;
        do {
          u = 2 * rng.float01() - 1;
          v = 2 * rng.float01() - 1;
        } while (u * u + v * v >= 1);
        dx = R * u;
        dy = R * v;
      }
      if (band.length === 0) continue;
      const sp = snap(i * s + ox + dx, y0 + dy);
      if (!sp.ok || !strictlyInsideRings(band, sp.value.x, sp.value.y, "evenOdd")) continue;
      index[(j - j0) * cols + (i - i0)] = points.length;
      points.push(sp.value);
    }
  }
  const n = points.length;
  const adjacency = new Int32Array(6 * n).fill(-1);
  const at = (i, j) => i < i0 || i > i1 || j < j0 || j > j1 ? -1 : index[(j - j0) * cols + (i - i0)];
  for (let j = j0; j <= j1; j += 1) {
    const odd = (j & 1) === 1;
    for (let i = i0; i <= i1; i += 1) {
      const k = index[(j - j0) * cols + (i - i0)];
      if (k === -1) continue;
      const l = odd ? i : i - 1;
      const r = odd ? i + 1 : i;
      adjacency[6 * k] = at(i + 1, j);
      adjacency[6 * k + 1] = at(r, j + 1);
      adjacency[6 * k + 2] = at(l, j + 1);
      adjacency[6 * k + 3] = at(i - 1, j);
      adjacency[6 * k + 4] = at(l, j - 1);
      adjacency[6 * k + 5] = at(r, j - 1);
    }
  }
  return { points, adjacency };
}

// ../../../maps-architecture/plat/packages/kernel/src/geom/curves.ts
function chaikin(points, opts) {
  const it = opts.iterations ?? 1;
  if (!(Number.isInteger(it) && it >= 0 && it <= 16)) throw new RangeError(`chaikin: iterations must be an integer in [0, 16], got ${String(it)}`);
  let cur = points.map((p) => ({ x: p.x, y: p.y }));
  for (let r = 0; r < it; r += 1) {
    const n = cur.length;
    if (n < 2 || opts.closed && n < 3) break;
    const next = [];
    if (!opts.closed) next.push(cur[0]);
    const edges = opts.closed ? n : n - 1;
    for (let i = 0; i < edges; i += 1) {
      const a = cur[i];
      const b = cur[i + 1 === n ? 0 : i + 1];
      const q2 = { x: 0.75 * a.x + 0.25 * b.x, y: 0.75 * a.y + 0.25 * b.y };
      const s = { x: 0.25 * a.x + 0.75 * b.x, y: 0.25 * a.y + 0.75 * b.y };
      if (opts.closed || i > 0) next.push(q2);
      if (opts.closed || i < edges - 1) next.push(s);
    }
    if (!opts.closed) next.push(cur[n - 1]);
    cur = next;
  }
  return cur;
}

// ../../../maps-architecture/plat/packages/kernel/src/geom/heap.ts
var BinaryHeap = class {
  items;
  keys;
  n = 0;
  /** An empty heap with room for `capacity` pairs before it first grows. */
  constructor(capacity = 16) {
    const c = Number.isInteger(capacity) && capacity >= 1 ? capacity : 16;
    this.items = new Int32Array(c);
    this.keys = new Float64Array(c);
  }
  /** The number of pairs held. */
  get size() {
    return this.n;
  }
  /** Empties the heap (its storage is kept). */
  clear() {
    this.n = 0;
  }
  /** Is pair i before pair j: the smaller priority, then the smaller item? */
  less(i, j) {
    const a = this.keys[i];
    const b = this.keys[j];
    return a < b || a === b && this.items[i] < this.items[j];
  }
  swap(i, j) {
    const it = this.items[i];
    this.items[i] = this.items[j];
    this.items[j] = it;
    const k = this.keys[i];
    this.keys[i] = this.keys[j];
    this.keys[j] = k;
  }
  /** Adds an item (an i32) at a priority (not NaN). */
  push(item, priority) {
    if ((item | 0) !== item) throw new RangeError(`BinaryHeap.push: the item must be an i32, got ${String(item)}`);
    if (Number.isNaN(priority)) throw new RangeError("BinaryHeap.push: the priority is NaN");
    if (this.n === this.items.length) {
      const items = new Int32Array(this.n * 2);
      items.set(this.items);
      const keys = new Float64Array(this.n * 2);
      keys.set(this.keys);
      this.items = items;
      this.keys = keys;
    }
    let i = this.n;
    this.n += 1;
    this.items[i] = item;
    this.keys[i] = priority;
    while (i > 0) {
      const parent = i - 1 >> 1;
      if (!this.less(i, parent)) break;
      this.swap(i, parent);
      i = parent;
    }
  }
  /** The item that `pop` would return. Throws a RangeError on an empty heap. */
  peek() {
    if (this.n === 0) throw new RangeError("BinaryHeap.peek: the heap is empty");
    return this.items[0];
  }
  /** The least priority held. Throws a RangeError on an empty heap. */
  peekPriority() {
    if (this.n === 0) throw new RangeError("BinaryHeap.peekPriority: the heap is empty");
    return this.keys[0];
  }
  /** Removes and returns the item of least priority (ties: the smaller item). Throws a RangeError on an empty heap. */
  pop() {
    if (this.n === 0) throw new RangeError("BinaryHeap.pop: the heap is empty");
    const top = this.items[0];
    this.n -= 1;
    if (this.n > 0) {
      this.items[0] = this.items[this.n];
      this.keys[0] = this.keys[this.n];
      let i = 0;
      for (; ; ) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        if (l < this.n && this.less(l, m)) m = l;
        if (r < this.n && this.less(r, m)) m = r;
        if (m === i) break;
        this.swap(i, m);
        i = m;
      }
    }
    return top;
  }
};

// ../../../maps-architecture/plat/packages/kernel/src/geom/path.ts
var SQRT2 = 1.4142135623730951;
function isRaster(g) {
  return "cols" in g;
}
function graphSpace(g) {
  if (!(Number.isInteger(g.n) && g.n >= 0 && g.offsets.length === g.n + 1 && g.weights.length === g.targets.length)) {
    throw new RangeError("path: a graph has n \u2265 0, n + 1 offsets and one weight per edge");
  }
  const xy = g.xy !== void 0 && g.xy.length === 2 * g.n ? g.xy : null;
  return {
    n: g.n,
    expand(v, relax) {
      const end = g.offsets[v + 1];
      for (let k = g.offsets[v]; k < end; k += 1) relax(g.targets[k], g.weights[k]);
    },
    pos: (v) => xy === null ? null : { x: xy[2 * v], y: xy[2 * v + 1] }
  };
}
function rowOf(v, cols) {
  const q2 = ratio(v, cols, "count");
  let row = q2.ok ? Math.floor(q2.value) : 0;
  if (row * cols > v) row -= 1;
  else if ((row + 1) * cols <= v) row += 1;
  return row;
}
function rasterSpace(r) {
  const { cols, rows, cost } = r;
  if (!(Number.isInteger(cols) && Number.isInteger(rows) && cols >= 0 && rows >= 0 && cost.length === cols * rows)) {
    throw new RangeError("path: a raster has whole cols and rows and one cost per cell");
  }
  const cell = r.cellCm ?? 1;
  if (!(cell > 0 && cell < Infinity)) throw new RangeError("path: a raster cell side is finite and > 0");
  const diag = r.diagonal ?? true;
  const ox = r.originCm?.x ?? 0;
  const oy = r.originCm?.y ?? 0;
  const ORTHO = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const DIAG = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
  return {
    n: cols * rows,
    expand(v, relax) {
      const row = rowOf(v, cols);
      const col = v - row * cols;
      const cv = cost[v];
      if (!(cv < Infinity)) return;
      for (const [dc, dr] of ORTHO) {
        const c = col + dc;
        const rr = row + dr;
        if (c < 0 || c >= cols || rr < 0 || rr >= rows) continue;
        const u = rr * cols + c;
        relax(u, (cv + cost[u]) * 0.5 * cell);
      }
      if (!diag) return;
      for (const [dc, dr] of DIAG) {
        const c = col + dc;
        const rr = row + dr;
        if (c < 0 || c >= cols || rr < 0 || rr >= rows) continue;
        if (!(cost[row * cols + c] < Infinity) || !(cost[rr * cols + col] < Infinity)) continue;
        const u = rr * cols + c;
        relax(u, (cv + cost[u]) * 0.5 * SQRT2 * cell);
      }
    },
    pos: (v) => {
      const row = rowOf(v, cols);
      const col = v - row * cols;
      return { x: ox + (col + 0.5) * cell, y: oy + (row + 0.5) * cell };
    }
  };
}
function spaceOf(g) {
  return isRaster(g) ? rasterSpace(g) : graphSpace(g);
}
function nodeList(v, n, what) {
  const list = typeof v === "number" ? [v] : [...v];
  if (list.length === 0) throw new RangeError(`path: no ${what}`);
  for (const x of list) if (!(Number.isInteger(x) && x >= 0 && x < n)) throw new RangeError(`path: ${what} ${String(x)} is not a node`);
  return list;
}
function run(sp, sources, target, h) {
  const n = sp.n;
  const dist = new Float64Array(n).fill(Infinity);
  const prev = new Int32Array(n).fill(-1);
  const closed = new Uint8Array(n);
  const heap = new BinaryHeap();
  const hOf = (v2) => {
    if (h === null) return 0;
    const x = h(v2);
    if (!(x >= 0 && x < Infinity)) throw new RangeError(`path: the heuristic at node ${String(v2)} is not finite and \u2265 0: ${String(x)}`);
    return x;
  };
  for (const s of sources) {
    if (dist[s] === 0) continue;
    dist[s] = 0;
    heap.push(s, hOf(s));
  }
  let v = -1;
  const relax = (u, w) => {
    if (!(w >= 0)) throw new RangeError(`path: the edge ${String(v)} \u2192 ${String(u)} has a weight that is negative or NaN: ${String(w)}`);
    if (w === Infinity || closed[u] === 1) return;
    const nd = dist[v] + w;
    if (nd < dist[u]) {
      dist[u] = nd;
      prev[u] = v;
      heap.push(u, nd + hOf(u));
    }
  };
  while (heap.size > 0) {
    v = heap.pop();
    if (closed[v] === 1) continue;
    closed[v] = 1;
    if (target !== null && target[v] === 1) return { dist, prev, closed, reached: v };
    sp.expand(v, relax);
  }
  return { dist, prev, closed, reached: -1 };
}
function pathTo(r, v, sp) {
  const nodes = [];
  for (let u = v; u !== -1; u = r.prev[u]) nodes.push(u);
  nodes.reverse();
  const at = sp.pos(v);
  return at === null ? { nodes, cost: r.dist[v] } : { nodes, cost: r.dist[v], at };
}
function search(g, from, to, h) {
  const sp = spaceOf(g);
  const sources = nodeList(from, sp.n, "source");
  const targets = nodeList(to, sp.n, "target");
  const isTarget = new Uint8Array(sp.n);
  for (const t of targets) isTarget[t] = 1;
  const r = run(sp, sources, isTarget, h);
  if (r.reached !== -1) return ok(pathTo(r, r.reached, sp));
  const tpos = targets.map((t) => sp.pos(t));
  const positioned = tpos.every((p) => p !== null);
  if (!positioned && h === null) return err("E_NO_PATH", "no path");
  let best = -1;
  let bestD = Infinity;
  for (let v = 0; v < sp.n; v += 1) {
    if (r.closed[v] !== 1) continue;
    let d = Infinity;
    if (positioned) {
      const p = sp.pos(v);
      for (const q2 of tpos) {
        const e = (p.x - q2.x) * (p.x - q2.x) + (p.y - q2.y) * (p.y - q2.y);
        if (e < d) d = e;
      }
    } else {
      d = h(v);
    }
    if (d < bestD || d === bestD && best !== -1 && r.dist[v] < r.dist[best]) {
      best = v;
      bestD = d;
    }
  }
  return best === -1 ? err("E_NO_PATH", "no path") : err("E_NO_PATH", "no path", pathTo(r, best, sp));
}
function astar(g, sources, targets, heuristic) {
  if (heuristic !== void 0) return search(g, sources, targets, heuristic);
  if (!isRaster(g)) return search(g, sources, targets, null);
  const sp = rasterSpace(g);
  let least = Infinity;
  for (let i = 0; i < g.cost.length; i += 1) if (g.cost[i] < least) least = g.cost[i];
  if (!(least < Infinity) || least < 0) least = 0;
  const tpos = nodeList(targets, sp.n, "target").map((t) => sp.pos(t));
  const h = (v) => {
    const p = sp.pos(v);
    let d = Infinity;
    for (const q2 of tpos) {
      const e = Math.sqrt((p.x - q2.x) * (p.x - q2.x) + (p.y - q2.y) * (p.y - q2.y));
      if (e < d) d = e;
    }
    return d * least;
  };
  return search(g, sources, targets, h);
}
function dijkstraTree(g, sources) {
  const sp = spaceOf(g);
  const r = run(sp, nodeList(sources, sp.n, "source"), null, null);
  return { dist: r.dist, prev: r.prev };
}

// ../../../maps-architecture/plat/packages/kernel/src/warp/held.ts
function check(condition, message) {
  if (!condition) throw new Error(`warp: ${message}`);
}

// ../../../maps-architecture/plat/packages/kernel/src/warp/validate.ts
var MIN_EDGE = LATTICE.minEdgeCm;
var MIN_EDGE_SQ = MIN_EDGE * MIN_EDGE;
function inTriangle(px, py, ax, ay, bx, by, cx, cy) {
  const area = orient2d(ax, ay, bx, by, cx, cy);
  if (area === 0) return false;
  const s = area > 0 ? 1 : -1;
  return s * orient2d(ax, ay, bx, by, px, py) >= 0 && s * orient2d(bx, by, cx, cy, px, py) >= 0 && s * orient2d(cx, cy, ax, ay, px, py) >= 0;
}

// ../../../maps-architecture/plat/packages/kernel/src/warp/simplify.ts
function angleBelow(ax, ay, bx, by, cx, cy, cosFloor) {
  const ux = ax - bx;
  const uy = ay - by;
  const vx = cx - bx;
  const vy = cy - by;
  const lu = Math.sqrt(ux * ux + uy * uy);
  const lv = Math.sqrt(vx * vx + vy * vy);
  if (lu === 0 || lv === 0) return true;
  return ux * vx + uy * vy > cosFloor * lu * lv;
}
function simplify(chain, minSegmentCm, minAngleCdeg, obstacles, pinned) {
  check(Number.isFinite(minSegmentCm) && minSegmentCm >= 0, "a minimum segment is a finite length \u2265 0");
  check(Number.isFinite(minAngleCdeg) && minAngleCdeg >= 0 && minAngleCdeg <= 18e3, "a minimum angle lies in 0 \u2026 18 000 cdeg");
  for (const q2 of chain) if (!(Number.isInteger(q2.x) && Number.isInteger(q2.y) && Math.abs(q2.x) < 8388608 && Math.abs(q2.y) < 8388608)) return err("E_OUT_OF_RANGE", "chain");
  const closed = chain.length >= 4 && chain[0].x === chain[chain.length - 1].x && chain[0].y === chain[chain.length - 1].y;
  const V = closed ? chain.slice(0, -1) : chain.slice();
  const n = V.length;
  for (const i2 of pinned) check(Number.isInteger(i2) && i2 >= 0 && i2 < chain.length, `pinned index ${i2} lies outside the chain`);
  const isPinned = new Uint8Array(n);
  for (const i2 of pinned) isPinned[closed && i2 === n ? 0 : i2] = 1;
  const distinct = new Set(V.map((q2) => `${q2.x},${q2.y}`)).size;
  if (n < 2 || distinct < 2) return err("E_DEGENERATE", "empty");
  const oseg = [];
  for (const ring of obstacles) {
    for (let i2 = 0; i2 < ring.length; i2++) {
      const a = ring[i2];
      const b = ring[(i2 + 1) % ring.length];
      check(Number.isInteger(a.x) && Number.isInteger(a.y), "an obstacle is a ring of lattice points");
      oseg.push(a.x, a.y, b.x, b.y);
    }
  }
  const m = oseg.length / 4;
  let tree = null;
  if (m > 0) {
    const boxes = new Float64Array(4 * m);
    for (let i2 = 0; i2 < m; i2++) {
      boxes[4 * i2] = Math.min(oseg[4 * i2], oseg[4 * i2 + 2]);
      boxes[4 * i2 + 1] = Math.min(oseg[4 * i2 + 1], oseg[4 * i2 + 3]);
      boxes[4 * i2 + 2] = Math.max(oseg[4 * i2], oseg[4 * i2 + 2]);
      boxes[4 * i2 + 3] = Math.max(oseg[4 * i2 + 1], oseg[4 * i2 + 3]);
    }
    tree = packBoxes(boxes, m);
  }
  const cosFloor = dmath.cos(minAngleCdeg * PI / 18e3);
  const prev = new Int32Array(n);
  const next = new Int32Array(n);
  for (let i2 = 0; i2 < n; i2++) {
    prev[i2] = closed ? (i2 + n - 1) % n : i2 - 1;
    next[i2] = closed ? (i2 + 1) % n : i2 + 1 < n ? i2 + 1 : -1;
  }
  const alive = new Uint8Array(n).fill(1);
  const refused = new Uint8Array(n);
  let count = n;
  const X = (i2) => V[i2].x;
  const Y = (i2) => V[i2].y;
  const short = (i2, j) => {
    const dx = X(i2) - X(j);
    const dy = Y(i2) - Y(j);
    return dx * dx + dy * dy < minSegmentCm * minSegmentCm;
  };
  const removable = (i2) => {
    if (alive[i2] === 0 || isPinned[i2] === 1 || refused[i2] === 1) return false;
    if (prev[i2] < 0 || next[i2] < 0) return false;
    const a = prev[i2];
    const c = next[i2];
    return short(a, i2) || short(i2, c) || angleBelow(X(a), Y(a), X(i2), Y(i2), X(c), Y(c), cosFloor);
  };
  const allowed = (i2) => {
    const a = prev[i2];
    const c = next[i2];
    const ax = X(a);
    const ay = Y(a);
    const cx = X(c);
    const cy = Y(c);
    const ix = X(i2);
    const iy = Y(i2);
    const x0 = Math.min(ax, cx);
    const x1 = Math.max(ax, cx);
    const y0 = Math.min(ay, cy);
    const y1 = Math.max(ay, cy);
    const tx0 = Math.min(x0, ix);
    const tx1 = Math.max(x1, ix);
    const ty0 = Math.min(y0, iy);
    const ty1 = Math.max(y1, iy);
    for (let j = 0; j < n; j++) {
      if (alive[j] === 0 || next[j] < 0 || j === i2 || next[j] === i2) continue;
      const k = next[j];
      const jx = X(j);
      const jy = Y(j);
      const kx = X(k);
      const ky = Y(k);
      if (j === c || k === a) {
        const s = j === c ? c : a;
        const o = j === c ? k : j;
        const t = s === c ? a : c;
        const sx = X(s);
        const sy = Y(s);
        if (orient2d(sx, sy, X(o), Y(o), X(t), Y(t)) === 0 && (X(o) - sx) * (X(t) - sx) + (Y(o) - sy) * (Y(t) - sy) > 0) return false;
        continue;
      }
      if (jx < x0 && kx < x0 || jx > x1 && kx > x1 || jy < y0 && ky < y0 || jy > y1 && ky > y1) continue;
      if (segmentsMeet(ax, ay, cx, cy, jx, jy, kx, ky)) return false;
    }
    if (tree !== null) {
      for (const e of searchPacked(tree, x0, y0, x1, y1)) {
        if (segmentsMeet(ax, ay, cx, cy, oseg[4 * e], oseg[4 * e + 1], oseg[4 * e + 2], oseg[4 * e + 3])) return false;
      }
    }
    for (let j = 0; j < n; j++) {
      if (alive[j] === 0 || j === i2 || j === a || j === c) continue;
      const jx = X(j);
      const jy = Y(j);
      if (jx < tx0 || jx > tx1 || jy < ty0 || jy > ty1) continue;
      if (inTriangle(jx, jy, ax, ay, ix, iy, cx, cy)) return false;
    }
    if (tree !== null) {
      for (const e of searchPacked(tree, tx0, ty0, tx1, ty1)) {
        const px = oseg[4 * e];
        const py = oseg[4 * e + 1];
        if (px >= tx0 && px <= tx1 && py >= ty0 && py <= ty1 && inTriangle(px, py, ax, ay, ix, iy, cx, cy)) return false;
      }
    }
    return true;
  };
  const areas = new Float64Array(n);
  const weigh = (i2) => {
    areas[i2] = removable(i2) ? Math.abs(orient2d(X(prev[i2]), Y(prev[i2]), X(i2), Y(i2), X(next[i2]), Y(next[i2]))) : Infinity;
  };
  for (let i2 = 0; i2 < n; i2++) weigh(i2);
  for (; ; ) {
    if (closed && count <= 3) break;
    let best = -1;
    let bestArea = Infinity;
    for (let i2 = 0; i2 < n; i2++) {
      if (areas[i2] < bestArea) {
        bestArea = areas[i2];
        best = i2;
      }
    }
    if (best < 0) break;
    if (!allowed(best)) {
      refused[best] = 1;
      areas[best] = Infinity;
      continue;
    }
    const a = prev[best];
    const c = next[best];
    next[a] = c;
    prev[c] = a;
    alive[best] = 0;
    count--;
    refused[a] = 0;
    refused[c] = 0;
    areas[best] = Infinity;
    weigh(a);
    weigh(c);
  }
  const out = [];
  let start = 0;
  while (alive[start] === 0) start++;
  let i = start;
  do {
    out.push({ x: V[i].x, y: V[i].y });
    i = next[i];
  } while (i >= 0 && i !== start);
  if (closed) out.push({ x: V[start].x, y: V[start].y });
  return ok(out);
}

// ../../../maps-architecture/plat/vendor/simplex-noise@4.0.3/dist/esm/simplex-noise.js
var SQRT32 = /* @__PURE__ */ Math.sqrt(3);
var SQRT5 = /* @__PURE__ */ Math.sqrt(5);
var F2 = 0.5 * (SQRT32 - 1);
var G2 = (3 - SQRT32) / 6;
var F3 = 1 / 3;
var G3 = 1 / 6;
var F4 = (SQRT5 - 1) / 4;
var G4 = (5 - SQRT5) / 20;
var fastFloor = (x) => Math.floor(x) | 0;
var grad2 = /* @__PURE__ */ new Float64Array([
  1,
  1,
  -1,
  1,
  1,
  -1,
  -1,
  -1,
  1,
  0,
  -1,
  0,
  1,
  0,
  -1,
  0,
  0,
  1,
  0,
  -1,
  0,
  1,
  0,
  -1
]);
function createNoise2D(random) {
  const perm = buildPermutationTable(random);
  const permGrad2x = new Float64Array(perm).map((v) => grad2[v % 12 * 2]);
  const permGrad2y = new Float64Array(perm).map((v) => grad2[v % 12 * 2 + 1]);
  return function noise2D(x, y2) {
    let n0 = 0;
    let n1 = 0;
    let n2 = 0;
    const s = (x + y2) * F2;
    const i = fastFloor(x + s);
    const j = fastFloor(y2 + s);
    const t = (i + j) * G2;
    const X0 = i - t;
    const Y0 = j - t;
    const x0 = x - X0;
    const y0 = y2 - Y0;
    let i1, j1;
    if (x0 > y0) {
      i1 = 1;
      j1 = 0;
    } else {
      i1 = 0;
      j1 = 1;
    }
    const x1 = x0 - i1 + G2;
    const y1 = y0 - j1 + G2;
    const x2 = x0 - 1 + 2 * G2;
    const y22 = y0 - 1 + 2 * G2;
    const ii = i & 255;
    const jj = j & 255;
    let t0 = 0.5 - x0 * x0 - y0 * y0;
    if (t0 >= 0) {
      const gi0 = ii + perm[jj];
      const g0x = permGrad2x[gi0];
      const g0y = permGrad2y[gi0];
      t0 *= t0;
      n0 = t0 * t0 * (g0x * x0 + g0y * y0);
    }
    let t1 = 0.5 - x1 * x1 - y1 * y1;
    if (t1 >= 0) {
      const gi1 = ii + i1 + perm[jj + j1];
      const g1x = permGrad2x[gi1];
      const g1y = permGrad2y[gi1];
      t1 *= t1;
      n1 = t1 * t1 * (g1x * x1 + g1y * y1);
    }
    let t2 = 0.5 - x2 * x2 - y22 * y22;
    if (t2 >= 0) {
      const gi2 = ii + 1 + perm[jj + 1];
      const g2x = permGrad2x[gi2];
      const g2y = permGrad2y[gi2];
      t2 *= t2;
      n2 = t2 * t2 * (g2x * x2 + g2y * y22);
    }
    return 70 * (n0 + n1 + n2);
  };
}
function buildPermutationTable(random) {
  const tableSize = 512;
  const p = new Uint8Array(tableSize);
  for (let i = 0; i < tableSize / 2; i++) {
    p[i] = i;
  }
  for (let i = 0; i < tableSize / 2 - 1; i++) {
    const r = i + ~~(random() * (256 - i));
    const aux = p[i];
    p[i] = p[r];
    p[r] = aux;
  }
  for (let i = 256; i < tableSize; i++) {
    p[i] = p[i - 256];
  }
  return p;
}

// ../../../maps-architecture/plat/packages/kernel/src/adapters/simplex-noise.ts
var SIMPLEX2_DRAWS = 255;
function seededSimplex2(stream) {
  return createNoise2D(() => stream.float01());
}

// ../../../maps-architecture/plat/packages/kernel/src/noise/index.ts
var MAX_NOISE_OCTAVES = 16;
var NOISE_DRAWS_PER_OCTAVE = SIMPLEX2_DRAWS + 2;
var OFFSET_SPAN = 256;
var SeededNoise = class {
  octaves;
  shape;
  /** Per octave: its field, its offsets, its frequency (lacunarity^o) and amplitude (gain^o). */
  fields;
  offX;
  offY;
  freq;
  amp;
  /** invSum[n] = 1 ÷ Σ_{o < n} gain^o, for n = 1 … octaves (index 0 unused). */
  invSum;
  constructor(octaves, shape, fields, offX, offY, invSum) {
    this.octaves = octaves;
    this.shape = Object.freeze({ lacunarity: shape.lacunarity, gain: shape.gain });
    this.fields = fields;
    this.offX = offX;
    this.offY = offY;
    this.freq = new Float64Array(octaves);
    this.amp = new Float64Array(octaves);
    let f2 = 1;
    let a = 1;
    for (let o = 0; o < octaves; o += 1) {
      this.freq[o] = f2;
      this.amp[o] = a;
      f2 *= shape.lacunarity;
      a *= shape.gain;
    }
    this.invSum = invSum;
    Object.freeze(this);
  }
};
function noiseStream(stream, shape, octaves) {
  if (!(Number.isInteger(octaves) && octaves >= 1 && octaves <= MAX_NOISE_OCTAVES)) return err("E_OUT_OF_RANGE", "noise.octaves");
  const { lacunarity, gain } = shape;
  if (!(Number.isFinite(lacunarity) && lacunarity > 0 && Number.isFinite(gain) && gain > 0)) return err("E_OUT_OF_RANGE", "noise.shape");
  const invSum = new Float64Array(octaves + 1);
  let sum = 0;
  let a = 1;
  for (let n = 1; n <= octaves; n += 1) {
    sum += a;
    a *= gain;
    const inv = ratio(1, sum, "count");
    if (!inv.ok) return err(inv.code, inv.detail);
    invSum[n] = inv.value;
  }
  const fields = [];
  const offX = new Float64Array(octaves);
  const offY = new Float64Array(octaves);
  for (let o = 0; o < octaves; o += 1) {
    fields.push(seededSimplex2(stream));
    offX[o] = stream.float01() * OFFSET_SPAN;
    offY[o] = stream.float01() * OFFSET_SPAN;
  }
  return ok(new SeededNoise(octaves, shape, fields, offX, offY, invSum));
}
function held(stream) {
  if (!(stream instanceof SeededNoise)) throw new TypeError("noise: not a sampler made by noiseStream()");
  return stream;
}
function checkOctaves(n, s, what) {
  if (!(Number.isInteger(n) && n >= 1 && n <= s.octaves)) {
    throw new RangeError(`${what}: ${String(n)} octaves, the sampler holds 1 \u2026 ${String(s.octaves)}`);
  }
}
function octaveNorm(octaves, stream) {
  const s = held(stream);
  checkOctaves(octaves, s, "octaveNorm");
  return s.invSum[octaves];
}
function octaveRow(out, x0, dx, n, y2, octave, stream) {
  const s = held(stream);
  if (!(Number.isInteger(octave) && octave >= 0 && octave < s.octaves)) {
    throw new RangeError(`octaveRow: octave ${String(octave)}, the sampler holds 0 \u2026 ${String(s.octaves - 1)}`);
  }
  if (!(Number.isInteger(n) && n >= 0 && n <= out.length)) throw new RangeError(`octaveRow: ${String(n)} values into ${String(out.length)}`);
  const f2 = s.freq[octave];
  const a = s.amp[octave];
  const field = s.fields[octave];
  const ox = s.offX[octave];
  const yy = y2 * f2 + s.offY[octave];
  for (let i = 0; i < n; i += 1) out[i] = a * field((x0 + i * dx) * f2 + ox, yy);
}
function fbmRow(out, x0, dx, n, y2, octaves, stream) {
  const s = held(stream);
  checkOctaves(octaves, s, "fbmRow");
  if (!(Number.isInteger(n) && n >= 0 && n <= out.length)) throw new RangeError(`fbmRow: ${String(n)} values into ${String(out.length)}`);
  const inv = s.invSum[octaves];
  for (let i = 0; i < n; i += 1) {
    const x = x0 + i * dx;
    let sum = 0;
    for (let o = 0; o < octaves; o += 1) {
      const f2 = s.freq[o];
      sum += s.amp[o] * s.fields[o](x * f2 + s.offX[o], y2 * f2 + s.offY[o]);
    }
    out[i] = sum * inv;
  }
}

// ../../../maps-architecture/plat/packages/site/src/terrain/types.ts
var RELIEF_CLASSES = Object.freeze(["plain", "rolling", "hilly", "mountainous"]);
var GROUND_CLASSES = Object.freeze(["alluvial", "gravel", "low", "ordinary"]);

// ../../../maps-architecture/plat/packages/site/src/terrain/params.ts
var BASE_WAVELENGTH_M = 4e3;
function terrainParams(tables, rung) {
  const t = tables.table("terrain");
  const amplitudeCm = {};
  for (const c of RELIEF_CLASSES) amplitudeCm[c] = t.num("relief", `${c}.amplitudeM`) * 100;
  const wellYield = {};
  for (const g of GROUND_CLASSES) wellYield[g] = t.num("resources", `wellYield.${g}`);
  return Object.freeze({
    rung,
    cellCm: t.num(rung, "rasterCellM") * 100,
    hydroCellCm: t.num(rung, "hydroCellM") * 100,
    reliefLimitCm: t.num("settings", "reliefLimitCm"),
    slopeQueryCm: t.num("settings", "slopeQueryM") * 100,
    octaves: t.num("fbm", "octaves"),
    baseGridCm: t.num("fbm", "baseGridM") * 100,
    fineOctaves: t.num("fbm", "fineOctaves"),
    shape: Object.freeze({ lacunarity: t.num("fbm", "lacunarity"), gain: t.num("fbm", "gain") }),
    amplitudeCm: Object.freeze(amplitudeCm),
    fertileSlopeMax: t.num("resources", "fertileSlopeMax"),
    wellYield: Object.freeze(wellYield)
  });
}

// ../../../maps-architecture/plat/packages/site/src/terrain/range.ts
var RangeCheckedWriter = class {
  heights;
  limitCm;
  count = 0;
  constructor(heights, limitCm) {
    this.heights = heights;
    this.limitCm = limitCm;
  }
  get clamped() {
    return this.count;
  }
  write(i, valueCm) {
    if (!(Number.isInteger(i) && i >= 0 && i < this.heights.length)) throw new RangeError(`height write: cell ${String(i)} outside the raster`);
    this.heights[i] = this.checked(valueCm);
  }
  writeRow(start, values, n) {
    if (!(Number.isInteger(start) && Number.isInteger(n) && start >= 0 && n >= 0 && n <= values.length && start + n <= this.heights.length)) {
      throw new RangeError(`height write: cells ${String(start)} \u2026 ${String(start + n - 1)} outside the raster`);
    }
    const h = this.heights;
    for (let i = 0; i < n; i += 1) h[start + i] = this.checked(values[i]);
  }
  /** The range check: rounded to the centimetre, clamped to ± the limit (a NaN to 0), each clamp counted. */
  checked(valueCm) {
    const lim = this.limitCm;
    const v = Math.round(valueCm);
    if (v > lim) {
      this.count += 1;
      return lim;
    }
    if (v < -lim) {
      this.count += 1;
      return -lim;
    }
    if (v !== v) {
      this.count += 1;
      return 0;
    }
    return v;
  }
  warnings() {
    return this.count > 0 ? [{ code: "W_HEIGHT_CLAMPED", count: this.count }] : [];
  }
};
var INT32_HEIGHT_MAX = 2147483647;
function heightWriter(heights, limitCm) {
  if (!(Number.isInteger(limitCm) && limitCm >= 1 && limitCm <= INT32_HEIGHT_MAX)) {
    throw new RangeError(`heightWriter: the limit ${String(limitCm)} cm is not an integer in 1 \u2026 2\xB3\xB9 \u2212 1`);
  }
  return new RangeCheckedWriter(heights, limitCm);
}

// ../../../maps-architecture/plat/packages/site/src/terrain/grid.ts
function arenaReach(frame) {
  const reach = 0.5 + frame.marginShare;
  return { x: Math.ceil(frame.widthCm * reach), y: Math.ceil(frame.heightCm * reach) };
}
function ceilDiv(a, b) {
  const q2 = ratio(a, b, "length");
  if (!q2.ok) throw new RangeError(`terrain grid: a cell of ${String(b)} cm`);
  return Math.ceil(q2.value);
}
function heightGrid(frame, cellCm) {
  if (!(Number.isInteger(cellCm) && cellCm >= 1)) throw new RangeError(`heightGrid: cell ${String(cellCm)} cm`);
  const r = arenaReach(frame);
  const cols = Math.max(1, ceilDiv(2 * r.x, cellCm));
  const rows = Math.max(1, ceilDiv(2 * r.y, cellCm));
  return { cellCm, cols, rows, originX: -Math.floor(cols * cellCm / 2), originY: -Math.floor(rows * cellCm / 2) };
}
function coveringGrid(extent, cellCm) {
  if (!(Number.isInteger(cellCm) && cellCm >= 1)) throw new RangeError(`coveringGrid: cell ${String(cellCm)} cm`);
  return {
    cellCm,
    cols: ceilDiv(extent.cols * extent.cellCm, cellCm),
    rows: ceilDiv(extent.rows * extent.cellCm, cellCm),
    originX: extent.originX,
    originY: extent.originY
  };
}
function hydroGridOver(extent, cellCm) {
  const g = coveringGrid(extent, cellCm);
  return { cellCm: g.cellCm, cols: g.cols, rows: g.rows, originX: g.originX, originY: g.originY };
}
function centreX(g, i) {
  return g.originX + (i + 0.5) * g.cellCm;
}
function centreY(g, j) {
  return g.originY + (j + 0.5) * g.cellCm;
}

// ../../../maps-architecture/plat/packages/site/src/terrain/primitives.ts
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
function direction(bearingCdeg2) {
  const th = finite(bearingCdeg2, "bearingCdeg") * RAD_PER_CDEG;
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
function preparePrimitive(p) {
  switch (p.kind) {
    case "hill":
      return sitePrimitives.hill(p);
    case "valley":
      return sitePrimitives.valley(p);
    case "terrace":
      return sitePrimitives.terrace(p);
    case "cliff":
      return sitePrimitives.cliff(p);
    default:
      throw new RangeError("unknown kind");
  }
}
function primitivesOffsetCm(prepared, x, y2) {
  let sum = 0;
  for (const p of prepared) sum += p.offsetCm(x, y2);
  return sum;
}

// ../../../maps-architecture/plat/packages/model/src/stage/vocab.ts
var STAGE_IDS = Object.freeze([
  "S0",
  "S1",
  "S2",
  "S3",
  "S4",
  "S5",
  "S6",
  "S7",
  "S7b",
  "SKY",
  "S12a",
  "S8",
  "S9",
  "S10a",
  "S10",
  "S10b",
  "S11",
  "S12b",
  "S12c",
  "S13a",
  "S14",
  "S15",
  "S7c",
  "S9b",
  "S8.seed"
]);
var DATA_KEYS = Object.freeze([
  "terrain",
  "water",
  "roster",
  "reservations",
  "reservations.landing",
  "allocations",
  "allocations.landing",
  "raised"
]);
function ceilLog2(n) {
  let k = 0;
  let p = 1;
  while (p < n) {
    p = p * 2;
    k += 1;
  }
  return k;
}
function lawLimit(law, count) {
  if (!(count >= 0) || !Number.isFinite(count)) throw new RangeError(`lawLimit: count ${count} for '${law.counter}'`);
  if (!Number.isFinite(law.floor) || !Number.isFinite(law.perUnit)) {
    throw new RangeError(`lawLimit: law '${law.counter}' has floor ${law.floor}, perUnit ${law.perUnit}`);
  }
  return law.floor + law.perUnit * (law.log2 === true ? ceilLog2(count) : count);
}

// ../../../maps-architecture/plat/packages/model/src/stage/lifecycle.ts
function generatedLifecycle(epoch) {
  if (!Number.isSafeInteger(epoch) || epoch < 0) throw new RangeError(`generatedLifecycle: epoch ${epoch} is not a whole number \u2265 0`);
  return { existence: "generated", flags: { locked: false, pinned: false, edited: false, assigned: false }, since: { epoch: epoch === 0 ? 0 : epoch, seq: 0 } };
}

// ../../../maps-architecture/plat/packages/site/src/terrain/heightfield.ts
var GROUND_KEY = Object.freeze({ layer: "ground", part: 0 });
function record(spec, grid, heights, datumCm, request) {
  const features = [];
  for (const p of request?.primitives ?? []) features.push({ kind: p.kind, at: { x: p.at.x, y: p.at.y } });
  const wind = request?.wind;
  return {
    id: spec.id,
    key: { layer: spec.key.layer, part: spec.key.part },
    cellCm: grid.cellCm,
    cols: grid.cols,
    rows: grid.rows,
    originX: grid.originX,
    originY: grid.originY,
    datumCm,
    heightCm: heights,
    reliefLimitCm: spec.params.reliefLimitCm,
    // S1 (3) (M0-e-02) fills the flow arrays on this grid (and may coarsen it, R12-5); S1 (9) (M0-e-03) the outfalls.
    hydro: hydroGridOver(grid, spec.params.hydroCellCm),
    flowDir: new Uint8Array(0),
    flatRank: new Uint32Array(0),
    flowAccum: new Uint32Array(0),
    outfalls: [],
    // No coast at M0 (C-0048): sea level is mean sea level, the datum's own elevation below it.
    seaLevelCm: datumCm === 0 ? 0 : -datumCm,
    wind: wind === void 0 ? { bearingCdeg: 0, strength: 0 } : { bearingCdeg: wind.bearingCdeg, strength: wind.strength },
    features,
    lifecycle: generatedLifecycle(spec.epoch)
  };
}
function datumOf(request) {
  const m = request.baseElevationM ?? 0;
  if (!Number.isFinite(m)) return null;
  const cm = Math.round(m * 100);
  return cm === 0 ? 0 : cm;
}
function buildTerrain(spec, request, stream) {
  const p = spec.params;
  const amp = p.amplitudeCm[request.relief];
  if (typeof amp !== "number") return err("E_OUT_OF_RANGE", "relief");
  const datumCm = datumOf(request);
  if (datumCm === null) return err("E_OUT_OF_RANGE", "datum");
  const prepared = [];
  const prims = request.primitives ?? [];
  for (let i = 0; i < prims.length; i += 1) {
    try {
      prepared.push(preparePrimitive(prims[i]));
    } catch (e) {
      return err("E_OUT_OF_RANGE", `primitive ${String(i)}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  const made = noiseStream(stream, p.shape, p.octaves + p.fineOctaves);
  if (!made.ok) return err(made.code, made.detail);
  const ns = made.value;
  const grid = heightGrid(spec.frame, p.cellCm);
  const perCm = ratio(1, BASE_WAVELENGTH_M * 100, "length");
  const invG = ratio(1, p.baseGridCm, "length");
  if (!perCm.ok || !invG.ok) return err("E_OUT_OF_RANGE", "grid");
  const f2 = perCm.value;
  const ig = invG.value;
  const G = p.baseGridCm;
  const nx = Math.ceil(grid.cols * grid.cellCm * ig) + 1;
  const ny = Math.ceil(grid.rows * grid.cellCm * ig) + 1;
  const coarse = new Float64Array(nx * ny);
  const row = new Float64Array(nx);
  for (let l = 0; l < ny; l += 1) {
    fbmRow(row, grid.originX * f2, G * f2, nx, (grid.originY + l * G) * f2, p.octaves, ns);
    coarse.set(row, l * nx);
  }
  const cols = grid.cols;
  const cxs = new Float64Array(cols);
  const ks = new Uint32Array(cols);
  const ts = new Float64Array(cols);
  const halfW = spec.frame.widthCm * 0.5;
  const halfH = spec.frame.heightCm * 0.5;
  let in0 = cols;
  let in1 = 0;
  for (let i = 0; i < cols; i += 1) {
    const cx = centreX(grid, i);
    cxs[i] = cx;
    const gx = (cx - grid.originX) * ig;
    let k = Math.floor(gx);
    if (k > nx - 2) k = nx - 2;
    ks[i] = k;
    ts[i] = gx - k;
    if (halfW - Math.abs(cx) > 0) {
      if (i < in0) in0 = i;
      in1 = i + 1;
    }
  }
  const fine = new Float64Array(cols);
  const term = new Float64Array(cols);
  const value = new Float64Array(cols);
  const norm = octaveNorm(p.octaves, ns);
  const heights = new Int32Array(cols * grid.rows);
  const out = heightWriter(heights, p.reliefLimitCm);
  const half3 = amp * 0.5;
  for (let j = 0; j < grid.rows; j += 1) {
    const cy = centreY(grid, j);
    const gy = (cy - grid.originY) * ig;
    let l = Math.floor(gy);
    if (l > ny - 2) l = ny - 2;
    const s = gy - l;
    const inY = halfH - Math.abs(cy);
    const fineRow = inY > 0 && in1 > in0 && p.fineOctaves > 0;
    if (fineRow) {
      fine.fill(0);
      for (let o = p.octaves; o < p.octaves + p.fineOctaves; o += 1) {
        octaveRow(term, cxs[in0] * f2, grid.cellCm * f2, in1 - in0, cy * f2, o, ns);
        for (let i = in0; i < in1; i += 1) fine[i] += term[i - in0];
      }
    }
    const base = l * nx;
    for (let i = 0; i < cols; i += 1) {
      const t = ts[i];
      const a = base + ks[i];
      let n = (1 - s) * ((1 - t) * coarse[a] + t * coarse[a + 1]) + s * ((1 - t) * coarse[a + nx] + t * coarse[a + nx + 1]);
      if (fineRow && i >= in0 && i < in1) {
        const inX = halfW - Math.abs(cxs[i]);
        const w = Math.min(1, Math.min(inX, inY) * ig);
        n += w * fine[i] * norm;
      }
      const prim = prepared.length === 0 ? 0 : primitivesOffsetCm(prepared, cxs[i], cy);
      value[i] = half3 * (n + 1) + prim;
    }
    out.writeRow(j * cols, value, cols);
  }
  const warnings = out.warnings();
  return ok(record(spec, grid, heights, datumCm, request), warnings);
}
function flatTerrain(spec, heightCm = 0, datumCm = 0) {
  if (!Number.isInteger(datumCm)) return err("E_OUT_OF_RANGE", "datum");
  const grid = heightGrid(spec.frame, spec.params.cellCm);
  const heights = new Int32Array(grid.cols * grid.rows);
  const out = heightWriter(heights, spec.params.reliefLimitCm);
  for (let i = 0; i < heights.length; i += 1) out.write(i, heightCm);
  return ok(record(spec, grid, heights, datumCm === 0 ? 0 : datumCm, null), out.warnings());
}

// ../../../maps-architecture/plat/packages/site/src/terrain/sampler.ts
function surface(t, invCell) {
  const cols = t.cols;
  const rows = t.rows;
  const h = t.heightCm;
  const ox = t.originX;
  const oy = t.originY;
  return (x, y2) => {
    let u = (x - ox) * invCell - 0.5;
    let v = (y2 - oy) * invCell - 0.5;
    if (!(u > 0)) u = 0;
    if (!(v > 0)) v = 0;
    if (u > cols - 1) u = cols - 1;
    if (v > rows - 1) v = rows - 1;
    let i = Math.floor(u);
    let j = Math.floor(v);
    if (i > cols - 2) i = cols > 1 ? cols - 2 : 0;
    if (j > rows - 2) j = rows > 1 ? rows - 2 : 0;
    const s = u - i;
    const r = v - j;
    const i1 = cols > 1 ? i + 1 : i;
    const j1 = rows > 1 ? j + 1 : j;
    const a = h[j * cols + i];
    const b = h[j * cols + i1];
    const c = h[j1 * cols + i];
    const d = h[j1 * cols + i1];
    return (1 - r) * ((1 - s) * a + s * b) + r * ((1 - s) * c + s * d);
  };
}
function terrainSampler(terrain, slopeQueryCm) {
  if (!(terrain.cols >= 1 && terrain.rows >= 1 && terrain.heightCm.length === terrain.cols * terrain.rows)) {
    throw new RangeError("terrainSampler: the height raster does not match its cols \xD7 rows");
  }
  const inv = ratio(1, terrain.cellCm, "length");
  const inv2d = ratio(1, 2 * slopeQueryCm, "length");
  if (!inv.ok) throw new RangeError(`terrainSampler: cell ${String(terrain.cellCm)} cm`);
  if (!inv2d.ok) throw new RangeError(`terrainSampler: slope step ${String(slopeQueryCm)} cm`);
  const at = surface(terrain, inv.value);
  const d = slopeQueryCm;
  const k = inv2d.value;
  const hydro = terrain.hydro;
  const invHydro = ratio(1, hydro.cellCm, "length");
  return {
    heightAt(p) {
      const z = Math.round(at(p.x, p.y));
      return z === 0 ? 0 : z;
    },
    slopeAt(p) {
      const gx = (at(p.x + d, p.y) - at(p.x - d, p.y)) * k;
      const gy = (at(p.x, p.y + d) - at(p.x, p.y - d)) * k;
      return Math.sqrt(gx * gx + gy * gy);
    },
    flowAt(p) {
      const n = hydro.cols * hydro.rows;
      if (!(n > 0 && terrain.flowDir.length === n && terrain.flowAccum.length === n && invHydro.ok)) {
        throw new Error("flowAt: this terrain carries no hydrology yet \u2014 S1 (3) writes flowDir and flowAccum (M0-e-02)");
      }
      let i = Math.floor((p.x - hydro.originX) * invHydro.value);
      let j = Math.floor((p.y - hydro.originY) * invHydro.value);
      if (i < 0) i = 0;
      if (j < 0) j = 0;
      if (i > hydro.cols - 1) i = hydro.cols - 1;
      if (j > hydro.rows - 1) j = hydro.rows - 1;
      const c = j * hydro.cols + i;
      return { dir: terrain.flowDir[c], accum: terrain.flowAccum[c] };
    }
  };
}

// ../../../maps-architecture/plat/packages/tables/data/bands.json
var bands_default = {
  table: "bands",
  version: 1,
  section: "\xA74.5",
  rows: {
    squalid: {
      weight: { value: 1, unit: "weight", provenance: "ref:FTG lifestyle distribution", calibratable: true },
      share: { value: 0.011, unit: "share", provenance: "ref:FTG lifestyle distribution", calibratable: true }
    },
    poor: {
      weight: { value: 1, unit: "weight", provenance: "ref:FTG lifestyle distribution", calibratable: true },
      share: { value: 0.011, unit: "share", provenance: "ref:FTG lifestyle distribution", calibratable: true }
    },
    modest: {
      weight: { value: 20, unit: "weight", provenance: "ref:FTG lifestyle distribution", calibratable: true },
      share: { value: 0.217, unit: "share", provenance: "ref:FTG lifestyle distribution", calibratable: true }
    },
    comfortable: {
      weight: { value: 40, unit: "weight", provenance: "ref:FTG lifestyle distribution", calibratable: true },
      share: { value: 0.435, unit: "share", provenance: "ref:FTG lifestyle distribution", calibratable: true }
    },
    prosperous: {
      weight: { value: 20, unit: "weight", provenance: "ref:FTG lifestyle distribution", calibratable: true },
      share: { value: 0.217, unit: "share", provenance: "ref:FTG lifestyle distribution", calibratable: true }
    },
    rich: {
      weight: { value: 10, unit: "weight", provenance: "ref:FTG lifestyle distribution", calibratable: true },
      share: { value: 0.109, unit: "share", provenance: "ref:FTG lifestyle distribution", calibratable: true }
    },
    settings: {
      order: { value: ["squalid", "poor", "modest", "comfortable", "prosperous", "rich"], unit: "none", provenance: "architecture 2026-09-25", calibratable: false },
      defaultCuts: { value: [0.011, 0.022, 0.239, 0.674, 0.891], unit: "share", provenance: "own", calibratable: true, note: "M0-s-02 pick: the default shares cumulated in band order, the cuts of a uniform field (C-0155, lane build/M0-s-02)" },
      hysteresis: { value: 0.02, unit: "share", provenance: "architecture 2026-09-25", calibratable: false }
    }
  }
};

// ../../../maps-architecture/plat/packages/tables/data/cut.json
var cut_default = {
  table: "cut",
  version: 1,
  section: "\xA74.6",
  rows: {
    stop: {
      uniforms: { value: 4, unit: "count", provenance: "ref:NG 1.2.2 per-face stop threshold (code), P1", calibratable: false }
    },
    t: {
      uniforms: { value: 3, unit: "count", provenance: "ref:NG 1.2.2 centroid-and-bell position (code), P2", calibratable: false },
      holedMarginMax: { value: 0.45, unit: "share", provenance: "ref:NG 1.2.2 centroid-and-bell position (code), P2", calibratable: false }
    },
    corner: {
      holedOffsetShare: { value: 0.5, unit: "share", provenance: "ref:NG 1.2.2 corner-first rule (code), P4", calibratable: false }
    },
    sides: {
      turnTolCdeg: { value: 1e3, unit: "cdeg", provenance: "architecture 2026-09-25", calibratable: false },
      tangentWindowM: { value: 5, unit: "m", provenance: "architecture 2026-09-25", calibratable: false }
    },
    arc: {
      minSamplePoints: { value: 3, unit: "count", provenance: "ref:NG 1.2.2 fillet rule (code), P6", calibratable: false }
    },
    width: {
      pMin: { value: 0.5, unit: "ratio", provenance: "ref:NG 1.2.2 width law (code), P8", calibratable: false },
      pMax: { value: 2, unit: "ratio", provenance: "ref:NG 1.2.2 width law (code), P8", calibratable: false },
      alleyM: { value: [2, 3], unit: "m", provenance: "ref:NG 1.2.2 width law (code), P8", calibratable: false },
      laneM: { value: [3, 5], unit: "m", provenance: "ref:NG 1.2.2 width law (code), P8", calibratable: false }
    },
    ladder: {
      turnCdeg: { value: 3600, unit: "cdeg", provenance: "ref:NG 1.2.2 rotated-frame retry (code), P7", calibratable: false },
      maxFrames: { value: 3, unit: "count", provenance: "architecture 2026-09-25", calibratable: false },
      maxKernelCalls: { value: 6, unit: "count", provenance: "architecture 2026-09-25", calibratable: false },
      slideStepAttract: { value: 2, unit: "ratio", provenance: "architecture 2026-09-25", calibratable: false },
      substitutionAreaFactor: { value: 2, unit: "ratio", provenance: "architecture 2026-09-25", calibratable: false },
      substitutionSoftShare: { value: 0.05, unit: "share", provenance: "architecture 2026-09-25", calibratable: false }
    },
    slope: {
      thresholdSlope: { value: 0.05, unit: "ratio", provenance: "own", calibratable: false, extension: { over: "both", mode: "option" } },
      weightMax: { value: 0.5, unit: "ratio", provenance: "own", calibratable: false, extension: { over: "both", mode: "option" } },
      slopeScale: { value: 0.3, unit: "ratio", provenance: "own", calibratable: false, extension: { over: "both", mode: "option" } }
    },
    settings: {
      bendMode: { value: "flatten", unit: "none", provenance: "ref:NG 1.2.2 flatten test (code), P5", calibratable: false, presets: { MFCG: { value: "straightFirst", provenance: "ref:MFCG 12710731 square test (code), P5" } } },
      flattenM: { value: 0.7, unit: "m", provenance: "own", calibratable: true, presets: { MFCG: { value: 8, provenance: "ref:MFCG 12710731 square test (code), P5" } } },
      flattenShare: { value: 0.02, unit: "share", provenance: "ref:NG 1.2.2 flatten test (code), P5", calibratable: false },
      straightCross2: { value: 0.99, unit: "ratio", provenance: "ref:MFCG 12710731 square test (code), P5", calibratable: false },
      continuationCdeg: { value: 600, unit: "cdeg", provenance: "architecture 2026-09-25", calibratable: false },
      portalGapMinM: { value: 6, unit: "m", provenance: "architecture 2026-09-25", calibratable: false },
      portalGapLaneFactor: { value: 2, unit: "ratio", provenance: "architecture 2026-09-25", calibratable: false },
      portalArrivalCdeg: { value: [8500, 9500], unit: "cdeg", provenance: "architecture 2026-09-25", calibratable: false }
    }
  }
};

// ../../../maps-architecture/plat/packages/tables/data/district.json
var district_default = {
  table: "district",
  version: 1,
  section: "\xA74.5",
  rows: {
    growthRate: {
      gate: { value: 0.1, unit: "share", provenance: "ref:MFCG 12710731 growth rate by seed kind (code), P13", calibratable: false },
      castle: { value: 0.1, unit: "share", provenance: "ref:MFCG 12710731 growth rate by seed kind (code), P13", calibratable: false },
      bridgehead: { value: 0.1, unit: "share", provenance: "ref:MFCG 12710731 growth rate by seed kind (code), P13", calibratable: false },
      riverbank: { value: 0.5, unit: "share", provenance: "ref:MFCG 12710731 growth rate by seed kind (code), P13", calibratable: false },
      other: { value: 1, unit: "share", provenance: "ref:MFCG 12710731 growth rate by seed kind (code), P13", calibratable: false }
    },
    countLaw: {
      coefficient: { value: 3.5, unit: "ratio", provenance: "own", calibratable: false },
      areaHa: { value: 10, unit: "ha", provenance: "own", calibratable: false },
      band: { value: [0.5, 1.5], unit: "ratio", provenance: "own", calibratable: false }
    },
    patch: {
      compactnessMin: { value: 0.5, unit: "ratio", provenance: "architecture 2026-09-25", calibratable: false }
    },
    perimeter: {
      offsetM: { value: 50, unit: "m", provenance: "architecture 2026-09-25", calibratable: false },
      marginBandHalfM: { value: 2, unit: "m", provenance: "architecture 2026-09-25", calibratable: false }
    },
    quarters: {
      coefficient: { value: 1.37, unit: "ratio", provenance: "ref:MFCG district counts by size", calibratable: false },
      exponent: { value: 0.267, unit: "ratio", provenance: "ref:MFCG district counts by size", calibratable: false },
      familyCostHa: { value: 1e3, unit: "ha", provenance: "own", calibratable: false },
      barrierCostHa: { value: 1e4, unit: "ha", provenance: "own", calibratable: false }
    }
  }
};

// ../../../maps-architecture/plat/packages/tables/data/faces.json
var faces_default = {
  table: "faces",
  version: 1,
  section: "\xA74.7",
  rows: {
    plot: {
      minPlotWidthM: { value: 2.5, unit: "m", provenance: "architecture 2026-09-25", calibratable: false },
      minInteriorAnglePlotCdeg: { value: 1200, unit: "cdeg", provenance: "architecture 2026-09-25", calibratable: false }
    }
  }
};

// ../../../maps-architecture/plat/packages/tables/data/fields.json
var fields_default = {
  table: "fields",
  version: 1,
  section: "\xA74.5",
  rows: {
    prosperity: {
      "plaza.weight": { value: 0.3, unit: "weight", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "plaza.radiusM": { value: 800, unit: "m", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "market.weight": { value: 0.15, unit: "weight", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "market.radiusM": { value: 400, unit: "m", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "mainStreet.weight": { value: 0.15, unit: "weight", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "mainStreet.radiusM": { value: 150, unit: "m", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "gate.weight": { value: 0.05, unit: "weight", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "gate.radiusM": { value: 200, unit: "m", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "water.weight": { value: 0.1, unit: "weight", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "water.radiusM": { value: 300, unit: "m", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "elevation.weight": { value: 0.1, unit: "weight", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "lowDamp.weight": { value: -0.1, unit: "weight", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "wall.weight": { value: -0.05, unit: "weight", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "wall.radiusM": { value: 60, unit: "m", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "wealthGradient.weight": { value: 0.15, unit: "weight", provenance: "architecture 2026-09-25", calibratable: false, extension: { over: "both", mode: "weight" } },
      "daylight.weight": { value: 0, unit: "weight", provenance: "architecture 2026-09-25", calibratable: false, extension: { over: "both", mode: "weight" }, note: "C-0049: built as a soft term at weight 0 at M0; its rows are M2b" },
      "waterTerm.weight": { value: 0, unit: "weight", provenance: "architecture 2026-09-25", calibratable: false, extension: { over: "both", mode: "weight" }, note: "C-0049: built as a soft term at weight 0 at M0; its rows are M2b" }
    },
    density: {
      "plaza.weight": { value: 0.4, unit: "weight", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "plaza.radiusM": { value: 800, unit: "m", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "market.weight": { value: 0.15, unit: "weight", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "market.radiusM": { value: 400, unit: "m", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "mainStreet.weight": { value: 0.25, unit: "weight", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "mainStreet.radiusM": { value: 150, unit: "m", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "gate.weight": { value: 0.1, unit: "weight", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "gate.radiusM": { value: 200, unit: "m", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "water.weight": { value: 0.05, unit: "weight", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "water.radiusM": { value: 300, unit: "m", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "wall.weight": { value: 0.05, unit: "weight", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "wall.radiusM": { value: 100, unit: "m", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" }
    },
    greenery: {
      "water.weight": { value: 0.3, unit: "weight", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "water.radiusM": { value: 300, unit: "m", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "elevation.weight": { value: 0.2, unit: "weight", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "lowDamp.weight": { value: 0.1, unit: "weight", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "plaza.weight": { value: -0.3, unit: "weight", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "plaza.radiusM": { value: 800, unit: "m", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "mainStreet.weight": { value: -0.2, unit: "weight", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "mainStreet.radiusM": { value: 150, unit: "m", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" }
    },
    settings: {
      cellM: { value: 32, unit: "m", provenance: "architecture 2026-09-25", calibratable: false },
      coarseCellM: { value: 48, unit: "m", provenance: "architecture 2026-09-25", calibratable: false },
      epsilonShare: { value: 0.15, unit: "share", provenance: "architecture 2026-09-25", calibratable: false },
      "gaussianSigmaM.CITY": { value: 60, unit: "m", provenance: "architecture 2026-09-25", calibratable: false }
    }
  }
};

// ../../../maps-architecture/plat/packages/tables/data/granularity.json
var granularity_default = {
  table: "granularity",
  version: 1,
  section: "\xA74.7",
  rows: {
    poor: {
      frontageM: { value: [4, 6], unit: "m", provenance: "architecture 2026-09-25", calibratable: true },
      depthM: { value: [12, 20], unit: "m", provenance: "architecture 2026-09-25", calibratable: true },
      joinMax: { value: 1, unit: "count", provenance: "architecture 2026-09-25", calibratable: true },
      vacancyShare: { value: 0.03, unit: "share", provenance: "architecture 2026-09-25", calibratable: true }
    },
    modest: {
      frontageM: { value: [6, 9], unit: "m", provenance: "architecture 2026-09-25", calibratable: true },
      depthM: { value: [18, 30], unit: "m", provenance: "architecture 2026-09-25", calibratable: true },
      joinMax: { value: 2, unit: "count", provenance: "architecture 2026-09-25", calibratable: true },
      vacancyShare: { value: 0.06, unit: "share", provenance: "architecture 2026-09-25", calibratable: true }
    },
    prosperous: {
      frontageM: { value: [9, 14], unit: "m", provenance: "architecture 2026-09-25", calibratable: true },
      depthM: { value: [25, 40], unit: "m", provenance: "architecture 2026-09-25", calibratable: true },
      joinMax: { value: 3, unit: "count", provenance: "architecture 2026-09-25", calibratable: true },
      vacancyShare: { value: 0.08, unit: "share", provenance: "architecture 2026-09-25", calibratable: true }
    },
    rich: {
      frontageM: { value: [14, 25], unit: "m", provenance: "architecture 2026-09-25", calibratable: true },
      depthM: { value: [30, 60], unit: "m", provenance: "architecture 2026-09-25", calibratable: true },
      joinMax: { value: 5, unit: "count", provenance: "architecture 2026-09-25", calibratable: true },
      vacancyShare: { value: 0.05, unit: "share", provenance: "architecture 2026-09-25", calibratable: true }
    }
  }
};

// ../../../maps-architecture/plat/packages/tables/data/interior.json
var interior_default = {
  table: "interior",
  version: 1,
  section: "\xA74.6",
  rows: {
    squalid: {
      "reach.open": { value: 0.25, unit: "weight", provenance: "own", calibratable: true },
      "reach.passage": { value: 0.75, unit: "weight", provenance: "own", calibratable: true, extension: { over: "both", mode: "weight" } },
      "reach.gated": { value: 0, unit: "weight", provenance: "own", calibratable: true, extension: { over: "both", mode: "weight" } },
      hiddenShare: { value: 0.2, unit: "share", provenance: "own", calibratable: true, extension: { over: "both", mode: "weight" } }
    },
    poor: {
      "shares.court": { value: 0.35, unit: "share", provenance: "own", calibratable: true },
      "shares.backLane": { value: 0.25, unit: "share", provenance: "own", calibratable: true },
      "shares.throughAlley": { value: 0.3, unit: "share", provenance: "own", calibratable: true },
      "shares.rearPlots": { value: 0.1, unit: "share", provenance: "own", calibratable: true },
      "reach.open": { value: 0.25, unit: "weight", provenance: "own", calibratable: true },
      "reach.passage": { value: 0.75, unit: "weight", provenance: "own", calibratable: true, extension: { over: "both", mode: "weight" } },
      "reach.gated": { value: 0, unit: "weight", provenance: "own", calibratable: true, extension: { over: "both", mode: "weight" } },
      hiddenShare: { value: 0.12, unit: "share", provenance: "own", calibratable: true, extension: { over: "both", mode: "weight" } }
    },
    modest: {
      "shares.court": { value: 0.45, unit: "share", provenance: "own", calibratable: true },
      "shares.backLane": { value: 0.3, unit: "share", provenance: "own", calibratable: true },
      "shares.throughAlley": { value: 0.15, unit: "share", provenance: "own", calibratable: true },
      "shares.rearPlots": { value: 0.1, unit: "share", provenance: "own", calibratable: true },
      "reach.open": { value: 0.7, unit: "weight", provenance: "own", calibratable: true },
      "reach.passage": { value: 0.3, unit: "weight", provenance: "own", calibratable: true, extension: { over: "both", mode: "weight" } },
      "reach.gated": { value: 0, unit: "weight", provenance: "own", calibratable: true, extension: { over: "both", mode: "weight" } },
      hiddenShare: { value: 0.04, unit: "share", provenance: "own", calibratable: true, extension: { over: "both", mode: "weight" } }
    },
    comfortable: {
      "reach.open": { value: 0.8, unit: "weight", provenance: "own", calibratable: true },
      "reach.passage": { value: 0.15, unit: "weight", provenance: "own", calibratable: true, extension: { over: "both", mode: "weight" } },
      "reach.gated": { value: 0.05, unit: "weight", provenance: "own", calibratable: true, extension: { over: "both", mode: "weight" } },
      hiddenShare: { value: 0.02, unit: "share", provenance: "own", calibratable: true, extension: { over: "both", mode: "weight" } }
    },
    prosperous: {
      "shares.court": { value: 0.65, unit: "share", provenance: "own", calibratable: true },
      "shares.backLane": { value: 0.15, unit: "share", provenance: "own", calibratable: true },
      "shares.throughAlley": { value: 0.05, unit: "share", provenance: "own", calibratable: true },
      "shares.rearPlots": { value: 0.15, unit: "share", provenance: "own", calibratable: true },
      "reach.open": { value: 0.6, unit: "weight", provenance: "own", calibratable: true },
      "reach.passage": { value: 0.05, unit: "weight", provenance: "own", calibratable: true, extension: { over: "both", mode: "weight" } },
      "reach.gated": { value: 0.35, unit: "weight", provenance: "own", calibratable: true, extension: { over: "both", mode: "weight" } },
      hiddenShare: { value: 0.04, unit: "share", provenance: "own", calibratable: true, extension: { over: "both", mode: "weight" } }
    },
    rich: {
      "shares.court": { value: 0.75, unit: "share", provenance: "own", calibratable: true },
      "shares.backLane": { value: 0.1, unit: "share", provenance: "own", calibratable: true },
      "shares.throughAlley": { value: 0, unit: "share", provenance: "own", calibratable: true },
      "shares.rearPlots": { value: 0.15, unit: "share", provenance: "own", calibratable: true },
      "reach.open": { value: 0.3, unit: "weight", provenance: "own", calibratable: true },
      "reach.passage": { value: 0, unit: "weight", provenance: "own", calibratable: true, extension: { over: "both", mode: "weight" } },
      "reach.gated": { value: 0.7, unit: "weight", provenance: "own", calibratable: true, extension: { over: "both", mode: "weight" } },
      hiddenShare: { value: 0.08, unit: "share", provenance: "own", calibratable: true, extension: { over: "both", mode: "weight" } }
    },
    settings: {
      deepFactor: { value: 2, unit: "ratio", provenance: "architecture 2026-09-25", calibratable: false },
      hiddenShareTol: { value: 0.03, unit: "share", provenance: "own", calibratable: false },
      "reachRung.TOWN": { value: 0.6, unit: "ratio", provenance: "own", calibratable: true },
      "reachRung.CITY": { value: 1, unit: "ratio", provenance: "own", calibratable: true },
      "reachRung.METROPOLIS": { value: 1.2, unit: "ratio", provenance: "own", calibratable: true },
      densityBase: { value: 0.5, unit: "ratio", provenance: "architecture 2026-09-25", calibratable: false },
      passageWidthM: { value: [2.4, 3.5], unit: "m", provenance: "architecture 2026-09-25", calibratable: false }
    }
  }
};

// ../../../maps-architecture/plat/packages/tables/data/ladder.json
var ladder_default = {
  table: "ladder",
  version: 1,
  section: "\xA71.1",
  rows: {
    TOWN: {
      populationBand: { value: [1500, 1e4], unit: "people", provenance: "owner", calibratable: false },
      populationTarget: { value: 5e3, unit: "people", provenance: "owner", calibratable: false },
      buildingsAtTarget: { value: [1200, 1500], unit: "count", provenance: "architecture 2026-09-25", calibratable: false },
      frameAreaHaAtTarget: { value: 400, unit: "ha", provenance: "architecture 2026-09-25", calibratable: false },
      aspect: { value: [0.5, 2], unit: "ratio", provenance: "architecture 2026-09-25", calibratable: false },
      frameLaw: { value: "base", unit: "none", provenance: "architecture 2026-09-25", calibratable: false },
      frameMarginShare: { value: 0.3, unit: "share", provenance: "architecture 2026-09-25", calibratable: false },
      "stageRows.count": { value: 2, unit: "count", provenance: "architecture 2026-09-25", calibratable: false },
      "stageRows.walledShares": { value: [0.9], unit: "share", provenance: "architecture 2026-09-25", calibratable: false },
      "stageRows.ribbonShare": { value: 0.1, unit: "share", provenance: "architecture 2026-09-25", calibratable: false },
      "stageRows.regimes": { value: ["dense_core", "ribbon"], unit: "none", provenance: "architecture 2026-09-25", calibratable: false },
      budgets: { value: "budgets.TOWN", unit: "none", provenance: "architecture 2026-09-25", calibratable: false },
      "granularity.frontageScale": { value: 1.1, unit: "ratio", provenance: "architecture 2026-09-25", calibratable: true },
      "granularity.depthScale": { value: 1.1, unit: "ratio", provenance: "architecture 2026-09-25", calibratable: true },
      "granularity.joinMaxDelta": { value: [0, 0, 0, 0, 0, 0], unit: "count", provenance: "architecture 2026-09-25", calibratable: true },
      "greenery.parkPer1000Scale": { value: 0.8, unit: "ratio", provenance: "architecture 2026-09-25", calibratable: true },
      "greenery.edgeGreenProb": { value: 1, unit: "share", provenance: "architecture 2026-09-25", calibratable: true },
      "greenery.privateGreenShift": { value: 0.05, unit: "share", provenance: "architecture 2026-09-25", calibratable: true },
      districtCountLaw: { value: "district.countLaw", unit: "none", provenance: "architecture 2026-09-25", calibratable: false },
      gateLaw: { value: "walls.gateLaw", unit: "none", provenance: "architecture 2026-09-25", calibratable: false },
      "matched.mfcgSize": { value: 40, unit: "none", provenance: "architecture 2026-09-25", calibratable: false },
      "matched.ftgSize": { value: "BIG_TOWN", unit: "none", provenance: "architecture 2026-09-25", calibratable: false },
      "layers.islands": { value: "none", unit: "none", provenance: "owner", calibratable: false, extension: { over: "both", mode: "option" }, presets: { MFCG: { value: "none", provenance: "architecture 2026-09-25" }, FTG: { value: "none", provenance: "architecture 2026-09-25" }, VG: { value: "none", provenance: "architecture 2026-09-25" } } },
      "layers.sewers.existence": { value: "law", unit: "none", provenance: "owner", calibratable: false, extension: { over: "both", mode: "option" }, presets: { MFCG: { value: "never", provenance: "architecture 2026-09-25" }, FTG: { value: "never", provenance: "architecture 2026-09-25" }, VG: { value: "never", provenance: "architecture 2026-09-25" } } },
      "layers.sewers.law.base": { value: 0.05, unit: "share", provenance: "architecture 2026-09-26", calibratable: true, extension: { over: "both", mode: "chance" } },
      "layers.sewers.law.populationWeight": { value: 0.25, unit: "weight", provenance: "architecture 2026-09-26", calibratable: true, extension: { over: "both", mode: "chance" } },
      "layers.sewers.law.wealthWeight": { value: 0.3, unit: "weight", provenance: "architecture 2026-09-26", calibratable: true, extension: { over: "both", mode: "chance" } },
      "layers.sewers.law.cap": { value: 0.6, unit: "share", provenance: "architecture 2026-09-26", calibratable: true, extension: { over: "both", mode: "chance" } },
      "layers.undercity.existence": { value: "law", unit: "none", provenance: "owner", calibratable: false, extension: { over: "both", mode: "option" }, presets: { MFCG: { value: "never", provenance: "architecture 2026-09-25" }, FTG: { value: "never", provenance: "architecture 2026-09-25" }, VG: { value: "never", provenance: "architecture 2026-09-25" } } },
      "layers.undercity.maxNeighbourhoods": { value: 1, unit: "count", provenance: "owner", calibratable: false, extension: { over: "both", mode: "weight" }, note: "extension: 0 under the parity presets (II.7.5, UndercityRule: maxNeighbourhoods 0)" },
      "layers.undercity.minPopulation": { value: 6e3, unit: "people", provenance: "owner", calibratable: false },
      "layers.undercity.chance": { value: 0.2, unit: "share", provenance: "owner", calibratable: false, extension: { over: "both", mode: "chance" } }
    },
    CITY: {
      populationBand: { value: [1e4, 3e4], unit: "people", provenance: "owner", calibratable: false },
      populationTarget: { value: 2e4, unit: "people", provenance: "owner", calibratable: false },
      buildingsAtTarget: { value: [4500, 6e3], unit: "count", provenance: "architecture 2026-09-25", calibratable: false },
      frameAreaHaAtTarget: { value: 2500, unit: "ha", provenance: "architecture 2026-09-25", calibratable: false },
      aspect: { value: [0.5, 2], unit: "ratio", provenance: "architecture 2026-09-25", calibratable: false },
      frameLaw: { value: "base", unit: "none", provenance: "architecture 2026-09-25", calibratable: false },
      frameMarginShare: { value: 0.3, unit: "share", provenance: "architecture 2026-09-25", calibratable: false },
      "stageRows.count": { value: 3, unit: "count", provenance: "architecture 2026-09-25", calibratable: false },
      "stageRows.walledShares": { value: [0.55, 0.33], unit: "share", provenance: "architecture 2026-09-25", calibratable: false },
      "stageRows.ribbonShare": { value: 0.12, unit: "share", provenance: "architecture 2026-09-25", calibratable: false },
      "stageRows.regimes": { value: ["dense_core", "walled_rings", "ribbon"], unit: "none", provenance: "architecture 2026-09-25", calibratable: false },
      "stageRows.oneWallShare": { value: 0.3333333333333333, unit: "share", provenance: "own", calibratable: false, note: "the count of walls and the growth of the walled land between two of them, read from walled towns of the time (docs/validation/wall-rings-2026-12-23/); one third to the last bit of a double" },
      "stageRows.wallGrowth": { value: [2, 5], unit: "ratio", provenance: "own", calibratable: false, note: "the count of walls and the growth of the walled land between two of them, read from walled towns of the time (docs/validation/wall-rings-2026-12-23/)" },
      "stageRows.outsideShare": { value: [0.25, 0.45], unit: "share", provenance: "own", calibratable: false, note: "the share of a city's land outside its last wall, drawn a town: a quarter at the least, since a town has outgrown its wall by the time the wall is finished; read from old towns (docs/validation/outside-the-walls-2026-12-23/)" },
      budgets: { value: "budgets.CITY", unit: "none", provenance: "architecture 2026-09-25", calibratable: false },
      "granularity.frontageScale": { value: 1, unit: "ratio", provenance: "architecture 2026-09-25", calibratable: true },
      "granularity.depthScale": { value: 1, unit: "ratio", provenance: "architecture 2026-09-25", calibratable: true },
      "granularity.joinMaxDelta": { value: [0, 0, 0, 0, 0, 0], unit: "count", provenance: "architecture 2026-09-25", calibratable: true },
      "greenery.parkPer1000Scale": { value: 1, unit: "ratio", provenance: "architecture 2026-09-25", calibratable: true },
      "greenery.edgeGreenProb": { value: 0.6, unit: "share", provenance: "architecture 2026-09-25", calibratable: true },
      "greenery.privateGreenShift": { value: 0, unit: "share", provenance: "architecture 2026-09-25", calibratable: true },
      districtCountLaw: { value: "district.countLaw", unit: "none", provenance: "architecture 2026-09-25", calibratable: false },
      gateLaw: { value: "walls.gateLaw", unit: "none", provenance: "architecture 2026-09-25", calibratable: false },
      "matched.mfcgSize": { value: 80, unit: "none", provenance: "architecture 2026-09-25", calibratable: false },
      "matched.ftgSize": { value: "BIG_CITY", unit: "none", provenance: "architecture 2026-09-25", calibratable: false },
      "layers.islands": { value: "possible", unit: "none", provenance: "owner", calibratable: false, extension: { over: "both", mode: "option" }, presets: { MFCG: { value: "none", provenance: "architecture 2026-09-25" }, FTG: { value: "none", provenance: "architecture 2026-09-25" }, VG: { value: "none", provenance: "architecture 2026-09-25" } } },
      "layers.sewers.existence": { value: "always", unit: "none", provenance: "owner", calibratable: false, extension: { over: "both", mode: "option" }, presets: { MFCG: { value: "never", provenance: "architecture 2026-09-25" }, FTG: { value: "never", provenance: "architecture 2026-09-25" }, VG: { value: "never", provenance: "architecture 2026-09-25" } } },
      "layers.undercity.existence": { value: "law", unit: "none", provenance: "owner", calibratable: false, extension: { over: "both", mode: "option" }, presets: { MFCG: { value: "never", provenance: "architecture 2026-09-25" }, FTG: { value: "never", provenance: "architecture 2026-09-25" }, VG: { value: "never", provenance: "architecture 2026-09-25" } } },
      "layers.undercity.maxNeighbourhoods": { value: 2, unit: "count", provenance: "owner", calibratable: false, extension: { over: "both", mode: "weight" }, note: "extension: 0 under the parity presets (II.7.5, UndercityRule: maxNeighbourhoods 0)" }
    },
    METROPOLIS: {
      populationBand: { value: [3e4, 12e4], unit: "people", provenance: "owner", calibratable: false },
      populationTarget: { value: 5e4, unit: "people", provenance: "owner", calibratable: false },
      buildingsAtTarget: { value: [12e3, 15e3], unit: "count", provenance: "architecture 2026-09-25", calibratable: false },
      frameAreaHaAtTarget: { value: 6400, unit: "ha", provenance: "architecture 2026-09-25", calibratable: false },
      aspect: { value: [0.5, 2], unit: "ratio", provenance: "architecture 2026-09-25", calibratable: false },
      frameLaw: { value: "base", unit: "none", provenance: "architecture 2026-09-25", calibratable: false },
      frameMarginShare: { value: 0.3, unit: "share", provenance: "architecture 2026-09-25", calibratable: false },
      "stageRows.count": { value: 4, unit: "count", provenance: "architecture 2026-09-25", calibratable: false },
      "stageRows.walledShares": { value: [0.3, 0.3, 0.28], unit: "share", provenance: "architecture 2026-09-25", calibratable: false },
      "stageRows.ribbonShare": { value: 0.12, unit: "share", provenance: "architecture 2026-09-25", calibratable: false },
      "stageRows.regimes": { value: ["dense_core", "walled_rings", "walled_rings", "ribbon"], unit: "none", provenance: "architecture 2026-09-25", calibratable: false },
      budgets: { value: "budgets.METROPOLIS", unit: "none", provenance: "architecture 2026-09-25", calibratable: false },
      "granularity.frontageScale": { value: 0.9, unit: "ratio", provenance: "architecture 2026-09-25", calibratable: true },
      "granularity.depthScale": { value: 0.95, unit: "ratio", provenance: "architecture 2026-09-25", calibratable: true },
      "granularity.joinMaxDelta": { value: [0, 0, 0, 0, 0, 1], unit: "count", provenance: "architecture 2026-09-25", calibratable: true },
      "greenery.parkPer1000Scale": { value: 1.2, unit: "ratio", provenance: "architecture 2026-09-25", calibratable: true },
      "greenery.edgeGreenProb": { value: 0.4, unit: "share", provenance: "architecture 2026-09-25", calibratable: true },
      "greenery.privateGreenShift": { value: -0.03, unit: "share", provenance: "architecture 2026-09-25", calibratable: true },
      districtCountLaw: { value: "district.countLaw", unit: "none", provenance: "architecture 2026-09-25", calibratable: false },
      gateLaw: { value: "walls.gateLaw", unit: "none", provenance: "architecture 2026-09-25", calibratable: false },
      "matched.mfcgSize": { value: 130, unit: "none", provenance: "architecture 2026-09-25", calibratable: false },
      "matched.ftgSize": { value: "METROPOLIS", unit: "none", provenance: "owner", calibratable: false },
      "layers.islands": { value: "possible", unit: "none", provenance: "owner", calibratable: false, extension: { over: "both", mode: "option" }, presets: { MFCG: { value: "none", provenance: "architecture 2026-09-25" }, FTG: { value: "none", provenance: "architecture 2026-09-25" }, VG: { value: "none", provenance: "architecture 2026-09-25" } } },
      "layers.sewers.existence": { value: "always", unit: "none", provenance: "owner", calibratable: false, extension: { over: "both", mode: "option" }, presets: { MFCG: { value: "never", provenance: "architecture 2026-09-25" }, FTG: { value: "never", provenance: "architecture 2026-09-25" }, VG: { value: "never", provenance: "architecture 2026-09-25" } } },
      "layers.undercity.existence": { value: "law", unit: "none", provenance: "owner", calibratable: false, extension: { over: "both", mode: "option" }, presets: { MFCG: { value: "never", provenance: "architecture 2026-09-25" }, FTG: { value: "never", provenance: "architecture 2026-09-25" }, VG: { value: "never", provenance: "architecture 2026-09-25" } } },
      "layers.undercity.maxNeighbourhoods": { value: 3, unit: "count", provenance: "owner", calibratable: false, extension: { over: "both", mode: "weight" }, note: "extension: 0 under the parity presets (II.7.5, UndercityRule: maxNeighbourhoods 0)" }
    }
  }
};

// ../../../maps-architecture/plat/packages/tables/data/lattice.json
var lattice_default = {
  table: "lattice",
  version: 1,
  section: "\xA72.2",
  rows: {
    arena: {
      unitCm: { value: 1, unit: "cm", provenance: "architecture 2026-09-25", calibratable: false },
      minEdgeCm: { value: 25, unit: "cm", provenance: "architecture 2026-09-25", calibratable: false },
      attractCm: { value: 26, unit: "cm", provenance: "architecture 2026-09-25", calibratable: false },
      minFaceAngleCdeg: { value: 500, unit: "cdeg", provenance: "architecture 2026-09-25", calibratable: false },
      rangeCm: { value: 8388608, unit: "cm", provenance: "architecture 2026-09-25", calibratable: false }
    },
    route: {
      spacingM: { value: 25, unit: "m", provenance: "architecture 2026-09-25", calibratable: false },
      jitterM: { value: 5, unit: "m", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" }
    }
  }
};

// ../../../maps-architecture/plat/packages/tables/data/regimes.json
var regimes_default = {
  table: "regimes",
  version: 1,
  section: "\xA74.4",
  rows: {
    dense_core: {
      walled: { value: true, unit: "none", provenance: "architecture 2026-09-25", calibratable: false },
      blockDepthFloorM: { value: [30, 45], unit: "m", provenance: "architecture 2026-09-25", calibratable: true },
      a: { value: 1.3, unit: "ratio", provenance: "own", calibratable: true },
      heading: { value: "ou", unit: "none", provenance: "architecture 2026-09-25", calibratable: false },
      destinationBias: { value: true, unit: "none", provenance: "architecture 2026-09-25", calibratable: false },
      "separationM.TOWN": { value: 120, unit: "m", provenance: "architecture 2026-09-25", calibratable: false },
      "separationM.CITY": { value: 160, unit: "m", provenance: "architecture 2026-09-25", calibratable: false },
      "separationM.METROPOLIS": { value: 200, unit: "m", provenance: "architecture 2026-09-25", calibratable: false }
    },
    walled_rings: {
      walled: { value: true, unit: "none", provenance: "architecture 2026-09-25", calibratable: false },
      blockDepthFloorM: { value: [45, 70], unit: "m", provenance: "architecture 2026-09-25", calibratable: true },
      a: { value: 1.8, unit: "ratio", provenance: "own", calibratable: true },
      heading: { value: "ou", unit: "none", provenance: "architecture 2026-09-25", calibratable: false },
      destinationBias: { value: true, unit: "none", provenance: "architecture 2026-09-25", calibratable: false },
      "separationM.TOWN": { value: 120, unit: "m", provenance: "architecture 2026-09-25", calibratable: false },
      "separationM.CITY": { value: 160, unit: "m", provenance: "architecture 2026-09-25", calibratable: false },
      "separationM.METROPOLIS": { value: 200, unit: "m", provenance: "architecture 2026-09-25", calibratable: false }
    },
    ribbon: {
      walled: { value: false, unit: "none", provenance: "architecture 2026-09-25", calibratable: false },
      blockDepthFloorM: { value: [30, 50], unit: "m", provenance: "architecture 2026-09-25", calibratable: true },
      a: { value: 4, unit: "ratio", provenance: "own", calibratable: true },
      "mainRoadSpacingM.CITY": { value: 450, unit: "m", provenance: "architecture 2026-09-25", calibratable: false }
    },
    suburb: {
      walled: { value: false, unit: "none", provenance: "architecture 2026-09-25", calibratable: false },
      blockDepthFloorM: { value: [40, 60], unit: "m", provenance: "architecture 2026-09-25", calibratable: true },
      a: { value: 3, unit: "ratio", provenance: "own", calibratable: true },
      heading: { value: "offshoots", unit: "none", provenance: "architecture 2026-09-25", calibratable: false },
      destinationBias: { value: false, unit: "none", provenance: "architecture 2026-09-25", calibratable: false },
      perimeterLaneSpacingM: { value: [60, 90], unit: "m", provenance: "architecture 2026-09-25", calibratable: false },
      "separationM.TOWN": { value: 80, unit: "m", provenance: "architecture 2026-09-25", calibratable: false },
      "separationM.CITY": { value: 80, unit: "m", provenance: "architecture 2026-09-25", calibratable: false },
      "separationM.METROPOLIS": { value: 80, unit: "m", provenance: "architecture 2026-09-25", calibratable: false }
    },
    linear_street: {
      a: { value: 8, unit: "ratio", provenance: "own", calibratable: true }
    },
    "heading.organic": {
      sigmaCdegPer100m: { value: 2e3, unit: "cdeg", provenance: "architecture 2026-09-25", calibratable: false },
      correlationM: { value: 90, unit: "m", provenance: "architecture 2026-09-25", calibratable: false },
      reversionM: { value: 250, unit: "m", provenance: "architecture 2026-09-25", calibratable: false }
    },
    "heading.planned": {
      sigmaCdegPer100m: { value: 500, unit: "cdeg", provenance: "architecture 2026-09-25", calibratable: false },
      correlationM: { value: 90, unit: "m", provenance: "architecture 2026-09-25", calibratable: false },
      reversionM: { value: 250, unit: "m", provenance: "architecture 2026-09-25", calibratable: false }
    },
    growth: {
      "stepM.secondary": { value: [25, 40], unit: "m", provenance: "architecture 2026-09-25", calibratable: false },
      "stepM.lane": { value: [15, 25], unit: "m", provenance: "architecture 2026-09-25", calibratable: false },
      snapStepShare: { value: 0.35, unit: "share", provenance: "architecture 2026-09-25", calibratable: false },
      legalAngleCdeg: { value: 3e3, unit: "cdeg", provenance: "architecture 2026-09-25", calibratable: false },
      destinationBiasSteps: { value: 1.5, unit: "ratio", provenance: "architecture 2026-09-25", calibratable: false },
      "branch.afterSegments": { value: 3, unit: "count", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "branch.probability.secondary": { value: 0.5, unit: "share", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "branch.probability.lane": { value: 0.35, unit: "share", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "branch.jitterCdeg": { value: 1500, unit: "cdeg", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" }
    },
    "crossing.organic": {
      collinearCdeg: { value: 600, unit: "cdeg", provenance: "architecture 2026-09-25", calibratable: false },
      fourWayShare: { value: [0, 0.15], unit: "share", provenance: "architecture 2026-09-25", calibratable: false }
    },
    settings: {
      lanesInfillOnly: { value: false, unit: "none", provenance: "architecture 2026-09-25", calibratable: false }
    }
  }
};

// ../../../maps-architecture/plat/packages/tables/data/terrain.json
var terrain_default = {
  table: "terrain",
  version: 1,
  section: "\xA72.3",
  rows: {
    TOWN: {
      rasterCellM: { value: 5, unit: "m", provenance: "architecture 2026-09-25", calibratable: false },
      hydroCellM: { value: 16, unit: "m", provenance: "architecture 2026-09-25", calibratable: false },
      hydroCoarseCellM: { value: 20, unit: "m", provenance: "architecture 2026-09-25", calibratable: false },
      carveMaxCm: { value: 400, unit: "cm", provenance: "architecture 2026-09-25", calibratable: false }
    },
    CITY: {
      rasterCellM: { value: 8, unit: "m", provenance: "architecture 2026-09-25", calibratable: false },
      hydroCellM: { value: 25, unit: "m", provenance: "architecture 2026-09-25", calibratable: false },
      hydroCoarseCellM: { value: 32, unit: "m", provenance: "architecture 2026-09-25", calibratable: false },
      carveMaxCm: { value: 400, unit: "cm", provenance: "architecture 2026-09-25", calibratable: false }
    },
    METROPOLIS: {
      rasterCellM: { value: 10, unit: "m", provenance: "architecture 2026-09-25", calibratable: false },
      hydroCellM: { value: 32, unit: "m", provenance: "architecture 2026-09-25", calibratable: false },
      hydroCoarseCellM: { value: 40, unit: "m", provenance: "architecture 2026-09-25", calibratable: false },
      carveMaxCm: { value: 600, unit: "cm", provenance: "architecture 2026-09-25", calibratable: false }
    },
    settings: {
      reliefLimitCm: { value: 1e6, unit: "cm", provenance: "architecture 2026-09-25", calibratable: false },
      outfallStretchM: { value: 50, unit: "m", provenance: "architecture 2026-09-25", calibratable: false },
      slopeQueryM: { value: 2.5, unit: "m", provenance: "architecture 2026-09-25", calibratable: false }
    },
    fbm: {
      octaves: { value: 5, unit: "count", provenance: "ref:VG five-octave relief field", calibratable: false },
      baseGridM: { value: 32, unit: "m", provenance: "architecture 2026-09-25", calibratable: false },
      fineOctaves: { value: 1, unit: "count", provenance: "architecture 2026-09-25", calibratable: false },
      lacunarity: { value: 2, unit: "ratio", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      gain: { value: 0.5, unit: "ratio", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" }
    },
    relief: {
      "plain.amplitudeM": { value: 20, unit: "m", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "rolling.amplitudeM": { value: 60, unit: "m", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "hilly.amplitudeM": { value: 250, unit: "m", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "mountainous.amplitudeM": { value: 1500, unit: "m", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" }
    },
    river: {
      exponent: { value: 0.4, unit: "ratio", provenance: "architecture 2026-09-25", calibratable: false },
      w0M: { value: 0.75, unit: "m", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "widthBandM.river": { value: [10, 60], unit: "m", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "widthBandM.tributary": { value: [3, 15], unit: "m", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      controlSpacingM: { value: 150, unit: "m", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      lakeThresholdCm: { value: 150, unit: "cm", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      isletMinWidthM: { value: 20, unit: "m", provenance: "architecture 2026-09-25", calibratable: false }
    },
    crossing: {
      searchBandM: { value: 300, unit: "m", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      minSpacingM: { value: 40, unit: "m", provenance: "ref:FTG 40 m bridge spacing", calibratable: false },
      snapM: { value: 20, unit: "m", provenance: "architecture 2026-09-25", calibratable: false },
      fordMaxWidthM: { value: 10, unit: "m", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" }
    },
    shoreSetback: {
      beachM: { value: 6, unit: "m", provenance: "architecture 2026-09-25", calibratable: false },
      marshM: { value: 10, unit: "m", provenance: "architecture 2026-09-25", calibratable: false },
      rockM: { value: 3, unit: "m", provenance: "architecture 2026-09-25", calibratable: false },
      cliffM: { value: 5, unit: "m", provenance: "architecture 2026-09-25", calibratable: false },
      quayM: { value: 0, unit: "m", provenance: "architecture 2026-09-25", calibratable: false },
      fieldsM: { value: 10, unit: "m", provenance: "architecture 2026-09-25", calibratable: false }
    },
    resources: {
      fertileSlopeMax: { value: 0.15, unit: "ratio", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "wellYield.alluvial": { value: 1, unit: "share", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "wellYield.gravel": { value: 0.8, unit: "share", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "wellYield.low": { value: 0.6, unit: "share", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "wellYield.ordinary": { value: 0.2, unit: "share", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" }
    }
  }
};

// ../../../maps-architecture/plat/packages/tables/data/walls.json
var walls_default = {
  table: "walls",
  version: 1,
  section: "\xA74.8",
  rows: {
    strip: {
      thicknessRangeM: { value: [2, 3], unit: "m", provenance: "architecture 2026-09-25", calibratable: false },
      innerSetbackRangeM: { value: [6, 10], unit: "m", provenance: "architecture 2026-09-25", calibratable: false },
      outerSetbackGlacisRangeM: { value: [10, 20], unit: "m", provenance: "architecture 2026-09-25", calibratable: false }
    },
    "era.default": {
      thicknessM: { value: 2, unit: "m", provenance: "own", calibratable: false, note: "M0-s-02 pick inside the strip ranges, giving C-0033 lines of 8 m and 15 m (C-0158, lane build/M0-s-02)" },
      innerSetbackM: { value: 7, unit: "m", provenance: "own", calibratable: false, note: "M0-s-02 pick inside the strip ranges, giving C-0033 lines of 8 m and 15 m (C-0158, lane build/M0-s-02)" },
      outerSetbackGlacisM: { value: 14, unit: "m", provenance: "own", calibratable: false, note: "M0-s-02 pick inside the strip ranges, giving C-0033 lines of 8 m and 15 m (C-0158, lane build/M0-s-02)" },
      intervallum: { value: "none", unit: "none", provenance: "architecture 2026-09-25", calibratable: false }
    },
    trace: {
      searchBandM: { value: 40, unit: "m", provenance: "architecture 2026-09-25", calibratable: false },
      smoothPasses: { value: 3, unit: "count", provenance: "ref:MFCG 12710731 three pinned smoothing passes (code), P12", calibratable: false },
      simplifyMinSegmentM: { value: 20, unit: "m", provenance: "architecture 2026-09-25", calibratable: false },
      simplifyMinAngleCdeg: { value: 1e4, unit: "cdeg", provenance: "architecture 2026-09-25", calibratable: false },
      barrierReachM: { value: 150, unit: "m", provenance: "architecture 2026-09-25", calibratable: false },
      edgeReachM: { value: 150, unit: "m", provenance: "own", calibratable: false, note: "the reach within which a node of a walled stage counts the chosen land around it, measured on 76 cities (docs/validation/spec-river-towns-2026-12-23, 2026-12-23)" },
      pointSpacingM: { value: 70, unit: "m", provenance: "own", calibratable: false, note: "the prices and lengths of the wall's own line, measured on 80 cities and their two walls (docs/validation/spec-c02-s9-2026-12-22, 2026-12-23)" },
      crossingSlideM: { value: 40, unit: "m", provenance: "own", calibratable: false, note: "the prices and lengths of the wall's own line, measured on 80 cities and their two walls (docs/validation/spec-c02-s9-2026-12-22, 2026-12-23)" },
      turnWeight: { value: 1, unit: "ratio", provenance: "own", calibratable: false, note: "the prices and lengths of the wall's own line, measured on 80 cities and their two walls (docs/validation/spec-c02-s9-2026-12-22, 2026-12-23)" },
      departureWeight: { value: 1, unit: "ratio", provenance: "own", calibratable: false, note: "the prices and lengths of the wall's own line, measured on 80 cities and their two walls (docs/validation/spec-c02-s9-2026-12-22, 2026-12-23)" },
      heightCapM: { value: 1, unit: "m", provenance: "own", calibratable: false, note: "the prices and lengths of the wall's own line, measured on 80 cities and their two walls (docs/validation/spec-c02-s9-2026-12-22, 2026-12-23)" }
    },
    gateLaw: {
      intercept: { value: 1, unit: "count", provenance: "ref:MFCG gate law", calibratable: false },
      coefficient: { value: 0.47, unit: "ratio", provenance: "ref:MFCG gate law", calibratable: false },
      waterfrontShare: { value: 0.1, unit: "share", provenance: "own", calibratable: true },
      outsideFall: { value: [0.4, 0.75], unit: "ratio", provenance: "own", calibratable: false, note: "the land outside along one gate road against the next larger one's, one number a town in this range; read from old towns whose houses were counted gate by gate (docs/validation/outside-the-walls-2026-12-23/)" },
      outsideLeastHa: { value: 3, unit: "ha", provenance: "own", calibratable: false, note: "a gate road whose part of the land outside would be under this has none; read from old towns whose houses were counted gate by gate (docs/validation/outside-the-walls-2026-12-23/)" },
      lotsChance: { value: [0.1, 0.6], unit: "share", provenance: "own", calibratable: false, note: "the chance that a stretch of the last wall between two gates has a row of plots before it, one number a town in this range; tried on thirty towns (docs/validation/spec-river-towns-2026-12-23/L)" },
      lotsLengthM: { value: [60, 400], unit: "m", provenance: "own", calibratable: false, note: "how long such a row runs along the wall, one number a row in this range; tried on thirty towns (docs/validation/spec-river-towns-2026-12-23/L)" },
      lotsDepthM: { value: [30, 45], unit: "m", provenance: "own", calibratable: false, note: "how deep it is, one number a row in this range; tried on thirty towns (docs/validation/spec-river-towns-2026-12-23/L)" },
      lotsShare: { value: 0.08, unit: "share", provenance: "own", calibratable: false, note: "bound on these rows' summed area over that stage's asked land; tried on thirty towns (docs/validation/spec-river-towns-2026-12-23/L)" },
      apartM: { value: 100, unit: "m", provenance: "own", calibratable: false, note: "the least distance between a wall's gates, measured on 151 towns (docs/validation/spec-river-towns-2026-12-23/H, 2026-12-23)" },
      joinM: { value: 60, unit: "m", provenance: "own", calibratable: false, note: "nearer than this two country roads go on as one, measured on 151 towns (docs/validation/spec-river-towns-2026-12-23/H, 2026-12-23)" },
      suburbReachM: { value: [600, 1200], unit: "m", provenance: "own", calibratable: false, note: "least and greatest reach of a suburb, by the root of its part; tried on ten towns (docs/validation/spec-river-towns-2026-12-23/P/cap)" },
      looseEveryHa: { value: 13.5, unit: "ha", provenance: "own", calibratable: false, note: "one loose group outside for each so many hectares asked there, within looseCount; tried on thirty towns (docs/validation/spec-river-towns-2026-12-23/P)" },
      looseCount: { value: [2, 8], unit: "count", provenance: "own", calibratable: false, note: "the fewest and the most loose groups a town asks for (docs/validation/spec-river-towns-2026-12-23/P)" },
      looseSizeHa: { value: [0.4, 2], unit: "ha", provenance: "own", calibratable: false, note: "a small group's land, one number a group in this range (docs/validation/spec-river-towns-2026-12-23/P)" },
      looseLargeHa: { value: [3, 5], unit: "ha", provenance: "own", calibratable: false, note: "a large group's land, one number a group in this range (docs/validation/spec-river-towns-2026-12-23/P)" },
      looseLargeShare: { value: 0.1, unit: "share", provenance: "own", calibratable: false, note: "large groups, as a part of all (docs/validation/spec-river-towns-2026-12-23/P)" },
      looseGapM: { value: [60, 250], unit: "m", provenance: "own", calibratable: false, note: "open ground between a group and what stands before it, one number a group in this range (docs/validation/spec-river-towns-2026-12-23/P)" },
      looseShare: { value: 0.15, unit: "share", provenance: "own", calibratable: false, note: "bound on all groups' summed area over that stage's asked land (docs/validation/spec-river-towns-2026-12-23/P)" },
      wallsApartM: { value: 150, unit: "m", provenance: "own", calibratable: false, note: "two walls stand a neighbourhood apart or share one line: four rows of houses, two streets, both walls' strips (docs/PROGRESS.md J897)" },
      riverLimitM: { value: [15, 40], unit: "m", provenance: "own", calibratable: false, note: "up to this width a wall crosses a river, one number a town in this range; read from old towns on rivers (docs/validation/walls-at-rivers-2026-12-25/README.md)" }
    }
  }
};

// ../../../maps-architecture/plat/packages/tables/data/ways.json
var ways_default = {
  table: "ways",
  version: 1,
  section: "\xA74.3",
  rows: {
    through: {
      "widthM.TOWN": { value: [8, 12], unit: "m", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "widthM.CITY": { value: [10, 14], unit: "m", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "widthM.METROPOLIS": { value: [12, 16], unit: "m", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      minRadiusM: { value: 60, unit: "m", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      separationM: { value: 60, unit: "m", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      bridgeAllowed: { value: false, unit: "none", provenance: "architecture 2026-09-25", calibratable: false }
    },
    primary: {
      "widthM.TOWN": { value: [6, 10], unit: "m", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "widthM.CITY": { value: [8, 12], unit: "m", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "widthM.METROPOLIS": { value: [10, 14], unit: "m", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      minRadiusM: { value: 40, unit: "m", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      separationM: { value: 40, unit: "m", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      bridgeAllowed: { value: false, unit: "none", provenance: "architecture 2026-09-25", calibratable: false }
    },
    secondary: {
      "widthM.TOWN": { value: [5, 7], unit: "m", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "widthM.CITY": { value: [6, 8], unit: "m", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      "widthM.METROPOLIS": { value: [6, 9], unit: "m", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      minRadiusM: { value: 25, unit: "m", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      separationM: { value: 30, unit: "m", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      bridgeAllowed: { value: true, unit: "none", provenance: "architecture 2026-09-25", calibratable: false }
    },
    lane: {
      "widthM.TOWN": { value: [3, 5], unit: "m", provenance: "ref:NG 1.2.2 width law (code), P8", calibratable: false },
      "widthM.CITY": { value: [3, 5], unit: "m", provenance: "ref:NG 1.2.2 width law (code), P8", calibratable: false },
      "widthM.METROPOLIS": { value: [3, 5], unit: "m", provenance: "ref:NG 1.2.2 width law (code), P8", calibratable: false },
      minRadiusM: { value: 12, unit: "m", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      separationM: { value: 15, unit: "m", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      bridgeAllowed: { value: true, unit: "none", provenance: "architecture 2026-09-25", calibratable: false }
    },
    alley: {
      "widthM.TOWN": { value: [2, 3], unit: "m", provenance: "ref:NG 1.2.2 width law (code), P8", calibratable: false },
      "widthM.CITY": { value: [2, 3], unit: "m", provenance: "ref:NG 1.2.2 width law (code), P8", calibratable: false },
      "widthM.METROPOLIS": { value: [2, 3], unit: "m", provenance: "ref:NG 1.2.2 width law (code), P8", calibratable: false },
      minRadiusM: { value: 6, unit: "m", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      separationM: { value: 8, unit: "m", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      bridgeAllowed: { value: false, unit: "none", provenance: "architecture 2026-09-25", calibratable: false }
    },
    graph: {
      junctionMergeM: { value: 8, unit: "m", provenance: "architecture 2026-09-25", calibratable: false },
      minCrossingCdeg: { value: 3e3, unit: "cdeg", provenance: "architecture 2026-09-25", calibratable: false },
      deckNormalTolCdeg: { value: 1e3, unit: "cdeg", provenance: "architecture 2026-09-25", calibratable: false },
      chaikinPasses: { value: 2, unit: "count", provenance: "architecture 2026-09-25", calibratable: false },
      kSlope: { value: 100, unit: "ratio", provenance: "own", calibratable: true, note: "M0-s-02 pick: the design names this table value without giving it (C-0158, lane build/M0-s-02)" },
      grainAcross: { value: 1, unit: "ratio", provenance: "own", calibratable: true, note: "how much dearer a way across the older field lines is than one along them, within [0, 1]: 1 + k sin\xB2 of the angle to the furlong is convex in the direction up to k = 1; above it a road across the furlongs is cheaper as a zigzag (docs/validation/spec-river-towns-2026-12-23/F, 2026-12-23)" },
      grainFurlongM: { value: 250, unit: "m", provenance: "own", calibratable: false, note: "the size of a furlong, the ground of one direction (docs/validation/spec-river-towns-2026-12-23/F, 2026-12-23)" },
      grainTurnM: { value: 3600, unit: "m", provenance: "own", calibratable: false, note: "the reach over which the furlongs' direction turns (docs/validation/spec-river-towns-2026-12-23/F, 2026-12-23)" },
      groundVary: { value: 0.3, unit: "ratio", provenance: "own", calibratable: true, note: "how far good and poor building ground part, the exponent's half swing (docs/validation/spec-river-towns-2026-12-23/F, 2026-12-23)" },
      groundVaryM: { value: 1500, unit: "m", provenance: "own", calibratable: false, note: "the reach over which the ground's quality changes (docs/validation/spec-river-towns-2026-12-23/F, 2026-12-23)" }
    }
  }
};

// ../../../maps-architecture/plat/packages/tables/src/loader/registry.ts
var TABLE_IDS = [
  "ladder",
  "granularity",
  "faces",
  "regimes",
  "ways",
  "cut",
  "interior",
  "walls",
  "lattice",
  "district",
  "fields",
  "bands",
  "terrain"
];
var JSON_OF = {
  ladder: ladder_default,
  granularity: granularity_default,
  faces: faces_default,
  regimes: regimes_default,
  ways: ways_default,
  cut: cut_default,
  interior: interior_default,
  walls: walls_default,
  lattice: lattice_default,
  district: district_default,
  fields: fields_default,
  bands: bands_default,
  terrain: terrain_default
};
var TABLE_SOURCES = new Map(TABLE_IDS.map((id) => [id, JSON_OF[id]]));
function isTableId(id) {
  return TABLE_SOURCES.has(id);
}

// ../../../maps-architecture/plat/packages/tables/src/cell/provenance.ts
var REFERENCES = Object.freeze(["MFCG", "FTG", "NG", "VG", "FM", "Dwellings"]);
var REF = `(?:${REFERENCES.join("|")})`;
var BEHAVIOUR = "[^()\\s](?:[^()]*[^()\\s])?";
var BUILD = "\\d[\\w.\\-]*";
var DATE = "(\\d{4})-(\\d{2})-(\\d{2})";
var EXACT = /* @__PURE__ */ new Map([
  ["own", "own"],
  ["owner", "owner"],
  ["corpus", "corpus"],
  ["host", "host"]
]);
var PATTERNS = [
  [new RegExp(`^ref:${REF} ${BUILD} ${BEHAVIOUR} \\(code\\),? [PD][1-9]\\d*$`), "ref-code"],
  [new RegExp(`^ref:${REF}(?: ${BUILD})? ${BEHAVIOUR}$`), "ref"],
  [/^owner-eye (?:V-)?M[-A-Za-z0-9]*$/, "owner-eye"],
  [/^general [^\s](?:.*[^\s])?$/, "general"],
  [/^sf:[^\s@]+@[^\s@]+$/, "sf"]
];
var DATED = [
  [new RegExp(`^architecture ${DATE}(?: placeholder)?$`), "architecture"],
  [new RegExp(`^M-1 ${DATE}$`), "M-1"],
  [new RegExp(`^M0 spike ${DATE}$`), "M0-spike"]
];
var DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
function calendarDate(y2, m, d) {
  const year = Number(y2);
  const month = Number(m);
  const day = Number(d);
  if (!(month >= 1 && month <= 12 && day >= 1)) return false;
  const leap = year % 4 === 0 && year % 100 !== 0 || year % 400 === 0;
  const max = month === 2 && leap ? 29 : DAYS[month - 1];
  return day <= max;
}
function provenanceForm(p) {
  if (typeof p !== "string") return null;
  const exact = EXACT.get(p);
  if (exact !== void 0) return exact;
  for (const [re, form] of PATTERNS) if (re.test(p)) return form;
  for (const [re, form] of DATED) {
    const m = re.exec(p);
    if (m !== null) return calendarDate(m[1], m[2], m[3]) ? form : null;
  }
  return null;
}

// ../../../maps-architecture/plat/packages/tables/src/cell/unit.ts
var UNIT_WORDS = [
  "m",
  "m2",
  "ha",
  "cm",
  "cdeg",
  "deg",
  "share",
  "weight",
  "people",
  "count",
  "yr",
  "wk",
  "m3",
  "lvl",
  "perHa",
  "perKm",
  "perKm2",
  "per100m",
  "ratio",
  "bits",
  "ms",
  "s",
  "luma",
  "rb",
  "chroma",
  "z",
  "none"
];
var UNITS = Object.freeze(UNIT_WORDS);
var UNIT_SET = new Set(UNITS);
function isUnit(u) {
  return typeof u === "string" && UNIT_SET.has(u);
}

// ../../../maps-architecture/plat/packages/tables/src/cell/cell.ts
var EXTENSION_OVERS = ["MFCG", "FTG", "VG", "FM", "both", "none"];
var EXTENSION_MODES = ["chance", "weight", "option"];
var PRESET_IDS = ["MFCG", "FTG", "VG", "FM", "NG"];
function issueAt({ table, row, cell, reason }) {
  if (row === void 0) return { table, reason };
  return cell === void 0 ? { table, row, reason } : { table, row, cell, reason };
}
var CELL_FIELDS = /* @__PURE__ */ new Set([
  "value",
  "unit",
  "provenance",
  "calibratable",
  "evidence",
  "note",
  "ownerRule",
  "extension",
  "presets"
]);
var OVERS = new Set(EXTENSION_OVERS);
var MODES = new Set(EXTENSION_MODES);
var PRESETS = new Set(PRESET_IDS);
var STABLE_KEY = /^[A-Za-z][A-Za-z0-9_.\-]*$/;
function isRecord(x) {
  return typeof x === "object" && x !== null && !Array.isArray(x);
}
function valueProblem(v) {
  if (v === void 0 || v === null) return { empty: true, reason: "empty cell: no value" };
  if (typeof v === "number") return Number.isFinite(v) ? null : { empty: false, reason: "value is not a finite number" };
  if (typeof v === "boolean") return null;
  if (typeof v === "string") {
    if (v.length === 0) return { empty: true, reason: "empty cell: the value is an empty string" };
    return STABLE_KEY.test(v) ? null : { empty: false, reason: `value '${v}' is not one of our own keys` };
  }
  if (Array.isArray(v)) {
    if (v.length === 0) return { empty: true, reason: "empty cell: the value is an empty list" };
    for (const e of v) {
      const p = valueProblem(e);
      if (p !== null) return p.empty ? { empty: true, reason: `empty cell: a list entry is empty` } : p;
    }
    return null;
  }
  return { empty: false, reason: "value must be a number, a key, a flag or a list of them" };
}
function nonEmptyString(x) {
  return typeof x === "string" && x.trim().length > 0;
}
function checkCell(raw, at) {
  const issues = [];
  const issue = (reason) => {
    issues.push(issueAt({ table: at.table, row: at.row, cell: at.cell, reason }));
  };
  if (!isRecord(raw)) {
    issue(raw === void 0 || raw === null ? "empty cell: no cell object" : "a cell must be an object");
    return issues;
  }
  for (const k of sortedKeys(raw)) if (!CELL_FIELDS.has(k)) issue(`unknown field '${k}'`);
  const vp = valueProblem(raw.value);
  if (vp !== null) issue(vp.reason);
  if (raw.unit === void 0) issue("lacks unit");
  else if (!isUnit(raw.unit)) issue(`unit '${String(raw.unit)}' is outside \xA72.1's list`);
  if (raw.provenance === void 0) issue("lacks provenance");
  else if (provenanceForm(raw.provenance) === null) issue(`provenance '${String(raw.provenance)}' is outside \xA717.1 (6)'s forms`);
  if (raw.calibratable === void 0) issue("lacks calibratable");
  else if (typeof raw.calibratable !== "boolean") issue("calibratable must be true or false");
  if (raw.evidence !== void 0 && !(Array.isArray(raw.evidence) && raw.evidence.length > 0 && raw.evidence.every(nonEmptyString))) {
    issue("evidence must be a non-empty list of ids");
  }
  if (raw.note !== void 0 && !nonEmptyString(raw.note)) issue("note must be non-empty text");
  if (raw.ownerRule !== void 0 && !nonEmptyString(raw.ownerRule)) issue("ownerRule must be non-empty text");
  if (raw.extension !== void 0) {
    const e = raw.extension;
    if (!isRecord(e) || !OVERS.has(String(e.over)) || !MODES.has(String(e.mode)) || sortedKeys(e).length !== 2) {
      issue("extension must be { over, mode } with \xA77.6's values");
    }
  }
  if (raw.presets !== void 0) {
    const ps = raw.presets;
    if (!isRecord(ps) || sortedKeys(ps).length === 0) issue("presets must be a non-empty map of preset values");
    else {
      for (const id of sortedKeys(ps)) {
        const pv = ps[id];
        if (!PRESETS.has(id)) issue(`preset '${id}' is not a parity preset`);
        else if (!isRecord(pv) || sortedKeys(pv).length !== 2) issue(`preset '${id}' must be { value, provenance }`);
        else {
          const p = valueProblem(pv.value);
          if (p !== null) issue(`preset '${id}': ${p.reason}`);
          if (provenanceForm(pv.provenance) === null) {
            issue(`preset '${id}': provenance '${String(pv.provenance)}' is outside \xA717.1 (6)'s forms`);
          }
        }
      }
    }
  }
  if (isRecord(raw.extension) && raw.extension.mode === "option" && isCategorical(raw.value)) {
    const ps = isRecord(raw.presets) ? raw.presets : {};
    for (const id of CATEGORICAL_OPTION_PRESETS) {
      if (!isRecord(ps[id])) issue(`a categorical option cell needs a '${id}' preset value (\xA77.6)`);
    }
  }
  return issues;
}
var CATEGORICAL_OPTION_PRESETS = ["MFCG", "FTG"];
function isCategorical(v) {
  return typeof v === "string" || Array.isArray(v) && v.length > 0 && v.every((e) => typeof e === "string");
}

// ../../../maps-architecture/plat/packages/tables/src/loader/table.ts
var TableError = class extends Error {
  table;
  reason;
  issues;
  constructor(issues) {
    const first = issues[0];
    const where = [`table '${first.table}'`];
    if (first.row !== void 0) where.push(`row '${first.row}'`);
    if (first.cell !== void 0) where.push(`cell '${first.cell}'`);
    const more = issues.length > 1 ? ` (and ${issues.length - 1} more)` : "";
    super(`${where.join(", ")}: ${first.reason}${more}`);
    this.name = "TableError";
    this.table = first.table;
    if (first.row !== void 0) this.row = first.row;
    if (first.cell !== void 0) this.cell = first.cell;
    this.reason = first.reason;
    this.issues = Object.freeze([...issues]);
  }
};
var TOP_FIELDS = /* @__PURE__ */ new Set(["table", "version", "section", "rows"]);
var ROW_KEY = /^[A-Za-z0-9][A-Za-z0-9_.\-]*$/;
var BOUNDS = {
  "ways/graph/grainAcross": {
    lo: 0,
    hi: 1,
    why: "1 + k sin\xB2 of the angle to the furlong is convex in the direction up to k = 1; above it a road across the furlongs is cheaper as a zigzag"
  }
};
function presetValues(presets) {
  return sortedKeys(presets).map((k) => {
    const p = presets[k];
    return isRecord(p) ? p.value : void 0;
  });
}
function boundIssue(key, raw) {
  const b = Object.hasOwn(BOUNDS, key) ? BOUNDS[key] : void 0;
  if (b === void 0 || !isRecord(raw)) return null;
  const presets = isRecord(raw.presets) ? presetValues(raw.presets) : [];
  const out = [raw.value, ...presets].find((v) => typeof v === "number" && !(v >= b.lo && v <= b.hi));
  return out === void 0 ? null : `${String(out)} lies outside [${String(b.lo)}, ${String(b.hi)}]: ${b.why}`;
}
function checkTable(id, raw) {
  const issues = [];
  const issue = (reason, row, cell) => {
    issues.push(issueAt({ table: id, row, cell, reason }));
  };
  if (!isRecord(raw)) {
    issue("a table file must be a JSON object");
    return issues;
  }
  for (const k of sortedKeys(raw)) if (!TOP_FIELDS.has(k)) issue(`unknown field '${k}'`);
  if (raw.table !== id) issue(`the file names table '${String(raw.table)}', not '${id}'`);
  if (!(typeof raw.version === "number" && Number.isInteger(raw.version) && raw.version >= 1)) {
    issue("version must be a positive integer");
  }
  if (!nonEmptyString(raw.section)) issue("section must name the design section");
  const rows = raw.rows;
  if (!isRecord(rows) || sortedKeys(rows).length === 0) {
    issue("empty table: no rows");
    return issues;
  }
  for (const rk of sortedKeys(rows)) {
    if (!ROW_KEY.test(rk)) issue(`row key '${rk}' is not a stable key`, rk);
    const row = rows[rk];
    if (!isRecord(row) || sortedKeys(row).length === 0) {
      issue("empty row: no cells", rk);
      continue;
    }
    for (const ck of sortedKeys(row)) {
      if (!STABLE_KEY.test(ck)) issue(`cell key '${ck}' is not a stable key`, rk, ck);
      issues.push(...checkCell(row[ck], { table: id, row: rk, cell: ck }));
      const bound = boundIssue(`${id}/${rk}/${ck}`, row[ck]);
      if (bound !== null) issue(bound, rk, ck);
    }
  }
  return issues;
}
function frozenValue(v) {
  return Array.isArray(v) ? Object.freeze(v.map((e) => frozenValue(e))) : v;
}
function frozenCell(raw) {
  const out = {
    value: frozenValue(raw.value),
    unit: raw.unit,
    provenance: raw.provenance,
    calibratable: raw.calibratable
  };
  if (raw.evidence !== void 0) out.evidence = Object.freeze([...raw.evidence]);
  if (raw.note !== void 0) out.note = raw.note;
  if (raw.ownerRule !== void 0) out.ownerRule = raw.ownerRule;
  if (raw.extension !== void 0) {
    const e = raw.extension;
    out.extension = Object.freeze({ over: e.over, mode: e.mode });
  }
  if (raw.presets !== void 0) {
    const ps = raw.presets;
    const copy = {};
    for (const id of sortedKeys(ps)) copy[id] = Object.freeze({ value: frozenValue(ps[id].value), provenance: ps[id].provenance });
    out.presets = Object.freeze(copy);
  }
  return Object.freeze(out);
}
function cellPinning(c) {
  const ext = c.extension === void 0 ? "-" : `${JSON.stringify(c.extension.over)}/${JSON.stringify(c.extension.mode)}`;
  let presets = "-";
  if (c.presets !== void 0) {
    const parts = [];
    for (const id of sortedKeys(c.presets)) {
      const pv = c.presets[id];
      parts.push(`${JSON.stringify(id)}=${JSON.stringify(pv.value)}`);
    }
    presets = parts.join(";");
  }
  return `[${JSON.stringify(c.value)}|${c.unit}|${c.calibratable ? 1 : 0}|${ext}|${presets}]`;
}
function rowPinning(row) {
  const parts = [];
  for (const [k, c] of row) parts.push(`${JSON.stringify(k)}:${cellPinning(c)}`);
  return `{${parts.join(",")}}`;
}
var Table = class {
  id;
  version;
  section;
  rows;
  /** H128 of the table's pinning content (every row's, in key order; §7.6's pinning hash). */
  hash;
  constructor(id, raw) {
    this.id = id;
    this.version = raw.version;
    this.section = raw.section;
    const src = raw.rows;
    const rows = /* @__PURE__ */ new Map();
    const parts = [];
    for (const rk of sortedKeys(src)) {
      const cells = /* @__PURE__ */ new Map();
      for (const ck of sortedKeys(src[rk])) cells.set(ck, frozenCell(src[rk][ck]));
      rows.set(rk, cells);
      parts.push(`${JSON.stringify(rk)}:${rowPinning(cells)}`);
    }
    this.rows = rows;
    this.hash = H128(utf8Bytes(parts.join("\n")));
    Object.freeze(this);
  }
  refuse(reason, row, cell) {
    throw new TableError([issueAt({ table: this.id, row, cell, reason })]);
  }
  /** Does the table hold the row (and, given one, the cell)? */
  has(row, cell) {
    const r = this.rows.get(row);
    return r !== void 0 && (cell === void 0 || r.has(cell));
  }
  /** The row, or a refusal naming the table and the row. */
  row(row) {
    const r = this.rows.get(row);
    if (r === void 0) this.refuse("no such row", row);
    return r;
  }
  /** The cell, or a refusal naming the table, the row and the cell. */
  cell(row, cell) {
    const c = this.row(row).get(cell);
    if (c === void 0) this.refuse("no such cell", row, cell);
    return c;
  }
  value(row, cell) {
    return this.cell(row, cell).value;
  }
  /** A number cell. */
  num(row, cell) {
    const v = this.value(row, cell);
    if (typeof v !== "number") this.refuse("not a number", row, cell);
    return v;
  }
  /** A list-of-numbers cell. */
  nums(row, cell) {
    const v = this.value(row, cell);
    if (!Array.isArray(v) || !v.every((e) => typeof e === "number")) this.refuse("not a list of numbers", row, cell);
    return v;
  }
  /** A range cell `[lo, hi]`, lo ≤ hi. */
  pair(row, cell) {
    const v = this.nums(row, cell);
    if (v.length !== 2 || v[0] > v[1]) this.refuse("not a range [lo, hi]", row, cell);
    return [v[0], v[1]];
  }
  /** A key cell. */
  str(row, cell) {
    const v = this.value(row, cell);
    if (typeof v !== "string") this.refuse("not a key", row, cell);
    return v;
  }
  /** A list-of-keys cell. */
  strs(row, cell) {
    const v = this.value(row, cell);
    if (!Array.isArray(v) || !v.every((e) => typeof e === "string")) this.refuse("not a list of keys", row, cell);
    return v;
  }
  /** A flag cell. */
  bool(row, cell) {
    const v = this.value(row, cell);
    if (typeof v !== "boolean") this.refuse("not a flag", row, cell);
    return v;
  }
  /** H128 of one row's pinning content (a `row` slice, §2.8). */
  rowHash(row) {
    return H128(utf8Bytes(rowPinning(this.row(row))));
  }
};
function cellSliceHash(key, c) {
  return H128(utf8Bytes(`${JSON.stringify(key)}:${cellPinning(c)}`));
}
function parseTable(id, raw) {
  const issues = checkTable(id, raw);
  if (issues.length > 0) throw new TableError(issues);
  return new Table(id, raw);
}
var LOADED = /* @__PURE__ */ new Map();
function loadTable(id) {
  const hit = LOADED.get(id);
  if (hit !== void 0) return hit;
  if (!isTableId(id)) throw new TableError([issueAt({ table: id, reason: "no such table in @plat/tables" })]);
  const t = parseTable(id, TABLE_SOURCES.get(id));
  LOADED.set(id, t);
  return t;
}

// ../../../maps-architecture/plat/packages/tables/src/loader/view.ts
var View = class {
  hash;
  tables;
  constructor(tables) {
    this.tables = tables;
    const parts = [];
    for (const [id, t] of tables) parts.push(`${id}@${t.version}:${t.hash.join(",")}`);
    this.hash = H128(utf8Bytes(parts.join("\n")));
    Object.freeze(this);
  }
  table(id) {
    const t = this.tables.get(id);
    if (t === void 0) throw new TableError([issueAt({ table: id, reason: "not in this view" })]);
    return t;
  }
  version(id) {
    return String(this.table(id).version);
  }
  get(id, key) {
    return this.table(id).rows.get(key);
  }
  rows(id) {
    return this.table(id).rows;
  }
  slice(id, kind, key) {
    const t = this.table(id);
    const cut = key.indexOf("/");
    const h = cut < 0 ? t.rowHash(key) : cellSliceHash(key, t.cell(key.slice(0, cut), key.slice(cut + 1)));
    return { table: id, version: String(t.version), kind, key, hash: [h[0], h[1]] };
  }
};
function tableView(ids = TABLE_IDS, registered = []) {
  const tables = /* @__PURE__ */ new Map();
  for (const id of ids) tables.set(id, loadTable(id));
  registered.forEach((t, i) => {
    const refuse2 = (table, reason) => {
      throw new TableError([issueAt({ table, reason })]);
    };
    if (!(t instanceof Table)) refuse2(`registered[${i}]`, "a registered table must be a Table that parseTable checked");
    if (isTableId(t.id)) refuse2(t.id, "a shipped table is loaded by id, never registered");
    if (tables.has(t.id)) refuse2(t.id, "registered twice in this view");
    tables.set(t.id, t);
  });
  return new View(tables);
}

// ../../../maps-architecture/plat/packages/tables/src/loader/bands.ts
var BAND_IDS = ["squalid", "poor", "modest", "comfortable", "prosperous", "rich"];

// ../../../maps-architecture/plat/packages/tables/src/loader/ladder.ts
var BASE_RUNGS = ["TOWN", "CITY", "METROPOLIS"];
function isBaseRung(r) {
  return BASE_RUNGS.includes(r);
}
function refuseCell(rung, cell, reason) {
  throw new TableError([issueAt({ table: "ladder", row: rung, cell, reason })]);
}
function oneOf(t, rung, cell, allowed) {
  const v = t.str(rung, cell);
  if (!allowed.includes(v)) refuseCell(rung, cell, `'${v}' is not one of ${allowed.join(" | ")}`);
  return v;
}
var SEWER_LAW = ["base", "populationWeight", "wealthWeight", "cap"];
function sewerRow(t, rung) {
  const existence = oneOf(t, rung, "layers.sewers.existence", ["never", "law", "always"]);
  if (existence !== "law") {
    for (const k of SEWER_LAW) {
      if (t.has(rung, `layers.sewers.law.${k}`)) refuseCell(rung, `layers.sewers.law.${k}`, `a law on a row whose existence is '${existence}'`);
    }
    return { existence };
  }
  const [base, populationWeight, wealthWeight, cap] = SEWER_LAW.map((k) => t.num(rung, `layers.sewers.law.${k}`));
  return { existence, law: { base, populationWeight, wealthWeight, cap } };
}
function undercityRow(t, rung) {
  const existence = oneOf(t, rung, "layers.undercity.existence", ["never", "law"]);
  const max = t.num(rung, "layers.undercity.maxNeighbourhoods");
  if (!(max === 0 || max === 1 || max === 2 || max === 3)) refuseCell(rung, "layers.undercity.maxNeighbourhoods", `${max} is not 0, 1, 2 or 3`);
  const row = { existence, maxNeighbourhoods: max };
  if (t.has(rung, "layers.undercity.minPopulation")) row.minPopulation = t.num(rung, "layers.undercity.minPopulation");
  if (t.has(rung, "layers.undercity.chance")) row.chance = t.num(rung, "layers.undercity.chance");
  return row;
}
function rungProfile(rung, table) {
  if (!isBaseRung(rung)) {
    throw new TableError([issueAt({ table: "ladder", row: rung, reason: "the village rows of ladder.json are volume 7's (V07 \xA72.1; deferred)" })]);
  }
  const t = table ?? loadTable("ladder");
  if (t.id !== "ladder") throw new TableError([issueAt({ table: t.id, reason: "a rung profile reads the ladder table, not this one" })]);
  const deltas = t.nums(rung, "granularity.joinMaxDelta");
  if (deltas.length !== BAND_IDS.length) refuseCell(rung, "granularity.joinMaxDelta", "one entry per band of the band set");
  const joinMaxDelta = {};
  BAND_IDS.forEach((b, i) => {
    joinMaxDelta[b] = deltas[i];
  });
  const matched = { mfcgSize: t.num(rung, "matched.mfcgSize") };
  if (t.has(rung, "matched.ftgSize")) matched.ftgSize = t.str(rung, "matched.ftgSize");
  const profile = {
    rung,
    populationBand: t.pair(rung, "populationBand"),
    populationTarget: t.num(rung, "populationTarget"),
    // The cell is in hectares (§2.1 has no km² word): 100 ha to the km².
    frameAreaKm2AtTarget: t.num(rung, "frameAreaHaAtTarget") / 100,
    aspect: t.pair(rung, "aspect"),
    frameLaw: t.str(rung, "frameLaw"),
    stageRows: {
      count: t.num(rung, "stageRows.count"),
      walledShares: t.nums(rung, "stageRows.walledShares"),
      ribbonShare: t.num(rung, "stageRows.ribbonShare"),
      regimes: t.strs(rung, "stageRows.regimes"),
      ...t.has(rung, "stageRows.oneWallShare") ? { oneWallShare: t.num(rung, "stageRows.oneWallShare") } : {},
      ...t.has(rung, "stageRows.wallGrowth") ? { wallGrowth: t.pair(rung, "stageRows.wallGrowth") } : {},
      ...t.has(rung, "stageRows.outsideShare") ? { outsideShare: t.pair(rung, "stageRows.outsideShare") } : {}
    },
    budgets: t.str(rung, "budgets"),
    granularity: {
      frontageScale: t.num(rung, "granularity.frontageScale"),
      depthScale: t.num(rung, "granularity.depthScale"),
      joinMaxDelta
    },
    greenery: {
      parkPer1000Scale: t.num(rung, "greenery.parkPer1000Scale"),
      edgeGreenProb: t.num(rung, "greenery.edgeGreenProb"),
      // The cell is a share (§2.1 has no points word): 100 points to the share, rounded to whole points.
      privateGreenShift: Math.round(t.num(rung, "greenery.privateGreenShift") * 100)
    },
    districtCountLaw: t.str(rung, "districtCountLaw"),
    gateLaw: t.str(rung, "gateLaw"),
    matched,
    layers: {
      islands: oneOf(t, rung, "layers.islands", ["none", "possible"]),
      sewers: sewerRow(t, rung),
      undercity: undercityRow(t, rung)
    }
  };
  return profile;
}

// ../../../maps-architecture/plat/packages/tables/src/workLimits/counters.ts
var WORK_UNITS = Object.freeze([
  "plots",
  "buildings",
  "households",
  "landHa",
  "frameCells",
  "latticeNodes",
  "faces",
  "vertices",
  "moduleCells"
]);
var CONTINUOUS_WORK_UNITS = /* @__PURE__ */ new Set(["landHa", "moduleCells"]);
var UNIT_SET2 = /* @__PURE__ */ new Set([...WORK_UNITS, "fixed"]);
function isTableWorkUnit(u) {
  return typeof u === "string" && UNIT_SET2.has(u);
}
var WORK_LIMIT_COUNTERS = Object.freeze(
  [
    { counter: "insert.points", unit: "vertices" },
    { counter: "insert.attractQueries", unit: "vertices" },
    { counter: "insert.placementCandidates", unit: "vertices" },
    { counter: "insert.crossings", unit: "vertices" },
    { counter: "tx.facesWalked", unit: "faces" },
    { counter: "skeleton.events", unit: "vertices" },
    { counter: "cut.kernelCalls", unit: "faces" },
    { counter: "cut.recursionDepth", unit: "faces", log2: true },
    { counter: "cut.candidates", unit: "faces" },
    { counter: "growth.proposals", unit: "landHa" },
    { counter: "growth.candidates", unit: "landHa" },
    { counter: "route.nodes", unit: "latticeNodes" },
    { counter: "grower.turns", unit: "faces" },
    { counter: "field.cells", unit: "frameCells" },
    { counter: "hydro.cells", unit: "frameCells" },
    { counter: "warp.halvings", unit: "fixed" },
    { counter: "index.rebuilds", unit: "faces" }
  ].map((s) => Object.freeze({ ...s }))
);

// ../../../maps-architecture/plat/packages/tables/data/workLimits.json
var workLimits_default = {
  table: "workLimits",
  version: 2,
  section: "\xA75.1 (5)",
  rows: {
    "insert.points": {
      unit: { value: "vertices", unit: "none", provenance: "architecture 2026-10-03", calibratable: false },
      perUnit: { value: 16, unit: "ratio", provenance: "architecture 2026-10-03 placeholder", calibratable: true },
      floor: { value: 1024, unit: "count", provenance: "architecture 2026-10-03 placeholder", calibratable: true }
    },
    "insert.attractQueries": {
      unit: { value: "vertices", unit: "none", provenance: "architecture 2026-10-03", calibratable: false },
      perUnit: { value: 64, unit: "ratio", provenance: "architecture 2026-10-03 placeholder", calibratable: true },
      floor: { value: 4096, unit: "count", provenance: "architecture 2026-10-03 placeholder", calibratable: true }
    },
    "insert.placementCandidates": {
      unit: { value: "vertices", unit: "none", provenance: "architecture 2026-10-03", calibratable: false },
      perUnit: { value: 64, unit: "ratio", provenance: "architecture 2026-10-03 placeholder", calibratable: true },
      floor: { value: 4096, unit: "count", provenance: "architecture 2026-10-03 placeholder", calibratable: true }
    },
    "insert.crossings": {
      unit: { value: "vertices", unit: "none", provenance: "architecture 2026-10-03", calibratable: false },
      perUnit: { value: 32, unit: "ratio", provenance: "architecture 2026-10-03 placeholder", calibratable: true },
      floor: { value: 4096, unit: "count", provenance: "architecture 2026-10-03 placeholder", calibratable: true }
    },
    "tx.facesWalked": {
      unit: { value: "faces", unit: "none", provenance: "architecture 2026-10-03", calibratable: false },
      perUnit: { value: 32, unit: "ratio", provenance: "architecture 2026-10-03 placeholder", calibratable: true },
      floor: { value: 4096, unit: "count", provenance: "architecture 2026-10-03 placeholder", calibratable: true }
    },
    "skeleton.events": {
      unit: { value: "vertices", unit: "none", provenance: "architecture 2026-10-03", calibratable: false },
      perUnit: { value: 8, unit: "ratio", provenance: "architecture 2026-10-03 placeholder", calibratable: true },
      floor: { value: 64, unit: "count", provenance: "architecture 2026-10-03 placeholder", calibratable: true, note: "never below \xA73.8 4(n + r) + 64 for r reflex of n vertices; the skeleton raises a smaller limit to that law (C-0168)" }
    },
    "cut.kernelCalls": {
      unit: { value: "faces", unit: "none", provenance: "architecture 2026-10-03", calibratable: false },
      perUnit: { value: 64, unit: "ratio", provenance: "architecture 2026-10-03 placeholder", calibratable: true },
      floor: { value: 4096, unit: "count", provenance: "architecture 2026-10-03 placeholder", calibratable: true }
    },
    "cut.recursionDepth": {
      unit: { value: "faces", unit: "none", provenance: "architecture 2026-10-03", calibratable: false },
      log2: { value: true, unit: "none", provenance: "architecture 2026-10-03", calibratable: false },
      perUnit: { value: 4, unit: "ratio", provenance: "architecture 2026-10-03 placeholder", calibratable: true },
      floor: { value: 16, unit: "count", provenance: "architecture 2026-10-03 placeholder", calibratable: true }
    },
    "cut.candidates": {
      unit: { value: "faces", unit: "none", provenance: "architecture 2026-10-03", calibratable: false },
      perUnit: { value: 256, unit: "ratio", provenance: "architecture 2026-10-03 placeholder", calibratable: true },
      floor: { value: 16384, unit: "count", provenance: "architecture 2026-10-03 placeholder", calibratable: true }
    },
    "growth.proposals": {
      unit: { value: "landHa", unit: "none", provenance: "architecture 2026-10-03", calibratable: false },
      perUnit: { value: 256, unit: "perHa", provenance: "architecture 2026-10-03 placeholder", calibratable: true },
      floor: { value: 4096, unit: "count", provenance: "architecture 2026-10-03 placeholder", calibratable: true }
    },
    "growth.candidates": {
      unit: { value: "landHa", unit: "none", provenance: "architecture 2026-10-03", calibratable: false },
      perUnit: { value: 2048, unit: "perHa", provenance: "architecture 2026-10-03 placeholder", calibratable: true },
      floor: { value: 32768, unit: "count", provenance: "architecture 2026-10-03 placeholder", calibratable: true }
    },
    "route.nodes": {
      unit: { value: "latticeNodes", unit: "none", provenance: "architecture 2026-10-03", calibratable: false },
      perUnit: { value: 8, unit: "ratio", provenance: "architecture 2026-10-03 placeholder", calibratable: true },
      floor: { value: 4096, unit: "count", provenance: "architecture 2026-10-03 placeholder", calibratable: true }
    },
    "grower.turns": {
      unit: { value: "faces", unit: "none", provenance: "architecture 2026-10-03", calibratable: false },
      perUnit: { value: 16, unit: "ratio", provenance: "architecture 2026-10-03 placeholder", calibratable: true },
      floor: { value: 1024, unit: "count", provenance: "architecture 2026-10-03 placeholder", calibratable: true }
    },
    "field.cells": {
      unit: { value: "frameCells", unit: "none", provenance: "architecture 2026-10-03", calibratable: false },
      perUnit: { value: 32, unit: "ratio", provenance: "architecture 2026-10-03 placeholder", calibratable: true },
      floor: { value: 4096, unit: "count", provenance: "architecture 2026-10-03 placeholder", calibratable: true }
    },
    "hydro.cells": {
      unit: { value: "frameCells", unit: "none", provenance: "architecture 2026-10-03", calibratable: false },
      perUnit: { value: 16, unit: "ratio", provenance: "architecture 2026-10-03 placeholder", calibratable: true },
      floor: { value: 4096, unit: "count", provenance: "architecture 2026-10-03 placeholder", calibratable: true }
    },
    "warp.halvings": {
      unit: { value: "fixed", unit: "none", provenance: "architecture 2026-10-03", calibratable: false },
      perUnit: { value: 0, unit: "ratio", provenance: "architecture 2026-10-03", calibratable: false },
      floor: { value: 8, unit: "count", provenance: "architecture 2026-10-03", calibratable: false, note: "\xA73.6: at most 8 halvings of a move step, then a reported no-op; a fixed law counts nothing; this floor mirrors the kernel's MAX_HALVINGS (warp/types.ts) and is never calibrated" }
    },
    "index.rebuilds": {
      unit: { value: "faces", unit: "none", provenance: "architecture 2026-10-03", calibratable: false },
      perUnit: { value: 1, unit: "ratio", provenance: "architecture 2026-10-03 placeholder", calibratable: true },
      floor: { value: 64, unit: "count", provenance: "architecture 2026-10-03 placeholder", calibratable: true }
    }
  }
};

// ../../../maps-architecture/plat/packages/tables/src/workLimits/table.ts
var WORK_LIMITS_TABLE = "workLimits";
var CELLS = /* @__PURE__ */ new Set(["unit", "perUnit", "floor", "log2"]);
function checkWorkLimits(t, required = WORK_LIMIT_COUNTERS) {
  const issues = [];
  const issue = (reason, row, cell) => {
    issues.push(issueAt({ table: t.id, row, cell, reason }));
  };
  const specs = /* @__PURE__ */ new Map();
  for (const s of required) {
    if (specs.has(s.counter)) issue(`the counter list names '${s.counter}' twice`, s.counter);
    specs.set(s.counter, s);
  }
  for (const [rk, row] of t.rows) {
    for (const ck of row.keys()) if (!CELLS.has(ck)) issue(`unknown cell '${ck}': a law row has unit, perUnit, floor and log2`, rk, ck);
    const unit = row.get("unit");
    const perUnit = row.get("perUnit");
    const floor = row.get("floor");
    const log2 = row.get("log2");
    if (unit === void 0) issue("lacks unit", rk, "unit");
    else if (!isTableWorkUnit(unit.value)) issue(`unit '${String(unit.value)}' is not a WorkUnit of \xA75.1 (5) nor 'fixed'`, rk, "unit");
    if (perUnit === void 0) issue("lacks perUnit", rk, "perUnit");
    else if (typeof perUnit.value !== "number" || perUnit.value < 0) issue("perUnit must be a number \u2265 0", rk, "perUnit");
    else {
      const want = unit !== void 0 && unit.value === "landHa" ? "perHa" : "ratio";
      if (perUnit.unit !== want) issue(`perUnit's unit must be '${want}', not '${perUnit.unit}'`, rk, "perUnit");
    }
    if (floor === void 0) issue("lacks floor", rk, "floor");
    else if (typeof floor.value !== "number" || floor.value < 0) issue("floor must be a number \u2265 0", rk, "floor");
    else if (floor.unit !== "count") issue(`floor's unit must be 'count', not '${floor.unit}'`, rk, "floor");
    if (log2 !== void 0 && typeof log2.value !== "boolean") issue("log2 must be a flag", rk, "log2");
    const isLog2 = log2 !== void 0 && log2.value === true;
    if (unit !== void 0 && unit.value === "fixed") {
      if (isLog2) issue("a fixed law takes no log2 form", rk, "log2");
      if (perUnit !== void 0 && perUnit.value !== 0) issue("a fixed law counts nothing: perUnit must be 0", rk, "perUnit");
    }
    const spec = specs.get(rk);
    if (spec !== void 0) {
      if (unit !== void 0 && unit.value !== spec.unit) issue(`the counter list gives '${rk}' the unit '${spec.unit}', not '${String(unit.value)}'`, rk, "unit");
      if (isLog2 !== (spec.log2 === true)) issue(`the counter list gives '${rk}' ${spec.log2 === true ? "the log2 form" : "no log2 form"}`, rk, "log2");
    }
  }
  for (const s of required) if (!t.rows.has(s.counter)) issue("missing counter: the counter list names it (M0.md \xA72.2)", s.counter);
  return issues;
}
function lawOf(t, counter) {
  const unit = t.str(counter, "unit");
  const perUnit = t.num(counter, "perUnit");
  const floor = t.num(counter, "floor");
  if (unit === "fixed") return Object.freeze({ counter, unit: "fixed", perUnit: 0, floor });
  const law = { counter, unit, perUnit, floor };
  if (t.has(counter, "log2") && t.bool(counter, "log2")) law.log2 = true;
  return Object.freeze(law);
}
var Laws = class {
  table;
  laws;
  byCounter;
  constructor(table) {
    this.table = table;
    const by = /* @__PURE__ */ new Map();
    for (const rk of table.rows.keys()) by.set(rk, lawOf(table, rk));
    this.byCounter = by;
    this.laws = Object.freeze([...by.values()]);
    Object.freeze(this);
  }
  has(counter) {
    return this.byCounter.has(counter);
  }
  law(counter) {
    const l = this.byCounter.get(counter);
    if (l === void 0) throw new TableError([issueAt({ table: this.table.id, row: counter, reason: "no such counter" })]);
    return l;
  }
};
function parseWorkLimits(raw, required = WORK_LIMIT_COUNTERS) {
  const t = parseTable(WORK_LIMITS_TABLE, raw);
  const issues = checkWorkLimits(t, required);
  if (issues.length > 0) throw new TableError(issues);
  return new Laws(t);
}
var LOADED2;
function loadWorkLimits() {
  if (LOADED2 === void 0) LOADED2 = parseWorkLimits(workLimits_default);
  return LOADED2;
}

// ../../../maps-architecture/plat/packages/tables/src/workLimits/law.ts
function scopeLabel(scope) {
  switch (scope.kind) {
    case "stage":
      return `stage ${scope.stage}`;
    case "edit":
      return `edit ${String(scope.edit)}`;
    default:
      return `${scope.kind} ${String(scope.id)}`;
  }
}
function countOf(unit, scope, counts) {
  const n = counts[unit];
  const at = `count(${unit}, ${scopeLabel(scope)})`;
  if (n === void 0) throw new RangeError(`${at}: the scope has no committed count of ${unit}`);
  if (!Number.isFinite(n) || n < 0) throw new RangeError(`${at}: ${n} is not a count`);
  if (!CONTINUOUS_WORK_UNITS.has(unit) && !Number.isInteger(n)) throw new RangeError(`${at}: ${n} is not a whole number of ${unit}`);
  return n;
}
function workLimitOf(law, scope, counts) {
  if (law.unit === "fixed") {
    if (law.perUnit !== 0 || !Number.isFinite(law.floor) || law.floor < 0) {
      throw new RangeError(`workLimitOf: fixed law '${law.counter}' has floor ${law.floor}, perUnit ${law.perUnit}`);
    }
    return law.floor;
  }
  return lawLimit(law, countOf(law.unit, scope, counts));
}

// ../../../maps-architecture/plat/packages/site/src/terrain/strategy.ts
var TOWN_ROOT = 0;
var TERRAIN_ID = "terrain:ground";
function isBaseRung2(r) {
  return BASE_RUNGS.includes(r);
}
function siteFrame(size, rung, tables) {
  if (rung.frameLaw !== void 0 && rung.frameLaw !== "base") return err("E_OUT_OF_RANGE", "frameLaw");
  const marginShare = tables.table("ladder").num(rung.rung, "frameMarginShare");
  let areaM2;
  if (size.areaHa !== void 0) {
    areaM2 = size.areaHa * 1e4;
  } else {
    const share = ratio(size.population ?? rung.populationTarget, rung.populationTarget, "count");
    if (!share.ok) return err("E_OUT_OF_RANGE", "population");
    areaM2 = rung.frameAreaKm2AtTarget * 1e6 * share.value;
  }
  return frameOf(areaM2, size.aspect ?? 1, marginShare);
}
var baseTerrain = Object.freeze({
  terrain(bp2, ctx, _k) {
    const rung = ctx.rung.rung;
    if (!isBaseRung2(rung)) return err("E_OUT_OF_RANGE", "rung");
    const frame = siteFrame(bp2.size, ctx.rung, ctx.tables);
    if (!frame.ok) return err(frame.code, frame.detail);
    const params = terrainParams(ctx.tables, rung);
    const concern = CONCERNS["terrain.noise"];
    const stream = ctx.stream(concern, TOWN_ROOT, ctx.streamOpts(concern, TOWN_ROOT));
    return buildTerrain({ id: TERRAIN_ID, key: GROUND_KEY, frame: frame.value, params, epoch: ctx.epoch }, bp2.site, stream);
  }
});

// ../../../maps-architecture/plat/packages/layout/src/districts/s6.json
var s6_default = {
  table: "s6",
  version: 1,
  section: "\xA74.5 (S6: the grower's edge test, the typing stand-in over the synthetic demand table, the quarter families; M0-e-04, C-0035)",
  rows: {
    edge: {
      minBarrierClass: { value: "primary", unit: "none", provenance: "architecture 2026-09-25", calibratable: false, note: "the edge test: no arterial of class >= primary (\xA74.5)" }
    },
    scrap: {
      widthM: { value: 20, unit: "m", provenance: "own", calibratable: true, note: "Q217: a remainder or leftover district below the band's floor with 2 x area / perimeter under this is a scrap; for a long ribbon the measure is its width, for a square HALF its side, so a 39 m square is a scrap. On 31 CITY towns the scraps end at 18.2 m and the next compartment is 37 m" },
      apartWidthM: { value: 10, unit: "m", provenance: "own", calibratable: true }
    },
    open: {
      leastM2: { value: 1e3, unit: "m2", provenance: "own", calibratable: true }
    },
    ward: {
      reachM: { value: 100, unit: "m", provenance: "own", calibratable: true, note: "Q217 (refines C-0257 (1)): the seat of a gate's or bridgehead's ward lies within this of the gate's vertex or the deck end" }
    },
    typing: {
      kinds: { value: ["central", "market", "gate", "riverbank", "craft", "sprawl"], unit: "none", provenance: "own", calibratable: false, note: "C-0035's synthetic kinds, feature-named; the roster's kinds replace them at M1" },
      mixedUseFloor: { value: 0.2, unit: "share", provenance: "own", calibratable: true, note: "the mixed-use floor (R5): the share of a district's use mix outside its kind" },
      demandWeight: { value: 1, unit: "weight", provenance: "own", calibratable: true },
      randomWeight: { value: 0.3, unit: "weight", provenance: "own", calibratable: true }
    },
    "demand.central": {
      share: { value: 0.15, unit: "share", provenance: "own", calibratable: true },
      family: { value: "core", unit: "none", provenance: "architecture 2026-09-25", calibratable: false },
      relations: { value: [["plaza", "prefer", 1]], unit: "none", provenance: "architecture 2026-09-25", calibratable: false }
    },
    "demand.market": {
      share: { value: 0.05, unit: "share", provenance: "own", calibratable: true },
      family: { value: "core", unit: "none", provenance: "architecture 2026-09-25", calibratable: false },
      relations: { value: [["seed.market", "require", 10]], unit: "none", provenance: "architecture 2026-09-25", calibratable: false }
    },
    "demand.gate": {
      share: { value: 0.1, unit: "share", provenance: "own", calibratable: true },
      family: { value: "gate", unit: "none", provenance: "architecture 2026-09-25", calibratable: false },
      relations: { value: [["seed.gate", "require", 10]], unit: "none", provenance: "architecture 2026-09-25", calibratable: false }
    },
    "demand.riverbank": {
      share: { value: 0.1, unit: "share", provenance: "own", calibratable: true },
      family: { value: "water", unit: "none", provenance: "architecture 2026-09-25", calibratable: false },
      relations: { value: [["water", "require", 1], ["seed.riverbank", "prefer", 10], ["seed.bridgehead", "prefer", 10]], unit: "none", provenance: "architecture 2026-09-25", calibratable: false }
    },
    "demand.craft": {
      share: { value: 0.3, unit: "share", provenance: "own", calibratable: true },
      family: { value: "craft", unit: "none", provenance: "architecture 2026-09-25", calibratable: false },
      relations: { value: [["water", "prefer", 0.5]], unit: "none", provenance: "architecture 2026-09-25", calibratable: false }
    },
    "demand.sprawl": {
      share: { value: 0.3, unit: "share", provenance: "own", calibratable: true },
      family: { value: "sprawl", unit: "none", provenance: "own", calibratable: false },
      relations: { value: [["extramural", "prefer", 0.5]], unit: "none", provenance: "own", calibratable: false }
    },
    roster: {
      "buildings.TOWN": { value: 1475, unit: "count", provenance: "ref:MFCG district counts by size", calibratable: false, note: "the synthetic roster's building count B for N_q (C-0035): MFCG's size-sweep anchor of the rung" },
      "buildings.CITY": { value: 5242, unit: "count", provenance: "ref:MFCG district counts by size", calibratable: false },
      "buildings.METROPOLIS": { value: 13091, unit: "count", provenance: "ref:MFCG district counts by size", calibratable: false }
    }
  }
};

// ../../../maps-architecture/plat/packages/layout/src/districts/table.ts
var S6_TABLE = null;
function s6Table() {
  if (S6_TABLE === null) S6_TABLE = parseTable("s6", s6_default);
  return S6_TABLE;
}

// ../../../maps-architecture/plat/packages/layout/src/siting/geom.ts
var PI3 = 3.141592653589793;
var CDEG_PER_RAD = 5729.5779513082325;
var HA_CM2 = 1e8;
function quot(n, d, kind, what) {
  const r = ratio(n, d, kind);
  if (!r.ok) throw new RangeError(`siting: ${what}: a ${kind} denominator below its floor (${String(d)})`);
  return r.value;
}
function latticeAt(x, y2) {
  const s = snap(x, y2);
  if (!s.ok) throw new RangeError(`siting: (${String(x)}, ${String(y2)}) lies off the lattice's range`);
  return s.value;
}
function bearingCdeg(dx, dy) {
  if (dx === 0 && dy === 0) return 0;
  let b = Math.round(dmath.atan2(dx, dy) * CDEG_PER_RAD);
  if (b < 0) b += 36e3;
  if (b >= 36e3) b -= 36e3;
  return b;
}
function angularGap(a, b) {
  let d = Math.abs(a - b);
  while (d >= 36e3) d -= 36e3;
  return d > 18e3 ? 36e3 - d : d;
}
function area2Of(ring) {
  let s = 0;
  for (let i = 0; i < ring.length; i += 1) {
    const a = ring[i];
    const b = ring[i + 1 === ring.length ? 0 : i + 1];
    s += a.x * b.y - b.x * a.y;
  }
  return s;
}
function perimeterOf(ring) {
  let p = 0;
  for (let i = 0; i < ring.length; i += 1) {
    const a = ring[i];
    const b = ring[i + 1 === ring.length ? 0 : i + 1];
    p += Math.sqrt((b.x - a.x) * (b.x - a.x) + (b.y - a.y) * (b.y - a.y));
  }
  return p;
}
function compactnessOf(ring) {
  const p = perimeterOf(ring);
  return quot(4 * PI3 * (Math.abs(area2Of(ring)) * 0.5), p * p, "area", "compactness");
}
function insideRing(ring, q2, onRing = false) {
  let inside = false;
  for (let i = 0; i < ring.length; i += 1) {
    const a = ring[i];
    const b = ring[i + 1 === ring.length ? 0 : i + 1];
    if (a.y > q2.y && b.y > q2.y || a.y < q2.y && b.y < q2.y) continue;
    const o = orient2d(a.x, a.y, b.x, b.y, q2.x, q2.y);
    if (o === 0 && Math.min(a.x, b.x) <= q2.x && q2.x <= Math.max(a.x, b.x) && Math.min(a.y, b.y) <= q2.y && q2.y <= Math.max(a.y, b.y)) return onRing;
    if (a.y > q2.y !== b.y > q2.y) {
      if (b.y > a.y ? o > 0 : o < 0) inside = !inside;
    }
  }
  return inside;
}
function segmentsMeet2(a, b, c, d) {
  if ((a.x > b.x ? a.x : b.x) < (c.x < d.x ? c.x : d.x) || (a.x < b.x ? a.x : b.x) > (c.x > d.x ? c.x : d.x) || (a.y > b.y ? a.y : b.y) < (c.y < d.y ? c.y : d.y) || (a.y < b.y ? a.y : b.y) > (c.y > d.y ? c.y : d.y)) return false;
  const o1 = Math.sign(orient2d(a.x, a.y, b.x, b.y, c.x, c.y));
  const o2 = Math.sign(orient2d(a.x, a.y, b.x, b.y, d.x, d.y));
  const o3 = Math.sign(orient2d(c.x, c.y, d.x, d.y, a.x, a.y));
  const o4 = Math.sign(orient2d(c.x, c.y, d.x, d.y, b.x, b.y));
  if (o1 !== o2 && o3 !== o4) return true;
  const on = (p, q2, r) => Math.min(p.x, q2.x) <= r.x && r.x <= Math.max(p.x, q2.x) && Math.min(p.y, q2.y) <= r.y && r.y <= Math.max(p.y, q2.y);
  if (o1 === 0 && on(a, b, c)) return true;
  if (o2 === 0 && on(a, b, d)) return true;
  if (o3 === 0 && on(c, d, a)) return true;
  if (o4 === 0 && on(c, d, b)) return true;
  return false;
}
function segmentMeetsRing(ring, a, b) {
  if (insideRing(ring, a, true) || insideRing(ring, b, true)) return true;
  for (let i = 0; i < ring.length; i += 1) {
    if (segmentsMeet2(a, b, ring[i], ring[i + 1 === ring.length ? 0 : i + 1])) return true;
  }
  return false;
}
function ringIsSimple(ring) {
  const n = ring.length;
  if (n < 3) return false;
  for (let i = 0; i < n; i += 1) {
    const a = ring[i];
    const b = ring[i + 1 === n ? 0 : i + 1];
    if (a.x === b.x && a.y === b.y) return false;
    for (let j = i + 1; j < n; j += 1) {
      const c = ring[j];
      const d = ring[j + 1 === n ? 0 : j + 1];
      const adjacent = j === i + 1 || i === 0 && j === n - 1;
      if (adjacent) {
        const shared = j === i + 1 ? b : a;
        const p = j === i + 1 ? a : b;
        const q2 = j === i + 1 ? d : c;
        if (orient2d(p.x, p.y, shared.x, shared.y, q2.x, q2.y) === 0 && (q2.x - shared.x) * (p.x - shared.x) + (q2.y - shared.y) * (p.y - shared.y) > 0) return false;
        continue;
      }
      if (segmentsMeet2(a, b, c, d)) return false;
    }
  }
  return true;
}
function distToSegment2(p, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len2 = dx * dx + dy * dy;
  let t = len2 === 0 ? 0 : quot((p.x - a.x) * dx + (p.y - a.y) * dy, len2, "area", "segment foot");
  if (t < 0) t = 0;
  if (t > 1) t = 1;
  const fx = a.x + t * dx - p.x;
  const fy = a.y + t * dy - p.y;
  return fx * fx + fy * fy;
}
function distToSegment(p, a, b) {
  return Math.sqrt(distToSegment2(p, a, b));
}

// ../../../maps-architecture/plat/packages/layout/src/fixtures/flat.ts
var CITY_MATCHED_WALLED_HA = 220;
function hectares(v) {
  return Math.round(v * 1e6) / 1e6;
}
var BETWEEN_SHARE = 1 / 3;
function drawRings(townKey, rows, riverLimitM) {
  const { oneWallShare, wallGrowth, outsideShare } = rows;
  if (oneWallShare === void 0 || wallGrowth === void 0 || outsideShare === void 0) throw new RangeError("drawRings: the rung's row draws no walls (CITY's alone does)");
  const s = createRng().stream(townKey, STAGES.S2, CONCERNS["stages.rings"], { reroll: 0, attempt: 0, epoch: 0, salt: 0 });
  const one6 = s.float01() < oneWallShare;
  const growth = wallGrowth[0] + (wallGrowth[1] - wallGrowth[0]) * s.float01();
  const outside = outsideShare[0] + (outsideShare[1] - outsideShare[0]) * s.float01();
  const u = s.float01();
  const between = s.float01() < BETWEEN_SHARE;
  const river = { ...riverLimitM === void 0 ? {} : { riverLimitM: riverLimitM[0] + (riverLimitM[1] - riverLimitM[0]) * u * u }, between };
  return one6 ? { walls: 1, outside, ...river } : { walls: 2, growth, outside, ...river };
}
function ratioOf(a, b) {
  return quot(a * 1e6, b * 1e6, "count", "the land outside the last wall");
}
function ringStages(rings, walledHa2, totalHa, rows) {
  const s = rings.outside;
  if (s !== void 0 && !(s > 0 && s < 1)) throw new RangeError(`ringStages: the share outside the last wall lies between 0 and 1, got ${String(s)}`);
  const ribbon = hectares(s === void 0 ? rows.ribbonShare * totalHa : ratioOf(walledHa2 * s, 1 - s));
  const last = rows.regimes[rows.regimes.length - 1];
  if (rings.walls === 1) return { stagesHa: [hectares(walledHa2), ribbon], regimes: [rows.regimes[0], last] };
  if (!(Number.isFinite(rings.growth) && rings.growth > 1)) throw new RangeError(`ringStages: the walled land grows by a factor above 1, got ${String(rings.growth)}`);
  const first = hectares(quot(walledHa2, rings.growth, "count", "the growth between two walls"));
  return { stagesHa: [first, hectares(walledHa2 - first), ribbon], regimes: [rows.regimes[0], rows.regimes[1], last] };
}
function flatFixture(seed, opts = {}) {
  if (!Number.isSafeInteger(seed)) throw new RangeError(`flatFixture: the seed is a safe integer, got ${String(seed)}`);
  const rung = "CITY";
  const tables = opts.tables ?? tableView(TABLE_IDS, [s6Table()]);
  const profile = rungProfile(rung);
  const frame = siteFrame(opts.frameAreaHa === void 0 ? { aspect: 1 } : { areaHa: opts.frameAreaHa, aspect: 1 }, profile, tables);
  if (!frame.ok) throw new RangeError(`flatFixture: the frame: ${frame.code} ${frame.detail}`);
  const made = flatTerrain({ id: TERRAIN_ID, key: GROUND_KEY, frame: frame.value, params: terrainParams(tables, rung), epoch: 0 }, opts.heightCm ?? 0, 0);
  if (!made.ok) throw new RangeError(`flatFixture: the terrain: ${made.code} ${made.detail}`);
  const rows = profile.stageRows;
  const walledHa2 = opts.walledHa ?? CITY_MATCHED_WALLED_HA;
  let walledShare = 0;
  for (const s of rows.walledShares) walledShare += s;
  const whole = ratio(walledHa2 * 1e4, Math.round(walledShare * 1e4), "count");
  if (!whole.ok) throw new RangeError("flatFixture: the walled shares sum below one basis point");
  const totalHa = whole.value;
  const townKey = entityKey(seedKey(seed), [0, 0], GROUND_KEY);
  const rings = opts.rings ?? "drawn";
  const own = drawRings(townKey, rows, tables.table("walls").pair("gateLaw", "riverLimitM"));
  const given = rings === "drawn" ? own : rings;
  const land = { ...ringStages(given, walledHa2, totalHa, rows), riverLimitM: given.riverLimitM ?? own.riverLimitM, between: given.between ?? own.between };
  const w = frame.value.widthCm;
  const h = frame.value.heightCm;
  const x0 = -Math.floor(w / 2);
  const y0 = -Math.floor(h / 2);
  const x1 = x0 + w;
  const y1 = y0 + h;
  const frameRing = [pt(x0, y0), pt(x1, y0), pt(x1, y1), pt(x0, y1)];
  return {
    seed,
    rung,
    rungProfile: profile,
    tables,
    frame: frame.value,
    frameRing,
    terrain: made.value,
    water: opts.water ?? { faces: [], decks: [] },
    centre: pt(0, 0),
    land: { walledHa: walledHa2, ...land },
    townKey,
    stream(concern, attempt = 0) {
      return createRng().stream(townKey, STAGES.S3, concern, { reroll: 0, attempt, epoch: 0, salt: 0 });
    }
  };
}
function pt(x, y2) {
  return { x, y: y2 };
}

// ../../../maps-architecture/plat/packages/layout/src/siting/land.ts
var POINT_FROM = 0.15;
var POINT_SPAN = 0.7;
var TURN_SHARE = 1.6;
var OWN_SHARE = 0.12;
var GROUND_ASIDE_CM = 4e4;
var squareOf = (v, size) => Math.floor(quot(v, size, "length", "a square of the land"));
function smoothNoise(stream, size, box) {
  const i0 = squareOf(box.x0, size);
  const j0 = squareOf(box.y0, size);
  const cols = squareOf(box.x1, size) + 2 - i0;
  const rows = squareOf(box.y1, size) + 2 - j0;
  const corner = new Float64Array(cols * rows);
  for (let k = 0; k < corner.length; k += 1) corner[k] = 2 * stream.float01() - 1;
  const blend = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  return (x, y2) => {
    const u = quot(x, size, "length", "a square of the land");
    const v = quot(y2, size, "length", "a square of the land");
    const i = Math.floor(u);
    const j = Math.floor(v);
    const a = blend(u - i);
    const b = blend(v - j);
    const k = (j - j0) * cols + (i - i0);
    return (corner[k] * (1 - a) + corner[k + 1] * a) * (1 - b) + (corner[k + cols] * (1 - a) + corner[k + cols + 1] * a) * b;
  };
}
function landOf(site) {
  const ways = site.tables.table("ways");
  const across = ways.num("graph", "grainAcross");
  const vary = ways.num("graph", "groundVary");
  if (across === 0 && vary === 0) return null;
  const size = ways.num("graph", "grainFurlongM") * 100;
  const stream = site.stream(CONCERNS["site.land"]);
  const xs = site.frameRing.map((p) => p.x);
  const ys = site.frameRing.map((p) => p.y);
  const [west, east, south, north] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const i0 = squareOf(west, size) - 1;
  const j0 = squareOf(south, size) - 1;
  const cols = squareOf(east, size) + 2 - i0;
  const rows = squareOf(north, size) + 2 - j0;
  const n = cols * rows;
  const x = new Float64Array(n);
  const y2 = new Float64Array(n);
  const own = new Float64Array(n);
  let k = 0;
  for (let j = j0; j < j0 + rows; j += 1) {
    for (let i = i0; i < i0 + cols; i += 1) {
      x[k] = (i + POINT_FROM + POINT_SPAN * stream.float01()) * size;
      y2[k] = (j + POINT_FROM + POINT_SPAN * stream.float01()) * size;
      own[k] = 2 * stream.float01() - 1;
      k += 1;
    }
  }
  const turning = smoothNoise(stream, ways.num("graph", "grainTurnM") * 100, { x0: i0 * size, y0: j0 * size, x1: (i0 + cols) * size, y1: (j0 + rows) * size });
  const aside = GROUND_ASIDE_CM;
  const quality = smoothNoise(stream, ways.num("graph", "groundVaryM") * 100, { x0: west - size + aside, y0: south - size + aside, x1: east + size + aside, y1: north + size + aside });
  const angle = own.map((u, f2) => PI3 * (TURN_SHARE * turning(x[f2], y2[f2]) + OWN_SHARE * u));
  const cos2 = angle.map((t) => dmath.cos(t));
  const sin2 = angle.map((t) => dmath.sin(t));
  const at = (px, py) => {
    const ci = squareOf(px, size) - i0;
    const cj = squareOf(py, size) - j0;
    let best = -1;
    let least = Infinity;
    for (let j = Math.max(0, cj - 2); j <= Math.min(rows - 1, cj + 2); j += 1) {
      for (let i = Math.max(0, ci - 2); i <= Math.min(cols - 1, ci + 2); i += 1) {
        const f2 = j * cols + i;
        const d22 = (x[f2] - px) * (x[f2] - px) + (y2[f2] - py) * (y2[f2] - py);
        if (d22 < least) {
          least = d22;
          best = f2;
        }
      }
    }
    return best;
  };
  const ground = (px, py) => dmath.exp(2 * vary * quality(px + aside, py + aside));
  const factor = (a, b) => {
    const mx = (a.x + b.x) * 0.5;
    const my = (a.y + b.y) * 0.5;
    const f2 = at(mx, my);
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const off = cos2[f2] * dy - sin2[f2] * dx;
    return (1 + across * quot(off * off, dx * dx + dy * dy, "area", "the grain")) * ground(mx, my);
  };
  return { furlongs: { x, y: y2, cos: cos2, sin: sin2, at }, ground, factor };
}

// ../../../maps-architecture/plat/packages/layout/src/siting/wide.ts
var LEAST_TRIANGLE_CM2 = 5e5;
function longSteps(points, adjacency, slot, weights, cost, deck) {
  const n = points.length;
  const to = new Int32Array(6 * n).fill(-1);
  const middle = new Int32Array(6 * n).fill(-1);
  const weight = new Float64Array(6 * n).fill(Infinity);
  let minCostPerCm = Infinity;
  const open = (u, d) => {
    const e = slot[6 * u + d];
    return e === -1 || !(weights[e] < Infinity) || deck(u, adjacency[6 * u + d]) ? Infinity : weights[e];
  };
  for (let u = 0; u < n; u += 1) {
    for (let d = 0; d < 3; d += 1) {
      const a = adjacency[6 * u + d];
      const b = adjacency[6 * u + d + 1];
      if (a === -1 || b === -1) continue;
      const z = adjacency[6 * a + d + 1];
      if (z === -1) continue;
      const byA = open(u, d) + open(a, d + 1);
      const byB = open(u, d + 1) + open(b, d);
      if (!(byA + byB < Infinity)) continue;
      const w = cost(u, z);
      for (const q2 of [6 * u + d, 6 * z + d + 3]) {
        to[q2] = q2 === 6 * u + d ? z : u;
        weight[q2] = w;
        middle[q2] = byA <= byB ? a : b;
      }
      minCostPerCm = Math.min(minCostPerCm, quot(w, distance(points[u], points[z]), "length", "cost per cm"));
    }
  }
  return { to, weight, middle, minCostPerCm };
}
function distance(a, b) {
  return Math.sqrt((b.x - a.x) * (b.x - a.x) + (b.y - a.y) * (b.y - a.y));
}
function directionOf(lattice, u, v) {
  for (let d = 0; d < 6; d += 1) if (lattice.adjacency[6 * u + d] === v) return d;
  return -1;
}
function stepEdge(lattice, u, v) {
  const d = directionOf(lattice, u, v);
  const e = d === -1 ? -1 : lattice.slot[6 * u + d];
  if (e === -1) throw new RangeError(`course: nodes ${String(u)} and ${String(v)} are not lattice neighbours`);
  return e;
}
function costAlong(lattice, nodes) {
  let cost = 0;
  for (let k = 1; k < nodes.length; k += 1) cost += lattice.graph.weights[stepEdge(lattice, nodes[k - 1], nodes[k])];
  return cost;
}
function leastPerCm(lattice) {
  return Math.min(lattice.minCostPerCm, lattice.long?.minCostPerCm ?? Infinity);
}
function stepsOf(lattice) {
  return lattice.long === void 0 ? 6 : 12;
}
function stepEnd(lattice, u, k) {
  return k < 6 ? lattice.adjacency[6 * u + k] : lattice.long.to[6 * u + k - 6];
}
function stepCost(lattice, factor, u, k) {
  const { slot, adjacency, graph } = lattice;
  if (k < 6) {
    const e = slot[6 * u + k];
    return e === -1 || !(graph.weights[e] < Infinity) ? Infinity : graph.weights[e] * factor(e, u, adjacency[6 * u + k]);
  }
  const long = lattice.long;
  const d = k - 6;
  const z = long.to[6 * u + d];
  if (z === -1) return Infinity;
  const c = d === 5 ? 0 : d + 1;
  const a = adjacency[6 * u + d];
  const b = adjacency[6 * u + c];
  const byA = factor(slot[6 * u + d], u, a) + factor(slot[6 * a + c], a, z);
  const byB = factor(slot[6 * u + c], u, b) + factor(slot[6 * b + d], b, z);
  return byA + byB < Infinity ? long.weight[6 * u + d] * 0.5 * (long.middle[6 * u + d] === a ? byA : byB) : Infinity;
}
var FREE = () => 1;
function shutAt(closed) {
  return (_e, u, v) => closed[u] === 1 || closed[v] === 1 ? Infinity : 1;
}
function written(lattice, steps, end, cost) {
  const nodes = [];
  const middles = [];
  for (const [u, k] of steps) {
    nodes.push(u);
    if (k < 6) continue;
    const m = lattice.long.middle[6 * u + k - 6];
    nodes.push(m);
    middles.push(m);
  }
  nodes.push(end);
  return { nodes, middles, cost };
}
function withoutLoops(c) {
  if (new Set(c.nodes).size === c.nodes.length) return c;
  const nodes = [];
  const middles = new Set(c.middles);
  for (const v of c.nodes) {
    const p = nodes.indexOf(v);
    if (p === -1) nodes.push(v);
    else {
      nodes.length = p + 1;
      middles.delete(v);
    }
  }
  return { nodes, middles: nodes.filter((v) => middles.has(v)), cost: c.cost };
}
function leastCourse(lattice, from, to, h, factor = FREE) {
  const n = lattice.points.length;
  const dist = new Float64Array(n).fill(Infinity);
  const prev = new Int32Array(n).fill(-1);
  const by = new Int8Array(n);
  const done = new Uint8Array(n);
  const target = new Uint8Array(n);
  for (const v of to) target[v] = 1;
  const heap = new BinaryHeap();
  for (const s of from) {
    if (dist[s] === 0) continue;
    dist[s] = 0;
    heap.push(s, h(s));
  }
  const count = stepsOf(lattice);
  while (heap.size > 0) {
    const u = heap.pop();
    if (done[u] === 1) continue;
    done[u] = 1;
    if (target[u] === 1) {
      const steps = [];
      for (let v = u; prev[v] !== -1; v = prev[v]) steps.push([prev[v], by[v]]);
      return withoutLoops(written(lattice, steps.reverse(), u, dist[u]));
    }
    for (let k = 0; k < count; k += 1) {
      const v = stepEnd(lattice, u, k);
      if (v === -1 || done[v] === 1) continue;
      const c = dist[u] + stepCost(lattice, factor, u, k);
      if (!(c < dist[v])) continue;
      dist[v] = c;
      prev[v] = u;
      by[v] = k;
      heap.push(v, c + h(v));
    }
  }
  return null;
}
function costToGo(lattice, factor, from, to, limit) {
  const n = lattice.points.length;
  const cost = new Float64Array(n).fill(Infinity);
  const done = new Uint8Array(n);
  const heap = new BinaryHeap();
  const count = stepsOf(lattice);
  cost[to] = 0;
  heap.push(to, 0);
  let settled = 0;
  let end = Infinity;
  while (heap.size > 0) {
    const v = heap.pop();
    if (done[v] === 1) continue;
    if (cost[v] > end) break;
    done[v] = 1;
    settled += 1;
    if (settled >= limit) return { cost: null, settled };
    if (v === from) end = cost[v] * BEYOND;
    for (let k = 0; k < count; k += 1) {
      const u = stepEnd(lattice, v, k);
      if (u === -1 || done[u] === 1) continue;
      const c = cost[v] + stepCost(lattice, factor, u, k < 6 ? opposite(k) : 6 + opposite(k - 6));
      if (!(c < cost[u])) continue;
      cost[u] = c;
      heap.push(u, c);
    }
  }
  for (let u = 0; u < n; u += 1) if (done[u] === 0) cost[u] = end;
  return { cost, settled };
}
var BEYOND = 1.15;
var opposite = (d) => d < 3 ? d + 3 : d - 3;
function isMiddle(lattice, u, v, z) {
  const { long } = lattice;
  if (long === void 0) return false;
  for (let q2 = 6 * u; q2 < 6 * u + 6; q2 += 1) if (long.to[q2] === z && long.middle[q2] === v) return true;
  return false;
}
function trueMiddles(lattice, nodes, middles) {
  const mid = new Set(middles);
  return nodes.filter((v, i) => mid.has(v) && i > 0 && i + 1 < nodes.length && isMiddle(lattice, nodes[i - 1], v, nodes[i + 1]));
}
function laidPoints(lattice, nodes, middles) {
  const { points } = lattice;
  const mid = new Set(middles);
  return nodes.map((v, i) => {
    if (i === 0 || i + 1 === nodes.length || !mid.has(v)) return points[v];
    const a = points[nodes[i - 1]];
    const b = points[nodes[i + 1]];
    return { x: (a.x + b.x) * 0.5, y: (a.y + b.y) * 0.5 };
  });
}
function straighten(lattice, routes, selected) {
  const { adjacency, interior, slot, graph } = lattice;
  const n = lattice.points.length;
  const edge = new Uint8Array(n);
  for (let u = 0; u < n; u += 1) for (let d = 0; d < 6; d += 1) if (adjacency[6 * u + d] !== -1 && selected[adjacency[6 * u + d]] !== selected[u]) edge[u] = 1;
  const besideEdge = (v) => edge[v] === 1 || [0, 1, 2, 3, 4, 5].some((d) => edge[adjacency[6 * v + d]] === 1);
  const pair = /* @__PURE__ */ new Map();
  for (const { nodes } of routes) {
    nodes.forEach((v, i) => {
      const by = i === 0 || i + 1 === nodes.length ? null : `${String(Math.min(nodes[i - 1], nodes[i + 1]))} ${String(Math.max(nodes[i - 1], nodes[i + 1]))}`;
      pair.set(v, pair.has(v) && pair.get(v) !== by ? null : by);
    });
  }
  const points = lattice.points.slice();
  const twiceArea = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
  const moved = [];
  const seen = /* @__PURE__ */ new Set();
  for (const { nodes, middles } of [...routes].sort((a, b) => a.ordinal - b.ordinal)) {
    const mid = new Set(trueMiddles(lattice, nodes, middles));
    for (let i = 1; i + 1 < nodes.length; i += 1) {
      const [u, v, z] = [nodes[i - 1], nodes[i], nodes[i + 1]];
      if (!mid.has(v) || seen.has(v) || pair.get(v) === null || interior[v] !== 1 || besideEdge(v)) continue;
      const at = latticeAt((points[u].x + points[z].x) * 0.5, (points[u].y + points[z].y) * 0.5);
      const holds = [0, 1, 2, 3, 4, 5].every((d) => twiceArea(at, points[adjacency[6 * v + d]], points[adjacency[6 * v + (d === 5 ? 0 : d + 1)]]) >= 2 * LEAST_TRIANGLE_CM2);
      if (!holds) continue;
      const crosses = [0, 1, 2, 3, 4, 5].some((d) => graph.weights[slot[6 * v + d]] < Infinity && edgeCost(lattice.costs, at, points[adjacency[6 * v + d]], 0, 0, lattice.spacingCm) === Infinity);
      if (crosses) continue;
      seen.add(v);
      points[v] = at;
      moved.push(v);
    }
  }
  if (moved.length === 0) return lattice;
  const length = lattice.length.slice();
  const xy = graph.xy?.slice();
  let { minCostPerCm } = lattice;
  let longPerCm = lattice.long?.minCostPerCm ?? Infinity;
  for (const v of moved) {
    if (xy !== void 0) [xy[2 * v], xy[2 * v + 1]] = [points[v].x, points[v].y];
    for (let d = 0; d < 6; d += 1) {
      const u = adjacency[6 * v + d];
      const cm = distance(points[v], points[u]);
      for (const e of [slot[6 * v + d], slot[6 * u + opposite(d)]]) {
        length[e] = cm;
        if (graph.weights[e] < Infinity) minCostPerCm = Math.min(minCostPerCm, quot(graph.weights[e], cm, "length", "cost per cm"));
      }
      const z = lattice.long?.to[6 * v + d] ?? -1;
      if (z !== -1) longPerCm = Math.min(longPerCm, quot(lattice.long.weight[6 * v + d], distance(points[v], points[z]), "length", "cost per cm"));
    }
  }
  return {
    ...lattice,
    points,
    length,
    minCostPerCm,
    graph: xy === void 0 ? graph : { ...graph, xy },
    ...lattice.long === void 0 ? {} : { long: { ...lattice.long, minCostPerCm: longPerCm } }
  };
}

// ../../../maps-architecture/plat/packages/layout/src/siting/lattice.ts
var COS30 = 0.8660254037844387;
var HALF_SQRT3 = 0.8660254037844386;
function siteCosts(site, reservations = []) {
  return { kSlope: site.tables.table("ways").num("graph", "kSlope"), water: site.water, reservations, deckPenalty: 1 };
}
function latticeSpacing(site) {
  const t = site.tables.table("lattice");
  return { spacingCm: t.num("route", "spacingM") * 100, jitterCm: t.num("route", "jitterM") * 100 };
}
function alongDeck(costs, a, b, spacingCm) {
  for (const d of costs.water.decks) {
    if (distToSegment(a, d.a, d.b) > spacingCm || distToSegment(b, d.a, d.b) > spacingCm) continue;
    const ex = b.x - a.x;
    const ey = b.y - a.y;
    const dx = d.b.x - d.a.x;
    const dy = d.b.y - d.a.y;
    const dot = Math.abs(ex * dx + ey * dy);
    if (dot >= COS30 * Math.sqrt(ex * ex + ey * ey) * Math.sqrt(dx * dx + dy * dy)) return true;
  }
  return false;
}
function boxOf(ring) {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const p of ring) {
    if (p.x < x0) x0 = p.x;
    if (p.y < y0) y0 = p.y;
    if (p.x > x1) x1 = p.x;
    if (p.y > y1) y1 = p.y;
  }
  return [x0, y0, x1, y1];
}
function boxMeets(box, a, b) {
  return !(Math.max(a.x, b.x) < box[0] || Math.min(a.x, b.x) > box[2] || Math.max(a.y, b.y) < box[1] || Math.min(a.y, b.y) > box[3]);
}
function rowsOf(ring, rowCm) {
  const box = boxOf(ring);
  const rowOf2 = (y2) => Math.floor(quot(y2 - box[1], rowCm, "length", "side row"));
  const sides = [];
  for (let i = 0; i < ring.length; i += 1) {
    const a = ring[i];
    const b = ring[i + 1 === ring.length ? 0 : i + 1];
    const top = rowOf2(Math.max(a.y, b.y));
    while (sides.length <= top) sides.push([]);
    for (let k = rowOf2(Math.min(a.y, b.y)); k <= top; k += 1) sides[k].push(i);
  }
  return { ring, box, sides, rowOf: rowOf2 };
}
function insideRows(r, q2) {
  const { ring } = r;
  let inside = false;
  for (const i of r.sides[r.rowOf(q2.y)] ?? []) {
    const a = ring[i];
    const b = ring[i + 1 === ring.length ? 0 : i + 1];
    if (Math.min(a.y, b.y) > q2.y || Math.max(a.y, b.y) < q2.y) continue;
    const o = orient2d(a.x, a.y, b.x, b.y, q2.x, q2.y);
    if (o === 0 && Math.min(a.x, b.x) <= q2.x && q2.x <= Math.max(a.x, b.x)) return true;
    if (a.y > q2.y !== b.y > q2.y && (b.y > a.y ? o > 0 : o < 0)) inside = !inside;
  }
  return inside;
}
function segmentMeetsRows(r, a, b) {
  if (insideRows(r, a) || insideRows(r, b)) return true;
  const { ring } = r;
  const first = Math.max(0, r.rowOf(Math.min(a.y, b.y)));
  const last = Math.min(r.sides.length - 1, r.rowOf(Math.max(a.y, b.y)));
  for (let k = first; k <= last; k += 1) {
    for (const i of r.sides[k]) {
      if (segmentsMeet2(a, b, ring[i], ring[i + 1 === ring.length ? 0 : i + 1])) return true;
    }
  }
  return false;
}
function edgeCost(costs, a, b, ha, hb, spacingCm, rings) {
  const len = Math.sqrt((b.x - a.x) * (b.x - a.x) + (b.y - a.y) * (b.y - a.y));
  const slope = quot(Math.abs(hb - ha), len, "length", "edge slope");
  let cost = len * (1 + costs.kSlope * slope * slope);
  for (let r = 0; r < costs.reservations.length; r += 1) {
    if (rings === void 0 ? segmentMeetsRing(costs.reservations[r].ring, a, b) : boxMeets(rings.reserved[r].box, a, b) && segmentMeetsRows(rings.reserved[r], a, b)) return Infinity;
  }
  let wet2 = false;
  for (let w = 0; w < costs.water.faces.length && !wet2; w += 1) {
    if (rings === void 0 ? segmentMeetsRing(costs.water.faces[w], a, b) : boxMeets(rings.water[w].box, a, b) && segmentMeetsRows(rings.water[w], a, b)) wet2 = true;
  }
  if (wet2) {
    if (!alongDeck(costs, a, b, spacingCm)) return Infinity;
    cost *= costs.deckPenalty;
  }
  return cost;
}
function attachNodesOf(points, passable, res, near) {
  const out = [];
  for (const q2 of res.attach) {
    let best = -1;
    let bestD = Infinity;
    for (const i of near(q2)) {
      if (passable[i] !== 1 || insideRing(res.ring, points[i], true)) continue;
      const p = points[i];
      const d = (p.x - q2.x) * (p.x - q2.x) + (p.y - q2.y) * (p.y - q2.y);
      if (d < bestD || d === bestD && i < best) {
        best = i;
        bestD = d;
      }
    }
    if (best === -1) throw new RangeError(`buildLattice: no passable lattice node near the attach point (${String(q2.x)}, ${String(q2.y)}) of ${res.id}`);
    out.push(best);
  }
  return out;
}
function framedCosts(frameRing, costs) {
  const decks = costs.water.decks.filter((d) => insideRing(frameRing, d.a, true) && insideRing(frameRing, d.b, true));
  if (decks.length === costs.water.decks.length) return costs;
  return { ...costs, water: { faces: costs.water.faces, decks } };
}
function buildLattice(site, given, stream) {
  const costs = framedCosts(site.frameRing, given);
  const { spacingCm, jitterCm } = latticeSpacing(site);
  const rng = stream ?? site.stream(CONCERNS.route);
  const hex = hexLattice([site.frameRing], spacingCm, jitterCm, rng);
  const { points, adjacency } = hex;
  const n = points.length;
  const sampler = terrainSampler(site.terrain, site.tables.table("terrain").num("settings", "slopeQueryM") * 100);
  const heights = new Float64Array(n);
  const slope = new Float64Array(n);
  for (let i = 0; i < n; i += 1) {
    heights[i] = sampler.heightAt(points[i]);
    slope[i] = sampler.slopeAt(points[i]);
  }
  const land = landOf(site);
  const onLand = (cost, i, j) => land === null ? cost : cost * land.factor(points[i], points[j]);
  const rings = { water: costs.water.faces.map((f2) => rowsOf(f2, spacingCm)), reserved: costs.reservations.map((r) => rowsOf(r.ring, spacingCm)) };
  const interior = new Uint8Array(n);
  const rim = new Uint8Array(n);
  const offsets = new Int32Array(n + 1);
  const targets = [];
  const weights = [];
  const lengths = [];
  const slot = new Int32Array(6 * n).fill(-1);
  const passable = new Uint8Array(n);
  let minCostPerCm = Infinity;
  for (let i = 0; i < n; i += 1) {
    let degree = 0;
    offsets[i] = targets.length;
    for (let d = 0; d < 6; d += 1) {
      const j = adjacency[6 * i + d];
      if (j === -1) continue;
      degree += 1;
      const a = points[i];
      const b = points[j];
      const w = onLand(edgeCost(costs, a, b, heights[i], heights[j], spacingCm, rings), i, j);
      const len = Math.sqrt((b.x - a.x) * (b.x - a.x) + (b.y - a.y) * (b.y - a.y));
      slot[6 * i + d] = targets.length;
      targets.push(j);
      weights.push(w);
      lengths.push(len);
      if (w < Infinity) {
        passable[i] = 1;
        const per = quot(w, len, "length", "cost per cm");
        if (per < minCostPerCm) minCostPerCm = per;
      }
    }
    if (degree === 6) interior[i] = 1;
    else rim[i] = 1;
  }
  offsets[n] = targets.length;
  const xy = new Float64Array(2 * n);
  for (let i = 0; i < n; i += 1) {
    xy[2 * i] = points[i].x;
    xy[2 * i + 1] = points[i].y;
  }
  const graph = { n, offsets, targets: Int32Array.from(targets), weights: Float64Array.from(weights), xy };
  const [fx0, fy0, fx1, fy1] = boxOf(site.frameRing);
  let rimInsetCm = 0;
  for (let i = 0; i < n; i += 1) {
    if (rim[i] !== 1) continue;
    const p = points[i];
    const inset = Math.min(p.x - fx0, fx1 - p.x, p.y - fy0, fy1 - p.y);
    if (inset > rimInsetCm) rimInsetCm = inset;
  }
  const cell = spacingCm;
  const cols = Math.max(1, Math.ceil(quot(fx1 - fx0, cell, "length", "grid")) + 1);
  const buckets = /* @__PURE__ */ new Map();
  const keyOf = (x, y2) => Math.floor(quot(y2 - fy0, cell, "length", "grid")) * cols + Math.floor(quot(x - fx0, cell, "length", "grid"));
  for (let i = 0; i < n; i += 1) {
    const k = keyOf(points[i].x, points[i].y);
    const b = buckets.get(k);
    if (b === void 0) buckets.set(k, [i]);
    else b.push(i);
  }
  const near = (p) => {
    const out = [];
    const cx = Math.floor(quot(p.x - fx0, cell, "length", "grid"));
    const cy = Math.floor(quot(p.y - fy0, cell, "length", "grid"));
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        const b = buckets.get((cy + dy) * cols + (cx + dx));
        if (b !== void 0) for (const i of b) out.push(i);
      }
    }
    return out;
  };
  const water = new Uint8Array(n);
  for (let w = 0; w < costs.water.faces.length; w += 1) {
    const box = rings.water[w].box;
    for (let i = 0; i < n; i += 1) {
      const p = points[i];
      if (p.x < box[0] || p.x > box[2] || p.y < box[1] || p.y > box[3]) continue;
      if (insideRing(costs.water.faces[w], p, true)) water[i] = 1;
    }
  }
  const reservedNodes = [];
  for (let i = 0; i < n; i += 1) {
    for (const r of costs.reservations) {
      if (insideRing(r.ring, points[i])) {
        reservedNodes.push(i);
        break;
      }
    }
  }
  const attachNodes = costs.reservations.map((r) => attachNodesOf(points, passable, r, near));
  const bare = { ...costs, reservations: [], water: { faces: [], decks: [] } };
  const long = longSteps(
    points,
    adjacency,
    slot,
    weights,
    (u, z) => onLand(edgeCost(bare, points[u], points[z], heights[u], heights[z], spacingCm), u, z),
    (u, v) => costs.water.decks.length > 0 && alongDeck(costs, points[u], points[v], spacingCm) && rings.water.some((r) => boxMeets(r.box, points[u], points[v]) && segmentMeetsRows(r, points[u], points[v]))
  );
  return {
    spacingCm,
    jitterCm,
    points,
    adjacency,
    interior,
    rim,
    water,
    slope,
    cellAreaCm2: spacingCm * spacingCm * HALF_SQRT3,
    graph,
    slot,
    length: Float64Array.from(lengths),
    minCostPerCm: minCostPerCm < Infinity ? minCostPerCm : 0,
    long,
    rimInsetCm,
    frame: { minX: fx0, minY: fy0, maxX: fx1, maxY: fy1 },
    reservedNodes,
    attachNodes,
    costs
  };
}
var FACE_ROWS = /* @__PURE__ */ new WeakMap();
function meetsWater(lattice, a, b) {
  return lattice.costs.water.faces.some((face) => meetsFace(lattice, face, a, b));
}
function meetsFace(lattice, face, a, b) {
  let r = FACE_ROWS.get(face);
  if (r === void 0) {
    r = rowsOf(face, lattice.spacingCm);
    FACE_ROWS.set(face, r);
  }
  return boxMeets(r.box, a, b) && segmentMeetsRows(r, a, b);
}
function inWater(lattice, p) {
  for (const face of lattice.costs.water.faces) {
    const box = boxOf(face);
    if (p.x >= box[0] && p.x <= box[2] && p.y >= box[1] && p.y <= box[3] && insideRing(face, p, true)) return true;
  }
  return false;
}
function nearShore(lattice, p, cm) {
  const c2 = cm * cm;
  for (const face of lattice.costs.water.faces) {
    const box = boxOf(face);
    if (p.x < box[0] - cm || p.x > box[2] + cm || p.y < box[1] - cm || p.y > box[3] + cm) continue;
    for (let i = 0; i < face.length; i += 1) if (distToSegment2(p, face[i], face[i + 1 === face.length ? 0 : i + 1]) <= c2) return true;
  }
  return false;
}

// ../../../maps-architecture/plat/packages/layout/src/siting/field.ts
function fieldSources(lattice) {
  const seen = new Uint8Array(lattice.points.length);
  const out = [];
  const add = (i) => {
    if (seen[i] === 1) return;
    seen[i] = 1;
    out.push(i);
  };
  for (const i of lattice.reservedNodes) add(i);
  for (const list of lattice.attachNodes) for (const i of list) add(i);
  out.sort((a, b) => a - b);
  return out;
}
function roadSet(lattice, routes) {
  const road = new Uint8Array(lattice.graph.targets.length);
  const mark = (u, v) => {
    for (let d = 0; d < 6; d += 1) {
      if (lattice.adjacency[6 * u + d] === v) {
        const e = lattice.slot[6 * u + d];
        if (e !== -1) road[e] = 1;
        return;
      }
    }
    throw new RangeError(`roadSet: nodes ${String(u)} and ${String(v)} are not lattice neighbours`);
  };
  for (const r of routes) {
    for (let k = 1; k < r.nodes.length; k += 1) {
      mark(r.nodes[k - 1], r.nodes[k]);
      mark(r.nodes[k], r.nodes[k - 1]);
    }
  }
  return road;
}
function fieldT(lattice, routes, a, opts = {}) {
  if (!(a >= 1 && a < Infinity)) throw new RangeError(`fieldT: the anisotropy ratio a is \u2265 1 and finite, got ${String(a)}`);
  const g = lattice.graph;
  const road = roadSet(lattice, routes);
  const roadFactor = quot(1, a, "count", "road multiplier");
  const weights = new Float64Array(g.weights.length);
  const pull = opts.pull;
  if (pull !== void 0 && !(pull.weight >= 0 && pull.weight < 1)) throw new RangeError(`fieldT: the water-pull weight lies in [0, 1), got ${String(pull.weight)}`);
  for (let u = 0; u < g.n; u += 1) {
    for (let e = g.offsets[u]; e < g.offsets[u + 1]; e += 1) {
      let w = g.weights[e];
      if (road[e] === 1) w *= roadFactor;
      if (pull !== void 0) {
        const p = lattice.points[u];
        const q2 = lattice.points[g.targets[e]];
        w *= 1 - pull.weight * pull.q({ x: (p.x + q2.x) * 0.5, y: (p.y + q2.y) * 0.5 });
      }
      weights[e] = w;
    }
  }
  const tree = dijkstraTree({ n: g.n, offsets: g.offsets, targets: g.targets, weights }, fieldSources(lattice));
  return { lattice, T: tree.dist, road, a };
}
function stageThreshold(field, areaCm2) {
  const { lattice, T } = field;
  const cell = lattice.cellAreaCm2;
  const costs = new Float64Array(T.length);
  let m = 0;
  for (let i = 0; i < T.length; i += 1) if (lattice.interior[i] === 1 && lattice.water[i] === 0 && T[i] < Infinity) costs[m++] = T[i];
  const land = costs.subarray(0, m).sort((a, b) => a - b);
  const want = Math.max(1, Math.round(quot(areaCm2, cell, "area", "threshold")));
  if (m === 0) return { t: 0, landCm2: 0, askedCm2: areaCm2, capped: true, shortfallCm2: areaCm2 };
  if (want > m) {
    const landCm2 = m * cell;
    return { t: land[m - 1], landCm2, askedCm2: areaCm2, capped: true, shortfallCm2: areaCm2 - landCm2 };
  }
  const t = land[want - 1];
  let count = want;
  while (count < m && land[count] <= t) count += 1;
  return { t, landCm2: count * cell, askedCm2: areaCm2, capped: false, shortfallCm2: 0 };
}

// ../../../maps-architecture/plat/packages/layout/src/siting/rounded.ts
var CROSS_MIN = 0.1;
var EXACT2 = 9007199254740992;
function isLand(lattice, i) {
  return lattice.interior[i] === 1 && lattice.water[i] === 0;
}
function isClosed(lattice, i) {
  return lattice.room !== void 0 && lattice.room[i] <= 0;
}
function landShare(field, chosen, reachCm, overWater = false) {
  const { points, interior, water, spacingCm } = field.lattice;
  const n = points.length;
  const reach2 = reachCm * reachCm;
  if (!(Number.isInteger(reachCm) && reachCm >= 1 && reach2 * n < EXACT2)) {
    throw new RangeError(`landShare: the reach is a whole number of centimetres, at least 1, whose square times the nodes stays below 2^53, got ${String(reachCm)}`);
  }
  const cell = Math.max(reachCm, spacingCm);
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const p of points) {
    x0 = Math.min(x0, p.x);
    y0 = Math.min(y0, p.y);
    x1 = Math.max(x1, p.x);
    y1 = Math.max(y1, p.y);
  }
  const along = (d) => Math.floor(quot(d, cell, "length", "share cell")) + 1;
  const cols = n === 0 ? 0 : along(x1 - x0) + 2;
  const cells = Array.from({ length: n === 0 ? 0 : cols * (along(y1 - y0) + 2) }, () => []);
  const mine = new Int32Array(cells.length);
  const at = new Int32Array(n);
  const ours = (i) => chosen[i] === 1 && water[i] === 0;
  const isGround = (i) => interior[i] === 1 && (water[i] === 0 || overWater && !isClosed(field.lattice, i));
  for (let i = 0; i < n; i += 1) {
    at[i] = along(points[i].y - y0) * cols + along(points[i].x - x0);
    if (!isGround(i)) continue;
    cells[at[i]].push(i);
    if (ours(i)) mine[at[i]] += 1;
  }
  const out = new Float64Array(n).fill(-1);
  for (let i = 0; i < n; i += 1) {
    const near = [];
    let ground = 0;
    let held2 = 0;
    for (let row = -cols; row <= cols; row += cols) {
      for (let c = at[i] + row - 1; c <= at[i] + row + 1; c += 1) {
        if (cells[c].length === 0) continue;
        near.push(c);
        ground += cells[c].length;
        held2 += mine[c];
      }
    }
    if ((held2 === 0 || held2 === ground) && isGround(i)) {
      out[i] = held2 === 0 ? 0 : 1;
      continue;
    }
    const p = points[i];
    let sum = 0;
    let all = 0;
    for (const c of near) {
      for (const j of cells[c]) {
        const dx = points[j].x - p.x;
        const dy = points[j].y - p.y;
        const w = reach2 - dx * dx - dy * dy;
        if (w <= 0) continue;
        all += w;
        if (ours(j)) sum += w;
      }
    }
    if (all > 0) out[i] = quot(sum, all, "area", "land share");
  }
  return out;
}
function spannedWater(field, chosen, reachCm) {
  const { lattice } = field;
  const { points, adjacency, interior, water } = lattice;
  const out = new Uint8Array(points.length);
  const wet2 = (i) => i !== -1 && interior[i] === 1 && water[i] === 1 && !isClosed(lattice, i);
  const bank = (i) => i !== -1 && isLand(lattice, i) && chosen[i] === 1;
  for (let d = 0; d < 3; d += 1) {
    for (let i = 0; i < out.length; i += 1) {
      const p = wet2(i) ? adjacency[6 * i + d + 3] : -1;
      if (!bank(p)) continue;
      let q2 = i;
      while (wet2(q2)) q2 = adjacency[6 * q2 + d];
      if (!bank(q2)) continue;
      const dx = points[q2].x - points[p].x;
      const dy = points[q2].y - points[p].y;
      if (dx * dx + dy * dy > 4 * reachCm * reachCm) continue;
      for (let w = i; w !== q2; w = adjacency[6 * w + d]) out[w] = 1;
    }
  }
  return out;
}
function widest(adjacency, sources, value) {
  const out = new Float64Array(value.length).fill(-Infinity);
  const heap = new BinaryHeap();
  for (const s of sources) {
    if (value[s] > out[s]) {
      out[s] = value[s];
      heap.push(s, -out[s]);
    }
  }
  while (heap.size > 0) {
    const u = heap.pop();
    for (let d = 0; d < 6; d += 1) {
      const v = adjacency[6 * u + d];
      if (v === -1 || out[v] > -Infinity || value[v] === -Infinity) continue;
      out[v] = Math.min(out[u], value[v]);
      heap.push(v, -out[v]);
    }
  }
  return out;
}
function roundSelection(field, chosen, opts) {
  const { lattice } = field;
  const { interior, water } = lattice;
  const { reachCm, keep } = opts;
  const n = interior.length;
  const land = landShare(field, chosen, reachCm);
  const wet2 = water.includes(1);
  const open = wet2 ? landShare(field, chosen, reachCm, true) : land;
  const spanned = wet2 ? spannedWater(field, chosen, reachCm) : new Uint8Array(n);
  for (; ; ) {
    const share = land.map((v, i) => {
      if (interior[i] !== 1) return NaN;
      if (isClosed(lattice, i)) return Math.max(0, v);
      if (keep?.[i] === 1) return 1;
      return Math.max(0, water[i] === 1 && spanned[i] === 0 ? Math.min(v, open[i]) : v);
    });
    const rounded = cutAt(lattice, share, opts);
    if (!wet2) return rounded;
    let again = false;
    const now = spannedWater(field, rounded.selected, reachCm);
    for (let i = 0; i < n; i += 1) {
      if (now[i] === 0 || spanned[i] === 1) continue;
      spanned[i] = 1;
      if (rounded.selected[i] === 0) again = true;
    }
    if (!again) return rounded;
  }
}
function cutAt(lattice, share, opts) {
  const { interior, rim, adjacency } = lattice;
  const n = interior.length;
  const rims = [];
  for (let i = 0; i < n; i += 1) if (rim[i] === 1) rims.push(i);
  const joins = widest(adjacency, opts.seeds, share.map((s, i) => s > 0 && !isClosed(lattice, i) ? s : -Infinity));
  const inside = widest(adjacency, rims, joins.map((j) => j > 0 ? -j : 0)).map((v) => -v);
  const steps = inside.filter((v, i) => v > 0 && isLand(lattice, i)).sort((a, b) => b - a);
  let level = 0;
  let miss = Infinity;
  for (let land = 1; land <= steps.length; land += 1) {
    const next = land < steps.length ? steps[land] : 0;
    if (next === steps[land - 1]) continue;
    if (Math.abs(land - opts.wantNodes) > miss) break;
    miss = Math.abs(land - opts.wantNodes);
    const mid = (steps[land - 1] + next) * 0.5;
    level = mid < steps[land - 1] ? mid : next;
  }
  const selected = new Uint8Array(n);
  let filled2 = 0;
  for (let i = 0; i < n; i += 1) {
    if (!(inside[i] > level)) continue;
    selected[i] = 1;
    if (!(joins[i] > level)) filled2 += 1;
  }
  return { selected, share, level, rimAt: opts.first ? CROSS_MIN : 0.5, filled: filled2, ...lattice.room === void 0 ? {} : { room: lattice.room } };
}
function partOf(a, b) {
  return quot(a * EXACT2 * EXACT2, (a + b) * EXACT2 * EXACT2, "count", "share crossing");
}
function crossingAt(rounded, u, v) {
  const { share, level, rimAt, room } = rounded;
  const above = share[u] - level;
  const below = level - share[v];
  const held2 = (f2) => Math.min(1 - CROSS_MIN, Math.max(CROSS_MIN, f2));
  if (room !== void 0 && room[v] <= 0) {
    const byShare = Number.isNaN(share[v]) ? rimAt : !(above > 0) ? 0.5 : below > 0 ? partOf(above, below) : 1;
    const byRoom = room[u] === Infinity ? 1 : room[u] > 0 ? partOf(room[u], -room[v]) : 0.5;
    return held2(Math.min(byShare, byRoom));
  }
  if (Number.isNaN(share[v])) return rimAt;
  if (!(above > 0 && below >= 0)) return 0.5;
  return held2(partOf(above, below));
}

// ../../../maps-architecture/plat/packages/layout/src/siting/levelset.ts
var OUTLINE_CHAIKIN_PASSES = 2;
var CLEAR_CM = LATTICE.attractCm;
function segmentGap2(a, b, c, d) {
  if (segmentsMeet2(a, b, c, d)) return 0;
  return Math.min(distToSegment2(a, c, d), distToSegment2(b, c, d), distToSegment2(c, a, b), distToSegment2(d, a, b));
}
function within(poly, ring, cm) {
  for (const p of poly) if (insideRing(ring, p, true)) return true;
  for (const q2 of ring) if (insideRing(poly, q2, true)) return true;
  const c2 = cm * cm;
  for (let i = 0; i < poly.length; i += 1) {
    const a = poly[i];
    const b = poly[i + 1 === poly.length ? 0 : i + 1];
    for (let j = 0; j < ring.length; j += 1) if (segmentGap2(a, b, ring[j], ring[j + 1 === ring.length ? 0 : j + 1]) < c2) return true;
  }
  return false;
}
function keepsClear(outline, clear) {
  const c2 = CLEAR_CM * CLEAR_CM;
  for (const ring of clear) {
    for (const q2 of ring) if (!insideRing(outline, q2)) return false;
    for (let i = 0; i < outline.length; i += 1) {
      const a = outline[i];
      const b = outline[i + 1 === outline.length ? 0 : i + 1];
      for (let j = 0; j < ring.length; j += 1) if (segmentGap2(a, b, ring[j], ring[j + 1 === ring.length ? 0 : j + 1]) < c2) return false;
    }
  }
  return true;
}
function clearNodes(field, selected, clear) {
  const { points, adjacency, interior } = field.lattice;
  const reach = CLEAR_CM + 1;
  for (const ring of clear) {
    if (ring.length === 0) continue;
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    for (const q2 of ring) {
      x0 = Math.min(x0, q2.x);
      y0 = Math.min(y0, q2.y);
      x1 = Math.max(x1, q2.x);
      y1 = Math.max(y1, q2.y);
    }
    const tri = (p, q2, r) => {
      const a = points[p];
      const b = points[q2];
      const c = points[r];
      if (Math.max(a.x, b.x, c.x) < x0 - reach || Math.min(a.x, b.x, c.x) > x1 + reach || Math.max(a.y, b.y, c.y) < y0 - reach || Math.min(a.y, b.y, c.y) > y1 + reach) return;
      if (!within([a, b, c], ring, reach)) return;
      for (const v of [p, q2, r]) if (interior[v] === 1) selected[v] = 1;
    };
    for (let i = 0; i < points.length; i += 1) {
      const e = adjacency[6 * i];
      const ne = adjacency[6 * i + 1];
      const nw = adjacency[6 * i + 2];
      if (e !== -1 && ne !== -1) tri(i, e, ne);
      if (ne !== -1 && nw !== -1) tri(i, ne, nw);
    }
  }
}
function choose(field, t, keepClear) {
  const { lattice, T } = field;
  const n = T.length;
  const selected = new Uint8Array(n);
  for (let i = 0; i < n; i += 1) if (lattice.interior[i] === 1 && lattice.water[i] === 0 && T[i] <= t) selected[i] = 1;
  spreadOverWater(field, t, selected);
  if (keepClear.length > 0) clearNodes(field, selected, keepClear);
  if (lattice.room !== void 0) {
    for (let i = 0; i < n; i += 1) if (isClosed(lattice, i)) selected[i] = 0;
  }
  return { selected, pockets: fillPockets(field, selected) };
}
function fillPockets(field, selected) {
  const { lattice } = field;
  const n = selected.length;
  const outside = new Uint8Array(n);
  const stack = [];
  for (let i = 0; i < n; i += 1) {
    if (lattice.rim[i] === 1 && selected[i] === 0) {
      outside[i] = 1;
      stack.push(i);
    }
  }
  while (stack.length > 0) {
    const u = stack.pop();
    for (let d = 0; d < 6; d += 1) {
      const v = lattice.adjacency[6 * u + d];
      if (v === -1 || outside[v] === 1 || selected[v] === 1) continue;
      outside[v] = 1;
      stack.push(v);
    }
  }
  const pockets = [];
  for (let i = 0; i < n; i += 1) {
    if (selected[i] === 0 && outside[i] === 0) {
      selected[i] = 1;
      pockets.push(i);
    }
  }
  return pockets;
}
function spanWater(field, selected, pockets, reachCm, clear) {
  const { water } = field.lattice;
  const share = landShare(field, selected, reachCm);
  const spanned = spannedWater(field, selected, reachCm);
  for (let i = 0; i < selected.length; i += 1) {
    if (water[i] === 1 && field.T[i] !== 0 && !(spanned[i] === 1 && share[i] >= 0.5)) selected[i] = 0;
  }
  if (clear.length > 0) clearNodes(field, selected, clear);
  const first = pockets.filter((i) => selected[i] === 1);
  return [...first, ...fillPockets(field, selected)];
}
function spreadOverWater(field, t, selected) {
  const { lattice, T } = field;
  const { points, adjacency, water, interior } = lattice;
  const n = T.length;
  const reach = new Float64Array(n).fill(Infinity);
  const heap = new BinaryHeap();
  const len = (i, j) => Math.sqrt((points[j].x - points[i].x) * (points[j].x - points[i].x) + (points[j].y - points[i].y) * (points[j].y - points[i].y));
  const wet2 = (w) => w !== -1 && water[w] === 1 && interior[w] === 1 && !isClosed(lattice, w);
  for (let i = 0; i < n; i += 1) {
    if (selected[i] !== 1) continue;
    for (let d = 0; d < 6; d += 1) {
      const w = adjacency[6 * i + d];
      if (!wet2(w)) continue;
      const r = T[i] + len(i, w);
      if (r < reach[w]) {
        reach[w] = r;
        heap.push(w, r);
      }
    }
  }
  while (heap.size > 0) {
    const u = heap.pop();
    const ru = reach[u];
    if (ru > t || selected[u] === 1) continue;
    selected[u] = 1;
    for (let d = 0; d < 6; d += 1) {
      const w = adjacency[6 * u + d];
      if (!wet2(w) || selected[w] === 1) continue;
      const r = ru + len(u, w);
      if (r < reach[w]) {
        reach[w] = r;
        heap.push(w, r);
      }
    }
  }
}
function crossingPoint(points, u, v, rounded) {
  const f2 = rounded === void 0 ? 0.5 : crossingAt(rounded, u, v);
  const a = points[u];
  const b = points[v];
  return latticeAt(a.x + f2 * (b.x - a.x), a.y + f2 * (b.y - a.y));
}
function marchingRings(field, selected, rounded) {
  const { lattice } = field;
  const { points, adjacency } = lattice;
  const n = points.length;
  const keyOf = (u, v) => u < v ? u * n + v : v * n + u;
  const next = /* @__PURE__ */ new Map();
  const ends = /* @__PURE__ */ new Map();
  const seg = (fromU, fromV, toU, toV) => {
    const a = keyOf(fromU, fromV);
    const b = keyOf(toU, toV);
    next.set(a, b);
    if (!ends.has(a)) ends.set(a, selected[fromU] === 1 ? [fromU, fromV] : [fromV, fromU]);
    if (!ends.has(b)) ends.set(b, selected[toU] === 1 ? [toU, toV] : [toV, toU]);
  };
  const tri = (p, q2, r) => {
    const sp = selected[p];
    const sq = selected[q2];
    const sr = selected[r];
    if (sp === sq && sq === sr) return;
    let X = p;
    let Y = q2;
    let Z = r;
    if (sq !== sp && sq !== sr) {
      X = q2;
      Y = r;
      Z = p;
    } else if (sr !== sp && sr !== sq) {
      X = r;
      Y = p;
      Z = q2;
    }
    if (selected[X] === 1) seg(X, Y, Z, X);
    else seg(Z, X, X, Y);
  };
  for (let i = 0; i < n; i += 1) {
    const e = adjacency[6 * i];
    const ne = adjacency[6 * i + 1];
    const nw = adjacency[6 * i + 2];
    if (e !== -1 && ne !== -1) tri(i, e, ne);
    if (ne !== -1 && nw !== -1) tri(i, ne, nw);
  }
  const starts = [...next.keys()].sort((a, b) => a - b);
  const used = /* @__PURE__ */ new Set();
  const rings = [];
  for (const s of starts) {
    if (used.has(s)) continue;
    const ring = [];
    const edges = [];
    let k = s;
    while (!used.has(k)) {
      used.add(k);
      const [u, v] = ends.get(k);
      edges.push([u, v]);
      ring.push(crossingPoint(points, u, v, rounded));
      const nk = next.get(k);
      if (nk === void 0) throw new RangeError("marchingRings: an open contour (a selected node on the rim)");
      k = nk;
    }
    if (k !== s) throw new RangeError("marchingRings: a contour that does not close on its start");
    rings.push({ ring, edges });
  }
  return rings;
}
function guards(contourEdges) {
  const inside = /* @__PURE__ */ new Set();
  const outside = /* @__PURE__ */ new Set();
  for (const [u, v] of contourEdges) {
    inside.add(u);
    outside.add(v);
  }
  return { inside, outside };
}
function keepsSides(ring, points, g, clear = []) {
  if (!ringIsSimple(ring)) return false;
  if (clear.length > 0 && !keepsClear(ring, clear)) return false;
  for (const i of g.inside) if (!insideRing(ring, points[i])) return false;
  for (const i of g.outside) if (insideRing(ring, points[i], true)) return false;
  return true;
}
function smoothOutline(ring, pins, points, g, clear = []) {
  for (let k = OUTLINE_CHAIKIN_PASSES; k >= 1; k -= 1) {
    const smooth = chaikinPinned(ring, pins, k);
    if (keepsSides(smooth, points, g, clear)) return { outline: smooth, passes: k };
  }
  return { outline: [...ring], passes: 0 };
}
function chaikinPinned(ring, pinned, passes) {
  const n = ring.length;
  if (pinned.length === 0) return dedupe(chaikin(ring, { closed: true, iterations: passes }).map((p) => latticeAt(p.x, p.y)));
  const pins = [...pinned].sort((a, b) => a - b);
  const out = [];
  for (let k = 0; k < pins.length; k += 1) {
    const from = pins[k];
    const to = k + 1 < pins.length ? pins[k + 1] : pins[0] + n;
    const run3 = [];
    for (let i = from; i <= to; i += 1) run3.push(ring[i % n]);
    const smooth = chaikin(run3, { closed: false, iterations: passes });
    out.push(ring[from]);
    for (let i = 1; i < smooth.length - 1; i += 1) out.push(latticeAt(smooth[i].x, smooth[i].y));
  }
  return dedupe(out);
}
function dedupe(ring) {
  const out = [];
  for (const p of ring) {
    const q2 = out.length > 0 ? out[out.length - 1] : null;
    if (q2 === null || q2.x !== p.x || q2.y !== p.y) out.push(p);
  }
  while (out.length > 1 && out[0].x === out[out.length - 1].x && out[0].y === out[out.length - 1].y) out.pop();
  return out;
}
function pinIndices(ring, pins) {
  const out = [];
  for (const p of pins) {
    const i = ring.findIndex((q2) => q2.x === p.x && q2.y === p.y);
    if (i === -1) throw new RangeError(`levelSet: the pin (${String(p.x)}, ${String(p.y)}) is not a contour vertex`);
    if (!out.includes(i)) out.push(i);
  }
  return out;
}
var LAST = /* @__PURE__ */ new WeakMap();
function sameRound(a, b) {
  if (a === void 0 || b === void 0) return a === b;
  return a.reachCm === b.reachCm && a.first === b.first && (a.keep ?? null) === (b.keep ?? null);
}
function roundChosen(field, t, chosen, clear, round) {
  const { lattice, T } = field;
  const keep = round.keep?.slice() ?? new Uint8Array(chosen.length);
  if (clear.length > 0) clearNodes(field, keep, clear);
  let wantNodes = 0;
  for (let i = 0; i < T.length; i += 1) if (lattice.interior[i] === 1 && lattice.water[i] === 0 && T[i] <= t) wantNodes += 1;
  return roundSelection(field, chosen, { reachCm: round.reachCm, seeds: fieldSources(lattice), keep, wantNodes, first: round.first });
}
function selectionOf(field, t, opts) {
  const clear = opts.keepClear ?? [];
  const round = opts.round;
  const span = round === void 0 ? opts.spanReachCm : void 0;
  const had = LAST.get(field);
  if (had !== void 0 && had.t === t && had.span === span && sameRound(had.round, round) && had.clear.length === clear.length && had.clear.every((r, i) => r === clear[i])) return had;
  const { lattice } = field;
  const chosen = choose(field, t, clear);
  let selected = chosen.selected;
  let filled2 = chosen.pockets.length;
  let rounded;
  if (round !== void 0) {
    const r = roundChosen(field, t, selected, clear, round);
    selected = r.selected;
    filled2 = r.filled;
    rounded = { share: r.share, level: r.level, rimAt: r.rimAt, ...r.room === void 0 ? {} : { room: r.room } };
  } else if (span !== void 0) filled2 = spanWater(field, selected, chosen.pockets, span, clear).length;
  let count = 0;
  for (let i = 0; i < selected.length; i += 1) if (lattice.water[i] === 0) count += selected[i];
  const rings = marchingRings(field, selected, rounded);
  let best = null;
  let bestA = -Infinity;
  for (const r of rings) {
    const a = area2Of(r.ring);
    if (a > bestA) {
      best = r;
      bestA = a;
    }
  }
  const g = guards(best === null ? [] : best.edges);
  const obstacles = [];
  for (const i of [...g.inside, ...g.outside].sort((a, b) => a - b)) {
    const p = lattice.points[i];
    obstacles.push([p, latticeAt(p.x + 1, p.y), latticeAt(p.x, p.y + 1)]);
  }
  const s = { t, clear: [...clear], round: round === void 0 ? void 0 : { ...round }, span, selected, filled: filled2, landCm2: count * lattice.cellAreaCm2, rounded, rings: rings.length, best, g, obstacles };
  LAST.set(field, s);
  return s;
}
function levelSet(field, t, opts = {}) {
  const { lattice } = field;
  const clear = opts.keepClear ?? [];
  const { selected, filled: filled2, landCm2, rounded, rings, best, g, obstacles } = selectionOf(field, t, opts);
  const line = rounded === void 0 ? {} : { rounded };
  if (best === null) {
    return { field, t, selected, filled: filled2, landCm2, contour: [], contourEdges: [], rings: 0, outline: [], smoothPasses: 0, ...line };
  }
  const contour = best.ring;
  const pins = pinIndices(contour, opts.pins ?? []);
  const closed = [...contour, contour[0]];
  const simple = simplify(closed, lattice.spacingCm, 0, obstacles, pins);
  let simplified = contour;
  if (simple.ok) {
    const s = simple.value;
    simplified = s.length > 1 && s[0].x === s[s.length - 1].x && s[0].y === s[s.length - 1].y ? s.slice(0, -1) : s;
    if (!keepsSides(simplified, lattice.points, g, clear)) simplified = contour;
  }
  const smooth = smoothOutline(simplified, pinIndices(simplified, opts.pins ?? []), lattice.points, g, clear);
  const outline = smooth.outline;
  const passes = smooth.passes;
  return { field, t, selected, filled: filled2, landCm2, contour, contourEdges: best.edges, rings, outline, smoothPasses: passes, ...line };
}
function movedOutline(set, from, to, keepClear = []) {
  const outline = set.outline.map((q2) => q2.x === from.x && q2.y === from.y ? to : q2);
  return keepsSides(outline, set.field.lattice.points, guards(set.contourEdges), keepClear) ? outline : null;
}

// ../../../maps-architecture/plat/packages/layout/src/siting/gates.ts
var PICK_JITTER = 0.05;
var PICK_BEARING_WEIGHT = 0.5;
var PICK_SLOPE_WEIGHT = 1;
var PICK_RANKED = 4;
var GATE_CLEAR_CM = LATTICE.attractCm + 1;
function gateCount(landHa, tables) {
  if (!(landHa >= 0 && landHa < Infinity)) throw new RangeError(`gateCount: the land is a finite area \u2265 0 ha, got ${String(landHa)}`);
  const t = tables.table("walls");
  return Math.round(t.num("gateLaw", "intercept") + t.num("gateLaw", "coefficient") * Math.sqrt(landHa));
}
var DEGREES = 360;
function bearingDraws(stream) {
  const u = new Float64Array(DEGREES);
  for (let d = 0; d < DEGREES; d += 1) u[d] = stream.float01();
  return (bearing) => u[Math.floor(bearing * 0.01)];
}
function pickCandidates(contour, cornerCm = 0) {
  const { lattice } = contour.field;
  const { interior, water, reservedNodes, room } = lattice;
  const inside = new Set(reservedNodes);
  const set = /* @__PURE__ */ new Set();
  for (const [u, v] of contour.contourEdges) if (interior[u] === 1 && water[u] === 0 && !inside.has(u) && !isClosed(lattice, v)) set.add(u);
  const all = [...set].sort((a, b) => a - b);
  const clear = room === void 0 ? all : all.filter((u) => room[u] >= cornerCm);
  return clear.length > 0 ? clear : all;
}
function gatePicks(contour, n, stream, opts = {}) {
  if (!(Number.isInteger(n) && n >= 0)) throw new RangeError(`gatePicks: N is a whole number \u2265 0, got ${String(n)}`);
  const lattice = contour.field.lattice;
  const pts = lattice.points;
  const centre = opts.centre ?? { x: 0, y: 0 };
  const cands = pickCandidates(contour, opts.cornerCm);
  const made = [...opts.made ?? []];
  const bearing = cands.map((i) => bearingCdeg(pts[i].x - centre.x, pts[i].y - centre.y));
  const slope = cands.map((i) => lattice.slope[i]);
  const picks = [];
  const taken = new Set(made);
  for (let k = 0; k < n; k += 1) {
    const req = opts.requestedBearingsCdeg?.[k];
    const draw = bearingDraws(stream);
    const scored = [];
    for (let c = 0; c < cands.length; c += 1) {
      let gap = 1;
      if (made.length > 0) {
        let g = 18e3;
        for (const v of made) g = Math.min(g, angularGap(bearing[c], bearingCdeg(pts[v].x - centre.x, pts[v].y - centre.y)));
        gap = g / 18e3;
      }
      let score = gap + PICK_JITTER * draw(bearing[c]) - PICK_SLOPE_WEIGHT * slope[c];
      if (req !== void 0) score -= PICK_BEARING_WEIGHT * (angularGap(bearing[c], req) / 18e3);
      if (taken.has(cands[c])) score = -Infinity;
      scored.push({ c, score });
    }
    scored.sort((a, b) => b.score - a.score || cands[a.c] - cands[b.c]);
    if (scored.length === 0 || scored[0].score === -Infinity) break;
    const ranked = scored.slice(0, PICK_RANKED).filter((s) => s.score > -Infinity).map((s) => cands[s.c]);
    const node = ranked[0];
    taken.add(node);
    made.push(node);
    const pick = { ordinal: k, node, at: pts[node], ranked, forced: false };
    if (req !== void 0) pick.requestedBearingCdeg = req;
    picks.push(pick);
  }
  return picks;
}
function gatesOnBoundary(routes, t1, set) {
  if (set.t !== t1) throw new RangeError(`gatesOnBoundary: the level set is at t = ${String(set.t)}, not t\u2081 = ${String(t1)}`);
  const pts = set.field.lattice.points;
  return routes.map((r) => {
    for (let k = 1; k < r.nodes.length; k += 1) {
      const u = r.nodes[k - 1];
      const v = r.nodes[k];
      if (set.selected[u] === 1 && set.selected[v] === 0) {
        return {
          ordinal: r.ordinal,
          at: crossingPoint(pts, u, v, set.rounded),
          edge: [u, v],
          routeIndex: k - 1,
          bearingCdeg: r.bearingCdeg
        };
      }
    }
    return null;
  });
}
function clearPoint(lattice, g, keeps) {
  const u = lattice.points[g.edge[0]];
  const v = lattice.points[g.edge[1]];
  const span = (a, b) => Math.sqrt((b.x - a.x) * (b.x - a.x) + (b.y - a.y) * (b.y - a.y));
  const length = span(u, v);
  const inward = span(g.at, u);
  const outward = span(g.at, v);
  for (let s = 1; s < Math.max(inward, outward); s += 1) {
    for (const step of [-s, s]) {
      if (s >= (step < 0 ? inward : outward)) continue;
      const p = latticeAt(g.at.x + quot(step * (v.x - u.x), length, "length", "gate step"), g.at.y + quot(step * (v.y - u.y), length, "length", "gate step"));
      if (!nearShore(lattice, p, GATE_CLEAR_CM) && !inWater(lattice, p) && keeps(p)) return p;
    }
  }
  return null;
}

// ../../../maps-architecture/plat/packages/layout/src/siting/routes.ts
function plazaTree(lattice, reservation = 0) {
  const roots = lattice.attachNodes[reservation];
  if (roots === void 0 || roots.length === 0) throw new RangeError("plazaTree: the plaza has no attach node");
  const t = dijkstraTree(lattice.graph, roots);
  let settled = 0;
  for (let i = 0; i < t.dist.length; i += 1) if (t.dist[i] < Infinity) settled += 1;
  return { lattice, dist: t.dist, prev: t.prev, settled };
}
var RADIUS_ROOM_CM = 5e4;
var RADIUS_DEARER = 2.5;
var WorkLimitReached = class extends Error {
  constructor(count) {
    super("route.nodes reached");
    this.count = count;
  }
  count;
};
function revisits(inward, outward) {
  const seen = new Set(inward);
  for (let k = 1; k < outward.length; k += 1) if (seen.has(outward[k])) return true;
  return false;
}
function toFrame(lattice, x, y2) {
  const f2 = lattice.frame;
  return Math.max(0, Math.min(x - f2.minX, f2.maxX - x, y2 - f2.minY, f2.maxY - y2));
}
function rimAtBearing(lattice, x, y2, bearing) {
  const th = (9e3 - bearing) * (PI3 / 18e3);
  const f2 = lattice.frame;
  const dx = dmath.cos(th);
  const dy = dmath.sin(th);
  let px = x;
  let py = y2;
  while (px > f2.minX && px < f2.maxX && py > f2.minY && py < f2.maxY) {
    px += dx * lattice.spacingCm;
    py += dy * lattice.spacingCm;
  }
  let best = -1;
  let bestD = Infinity;
  for (let i = 0; i < lattice.points.length; i += 1) {
    if (lattice.rim[i] !== 1) continue;
    const p = lattice.points[i];
    const d = (p.x - px) * (p.x - px) + (p.y - py) * (p.y - py);
    if (d < bestD) {
      best = i;
      bestD = d;
    }
  }
  return best;
}
function rimNodes(lattice) {
  const rim = [];
  for (let i = 0; i < lattice.points.length; i += 1) if (lattice.rim[i] === 1) rim.push(i);
  return rim;
}
function outwardHeuristic(lattice, target, limit) {
  const perCm = leastPerCm(lattice);
  const search2 = {
    count: 0,
    h: (v) => {
      search2.count += 1;
      if (search2.count >= limit) throw new WorkLimitReached(search2.count);
      const p = lattice.points[v];
      if (target !== null) return perCm * distance(p, target);
      return perCm * Math.max(0, toFrame(lattice, p.x, p.y) - lattice.rimInsetCm);
    }
  };
  return search2;
}
function marked(lattice, nodes) {
  const out = new Uint8Array(lattice.points.length);
  for (let k = 0; k < nodes.length - 1; k += 1) out[nodes[k]] = 1;
  return out;
}
function wayIn(tree, roots, pick, limit) {
  const { lattice, prev } = tree;
  let charged = 0;
  if (lattice.long !== void 0) {
    const search2 = outwardHeuristic(lattice, lattice.points[pick], limit);
    try {
      const course = leastCourse(lattice, roots, [pick], search2.h);
      if (course !== null) return { nodes: course.nodes, middles: course.middles, charged: search2.count };
    } catch (e) {
      if (!(e instanceof WorkLimitReached)) throw e;
    }
    charged = search2.count;
  }
  const nodes = [];
  for (let v = pick; v !== -1; v = prev[v]) nodes.push(v);
  return { nodes: nodes.reverse(), middles: [], charged };
}
function alongRadius(lattice, inward, first, centre, limit, closed = marked(lattice, inward)) {
  const pick = inward[inward.length - 1];
  const p = lattice.points[pick];
  const room = distance(p, lattice.points[first.nodes[first.nodes.length - 1]]);
  if (room < RADIUS_ROOM_CM) return { way: null, charged: 0 };
  const end = rimAtBearing(lattice, p.x, p.y, bearingCdeg(p.x - centre.x, p.y - centre.y));
  const search2 = outwardHeuristic(lattice, lattice.points[end], limit);
  let out;
  try {
    out = leastCourse(lattice, [pick], [end], search2.h, shutAt(closed));
  } catch (e) {
    if (e instanceof WorkLimitReached) return { way: null, charged: e.count };
    throw e;
  }
  if (out === null || out.cost * room > RADIUS_DEARER * first.cost * distance(p, lattice.points[end])) return { way: null, charged: search2.count };
  return { way: out, charged: search2.count };
}
function gateRoutes(tree, picks, opts = {}) {
  const lattice = tree.lattice;
  const limit = opts.nodeLimit ?? Infinity;
  const roots = lattice.attachNodes[opts.reservation ?? 0];
  const rim = rimNodes(lattice);
  const routes = [];
  const unserved = [];
  let charged = 0;
  for (const pick of picks) {
    if (!(tree.dist[pick.node] < Infinity)) {
      unserved.push({ ordinal: pick.ordinal, code: "unserved", count: 0, limit });
      continue;
    }
    const inside = wayIn(tree, roots, pick.node, limit);
    const inward = inside.nodes;
    const attachIndex2 = roots.indexOf(inward[0]);
    charged += inside.charged;
    const req = pick.requestedBearingCdeg;
    const p0 = lattice.points[pick.node];
    const targets = req === void 0 ? rim : [rimAtBearing(lattice, p0.x, p0.y, req)];
    const search2 = outwardHeuristic(lattice, req === void 0 ? null : lattice.points[targets[0]], limit);
    let out;
    try {
      out = leastCourse(lattice, [pick.node], targets, search2.h);
      if (out !== null && revisits(inward, out.nodes)) out = leastCourse(lattice, [pick.node], targets, search2.h, shutAt(marked(lattice, inward)));
    } catch (e) {
      if (e instanceof WorkLimitReached) {
        charged += e.count;
        unserved.push({ ordinal: pick.ordinal, code: "work_cut", count: e.count, limit });
        continue;
      }
      throw e;
    }
    charged += search2.count;
    if (out === null) {
      unserved.push({ ordinal: pick.ordinal, code: "unserved", count: search2.count, limit });
      continue;
    }
    const radius = req === void 0 ? alongRadius(lattice, inward, out, opts.centre ?? { x: 0, y: 0 }, limit) : { way: null, charged: 0 };
    charged += radius.charged;
    const { nodes: outward, middles } = radius.way ?? out;
    const end = lattice.points[outward[outward.length - 1]];
    const bearing = req ?? bearingCdeg(end.x - p0.x, end.y - p0.y);
    const nodes = inward.concat(outward.slice(1));
    routes.push({
      ordinal: pick.ordinal,
      attach: lattice.costs.reservations[opts.reservation ?? 0].attach[attachIndex2],
      attachIndex: attachIndex2,
      nodes,
      middles: [...inside.middles, ...middles],
      pickAt: inward.length - 1,
      bearingCdeg: bearing,
      cost: costAlong(lattice, nodes),
      charged: inside.charged + search2.count + radius.charged
    });
  }
  return { routes, unserved, charged };
}
function rerouteOutside(lattice, route, gateIndex, selected, gateAt, limit = Infinity) {
  const from = route.nodes[gateIndex + 1];
  const own = route.nodes[route.nodes.length - 1];
  const outside = shutAt(selected);
  const toOwn = outwardHeuristic(lattice, lattice.points[own], limit);
  const toAny = outwardHeuristic(lattice, null, limit);
  let out;
  try {
    out = leastCourse(lattice, [from], [own], toOwn.h, outside);
    if (out === null) out = leastCourse(lattice, [from], rimNodes(lattice), toAny.h, outside);
  } catch (e) {
    if (e instanceof WorkLimitReached) return null;
    throw e;
  }
  if (out === null) return null;
  const charged = toOwn.count + toAny.count;
  const outward = out.nodes;
  const end = lattice.points[outward[outward.length - 1]];
  const nodes = route.nodes.slice(0, gateIndex + 1).concat(outward);
  const kept = new Set(route.nodes.slice(0, gateIndex + 1));
  const middles = [...route.middles.filter((v) => kept.has(v)), ...out.middles];
  return {
    route: { ...route, nodes, middles, pickAt: Math.min(route.pickAt, gateIndex), bearingCdeg: bearingCdeg(end.x - gateAt.x, end.y - gateAt.y), cost: costAlong(lattice, nodes), charged: route.charged + charged },
    charged
  };
}
function resolveOffDecks(lattice, pick, selected, limit = Infinity, shut = [], centre) {
  const g = lattice.graph;
  const weights = Float64Array.from(g.weights);
  for (let u = 0; u < g.n; u += 1) {
    for (let e = g.offsets[u]; e < g.offsets[u + 1]; e += 1) {
      const v = g.targets[e];
      if (selected[u] !== selected[v] && weights[e] < Infinity && meetsWater(lattice, lattice.points[u], lattice.points[v])) weights[e] = Infinity;
      if (shut.some(([a, b]) => a === u && b === v || a === v && b === u)) weights[e] = Infinity;
    }
  }
  const tree = plazaTree({ ...lattice, long: void 0, graph: { ...g, weights } });
  const solved = gateRoutes(tree, [pick], centre === void 0 ? { nodeLimit: limit } : { nodeLimit: limit, centre });
  return { routes: solved.routes, unserved: solved.unserved, charged: tree.settled + solved.charged };
}

// ../../../maps-architecture/plat/packages/layout/src/siting/plaza.ts
var PLAZA_AREA_BAND_HA = Object.freeze({
  TOWN: Object.freeze([0.25, 0.45]),
  CITY: Object.freeze([0.35, 0.6]),
  METROPOLIS: Object.freeze([0.45, 0.8])
});
var PLAZA_VERTICES = Object.freeze([5, 6]);
var ANGLE_JITTER = 3 * PI3 / 180;
var RADIUS_JITTER = 0.05;
function plaza(centre, stream, opts = {}) {
  const band = PLAZA_AREA_BAND_HA[opts.rung ?? "CITY"];
  const n = stream.int(PLAZA_VERTICES[0], PLAZA_VERTICES[1]);
  const areaHa = band[0] + (band[1] - band[0]) * (0.01 + 0.98 * stream.float01());
  let phase;
  if (opts.contourBearingCdeg === void 0) {
    phase = 2 * PI3 * stream.float01();
  } else {
    const th = (9e3 - opts.contourBearingCdeg) * (PI3 / 18e3);
    phase = th - PI3 / 2 - quot(PI3, n, "count", "plaza phase");
  }
  const raw = [];
  for (let k = 0; k < n; k += 1) {
    const a = phase + quot(2 * PI3 * k, n, "count", "plaza angle") + ANGLE_JITTER * (2 * stream.float01() - 1);
    const r = 1 + RADIUS_JITTER * (2 * stream.float01() - 1);
    raw.push({ x: r * dmath.cos(a), y: r * dmath.sin(a) });
  }
  const unit = Math.abs(area2Of(raw)) * 0.5;
  const scale = Math.sqrt(quot(areaHa * HA_CM2, unit, "count", "plaza scale"));
  const ring = raw.map((p) => latticeAt(centre.x + p.x * scale, centre.y + p.y * scale));
  return { ring, areaCm2: Math.abs(area2Of(ring)) * 0.5, compactness: compactnessOf(ring), vertices: n };
}

// ../../../maps-architecture/plat/packages/layout/src/enceinte/plane.ts
var TOUCH_CM = LATTICE.attractCm;
function d2(a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return dx * dx + dy * dy;
}
function footOn(p, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const l2 = dx * dx + dy * dy;
  let t = l2 < 1 ? 0 : quot((p.x - a.x) * dx + (p.y - a.y) * dy, l2, "area", "segment foot");
  if (t < 0) t = 0;
  if (t > 1) t = 1;
  const at = { x: a.x + t * dx, y: a.y + t * dy };
  return { at, t, d2: d2(p, at) };
}
function segD2(a, b, c, d) {
  if (segmentsMeet2(a, b, c, d)) return 0;
  return Math.min(footOn(a, c, d).d2, footOn(b, c, d).d2, footOn(c, a, b).d2, footOn(d, a, b).d2);
}

// ../../../maps-architecture/plat/packages/layout/src/backbone/commit.ts
var GROUND_PART0 = Object.freeze({ layer: "ground", part: 0 });
var S4_COUNTERS = Object.freeze(["insert.points", "insert.attractQueries", "insert.placementCandidates", "insert.crossings", "tx.facesWalked"]);
function ringSegs(ring) {
  const out = [];
  for (let i = 0; i < ring.length; i += 1) {
    const a = ring[i];
    const b = ring[i + 1 === ring.length ? 0 : i + 1];
    out.push([a.x, a.y, b.x, b.y]);
  }
  return out;
}
function meetsOff(a, b, s, ends) {
  const c = { x: s[0], y: s[1] };
  const d = { x: s[2], y: s[3] };
  if (!segmentsMeet2(a, b, c, d)) return false;
  for (const e of ends) {
    const isA = a.x === e.x && a.y === e.y;
    const isB = b.x === e.x && b.y === e.y;
    if (!isA && !isB) continue;
    if (distToSegment(e, c, d) >= 1) continue;
    const other = isA ? b : a;
    if (distToSegment(other, c, d) >= 1) return false;
  }
  return true;
}
function waterSides(rings) {
  return rings.flatMap((r) => ringSegs(r));
}
function meetsWaterOff(a, b, sides, ends) {
  const x0 = Math.min(a.x, b.x);
  const x1 = Math.max(a.x, b.x);
  const y0 = Math.min(a.y, b.y);
  const y1 = Math.max(a.y, b.y);
  for (const s of sides) {
    if (Math.max(s[0], s[2]) < x0 || Math.min(s[0], s[2]) > x1 || Math.max(s[1], s[3]) < y0 || Math.min(s[1], s[3]) > y1) continue;
    if (meetsOff(a, b, s, ends)) return true;
  }
  return false;
}

// ../../../maps-architecture/plat/packages/layout/src/backbone/route.ts
function wet(lattice, a, b) {
  for (const f2 of lattice.costs.water.faces) if (segmentMeetsRing(f2, a, b)) return true;
  return false;
}
function routeGraph(lattice, heights) {
  const g = lattice.graph;
  const grade = new Float64Array(g.targets.length);
  const deckOf = new Int32Array(g.targets.length).fill(-1);
  const decks = lattice.costs.water.decks;
  const pts = lattice.points;
  for (let u = 0; u < g.n; u += 1) {
    for (let e = g.offsets[u]; e < g.offsets[u + 1]; e += 1) {
      const v = g.targets[e];
      const len = lattice.length[e];
      if (heights !== void 0 && len > 0) grade[e] = quot(Math.abs(heights[v] - heights[u]), len, "length", "edge grade");
    }
  }
  if (decks.length > 0) {
    const s = lattice.spacingCm;
    decks.forEach((d, di) => {
      const x0 = Math.min(d.a.x, d.b.x) - s;
      const x1 = Math.max(d.a.x, d.b.x) + s;
      const y0 = Math.min(d.a.y, d.b.y) - s;
      const y1 = Math.max(d.a.y, d.b.y) + s;
      for (let u = 0; u < g.n; u += 1) {
        const p = pts[u];
        if (p.x < x0 || p.x > x1 || p.y < y0 || p.y > y1) continue;
        if (distToSegment(p, d.a, d.b) > s) continue;
        for (let e = g.offsets[u]; e < g.offsets[u + 1]; e += 1) {
          if (deckOf[e] !== -1 || !(g.weights[e] < Infinity)) continue;
          const q2 = pts[g.targets[e]];
          if (distToSegment(q2, d.a, d.b) > s) continue;
          const ex = q2.x - p.x;
          const ey = q2.y - p.y;
          const dx = d.b.x - d.a.x;
          const dy = d.b.y - d.a.y;
          if (Math.abs(ex * dx + ey * dy) < COS30 * Math.sqrt(ex * ex + ey * ey) * Math.sqrt(dx * dx + dy * dy)) continue;
          if (wet(lattice, p, q2)) deckOf[e] = di;
        }
      }
    });
  }
  return { lattice, grade, deckOf, decks };
}
function crossingsOf(rg, nodes) {
  const lattice = rg.lattice;
  const out = [];
  let i = 0;
  const deckOfStep = (k) => {
    const u = nodes[k];
    const v = nodes[k + 1];
    for (let d = 0; d < 6; d += 1) if (lattice.adjacency[6 * u + d] === v) return rg.deckOf[lattice.slot[6 * u + d]];
    return -1;
  };
  while (i + 1 < nodes.length) {
    const d = deckOfStep(i);
    if (d === -1) {
      i += 1;
      continue;
    }
    let j = i + 1;
    while (j + 1 < nodes.length && deckOfStep(j) === d) j += 1;
    const deck = rg.decks[d];
    const p = lattice.points[nodes[i]];
    const da = (deck.a.x - p.x) * (deck.a.x - p.x) + (deck.a.y - p.y) * (deck.a.y - p.y);
    const db = (deck.b.x - p.x) * (deck.b.x - p.x) + (deck.b.y - p.y) * (deck.b.y - p.y);
    const entry = da <= db ? deck.a : deck.b;
    const exit = da <= db ? deck.b : deck.a;
    out.push({ before: i, after: j, deck, entry, exit });
    i = j;
  }
  return out;
}
function insideTurningCircles(end, other, q2, r) {
  const hx = end.x - other.x;
  const hy = end.y - other.y;
  const l = Math.sqrt(hx * hx + hy * hy);
  if (l === 0) return false;
  const k = quot(r, l, "length", "turning circle");
  const nx = -hy * k;
  const ny = hx * k;
  for (const s of [1, -1]) {
    const cx = end.x + s * nx;
    const cy = end.y + s * ny;
    const dx = q2.x - cx;
    const dy = q2.y - cy;
    if (dx * dx + dy * dy < r * r - 1e-6) return true;
  }
  return false;
}
function pointAtArc(end, pts, r) {
  let arc = 0;
  let prev = end;
  for (const q2 of pts) {
    arc += Math.sqrt((q2.x - prev.x) * (q2.x - prev.x) + (q2.y - prev.y) * (q2.y - prev.y));
    if (arc >= r) return q2;
    prev = q2;
  }
  return pts.length > 0 ? pts[pts.length - 1] : null;
}
function approachUsable(rg, nodes, c, r) {
  const pts = rg.lattice.points;
  const back = [];
  for (let k = c.before; k >= 0; k -= 1) back.push(pts[nodes[k]]);
  const ahead = [];
  for (let k = c.after; k < nodes.length; k += 1) ahead.push(pts[nodes[k]]);
  for (const [end, other, walk] of [
    [c.entry, c.exit, back],
    [c.exit, c.entry, ahead]
  ]) {
    const q2 = pointAtArc(end, walk, r);
    if (q2 !== null && insideTurningCircles(end, other, q2, r)) return false;
    if (walk.length > 0 && crossesWaterOff(rg.lattice, walk[0], end)) return false;
  }
  return true;
}
function crossesWaterOff(lattice, p, end) {
  for (const f2 of lattice.costs.water.faces) {
    for (let i = 0; i < f2.length; i += 1) {
      const a = f2[i];
      const b = f2[i + 1 === f2.length ? 0 : i + 1];
      if (!segmentsMeet2(p, end, a, b)) continue;
      if (distToSegment(end, a, b) < 1) continue;
      return true;
    }
  }
  return false;
}

// ../../../maps-architecture/plat/packages/layout/src/enceinte/strips.ts
var CORRIDOR_SLACK_CM = Math.sqrt(8 * LATTICE.attractCm * LATTICE.attractCm);
function eraCm(row, cell) {
  const c = row.get(cell);
  if (c === void 0 || typeof c.value !== "number") throw new RangeError(`layStrips: the era row has no number cell ${cell}`);
  return Math.round(c.value * 100);
}
function stripWidths(eraRow) {
  const half3 = eraCm(eraRow, "thicknessM") * 0.5;
  return { inner: half3 + eraCm(eraRow, "innerSetbackM"), outer: half3 + eraCm(eraRow, "outerSetbackGlacisM") };
}

// ../../../maps-architecture/plat/packages/layout/src/siting/bank.ts
var OFF_REACH_CM = 3e4;
var OFF_CELL_CM = 1e4;
var PIECE_HA = 7;
var PIECE_DEEP_CM = 1e4;
var PLAZA_CLEAR_CM = 3e3;
var HELD_ROOM_CM = 100;
var BETWEEN_SLACK_CM = 500;
var BETWEEN_ROOM_CM = 1e3;
var AT_DECK = 1.5;
var REACH_STEPS = 2;
var FRONT_TRIED = 6;
var FAR_TRIED = 4;
var BARRED_SLACK_CM = 100;
var isWalled = (site, k) => k >= 1 && k <= site.land.regimes.length && site.tables.table("regimes").value(site.land.regimes[k - 1], "walled") === true;
function lastWalled(site) {
  let k = site.land.regimes.length;
  while (k > 0 && !isWalled(site, k)) k -= 1;
  return k;
}
function walledHa(site, k) {
  let ha = 0;
  for (let i = 1; i <= k; i += 1) if (isWalled(site, i)) ha += site.land.stagesHa[i - 1];
  return ha;
}
var stripsOf = (site) => stripWidths(site.tables.table("walls").row("era.default"));
function quayCm(site, k, between) {
  const quay = 2 * stripsOf(site).outer;
  return between && k < lastWalled(site) ? quay + site.tables.table("walls").num("gateLaw", "wallsApartM") * 100 + BETWEEN_SLACK_CM : quay;
}
function ringGap2(a, b) {
  let least = Infinity;
  a.forEach((p, i) => {
    const q2 = a[i + 1 === a.length ? 0 : i + 1];
    b.forEach((r, j) => {
      const s = b[j + 1 === b.length ? 0 : j + 1];
      least = Math.min(least, segD2(p, q2, r, s));
    });
  });
  return least;
}
var plazaRoom = (lattice, ring) => Math.sqrt(Math.min(...lattice.costs.reservations.map((r) => ringGap2(r.ring, ring))));
function offOf(points, ring, was) {
  const out = was === void 0 ? new Float64Array(points.length).fill(Infinity) : was.off.slice();
  const [x0, y0, x1, y1] = boxOf(ring);
  const cell = (v, from) => Math.floor(quot(v - from, OFF_CELL_CM, "length", "bank square"));
  const cols = cell(x1, x0) + 1;
  const rows = cell(y1, y0) + 1;
  const squares = Array.from({ length: cols * rows }, () => []);
  const after = (i) => ring[i + 1 === ring.length ? 0 : i + 1];
  ring.forEach((a, i) => {
    const b = after(i);
    for (let r = cell(Math.min(a.y, b.y), y0); r <= cell(Math.max(a.y, b.y), y0); r += 1) {
      for (let c = cell(Math.min(a.x, b.x), x0); c <= cell(Math.max(a.x, b.x), x0); c += 1) squares[r * cols + c].push(i);
    }
  });
  const far = Math.round(quot(OFF_REACH_CM, OFF_CELL_CM, "length", "bank squares"));
  points.forEach((p, i) => {
    if (was !== void 0 && was.points[i] === p) return;
    out[i] = Infinity;
    if (p.x < x0 - OFF_REACH_CM || p.x > x1 + OFF_REACH_CM || p.y < y0 - OFF_REACH_CM || p.y > y1 + OFF_REACH_CM) return;
    const cx = cell(p.x, x0);
    const cy = cell(p.y, y0);
    let d22 = Infinity;
    for (let k = 0; k <= far && d22 > (k - 1) * OFF_CELL_CM * ((k - 1) * OFF_CELL_CM); k += 1) {
      for (let r = Math.max(0, cy - k); r <= Math.min(rows - 1, cy + k); r += 1) {
        const step = Math.abs(r - cy) === k ? 1 : 2 * k;
        for (let c = cx - k; c <= cx + k; c += Math.max(1, step)) {
          if (c < 0 || c >= cols) continue;
          for (const s of squares[r * cols + c]) d22 = Math.min(d22, distToSegment2(p, ring[s], after(s)));
        }
      }
    }
    if (d22 <= OFF_REACH_CM * OFF_REACH_CM) out[i] = Math.sqrt(d22);
  });
  return out;
}
var deckIn = (ring, d) => insideRing(ring, { x: (d.a.x + d.b.x) * 0.5, y: (d.a.y + d.b.y) * 0.5 }, true);
function widthMet(lattice, ring, dist) {
  const { points, water, spacingCm } = lattice;
  const reach = AT_DECK * spacingCm;
  const wayTo = (end) => {
    let least = Infinity;
    points.forEach((p, i) => {
      if (Math.abs(p.x - end.x) <= reach && Math.abs(p.y - end.y) <= reach && water[i] === 0 && dist[i] < least && distance(p, end) <= reach) least = dist[i];
    });
    return least;
  };
  let first = Infinity;
  let width = Infinity;
  for (const d of lattice.costs.water.decks) {
    if (!deckIn(ring, d)) continue;
    const way = Math.min(wayTo(d.a), wayTo(d.b));
    if (way >= first) continue;
    first = way;
    width = distance(d.a, d.b);
  }
  return width;
}
function shutWeights(lattice, rings) {
  const { points, graph: g } = lattice;
  const weights = Float64Array.from(g.weights);
  for (let u = 0; u < g.n; u += 1) {
    for (let e = g.offsets[u]; e < g.offsets[u + 1]; e += 1) {
      if (weights[e] < Infinity && rings.some((r) => meetsFace(lattice, r, points[u], points[g.targets[e]]))) weights[e] = Infinity;
    }
  }
  return weights;
}
function reachedOver(lattice, weights) {
  const { graph: g, attachNodes, reservedNodes } = lattice;
  const own = new Uint8Array(g.n);
  const stack = [];
  const take = (v) => {
    if (own[v] === 1) return;
    own[v] = 1;
    stack.push(v);
  };
  for (const list of attachNodes) for (const v of list) take(v);
  while (stack.length > 0) {
    const u = stack.pop();
    for (let e = g.offsets[u]; e < g.offsets[u + 1]; e += 1) if (weights[e] < Infinity) take(g.targets[e]);
  }
  for (const v of reservedNodes) own[v] = 1;
  return own;
}
function leastOff(rivers, n) {
  const off = new Float64Array(n).fill(Infinity);
  for (const r of rivers) for (let i = 0; i < n; i += 1) if (r.off[i] < off[i]) off[i] = r.off[i];
  return off;
}
function bankBy(lattice, rivers, between) {
  const { points, water } = lattice;
  const wet2 = new Uint8Array(points.length);
  for (const { ring } of rivers) for (let i = 0; i < wet2.length; i += 1) if (water[i] === 1 && meetsFace(lattice, ring, points[i], points[i])) wet2[i] = 1;
  const shut = shutWeights(lattice, rivers.map((r) => r.ring));
  return { rivers, wet: wet2, shut, own: reachedOver(lattice, shut), off: leastOff(rivers, wet2.length), between };
}
function movedBank(bank, solvedOn, lattice) {
  if (lattice === solvedOn) return bank;
  const rivers = bank.rivers.map((r) => ({ ...r, off: offOf(lattice.points, r.ring, { off: r.off, points: solvedOn.points }) }));
  return { ...bank, rivers, off: leastOff(rivers, lattice.points.length) };
}
function plazaNodes(lattice) {
  const { points, interior } = lattice;
  const out = new Uint8Array(points.length);
  for (const v of lattice.reservedNodes) out[v] = 1;
  for (const list of lattice.attachNodes) for (const v of list) out[v] = 1;
  for (const { ring } of lattice.costs.reservations) {
    const [x0, y0, x1, y1] = boxOf(ring);
    points.forEach((p, i) => {
      if (interior[i] !== 1 || p.x < x0 - PLAZA_CLEAR_CM || p.x > x1 + PLAZA_CLEAR_CM || p.y < y0 - PLAZA_CLEAR_CM || p.y > y1 + PLAZA_CLEAR_CM) return;
      if (ring.some((a, k) => distToSegment2(p, a, ring[k + 1 === ring.length ? 0 : k + 1]) <= PLAZA_CLEAR_CM * PLAZA_CLEAR_CM)) out[i] = 1;
    });
  }
  return out;
}
function walledView(lattice, bank, quay, held2 = null) {
  const n = lattice.points.length;
  const room = new Float64Array(n).fill(Infinity);
  const water = lattice.water.slice();
  const about = plazaNodes(lattice);
  for (let i = 0; i < n; i += 1) {
    const dry = lattice.water[i] === 0;
    if (!dry && bank.wet[i] === 0) continue;
    const mine = dry && bank.own[i] === 1;
    if (mine) for (const r of bank.rivers) room[i] = Math.min(room[i], r.off[i] - (r.quayCm ?? quay));
    else {
      let off = Infinity;
      let strip = quay;
      for (const r of bank.rivers) if (r.off[i] < off) [off, strip] = [r.off[i], r.quayCm ?? quay];
      room[i] = -(off < Infinity ? off : 0) - strip;
    }
    if (mine && room[i] <= 0 && (about[i] === 1 || held2?.[i] === 1)) room[i] = HELD_ROOM_CM;
    if (room[i] <= 0) water[i] = 1;
  }
  return { ...lattice, graph: { ...lattice.graph, weights: bank.shut }, water, room };
}
function landLattice(lattice, view) {
  const { graph: g, adjacency, long } = lattice;
  const weights = Float64Array.from(view.graph.weights);
  for (let u = 0; u < g.n; u += 1) for (let e = g.offsets[u]; e < g.offsets[u + 1]; e += 1) if (isClosed(view, u) || isClosed(view, g.targets[e])) weights[e] = Infinity;
  if (long === void 0) return { ...lattice, graph: { ...g, weights } };
  const to = long.to.slice();
  const weight = long.weight.slice();
  for (let q2 = 0; q2 < to.length; q2 += 1) {
    const u = Math.floor(q2 / 6);
    const d = q2 - 6 * u;
    if (to[q2] === -1 || ![u, to[q2], adjacency[q2], adjacency[6 * u + (d === 5 ? 0 : d + 1)]].some((v) => isClosed(view, v))) continue;
    to[q2] = -1;
    weight[q2] = Infinity;
  }
  return { ...lattice, graph: { ...g, weights }, long: { ...long, to, weight } };
}
function frontNodes(view, contourEdges) {
  const reserved = new Set(view.reservedNodes);
  const front = contourEdges.filter(([u, v]) => isClosed(view, v) && view.interior[u] === 1 && view.water[u] === 0 && !reserved.has(u));
  return [...new Set(front.map(([u]) => u))].sort((a, b) => a - b);
}
function lastFront(site, lattice, bank) {
  const last = lastWalled(site);
  const quay = quayCm(site, last, false);
  const view = walledView(lattice, bank, quay);
  const field = fieldT(view, [], 1);
  const set = levelSet(field, stageThreshold(field, walledHa(site, last) * HA_CM2).t);
  return { view, quay, front: frontNodes(view, set.contourEdges) };
}
function pieceBeyond(field, t, own, off, reach) {
  const { water, cellAreaCm2 } = field.lattice;
  const { selected, contourEdges } = levelSet(field, t);
  let nodes = 0;
  let deepCm = 0;
  for (let i = 0; i < selected.length; i += 1) {
    if (selected[i] !== 1 || water[i] === 1 || own[i] === 1 || !(field.T[i] < Infinity)) continue;
    nodes += 1;
    deepCm = Math.max(deepCm, Math.min(off[i], OFF_REACH_CM));
  }
  return { met: nodes > 0 || contourEdges.some(([u]) => off[u] <= reach), ha: quot(nodes * cellAreaCm2, HA_CM2, "area", "the land beyond a river"), deepCm };
}
function bankOf(site, lattice, dist) {
  const { faces } = lattice.costs.water;
  if (faces.length === 0) return { bank: null, later: null };
  const { riverLimitM } = site.land;
  const last = isWalled(site, 1) ? lastWalled(site) : 0;
  const strips = stripsOf(site);
  const reach = 2 * strips.outer + REACH_STEPS * lattice.spacingCm;
  const roles = [];
  const widths = faces.map((ring) => widthMet(lattice, ring, dist));
  const rooms = faces.map((ring) => last === 0 ? 0 : plazaRoom(lattice, ring));
  const rivers = /* @__PURE__ */ new Map();
  const riverAt = (face) => {
    const had = rivers.get(face);
    if (had !== void 0) return had;
    const made = { face, ring: faces[face], widthCm: widths[face], off: offOf(lattice.points, faces[face]) };
    rivers.set(face, made);
    return made;
  };
  faces.forEach((_, i) => {
    const wide = last > 0 && widths[i] >= riverLimitM * 100;
    const role = !wide ? "crossed" : rooms[i] >= 2 * strips.outer + strips.inner ? "wide" : "near";
    roles.push({ widthM: widths[i] < Infinity ? Math.round(widths[i]) / 100 : null, role });
  });
  const withRole = (...of) => roles.flatMap((r, i) => of.includes(r.role) ? [i] : []);
  let bank = withRole("wide").length === 0 ? null : bankBy(lattice, withRole("wide").map(riverAt), false);
  if (bank !== null) {
    const { front } = lastFront(site, lattice, bank);
    for (const r of bank.rivers) if (!front.some((u) => r.off[u] <= reach)) roles[r.face].role = "far";
    const met = bank.rivers.filter((r) => roles[r.face].role === "wide");
    if (met.length < bank.rivers.length) bank = met.length === 0 ? null : bankBy(lattice, met, false);
  }
  const narrow = last === 0 ? [] : withRole("crossed").filter((i) => widths[i] < riverLimitM * 100 && rooms[i] >= 2 * strips.outer + strips.inner);
  if (narrow.length > 0) {
    const field = fieldT(bank === null ? lattice : { ...lattice, graph: { ...lattice.graph, weights: bank.shut } }, [], 1);
    const at = [.../* @__PURE__ */ new Set([1, last])].map((k) => stageThreshold(field, walledHa(site, k) * HA_CM2).t);
    for (const i of narrow) {
      const { off, ring } = riverAt(i);
      const own = reachedOver(lattice, shutWeights(lattice, [ring]));
      const pieces = at.map((t) => pieceBeyond(field, t, own, off, reach));
      const bounds = pieces.map((p) => p.met && (p.ha < PIECE_HA || p.deepCm < PIECE_DEEP_CM));
      const role = bounds[bounds.length - 1] ? "piece" : bounds[0] ? "first" : "crossed";
      const told = pieces[role === "first" ? 0 : pieces.length - 1];
      if (role !== "crossed") Object.assign(roles[i], { role, ha: Math.round(told.ha * 10) / 10, depthM: Math.round(told.deepCm / 100) });
    }
  }
  const all = withRole("wide", "piece");
  const alone = withRole("first");
  const asked = site.land.between && last > 1 && all.length > 0;
  const between = asked && all.every((i) => rooms[i] >= quayCm(site, 1, true) + BETWEEN_ROOM_CM);
  const later = all.length === 0 ? null : bankBy(lattice, all.map(riverAt), between);
  const first = alone.length === 0 ? later : bankBy(lattice, [...all.map(riverAt), ...alone.map((i) => ({ ...riverAt(i), quayCm: 2 * strips.outer }))], between);
  const report = { limitM: riverLimitM, rivers: roles, ...asked ? { between: between ? "stands" : "no room" } : {} };
  return { bank: first, later, report };
}
function frontShare(set, view) {
  let all = 0;
  let front = 0;
  set.contour.forEach((p, i) => {
    const j = i + 1 === set.contour.length ? 0 : i + 1;
    const cm = distance(p, set.contour[j]);
    all += cm;
    if (isClosed(view, set.contourEdges[i][1]) && isClosed(view, set.contourEdges[j][1])) front += cm;
  });
  return front === 0 ? 0 : quot(front, all, "length", "the front of a contour");
}
function gatesByWater(n, share, least) {
  return share >= least ? Math.min(n, 2 + Math.floor(0.75 * (n - 2) + 0.5)) : n;
}
var frontOf = (view, set) => frontNodes(view, set.contourEdges);
function bridgeOf(site, s) {
  const { lattice, dist, bank, view, quay, limit } = s;
  const { points, water, interior, rim, spacingCm, graph } = lattice;
  const n = points.length;
  const { own } = bank;
  const roots = lattice.attachNodes[0];
  const radius = site.tables.table("ways").num("through", "minRadiusM") * 100;
  let charged = 0;
  const search2 = (from, to, factor) => {
    const one6 = outwardHeuristic(lattice, to.length === 1 ? points[to[0]] : null, limit);
    try {
      return leastCourse(lattice, from, to, one6.h, factor);
    } catch (e) {
      if (!(e instanceof WorkLimitReached)) throw e;
      return null;
    } finally {
      charged += one6.count;
    }
  };
  const nearestDry = (p) => {
    let best = -1;
    let least = Infinity;
    for (let i = 0; i < n; i += 1) {
      const d22 = (points[i].x - p.x) * (points[i].x - p.x) + (points[i].y - p.y) * (points[i].y - p.y);
      if (water[i] === 0 && d22 < least) [best, least] = [i, d22];
    }
    return best;
  };
  const reach = quay + REACH_STEPS * spacingCm;
  const decks = [];
  for (const d of lattice.costs.water.decks) {
    if (!bank.rivers.some((r) => deckIn(r.ring, d))) continue;
    const [a, b] = [nearestDry(d.a), nearestDry(d.b)];
    if (own[a] === own[b]) continue;
    const [near, far, at] = own[a] === 1 ? [d.a, d.b, a] : [d.b, d.a, b];
    if (s.front.some((u) => distance(points[u], near) <= reach)) decks.push({ near, far, way: dist[at] });
  }
  decks.sort((p, q2) => (p.way === q2.way ? 0 : p.way - q2.way) || p.near.x - q2.near.x || p.near.y - q2.near.y);
  const beyond = (end, other, cm) => {
    const l = distance(end, other);
    return { x: end.x + quot(cm * (end.x - other.x), l, "length", "a deck's line"), y: end.y + quot(cm * (end.y - other.y), l, "length", "a deck's line") };
  };
  const nearestFirst = (nodes, p) => nodes.map((i) => ({ i, cm: distance(points[i], p) })).sort((a, b) => a.cm - b.cm || a.i - b.i);
  const rims = rimNodes(lattice).filter((i) => own[i] === 0 && water[i] === 0);
  const farBank = points.flatMap((_, i) => own[i] === 0 && water[i] === 0 && interior[i] === 1 ? [i] : []);
  const shores = waterSides(lattice.costs.water.faces);
  const laid = (rg, nodes, c) => approachUsable(rg, nodes, c, radius) && !meetsWaterOff(rg.lattice.points[nodes[c.before]], c.entry, shores, [c.entry]) && !meetsWaterOff(c.exit, rg.lattice.points[nodes[c.after]], shores, [c.exit]);
  let whole = null;
  const deckTaken = (nodes, middles, from, to) => {
    whole ??= routeGraph(lattice);
    const rg = whole;
    const moved = points.slice();
    laidPoints(lattice, nodes, middles).forEach((p, k) => moved[nodes[k]] = latticeAt(p.x, p.y));
    const straight = { ...rg, lattice: { ...lattice, points: moved } };
    const over = crossingsOf(rg, nodes).filter((c) => c.before >= from && c.after <= to);
    if (!over.every((c) => laid(rg, nodes, c) && laid(straight, nodes, c))) return null;
    return over.find((c) => bank.rivers.some((r) => deckIn(r.ring, c.deck)))?.deck.id ?? null;
  };
  for (const { near, far } of decks) {
    const barred = new Uint8Array(n);
    for (let i = 0; i < n; i += 1) {
      if (water[i] === 1) continue;
      const [end, other] = own[i] === 1 ? [near, far] : [far, near];
      const cm = distance(points[i], end);
      if (cm >= radius && cm <= 2 * radius + BARRED_SLACK_CM && insideTurningCircles(end, other, points[i], radius)) barred[i] = 1;
    }
    const fronts = nearestFirst(s.front.filter((u) => barred[u] === 0), beyond(near, far, quay)).slice(0, s.within === void 0 ? FRONT_TRIED : 1);
    const fars = nearestFirst(farBank.filter((i) => barred[i] === 0), beyond(far, near, 2 * radius)).filter((f2) => f2.cm <= AT_DECK * spacingCm).slice(0, FAR_TRIED);
    if (fars.length === 0) continue;
    const inland = shutAt(barred.map((x, i) => x === 1 || own[i] === 0 || isClosed(view, i) ? 1 : 0));
    const besideDeck = (i) => distToSegment(points[i], near, far) <= spacingCm;
    for (const { i: u } of fronts) {
      const inn = search2(roots.filter((r) => barred[r] === 0), [u], inland);
      if (inn === null) continue;
      const quayside = shutAt(barred.map((x, i) => x === 1 || own[i] === 1 && i !== u && !isClosed(view, i) ? 1 : 0));
      const overDeck = (e, a, b) => bank.shut[e] === Infinity && graph.weights[e] < Infinity && !(besideDeck(a) && besideDeck(b)) ? Infinity : quayside(e, a, b);
      for (const { i: f2 } of fars) {
        const over = search2([u], [f2], overDeck);
        if (over === null) continue;
        const used = [...inn.nodes, ...over.nodes.slice(1)];
        const middles = [...inn.middles, ...over.middles];
        const closed = own.slice();
        for (const v of used) closed[v] = 1;
        closed[f2] = 0;
        const cheapest = search2([f2], rims, shutAt(closed));
        if (cheapest === null) continue;
        const radial = alongRadius(lattice, used, cheapest, site.centre, limit, closed);
        charged += radial.charged;
        const out = radial.way ?? cheapest;
        const nodes = [...used, ...out.nodes.slice(1)];
        const deck = new Set(nodes).size === nodes.length ? deckTaken(nodes, [...middles, ...out.middles], inn.nodes.length - 1, used.length - 1) : null;
        if (deck === null) continue;
        let pickAt = inn.nodes.length - 1;
        if (s.within !== void 0) while (pickAt > 0 && s.within[nodes[pickAt]] !== 1) pickAt -= 1;
        const pick = nodes[pickAt];
        const end = points[nodes[nodes.length - 1]];
        const attachIndex2 = roots.indexOf(nodes[0]);
        return {
          gate: {
            pick: { ordinal: 0, node: pick, at: points[pick], ranked: [pick], forced: false },
            route: {
              ordinal: 0,
              attach: lattice.costs.reservations[0].attach[attachIndex2],
              attachIndex: attachIndex2,
              nodes,
              middles: [...middles, ...out.middles],
              pickAt,
              bearingCdeg: bearingCdeg(end.x - points[pick].x, end.y - points[pick].y),
              cost: costAlong(lattice, nodes),
              charged
            },
            deck
          },
          charged
        };
      }
    }
  }
  return { gate: null, charged };
}

// ../../../maps-architecture/plat/packages/layout/src/siting/course.ts
var NEAR_ARC_CM = 1e4;
var TURN_PRICE_CM = 15e3;
var PRICES = [1, 2, 4];
var TURN_BACK_COS = -0.17;
var STANDING_SHARE = 0.7;
var CORRIDOR_NODES = 5;
var BESIDE = [1, 4, 2.5, 2];
var THROUGH_STEPS = 4;
function bendsOf(points, nearCm) {
  const n = points.length;
  const along = [0];
  for (let i = 1; i < n; i += 1) {
    const dx = points[i].x - points[i - 1].x;
    const dy = points[i].y - points[i - 1].y;
    along.push(along[i - 1] + Math.sqrt(dx * dx + dy * dy));
  }
  let near = 0;
  for (let i = 1; i < n; i += 1) {
    for (let j = 0; j < n; j += 1) {
      if (Math.abs(along[i] - along[j]) <= NEAR_ARC_CM) continue;
      const dx = points[i].x - points[j].x;
      const dy = points[i].y - points[j].y;
      if (dx * dx + dy * dy < nearCm * nearCm) {
        near += along[i] - along[i - 1];
        break;
      }
    }
  }
  let turnBacks = 0;
  for (let i = 1; i + 1 < n; i += 1) {
    const ux = points[i].x - points[i - 1].x;
    const uy = points[i].y - points[i - 1].y;
    const vx = points[i + 1].x - points[i].x;
    const vy = points[i + 1].y - points[i].y;
    if (ux * vx + uy * vy < TURN_BACK_COS * Math.sqrt((ux * ux + uy * uy) * (vx * vx + vy * vy))) turnBacks += 1;
  }
  return { nearCm: near, turnBacks };
}
function groundOf(lattice, weight, from, to, limit) {
  const known = new Float64Array(lattice.graph.weights.length).fill(NaN);
  const factor = (e, u, v) => {
    if (Number.isNaN(known[e])) known[e] = quot(weight(e, u, v), lattice.graph.weights[e], "length", "a course's factor");
    return known[e];
  };
  const { cost, settled } = costToGo(lattice, factor, from, to, limit);
  return { factor, toGo: cost, settled };
}
var heading = (k) => k < 6 ? 2 * k : 2 * (k - 6) + 1;
function turnCourse(lattice, s, ground) {
  if (s.from === s.to) return { nodes: [s.from], middles: [], settled: 0, cut: false };
  const { factor, toGo, settled: before } = ground ?? groundOf(lattice, s.weight, s.from, s.to, s.limit);
  let settled = ground === void 0 ? before : 0;
  if (toGo === null) return { nodes: null, middles: [], settled, cut: true };
  const n = lattice.points.length;
  const dist = new Float64Array(12 * n).fill(Infinity);
  const prev = new Int32Array(12 * n).fill(-1);
  const by = new Int8Array(12 * n);
  const done = new Uint8Array(12 * n);
  const heap = new BinaryHeap();
  const count = stepsOf(lattice);
  const turnPrice = (a, b) => {
    if (a < 0 || b < 0) return 0;
    const t = Math.abs(a - b);
    const twelfths = t > 6 ? 12 - t : t;
    return twelfths <= 2 ? 0 : twelfths === 3 ? s.price * 0.5 : twelfths === 4 ? s.price : Infinity;
  };
  const relax = (u, dir, base, from) => {
    for (let k = 0; k < count; k += 1) {
      const v = stepEnd(lattice, u, k);
      if (v === -1 || !(toGo[v] < Infinity)) continue;
      const h = heading(k);
      const c = base + turnPrice(dir, h) + stepCost(lattice, factor, u, k);
      const q2 = 12 * v + h;
      if (!(c < dist[q2])) continue;
      dist[q2] = c;
      prev[q2] = from;
      by[q2] = k;
      heap.push(q2, c + toGo[v]);
    }
  };
  let best = -1;
  let bestCost = Infinity;
  relax(s.from, 2 * s.fromDir, 0, -1);
  while (heap.size > 0) {
    const q2 = heap.pop();
    if (done[q2] === 1) continue;
    const u = Math.floor(q2 / 12);
    if (dist[q2] + toGo[u] >= bestCost) break;
    done[q2] = 1;
    settled += 1;
    if (settled >= s.limit) return { nodes: null, middles: [], settled, cut: true };
    const dir = q2 - 12 * u;
    if (u === s.to) {
      const c = dist[q2] + turnPrice(dir, 2 * s.toDir);
      if (c < bestCost) {
        bestCost = c;
        best = q2;
      }
      continue;
    }
    relax(u, dir, dist[q2], q2);
  }
  if (best === -1) return { nodes: null, middles: [], settled, cut: false };
  const steps = [];
  for (let q2 = best; q2 !== -1; q2 = prev[q2]) steps.push([prev[q2] === -1 ? s.from : Math.floor(prev[q2] / 12), by[q2]]);
  const { nodes, middles } = written(lattice, steps.reverse(), s.to, bestCost);
  return { nodes, middles, settled, cut: false };
}
function calmCourse(lattice, weight, part, opts) {
  const { nearCm, before = -1, after = -1, middles = [], amiss = () => 0, limit = Infinity } = opts;
  const { points } = lattice;
  const measured = (nodes, mid) => bendsOf([...before === -1 ? [] : [points[before]], ...laidPoints(lattice, nodes, mid), ...after === -1 ? [] : [points[after]]], nearCm);
  let best = { nodes: part, middles, bends: measured(part, middles), off: amiss(part) };
  if (part.length < 2 || best.bends.nearCm === 0 && best.bends.turnBacks === 0 && best.off === 0) return { nodes: part, middles, bends: best.bends, settled: 0 };
  let length = 0;
  for (let k = 1; k < part.length; k += 1) length += lattice.length[stepEdge(lattice, part[k - 1], part[k])];
  const first = part[0];
  const last = part[part.length - 1];
  const price = TURN_PRICE_CM * quot(costAlong(lattice, part), length, "length", "the mean cost of a course");
  const ground = groundOf(lattice, weight, first, last, limit);
  let { settled } = ground;
  for (const times of PRICES) {
    const found = turnCourse(
      lattice,
      {
        weight,
        from: first,
        fromDir: before === -1 ? -1 : directionOf(lattice, before, first),
        to: last,
        toDir: after === -1 ? -1 : directionOf(lattice, last, after),
        price: times * price,
        limit
      },
      ground
    );
    settled += found.settled;
    if (found.cut) break;
    if (found.nodes === null || new Set(found.nodes).size !== found.nodes.length) continue;
    const bends = measured(found.nodes, found.middles);
    const off = amiss(found.nodes);
    const less = bends.nearCm - best.bends.nearCm || bends.turnBacks - best.bends.turnBacks || off - best.off;
    if (less < 0) best = { nodes: found.nodes, middles: found.middles, bends, off };
    if (bends.nearCm === 0) break;
  }
  return { nodes: best.nodes, middles: best.middles, bends: best.bends, settled };
}
function besideBoundary(lattice, selected) {
  const steps = new Uint8Array(selected.length);
  let ring = [];
  for (let u = 0; u < selected.length; u += 1) {
    for (let d = 0; d < 6 && steps[u] === 0; d += 1) {
      const v = lattice.adjacency[6 * u + d];
      if (v !== -1 && selected[v] !== selected[u]) steps[u] = 1;
    }
    if (steps[u] === 1) ring.push(u);
  }
  for (let k = 2; k < BESIDE.length; k += 1) {
    const next = [];
    for (const u of ring) {
      for (let d = 0; d < 6; d += 1) {
        const v = lattice.adjacency[6 * u + d];
        if (v === -1 || steps[v] !== 0) continue;
        steps[v] = k;
        next.push(v);
      }
    }
    ring = next;
  }
  return steps;
}
function straightOn(lattice, nodes, d, may, amiss = () => 0) {
  const steps = nodes.slice(1, 1 + THROUGH_STEPS).map((v, k) => directionOf(lattice, nodes[k], v));
  const again = steps.indexOf(d);
  if (again < 1 || steps.slice(0, again).some((s) => ![1, 5].includes(Math.abs(s - d)))) return nodes;
  const way = [nodes[0]];
  for (const s of [d, ...steps.slice(0, again)]) {
    const u = way[way.length - 1];
    const v = lattice.adjacency[6 * u + s];
    if (v === -1 || !may(u, v)) return nodes;
    way.push(v);
  }
  const all = [...way, ...nodes.slice(again + 2)];
  return new Set(all).size === all.length && amiss(all) <= amiss(nodes) ? all : nodes;
}
function layCourses(lattice, routes, gates, opts) {
  const { selected, picks, nearCm, limit = Infinity } = opts;
  const g = lattice.graph;
  const steps = besideBoundary(lattice, selected);
  const standing = new Uint8Array(g.targets.length);
  const both = (nodes, see) => {
    for (let k = 1; k < nodes.length; k += 1) {
      see(stepEdge(lattice, nodes[k - 1], nodes[k]));
      see(stepEdge(lattice, nodes[k], nodes[k - 1]));
    }
  };
  const water = new Uint8Array(g.targets.length);
  const meets = (e, u, v) => {
    if (water[e] === 0) water[e] = meetsWater(lattice, lattice.points[u], lattice.points[v]) ? 2 : 1;
    return water[e] === 2;
  };
  const besideIt = (nodes) => nodes.filter((v) => steps[v] === 1).length;
  const lay = (part, middles, side, closed, before, after) => {
    const own = /* @__PURE__ */ new Set();
    both(part, (e) => own.add(e));
    const weight = (e, u, v) => {
      if (selected[v] !== side || closed.has(v) || !(g.weights[e] < Infinity) || !own.has(e) && meets(e, u, v)) return Infinity;
      return g.weights[e] * BESIDE[steps[v]] * (standing[e] === 1 ? STANDING_SHARE : 1);
    };
    const amiss = (nodes) => besideIt(side === 1 ? nodes.slice(0, -CORRIDOR_NODES) : nodes.slice(CORRIDOR_NODES));
    return calmCourse(lattice, weight, part, { nearCm, before, after, middles, amiss, limit });
  };
  const laid = routes.slice();
  const placed = gates.slice();
  let settled = 0;
  const order = gates.map((gate, i) => ({ gate, i })).sort((a, b) => a.gate.ordinal - b.gate.ordinal);
  for (const { gate, i } of order) {
    const at = routes.findIndex((r2) => r2.ordinal === gate.ordinal);
    const r = routes[at];
    if (gate.ordinal === opts.stands) {
      both(r.nodes, (e) => {
        standing[e] = 1;
      });
      continue;
    }
    const [u, v] = gate.edge;
    const outside = r.nodes.slice(gate.routeIndex + 1);
    const inside = r.nodes.slice(0, gate.routeIndex + 1);
    const mine = (part) => r.middles.filter((x) => part.includes(x));
    const inner = lay(inside, mine(inside), 1, new Set(outside), -1, v);
    const outer = lay(outside, mine(outside), 0, /* @__PURE__ */ new Set(), u, -1);
    const d = directionOf(lattice, u, v);
    const may = (side) => (a, b) => selected[b] === side && g.weights[stepEdge(lattice, a, b)] < Infinity && !meets(stepEdge(lattice, a, b), a, b);
    const inwards = straightOn(lattice, [...inner.nodes].reverse(), d < 3 ? d + 3 : d - 3, may(1), besideIt);
    const nodes = [...[...inwards].reverse(), ...straightOn(lattice, outer.nodes, d, may(0))];
    both(nodes, (e) => {
      standing[e] = 1;
    });
    settled += inner.settled + outer.settled;
    const charged = r.charged + inner.settled + outer.settled;
    if (nodes.length === r.nodes.length && nodes.every((x, k) => x === r.nodes[k])) laid[at] = { ...r, charged };
    else {
      const routeIndex = inner.nodes.length - 1;
      const passes = nodes.indexOf(picks.find((p) => p.ordinal === r.ordinal)?.node ?? -1);
      laid[at] = { ...r, nodes, middles: trueMiddles(lattice, nodes, [...inner.middles, ...outer.middles]), pickAt: passes === -1 ? Math.min(r.pickAt, routeIndex) : passes, cost: costAlong(lattice, nodes), charged };
      placed[i] = { ...gate, routeIndex };
    }
  }
  return { routes: laid, gates: placed, settled };
}
function meetAgain(routes) {
  let pairs = 0;
  for (let j = 1; j < routes.length; j += 1) {
    const place = new Map(routes[j].nodes.map((x, k) => [x, k]));
    for (let i = 0; i < j; i += 1) {
      let runs = 0;
      let last;
      for (const x of routes[i].nodes) {
        const k = place.get(x);
        if (k !== void 0 && (last === void 0 || Math.abs(k - last) !== 1)) runs += 1;
        last = k;
      }
      if (runs >= 2) pairs += 1;
    }
  }
  return pairs;
}

// ../../../maps-architecture/plat/packages/layout/src/siting/join.ts
var BESIDE_NODES = 6;
var LAND_FROM = 4;
var standingPart = (nodes, route) => ({ nodes, place: new Map(nodes.map((v, i) => [v, i])), route });
var isPath = (nodes) => new Set(nodes).size === nodes.length;
function joinCourses(lattice, routes, gates, opts) {
  const { selected, picks, joinCm } = opts;
  const { points, adjacency, slot, graph } = lattice;
  const leads = (u, d) => {
    const e = slot[6 * u + d];
    return e !== -1 && graph.weights[e] < Infinity && !meetsWater(lattice, points[u], points[adjacency[6 * u + d]]);
  };
  const near = (a, b) => (a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y) <= joinCm * joinCm;
  const inside = (own, earlier) => {
    for (let i = own.length - 1; i > 0; i -= 1) {
      for (const q2 of earlier) {
        const at = q2.place.get(own[i]);
        let head = at === void 0 ? [] : q2.nodes.slice(0, at);
        if (at === void 0) {
          if (i > own.length - 1 - BESIDE_NODES) continue;
          const k = q2.nodes.findIndex((v, p) => p >= BESIDE_NODES && directionOf(lattice, own[i], v) !== -1 && leads(own[i], directionOf(lattice, own[i], v)));
          if (k === -1) continue;
          head = q2.nodes.slice(0, k + 1);
        }
        const nodes = [...head, ...own.slice(i)];
        if (isPath(nodes)) return { nodes, to: q2.route };
      }
    }
    return { nodes: own, to: null };
  };
  const outside = (own, earlier) => {
    let nodes = own;
    const to = [];
    for (const q2 of earlier) {
      const shared = nodes.flatMap((v, i2) => q2.place.has(v) ? [i2] : []);
      const [i, j] = [shared[0], shared[shared.length - 1]];
      if (shared.length < 2) continue;
      const from = q2.place.get(nodes[i]);
      const until = q2.place.get(nodes[j]);
      if (until <= from) continue;
      const joined2 = [...nodes.slice(0, i), ...q2.nodes.slice(from, until), ...nodes.slice(j)];
      if (!isPath(joined2)) continue;
      nodes = joined2;
      to.push(q2.route);
    }
    return { nodes, to };
  };
  const reaches = (v, q2) => {
    const own = q2.place.get(v);
    if (own !== void 0) return { place: own, by: -1 };
    let best = null;
    const offer = (node, by) => {
      const place = q2.place.get(node);
      if (place !== void 0 && near(points[v], points[node]) && (best === null || place > best.place || place === best.place && by === -1)) best = { place, by };
    };
    for (let d = 0; d < 6; d += 1) {
      if (!leads(v, d)) continue;
      const x = adjacency[6 * v + d];
      offer(x, -1);
      if (selected[x] === 1) continue;
      for (let c = 0; c < 6; c += 1) if (leads(x, c)) offer(adjacency[6 * x + c], x);
    }
    return best;
  };
  const inLand = (own, earlier) => {
    for (let i = LAND_FROM; i < own.length; i += 1) {
      for (const q2 of earlier) {
        const found = reaches(own[i], q2);
        if (found === null) continue;
        const nodes = [...own.slice(0, i + 1), ...found.by === -1 ? [] : [found.by], ...q2.nodes.slice(q2.nodes[found.place] === own[i] ? found.place + 1 : found.place)];
        if (isPath(nodes)) return { nodes, to: q2.route };
      }
    }
    return { nodes: own, to: null };
  };
  const joined = routes.slice();
  const placed = gates.slice();
  const inward = [];
  const outward = [];
  for (const i of gates.map((_, k) => k).sort((a, b) => gates[a].ordinal - gates[b].ordinal)) {
    const gate = gates[i];
    const at = routes.findIndex((r2) => r2.ordinal === gate.ordinal);
    const r = routes[at];
    const a = inside(r.nodes.slice(0, gate.routeIndex + 1), inward);
    const b = outside(r.nodes.slice(gate.routeIndex + 1), outward);
    const c = inLand(b.nodes, outward);
    const nodes = [...a.nodes, ...c.nodes];
    if (nodes.length !== r.nodes.length || nodes.some((v, k) => v !== r.nodes[k])) {
      const middles = [r, ...a.to === null ? [] : [a.to], ...b.to, ...c.to === null ? [] : [c.to]].flatMap((q2) => q2.middles);
      const routeIndex = a.nodes.length - 1;
      const passes = nodes.indexOf(picks.find((p) => p.ordinal === r.ordinal)?.node ?? -1);
      const { attach, attachIndex: attachIndex2 } = a.to ?? r;
      joined[at] = { ...r, attach, attachIndex: attachIndex2, nodes, middles: trueMiddles(lattice, nodes, middles), pickAt: passes === -1 ? Math.min(r.pickAt, routeIndex) : passes, cost: costAlong(lattice, nodes) };
      placed[i] = { ...gate, routeIndex };
    }
    inward.push(standingPart(a.nodes, joined[at]));
    if (gate.ordinal !== opts.bridge) outward.push(standingPart(c.nodes, joined[at]));
  }
  return { routes: joined, gates: placed };
}

// ../../../maps-architecture/plat/packages/layout/src/siting/slice.ts
var GATE_REDRAWS = 3;
function boundaryOf(lattice, fieldRoutes, routes, a1, areaCm2, round, pull) {
  const field = fieldT(lattice, fieldRoutes, a1, pull === void 0 ? {} : { pull });
  const threshold = stageThreshold(field, areaCm2);
  const set = stageOneSet(lattice, field, threshold.t, round);
  const gates = gatesOnBoundary(routes, threshold.t, set);
  return { field, threshold, set, gates };
}
function reservedRings(lattice) {
  return lattice.costs.reservations.map((r) => r.ring);
}
function stageOneSet(lattice, field, t, round, pins = []) {
  return levelSet(field, t, { pins, keepClear: reservedRings(lattice), round });
}
function pinGates(lattice, field, t, round, gates) {
  let set = stageOneSet(lattice, field, t, round, gates.map((g) => g.at));
  const placed = [];
  for (const g of gates) {
    if (!nearShore(lattice, g.at, GATE_CLEAR_CM)) {
      placed.push(g);
      continue;
    }
    const moved = (p) => movedOutline(set, g.at, p, reservedRings(lattice));
    const at = clearPoint(lattice, g, (p) => moved(p) !== null);
    if (at === null) return { set, gates: placed, stuck: g };
    set = { ...set, outline: moved(at) };
    placed.push({ ...g, at });
  }
  return { set, gates: placed, stuck: null };
}
function coincidence(gates, apartCm) {
  for (let j = 1; j < gates.length; j += 1) {
    const b = gates[j];
    if (b === null) continue;
    for (let i = 0; i < j; i += 1) {
      const a = gates[i];
      if (a === null) continue;
      const dx = a.at.x - b.at.x;
      const dy = a.at.y - b.at.y;
      if (dx * dx + dy * dy <= apartCm * apartCm) return [i, j];
    }
  }
  return null;
}
function nextPlace(lattice, ranked, offered, standing, n, centre) {
  const gateBearings = standing.map((p) => bearingCdeg(p.x - centre.x, p.y - centre.y));
  let next = -1;
  for (let i = 0; i < ranked.length; i += 1) {
    if (offered.has(i)) continue;
    if (next === -1) next = i;
    const p = lattice.points[ranked[i]];
    const bearing = bearingCdeg(p.x - centre.x, p.y - centre.y);
    if (gateBearings.every((b) => angularGap(b, bearing) * n >= 18e3)) return i;
  }
  return next;
}
function stageA(site, k = 0) {
  return site.tables.table("regimes").num(site.land.regimes[k], "a");
}
function stageOneRound(site) {
  if (site.tables.table("regimes").value(site.land.regimes[0], "walled") !== true) return void 0;
  return { reachCm: site.tables.table("walls").num("trace", "edgeReachM") * 100, first: true };
}
function contourBearing(site) {
  const t = site.terrain;
  const c = site.centre;
  const col = Math.floor(quot(c.x - t.originX, t.cellCm, "length", "terrain column"));
  const row = Math.floor(quot(c.y - t.originY, t.cellCm, "length", "terrain row"));
  if (col < 1 || row < 1 || col >= t.cols - 1 || row >= t.rows - 1) return void 0;
  const gx = t.heightCm[row * t.cols + col + 1] - t.heightCm[row * t.cols + col - 1];
  const gy = t.heightCm[(row + 1) * t.cols + col] - t.heightCm[(row - 1) * t.cols + col];
  if (gx === 0 && gy === 0) return void 0;
  return bearingCdeg(-gy, gx);
}
function bridgeGate(site, lattice, dist, view, bank, later, pickSet, limit) {
  const one6 = bridgeOf(site, { lattice, dist, bank, view, quay: quayCm(site, 1, bank.between), front: frontOf(view, pickSet), limit });
  if (one6.gate !== null || later === null || lastWalled(site) < 2) return one6;
  const two2 = bridgeOf(site, { lattice, dist, bank: later, ...lastFront(site, lattice, later), within: pickSet.selected, limit });
  return { gate: two2.gate, charged: one6.charged + two2.charged };
}
function s3Slice(site, opts = {}) {
  const a1 = stageA(site, 0);
  const round = stageOneRound(site);
  const areaCm2 = site.land.stagesHa[0] * HA_CM2;
  const bearingHint = contourBearing(site);
  const thePlaza = plaza(site.centre, site.stream(CONCERNS["reserve.plaza"]), bearingHint === void 0 ? { rung: site.rung } : { rung: site.rung, contourBearingCdeg: bearingHint });
  const costs = siteCosts(site, [{ id: "plaza:0", ring: thePlaza.ring, attach: thePlaza.ring }]);
  const lattice = buildLattice(site, costs, site.stream(CONCERNS.route));
  const limit = opts.routeNodesLimit ?? workLimitOf(loadWorkLimits().law("route.nodes"), { kind: "stage", stage: STAGES.S3 }, { latticeNodes: lattice.points.length });
  const whole = plazaTree(lattice);
  const { bank, later, report: rivers } = bankOf(site, lattice, whole.dist);
  const view = bank === null ? lattice : walledView(lattice, bank, quayCm(site, 1, bank.between));
  const land = bank === null ? lattice : landLattice(lattice, view);
  const pickField = fieldT(view, [], 1);
  const pickT = stageThreshold(pickField, areaCm2);
  const pickSet = levelSet(pickField, pickT.t);
  const gateLaw = site.tables.table("walls");
  const apartCm = gateLaw.num("gateLaw", "apartM") * 100;
  const nLand = opts.requestedN ?? gateCount(site.land.stagesHa[0], site.tables);
  const share = bank === null ? 0 : frontShare(pickSet, view);
  const n = bank === null || opts.requestedN !== void 0 ? nLand : gatesByWater(nLand, share, gateLaw.num("gateLaw", "waterfrontShare"));
  const { gate: bridge, charged: bridging } = bank === null || opts.picks !== void 0 || n < 1 ? { gate: null, charged: 0 } : bridgeGate(site, lattice, whole.dist, view, bank, later, pickSet, limit);
  const river = { bank, later, view, land, bridge, report: rivers === void 0 || bank === null ? rivers : { ...rivers, gates: { frontShare: share, nLand, n, bridge: bridge?.deck ?? "none" } } };
  const pickOpts = {
    centre: site.centre,
    ...opts.requestedBearingsCdeg === void 0 ? {} : { requestedBearingsCdeg: opts.requestedBearingsCdeg },
    ...bank === null ? {} : { cornerCm: apartCm },
    ...bridge === null ? {} : { made: [bridge.pick.node] }
  };
  const drawn = opts.picks ?? gatePicks(pickSet, bridge === null ? n : n - 1, site.stream(CONCERNS["gate.pick"]), pickOpts);
  let picks = drawn.map((p) => ({ ...p, ordinal: bridge === null ? p.ordinal : p.ordinal + 1, ranked: [...p.ranked] }));
  const tree = bank === null ? whole : plazaTree(land);
  const roadsOn = (ordinal) => bridge !== null && ordinal === 0 ? lattice : land;
  const rungs = [];
  const attempts = /* @__PURE__ */ new Map();
  const offered = /* @__PURE__ */ new Map();
  const reroutes = /* @__PURE__ */ new Map();
  const solvedAs = /* @__PURE__ */ new Map();
  const resolves = /* @__PURE__ */ new Map();
  const shut = /* @__PURE__ */ new Map();
  let work = tree.settled + (bank === null ? 0 : whole.settled) + bridging;
  const routeOpts = { nodeLimit: limit, centre: site.centre };
  const first = gateRoutes(tree, picks, routeOpts);
  work += first.charged;
  const unserved = [...first.unserved];
  let routes = first.routes;
  picks = picks.filter((p) => routes.some((r) => r.ordinal === p.ordinal));
  if (bridge !== null) {
    routes = [bridge.route, ...routes];
    picks = [bridge.pick, ...picks];
  }
  for (; ; ) {
    const solvedRoutes = routes.map((r) => solvedAs.get(r.ordinal) ?? r);
    const b = boundaryOf(view, solvedRoutes, routes, a1, areaCm2, round, opts.pull);
    const hit = coincidence(b.gates, apartCm);
    if (hit !== null) {
      const earlier = routes[hit[0]].ordinal;
      const later2 = routes[hit[1]].ordinal;
      const at = picks.findIndex((p2) => p2.ordinal === later2);
      const p = picks[at];
      const tried = attempts.get(later2) ?? 0;
      let solved = null;
      const seen = offered.get(later2) ?? /* @__PURE__ */ new Set([0]);
      const standing = b.gates.filter((g) => g !== null && g.ordinal !== later2).map((g) => g.at);
      const place = tried < GATE_REDRAWS ? nextPlace(lattice, p.ranked, seen, standing, n, site.centre) : -1;
      if (place !== -1) {
        attempts.set(later2, tried + 1);
        offered.set(later2, seen.add(place));
        const to = p.ranked[place];
        rungs.push({ rung: "redraw", ordinal: later2, with: earlier, attempt: tried + 1, from: p.node, to });
        const moved = { ...p, node: to, at: lattice.points[to] };
        const again = gateRoutes(tree, [moved], routeOpts);
        work += again.charged;
        unserved.push(...again.unserved);
        if (again.routes.length === 1) {
          solved = again.routes[0];
          picks = picks.map((q2, i) => i === at ? moved : q2);
        }
      }
      solvedAs.delete(later2);
      if (solved === null) {
        rungs.push({ rung: "drop", ordinal: later2, with: earlier, attempt: 0, from: p.node, to: -1 });
        picks = picks.filter((_, i) => i !== at);
        routes = routes.filter((r) => r.ordinal !== later2);
      } else {
        routes = routes.map((r) => r.ordinal === later2 ? solved : r);
      }
      continue;
    }
    let k = b.gates.findIndex((g) => g !== null && inWater(lattice, g.at));
    if (k === -1 && b.gates.some((g) => g !== null && nearShore(lattice, g.at, GATE_CLEAR_CM))) {
      const { stuck } = pinGates(view, b.field, b.threshold.t, round, b.gates.filter((g) => g !== null));
      if (stuck !== null) {
        k = b.gates.indexOf(stuck);
        shut.set(stuck.ordinal, [...shut.get(stuck.ordinal) ?? [], stuck.edge]);
      }
    }
    if (k !== -1) {
      const r = routes[k];
      const tried = resolves.get(r.ordinal) ?? 0;
      resolves.set(r.ordinal, tried + 1);
      const p = picks.find((q2) => q2.ordinal === r.ordinal);
      const again = tried < GATE_REDRAWS ? resolveOffDecks(roadsOn(r.ordinal), p, b.set.selected, limit, shut.get(r.ordinal), site.centre) : { routes: [], unserved: [{ ordinal: r.ordinal, code: "unserved", count: 0, limit }], charged: 0 };
      work += again.charged;
      if (again.routes.length === 1) {
        if (!solvedAs.has(r.ordinal)) solvedAs.set(r.ordinal, r);
        routes = routes.map((q2) => q2.ordinal === r.ordinal ? again.routes[0] : q2);
      } else {
        unserved.push(...again.unserved);
        solvedAs.delete(r.ordinal);
        picks = picks.filter((q2) => q2.ordinal !== r.ordinal);
        routes = routes.filter((q2) => q2.ordinal !== r.ordinal);
      }
      continue;
    }
    let rerouted = false;
    for (let k2 = 0; k2 < routes.length && !rerouted; k2 += 1) {
      const g = b.gates[k2];
      const r = routes[k2];
      if (g === null || !r.nodes.slice(g.routeIndex + 1).some((v) => b.set.selected[v] === 1)) continue;
      const tried = reroutes.get(r.ordinal) ?? 0;
      if (tried >= GATE_REDRAWS) continue;
      reroutes.set(r.ordinal, tried + 1);
      const re = rerouteOutside(roadsOn(r.ordinal), r, g.routeIndex, b.set.selected, g.at, limit);
      rungs.push({ rung: "reroute", ordinal: r.ordinal, with: -1, attempt: tried + 1, from: r.nodes[r.nodes.length - 1], to: re === null ? -1 : re.route.nodes[re.route.nodes.length - 1] });
      if (re !== null) {
        work += re.charged;
        routes = routes.map((q2) => q2.ordinal === r.ordinal ? re.route : q2);
        rerouted = true;
      }
    }
    if (rerouted) continue;
    return finish(site, thePlaza, lattice, river, pickSet, n, picks, routes, solvedRoutes, b, round, opts.pull, rungs, unserved, work, limit);
  }
}
function finish(site, thePlaza, solvedOn, river, pickSet, n, settledPicks, settledRoutes, solvedRoutes, b, round, pull, rungs, unserved, work, limit) {
  const { bank, later, view, land } = river;
  const pinned = pinGates(view, b.field, b.threshold.t, round, b.gates.filter((g) => g !== null));
  const nearCm = site.tables.table("ways").num("primary", "separationM") * 100;
  const joinCm = site.tables.table("walls").num("gateLaw", "joinM") * 100;
  const { selected } = b.set;
  const overBridge = river.bridge === null ? void 0 : river.bridge.pick.ordinal;
  const laid = layCourses(land, settledRoutes, pinned.gates, { selected, picks: settledPicks, nearCm, limit, stands: overBridge });
  const { routes, gates } = joinCourses(land, laid.routes, laid.gates, { selected, picks: settledPicks, joinCm, bridge: overBridge });
  const lattice = straighten(solvedOn, routes, selected);
  const field = bank === null ? { ...b.field, lattice } : { ...fieldT(solvedOn, solvedRoutes, b.field.a, pull === void 0 ? {} : { pull }), lattice };
  const viewed = bank === null ? lattice : { ...lattice, graph: { ...lattice.graph, weights: view.graph.weights }, water: view.water, room: view.room };
  const settledBank = bank === null ? null : movedBank(bank, solvedOn, lattice);
  const picks = settledPicks.map((p) => ({ ...p, at: lattice.points[p.node] }));
  const gateSites = gates.map((g) => ({ ordinal: g.ordinal, at: g.at, bearingCdeg: g.bearingCdeg, kind: "main", forced: false }));
  const destinations = [];
  thePlaza.ring.forEach((p, i) => destinations.push({ id: `plaza:0/attach:${String(i)}`, kind: "plaza_attach", at: p }));
  for (const g of gates) destinations.push({ id: `gate:${String(g.ordinal)}`, kind: "gate", at: g.at, bearingCdeg: g.bearingCdeg });
  return {
    site,
    plaza: thePlaza,
    lattice,
    pickSet: { ...pickSet, field: { ...pickSet.field, lattice: viewed } },
    n,
    picks,
    routes,
    solvedRoutes,
    field,
    threshold: b.threshold,
    levelSet: { ...pinned.set, field: bank === null ? field : { ...b.field, lattice: viewed } },
    bank: settledBank,
    bankLater: later === bank ? settledBank : later === null ? null : movedBank(later, solvedOn, lattice),
    gates,
    gateSites,
    destinations,
    report: {
      work: { "route.nodes": work + laid.settled },
      routeNodesLimit: limit,
      gateRungs: rungs,
      unserved,
      shortfallCm2: b.threshold.shortfallCm2,
      gatesDropped: Math.max(0, n - gates.length),
      nearCm: gates.map((g) => Math.round(bendsOf(routes.find((r) => r.ordinal === g.ordinal).nodes.map((v) => lattice.points[v]), nearCm).nearCm)),
      meetAgain: meetAgain(routes),
      ...river.report === void 0 ? {} : { river: river.report }
    }
  };
}

// ../../../maps-architecture/plat/packages/layout/src/pipeline/base.ts
var BASE_ORDER = Object.freeze(["S1", "S3", "S4", "S5", "S6", "S8"]);
var FLAT_BLUEPRINT = Object.freeze({ size: Object.freeze({ rung: "CITY", aspect: 1 }), site: Object.freeze({ relief: "plain", river: null }), terrain: "flat" });
var RIVER_BLUEPRINT = Object.freeze({
  size: Object.freeze({ rung: "CITY", aspect: 1 }),
  site: Object.freeze({ relief: "plain", river: Object.freeze({ inflowBearingCdeg: 27e3, mouth: "none" }) }),
  terrain: "base"
});
var flatTerrainStrategy = Object.freeze({
  terrain(bp2, ctx, _k) {
    const c = ctx;
    const rung = c.rung.rung;
    const frame = siteFrame(bp2.size, c.rung, c.tables);
    if (!frame.ok) return err(frame.code, frame.detail);
    return flatTerrain({ id: TERRAIN_ID, key: GROUND_KEY, frame: frame.value, params: terrainParams(c.tables, rung), epoch: c.epoch }, 0, 0);
  }
});

// ../../../maps-architecture/plat/packages/layout/test/siting/support.ts
import { createHash } from "node:crypto";
var SLICES = /* @__PURE__ */ new Map();
function sliceOf(seed) {
  let s = SLICES.get(seed);
  if (s === void 0) {
    s = s3Slice(flatFixture(seed));
    SLICES.set(seed, s);
  }
  return s;
}
var unbounded = (site) => ({ ...site, land: { ...site.land, riverLimitM: 1e3 } });
function smallSite(seed, opts = {}) {
  return unbounded(flatFixture(seed, { frameAreaHa: 400, walledHa: 30, ...opts }));
}
function tablesWith(cells, base = tableView(TABLE_IDS, [s6Table()])) {
  const changed = /* @__PURE__ */ new Map();
  for (const id of new Set(Object.keys(cells).map((k) => k.split("/")[0]))) {
    const t = base.table(id);
    const rows = {};
    for (const [rk, row] of t.rows) {
      const out = {};
      for (const [ck, c] of row) out[ck] = { ...c, value: cells[`${id}/${rk}/${ck}`] ?? c.value };
      rows[rk] = out;
    }
    changed.set(id, parseTable(id, { table: id, version: t.version, section: t.section, rows }));
  }
  return Object.assign(Object.create(base), { table: (id) => changed.get(id) ?? base.table(id) });
}
var EVEN_GROUND = { "ways/graph/grainAcross": 0, "ways/graph/groundVary": 0 };
var EVEN = tablesWith(EVEN_GROUND);
function unlaid(s) {
  const stream = (concern, attempt = 0) => createRng().stream(s.site.townKey, STAGES.S3, concern, { reroll: 0, attempt, epoch: 0, salt: 0 });
  return buildLattice({ ...s.site, stream }, s.lattice.costs);
}
function twelve(l, factor = () => 1) {
  const offsets = [0];
  const targets = [];
  const weights = [];
  const long = l.long ?? { to: new Int32Array(6 * l.graph.n).fill(-1), weight: new Float64Array(0), middle: new Int32Array(0), minCostPerCm: 1 };
  for (let u = 0; u < l.graph.n; u += 1) {
    for (let d = 0; d < 6; d += 1) {
      const v = l.adjacency[6 * u + d];
      if (v !== -1) {
        targets.push(v);
        weights.push(l.graph.weights[l.slot[6 * u + d]] * factor(u, v));
      }
    }
    for (let d = 0; d < 6; d += 1) {
      const z = long.to[6 * u + d];
      if (z === -1) continue;
      const [m, o] = [l.adjacency[6 * u + d], l.adjacency[6 * u + (d + 1) % 6]].sort((a, b) => Number(b === long.middle[6 * u + d]) - Number(a === long.middle[6 * u + d]));
      const beside = [factor(u, m), factor(m, z), factor(u, o), factor(o, z)];
      targets.push(z);
      weights.push(beside.some((f2) => f2 === Infinity) ? Infinity : long.weight[6 * u + d] * (beside[0] + beside[1]) / 2);
    }
    offsets.push(targets.length);
  }
  return { n: l.graph.n, offsets: Int32Array.from(offsets), targets: Int32Array.from(targets), weights: Float64Array.from(weights), ...l.graph.xy === void 0 ? {} : { xy: l.graph.xy } };
}
function P(x, y2) {
  return { x, y: y2 };
}
function digestOf(s) {
  const { river: _river, ...report } = s.report;
  const l = s.levelSet;
  const set = { t: l.t, selected: [...l.selected].join(""), filled: l.filled, landCm2: l.landCm2, contour: l.contour, contourEdges: l.contourEdges, rings: l.rings, outline: l.outline, smoothPasses: l.smoothPasses };
  return createHash("sha256").update(JSON.stringify([s.n, s.picks, s.routes, s.solvedRoutes.map((r) => r.nodes), [...s.field.T], s.threshold, set, s.gates, s.gateSites, s.destinations, report])).digest("hex").slice(0, 16);
}
var RELIEF_60 = { ...RIVER_BLUEPRINT, site: { relief: "rolling", river: RIVER_BLUEPRINT.site.river ?? null }, terrain: "base" };

// four.ts
console.log("-- middles of the first route of smallSite(k)");
for (let k = 1; k <= 12; k += 1) {
  const s = s3Slice(smallSite(k));
  console.log(k, s.site.land.stagesHa[0], s.solvedRoutes[0].middles.length, "off", resolveOffDecks(unlaid(s), s.picks[0], new Uint8Array(s.lattice.points.length)).routes[0].middles.length);
}
console.log("-- middle nodes that stay");
var crossed = (L, sel, v) => [0, 1, 2, 3, 4, 5].some((d) => L.adjacency[6 * v + d] !== -1 && sel[L.adjacency[6 * v + d]] !== sel[v]);
var sites = [...Array.from({ length: 16 }, (_, i) => [`small ${i + 1}`, smallSite(i + 1)]), ["flat 3", flatFixture(3)], ["flat 4 rings 3", flatFixture(4, { rings: { walls: 2, growth: 3 } })]];
for (const [name, site] of sites) {
  const s = s3Slice(site);
  const before = unlaid(s);
  const [L, sel] = [s.lattice, s.levelSet.selected];
  const ways = /* @__PURE__ */ new Map();
  for (const { nodes } of s.routes) nodes.forEach((v, i) => ways.set(v, (ways.get(v) ?? /* @__PURE__ */ new Set()).add([nodes[i - 1] ?? -1, nodes[i + 1] ?? -1].sort((a, b) => a - b).join())));
  const may = /* @__PURE__ */ new Map();
  let shared = 0, edge = 0;
  for (const { nodes, middles } of s.routes) for (const v of middles) {
    const i = nodes.indexOf(v);
    if ((ways.get(v)?.size ?? 0) > 1) shared += 1;
    else if (crossed(L, sel, v) || [0, 1, 2, 3, 4, 5].some((d) => crossed(L, sel, L.adjacency[6 * v + d]))) edge += 1;
    else may.set(v, [nodes[i - 1], nodes[i + 1]]);
  }
  let moved = 0;
  const stay = [];
  for (const [v, ends] of may) {
    if (L.interior[v] !== 1 || [0, 1, 2, 3, 4, 5].some((d) => L.adjacency[6 * v + d] === -1)) {
      stay.push(`${v} at the rim`);
      continue;
    }
    const [a, b] = ends.map((u) => L.points[u]);
    const p = L.points[v];
    if (Math.hypot(p.x - (a.x + b.x) / 2, p.y - (a.y + b.y) / 2) < 0.8) {
      moved += 1;
      continue;
    }
    const at = P(Math.round((a.x + b.x) / 2), Math.round((a.y + b.y) / 2));
    const tri = [0, 1, 2, 3, 4, 5].map((d) => {
      const x = L.points[L.adjacency[6 * v + d]], y2 = L.points[L.adjacency[6 * v + (d + 1) % 6]];
      return ((x.x - at.x) * (y2.y - at.y) - (x.y - at.y) * (y2.x - at.x)) / 2 / 1e4;
    });
    const shut = [0, 1, 2, 3, 4, 5].filter((d) => L.graph.weights[L.slot[6 * v + d]] < Infinity && edgeCost(L.costs, at, L.points[L.adjacency[6 * v + d]], 0, 0, L.spacingCm) === Infinity);
    stay.push(`${v}@${before.points[v].x},${before.points[v].y} least triangle ${Math.min(...tri).toFixed(0)} m2, edges that would meet the plaza ${shut.length}`);
  }
  console.log(name, "may", may.size, "moved", moved, "shared", shared, "edge", edge, "stay", stay.join("; "));
}
console.log("-- moved gates");
console.log(sliceOf(1).gates.length);
console.log("-- work cut: flat seeds, first search and spur");
for (const seed of [1, 2, 3, 4, 5]) {
  const s = sliceOf(seed);
  const L = unlaid(s);
  const tree = plazaTree(L);
  const { frame, points, rimInsetCm, rim } = L;
  const perCm = Math.min(L.minCostPerCm, L.long?.minCostPerCm ?? Infinity);
  const graph = twelve(L);
  const targets = points.map((_, i) => i).filter((i) => rim[i] === 1);
  const res = s.picks.map((p) => {
    let n = 0;
    const o = astar(graph, p.node, targets, (v) => {
      n += 1;
      const q2 = points[v];
      return perCm * Math.max(0, Math.min(q2.x - frame.minX, frame.maxX - q2.x, q2.y - frame.minY, frame.maxY - q2.y) - rimInsetCm);
    });
    const r = gateRoutes(tree, [p]).routes[0];
    const inn = new Set(r.nodes.slice(0, r.pickAt));
    return { n, spur: o.ok && o.value.nodes.slice(1).some((v) => inn.has(v)) };
  });
  const most = Math.max(...res.map((r) => r.n));
  console.log(seed, res.map((r) => `${r.n}${r.spur ? " SPUR" : ""}`).join(", "), "most+1 unserved", gateRoutes(tree, s.picks, { nodeLimit: most + 1 }).unserved.map((u) => u.ordinal).join(), "most", gateRoutes(tree, s.picks, { nodeLimit: most }).unserved.length);
}
console.log("-- land digests", digestOf(s3Slice(smallSite(3, { tables: EVEN }))), digestOf(s3Slice(flatFixture(2, { tables: EVEN }))));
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
