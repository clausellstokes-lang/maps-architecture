import{createRequire as __cr}from'node:module';const require=__cr(import.meta.url);
var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// ../../../s9-wt/plat/packages/kernel/src/num/lattice.ts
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

// ../../../s9-wt/plat/packages/kernel/src/num/result.ts
function ok(value, warnings = []) {
  return { ok: true, value, warnings };
}
function err(code, detail, partial) {
  return partial === void 0 ? { ok: false, code, detail } : { ok: false, code, detail, partial };
}
function degenerate(detail, partial) {
  return err("E_DEGENERATE", detail, partial);
}

// ../../../s9-wt/plat/packages/kernel/src/num/ratio.ts
var RATIO_FLOOR = Object.freeze({ length: 1, area: 1, angle: 1, count: 1 });
function ratio(num, den, kind) {
  if (!(Math.abs(den) >= RATIO_FLOOR[kind])) return degenerate("ratio");
  return ok(num / den);
}

// ../../../s9-wt/plat/packages/kernel/src/num/frame.ts
function frameOf(areaM2, aspect, marginShare) {
  if (!(Number.isFinite(areaM2) && areaM2 > 0)) return err("E_OUT_OF_RANGE", "area");
  if (!(aspect >= 0.5 && aspect <= 2)) return err("E_OUT_OF_RANGE", "aspect");
  if (!(Number.isFinite(marginShare) && marginShare >= 0)) return err("E_OUT_OF_RANGE", "margin");
  const areaCm2 = areaM2 * 1e4;
  const w = Math.sqrt(areaCm2 * aspect);
  const h = ratio(areaCm2, w, "length");
  if (!h.ok) return err(h.code, h.detail);
  const widthCm2 = roundHalfAway(w);
  const heightCm = roundHalfAway(h.value);
  const reach = 0.5 + marginShare;
  if (!(Math.ceil(widthCm2 * reach) < 8388608 && Math.ceil(heightCm * reach) < 8388608)) {
    return err("E_OUT_OF_RANGE", "range");
  }
  return ok({ widthCm: widthCm2, heightCm, aspect, marginShare });
}

// ../../../s9-wt/plat/packages/kernel/src/num/snap.ts
function snap(x, y2) {
  const sx = roundHalfAway(x);
  if (!(Math.abs(sx) < 8388608)) return err("E_OUT_OF_RANGE", "x");
  const sy = roundHalfAway(y2);
  if (!(Math.abs(sy) < 8388608)) return err("E_OUT_OF_RANGE", "y");
  return ok({ x: sx, y: sy });
}

// ../../../s9-wt/plat/packages/kernel/src/num/predicates.ts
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
  const n2 = ring.length;
  if (n2 < 3) return 0;
  const [minX, minY] = minCorner(ring);
  let px = ring[n2 - 1].x - minX;
  let py = ring[n2 - 1].y - minY;
  let s = 0;
  let acc = 0n;
  let flushed = false;
  for (let i = 0; i < n2; i += 1) {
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

// ../../../s9-wt/plat/packages/kernel/src/hash/murmur3.ts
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
    const n2 = this.pos;
    if (n2 > 12) {
      let k4 = this.k[3];
      k4 = Math.imul(k4, C4);
      k4 = rotl(k4, 18);
      k4 = Math.imul(k4, C1);
      h4 ^= k4;
    }
    if (n2 > 8) {
      let k3 = this.k[2];
      k3 = Math.imul(k3, C3);
      k3 = rotl(k3, 17);
      k3 = Math.imul(k3, C4);
      h3 ^= k3;
    }
    if (n2 > 4) {
      let k2 = this.k[1];
      k2 = Math.imul(k2, C2);
      k2 = rotl(k2, 16);
      k2 = Math.imul(k2, C3);
      h2 ^= k2;
    }
    if (n2 > 0) {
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

// ../../../s9-wt/plat/packages/kernel/src/hash/utf8.ts
function loneSurrogate(s, i) {
  return new RangeError(`UTF-8: lone surrogate 0x${s.charCodeAt(i).toString(16)} at index ${String(i)}`);
}
function utf8Length(s) {
  let n2 = 0;
  const len = s.length;
  for (let i = 0; i < len; i += 1) {
    const c = s.charCodeAt(i);
    if (c < 128) n2 += 1;
    else if (c < 2048) n2 += 2;
    else if (c >= 55296 && c <= 56319) {
      const d = i + 1 < len ? s.charCodeAt(i + 1) : 0;
      if (!(d >= 56320 && d <= 57343)) throw loneSurrogate(s, i);
      n2 += 4;
      i += 1;
    } else if (c >= 56320 && c <= 57343) throw loneSurrogate(s, i);
    else n2 += 3;
  }
  return n2;
}
function encodeUtf8Into(s, out2, at) {
  let j = at;
  const len = s.length;
  for (let i = 0; i < len; i += 1) {
    const c = s.charCodeAt(i);
    if (c < 128) {
      out2[j] = c;
      j += 1;
    } else if (c < 2048) {
      out2[j] = 192 | c >> 6;
      out2[j + 1] = 128 | c & 63;
      j += 2;
    } else if (c >= 55296 && c <= 56319) {
      const d = i + 1 < len ? s.charCodeAt(i + 1) : 0;
      if (!(d >= 56320 && d <= 57343)) throw loneSurrogate(s, i);
      const cp2 = (c - 55296 << 10 | d - 56320) + 65536;
      out2[j] = 240 | cp2 >> 18;
      out2[j + 1] = 128 | cp2 >> 12 & 63;
      out2[j + 2] = 128 | cp2 >> 6 & 63;
      out2[j + 3] = 128 | cp2 & 63;
      j += 4;
      i += 1;
    } else if (c >= 56320 && c <= 57343) {
      throw loneSurrogate(s, i);
    } else {
      out2[j] = 224 | c >> 12;
      out2[j + 1] = 128 | c >> 6 & 63;
      out2[j + 2] = 128 | c & 63;
      j += 3;
    }
  }
  return j;
}
function utf8Bytes(s) {
  const out2 = new Uint8Array(utf8Length(s));
  encodeUtf8Into(s, out2, 0);
  return out2;
}

// ../../../s9-wt/plat/packages/kernel/src/dmath/words.ts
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

// ../../../s9-wt/plat/packages/kernel/src/dmath/atan.ts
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

// ../../../s9-wt/plat/packages/kernel/src/dmath/exp.ts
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

// ../../../s9-wt/plat/packages/kernel/src/dmath/log.ts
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

// ../../../s9-wt/plat/packages/kernel/src/dmath/scalbn.ts
var two542 = 18014398509481984;
var twom54 = 5551115123125783e-32;
var huge3 = 1e300;
var tiny2 = 1e-300;
function copysign(x, y2) {
  return withHi(x, hi(x) & 2147483647 | hi(y2) & 2147483648);
}
function scalbn(x, n2) {
  let hx = hi(x);
  const lx = lo(x) | 0;
  let k = (hx & 2146435072) >> 20;
  if (k === 0) {
    if ((lx | hx & 2147483647) === 0) return x;
    x *= two542;
    hx = hi(x);
    k = ((hx & 2146435072) >> 20) - 54;
    if (n2 < -5e4) return tiny2 * x;
  }
  if (k === 2047) return x + x;
  k = k + n2;
  if (k > 2046) return huge3 * copysign(huge3, x);
  if (k > 0) return withHi(x, hx & 2148532223 | k << 20);
  if (k <= -54) {
    if (n2 > 5e4) return huge3 * copysign(huge3, x);
    return tiny2 * copysign(tiny2, x);
  }
  k += 54;
  x = withHi(x, hx & 2148532223 | k << 20);
  return x * twom54;
}

// ../../../s9-wt/plat/packages/kernel/src/dmath/pow.ts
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
  let n2;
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
  n2 = (hx >> 31) + 1;
  if ((n2 | yisint) === 0) return (x - x) / (x - x);
  s = one3;
  if ((n2 | yisint - 1) === 0) s = -one3;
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
    n2 = 0;
    if (ix < 1048576) {
      ax *= two53;
      n2 -= 53;
      ix = hi(ax);
    }
    n2 += (ix >> 20) - 1023;
    j = ix & 1048575;
    ix = j | 1072693248;
    if (j <= 235662) k = 0;
    else if (j < 767610) k = 1;
    else {
      k = 0;
      n2 += 1;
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
    t = n2;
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
  n2 = 0;
  if (i > 1071644672) {
    n2 = j + (1048576 >> k + 1);
    k = ((n2 & 2147483647) >> 20) - 1023;
    t = fromWords(n2 & ~(1048575 >> k), 0);
    n2 = (n2 & 1048575 | 1048576) >> 20 - k;
    if (j < 0) n2 = -n2;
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
  j = j + (n2 << 20) | 0;
  if (j >> 20 <= 0) z = scalbn(z, n2);
  else z = withHi(z, hi(z) + (n2 << 20) | 0);
  return s * z;
}

// ../../../s9-wt/plat/packages/kernel/src/dmath/k-trig.ts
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

// ../../../s9-wt/plat/packages/kernel/src/dmath/rem-pio2.ts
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
  let n2;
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
    n2 = z | 0;
    z -= n2;
    ih = 0;
    if (q0 > 0) {
      i = iq[jz - 1] >> 24 - q0;
      n2 += i;
      iq[jz - 1] -= i << 24 - q0;
      ih = iq[jz - 1] >> 23 - q0;
    } else if (q0 === 0) ih = iq[jz - 1] >> 23;
    else if (z >= 0.5) ih = 2;
    if (ih > 0) {
      n2 += 1;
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
  return n2 & 7;
}
function remPio2(x, y2) {
  let z;
  let w;
  let t;
  let r;
  let i;
  let n2;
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
    n2 = t * invpio2 + half2 | 0;
    const fn = n2;
    r = t - fn * pio2_1;
    w = fn * pio2_1t;
    if (n2 < 32 && ix !== npio2_hw[n2 - 1]) {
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
      return -n2;
    }
    return n2;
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
  n2 = kernelRemPio2(tx, y2, e0, nx);
  if (hx < 0) {
    y2[0] = -y2[0];
    y2[1] = -y2[1];
    return -n2;
  }
  return n2;
}

// ../../../s9-wt/plat/packages/kernel/src/dmath/trig.ts
var y = new Float64Array(2);
function sin(x) {
  const z = 0;
  const ix = hi(x) & 2147483647;
  if (ix <= 1072243195) return kernelSin(x, z, 0);
  else if (ix >= 2146435072) return x - x;
  else {
    const n2 = remPio2(x, y);
    switch (n2 & 3) {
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
    const n2 = remPio2(x, y);
    switch (n2 & 3) {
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

// ../../../s9-wt/plat/packages/kernel/src/dmath/index.ts
var dmath = Object.freeze({ pow, log, exp, sin, cos, atan2, atan });

// ../../../s9-wt/plat/packages/kernel/src/rng/stream.ts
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

// ../../../s9-wt/plat/packages/kernel/src/registry/concerns.json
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

// ../../../s9-wt/plat/packages/kernel/src/registry/stages.json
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

// ../../../s9-wt/plat/packages/kernel/src/registry/ids.ts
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

// ../../../s9-wt/plat/packages/kernel/src/registry/index.ts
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

// ../../../s9-wt/plat/packages/kernel/src/rng/text.ts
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
function stageText(stage) {
  if (stage === STAGE_VIEW) return "VIEW";
  const row = Number.isInteger(stage) && stage >= 0 && stage < STAGE_REGISTRY.rows.length ? STAGE_REGISTRY.rows[stage] : void 0;
  return row === void 0 ? `#${String(stage)}` : row.name;
}
function concernText(concern) {
  const row = Number.isInteger(concern) && concern >= 0 && concern < CONCERN_REGISTRY.rows.length ? CONCERN_REGISTRY.rows[concern] : void 0;
  return row === void 0 ? `#${String(concern)}` : row.name;
}
function keyText(c) {
  let out2 = `${stageText(c.stage)}/${concernText(c.concern)}@${c.entity}`;
  if (c.reroll !== void 0 && c.reroll !== 0) out2 += `/r=${String(c.reroll)}`;
  if (c.attempt !== void 0 && c.attempt !== 0) out2 += `/a=${String(c.attempt)}`;
  if (c.epoch !== void 0 && c.epoch !== 0) out2 += `/e=${String(c.epoch)}`;
  if (c.salt !== void 0 && c.salt !== 0) out2 += `/s=${String(c.salt)}`;
  return out2;
}

// ../../../s9-wt/plat/packages/kernel/src/rng/layer.ts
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

// ../../../s9-wt/plat/packages/kernel/src/rng/mixer.ts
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
function finaliseInto(out2, a0, a1, a2, a3) {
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
  out2[0] = h1 >>> 0;
  out2[1] = h2 >>> 0;
  out2[2] = h3 >>> 0;
  out2[3] = h4 >>> 0;
}
function seedKey(seed) {
  if (!isU32(seed)) refuse(R_SEED, seed);
  return [fmix32(SALT0 ^ seed), fmix32(SALT1 ^ seed), fmix32(SALT2 ^ seed), fmix32(SALT3 ^ seed)];
}
function entityKey(seed, lineage, arenaKey) {
  checkKey(seed, 4, R_SEED_KEY);
  checkKey(lineage, 2, R_LINEAGE);
  const layer = layerCode(arenaKey.layer);
  const part2 = arenaKey.part;
  if (!isU32(part2)) refuse(R_ARENA_PART, part2);
  const out2 = [0, 0, 0, 0];
  finaliseInto(out2, seed[0] ^ lineage[0], seed[1] ^ lineage[1], seed[2] ^ layer, seed[3] ^ part2);
  return out2;
}
function packInto(out2, stage, concern, opts) {
  if (!isU162(stage) || !isStreamStage(stage)) refuse(R_STAGE, stage);
  const cap2 = isU162(concern) ? attemptCap(concern) : -1;
  if (cap2 < 0) refuse(R_CONCERN, concern);
  const { reroll, attempt, epoch, salt } = opts;
  if (!isU162(reroll)) refuse(R_REROLL, reroll);
  if (!(isU162(attempt) && attempt <= cap2)) refuse(R_ATTEMPT, attempt);
  if (!isU32(epoch)) refuse(R_EPOCH, epoch);
  if (!isU162(salt)) refuse(R_SALT, salt);
  out2[0] = (stage << 16 | concern) >>> 0;
  out2[1] = (reroll << 16 | salt) >>> 0;
  out2[2] = epoch;
  out2[3] = attempt;
}
function mixInto(out2, key, packed) {
  checkKey(key, 4, R_ENTITY_KEY);
  finaliseInto(out2, key[0] ^ packed[0], key[1] ^ packed[1], key[2] ^ packed[2], key[3] ^ packed[3]);
}

// ../../../s9-wt/plat/packages/kernel/src/rng/rng.ts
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

// ../../../s9-wt/plat/packages/kernel/src/arena/keys.ts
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

// ../../../s9-wt/plat/packages/kernel/src/num/exact.ts
function isLatticeCoord(v) {
  return Number.isInteger(v) && Math.abs(v) < LATTICE.rangeCm;
}
function distinctRing(ring) {
  const out2 = [];
  for (const p of ring) {
    const q2 = out2[out2.length - 1];
    if (q2 === void 0 || q2.x !== p.x || q2.y !== p.y) out2.push(p);
  }
  while (out2.length > 1 && out2[0].x === out2[out2.length - 1].x && out2[0].y === out2[out2.length - 1].y) out2.pop();
  return out2;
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

// ../../../s9-wt/plat/packages/kernel/src/geom/common.ts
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

// ../../../s9-wt/plat/packages/kernel/src/tx/state.ts
function check(condition, message) {
  if (!condition) throw new Error(`tx: ${message}`);
}

// ../../../s9-wt/plat/packages/kernel/src/arr/winding.ts
function before(a, b) {
  return a.y < b.y || a.y === b.y && a.x < b.x;
}
function canonicalRing(ring) {
  let s = 0;
  for (let i = 1; i < ring.length; i += 1) if (before(ring[i], ring[s])) s = i;
  return [...ring.slice(s), ...ring.slice(0, s)];
}
function compareRings(a, b) {
  const n2 = Math.min(a.length, b.length);
  for (let i = 0; i < n2; i += 1) {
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
    const out2 = [];
    const n2 = pts.length;
    for (let i = 0; i < n2; i += 1) {
      const a = out2.length > 0 ? out2[out2.length - 1] : pts[n2 - 1];
      const v = pts[i];
      const b = pts[i + 1 === n2 ? 0 : i + 1];
      const straight = !keep(v) && orient2d(a.x, a.y, v.x, v.y, b.x, b.y) === 0 && (v.x - a.x) * (b.x - v.x) + (v.y - a.y) * (b.y - v.y) > 0;
      if (straight) changed = true;
      else out2.push(v);
    }
    pts = out2;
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

// ../../../s9-wt/plat/packages/kernel/src/arr/onePass.ts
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
      const n3 = ring.length;
      if (n3 < 2) continue;
      for (let i = 0; i < n3; i += 1) {
        const a = ring[i];
        const b = ring[i + 1 === n3 ? 0 : i + 1];
        if (a.x < b.x || a.x === b.x && a.y < b.y) raw.push(a.x, a.y, b.x, b.y, j + 1);
        else raw.push(b.x, b.y, a.x, a.y, -(j + 1));
      }
    }
  }
  const order = [];
  for (let at = 0; at < raw.length; at += 5) order.push(at);
  const byPoints = (p, q2) => raw[p] - raw[q2] || raw[p + 1] - raw[q2 + 1] || raw[p + 2] - raw[q2 + 2] || raw[p + 3] - raw[q2 + 3];
  order.sort(byPoints);
  const xy = new Float64Array(4 * order.length);
  const net = new Int32Array(k * order.length);
  let n2 = 0;
  for (let i = 0; i < order.length; i += 1) {
    const at = order[i];
    if (i === 0 || byPoints(order[i - 1], at) !== 0) {
      for (let c = 0; c < 4; c += 1) xy[4 * n2 + c] = raw[at + c];
      n2 += 1;
    }
    const j = raw[at + 4];
    net[(n2 - 1) * k + Math.abs(j) - 1] += j > 0 ? 1 : -1;
  }
  return { n: n2, xy, net };
}
function hotCentres(n2, xy) {
  const pts = [];
  for (let i = 0; i < 2 * n2; i += 1) pts.push(xy[2 * i], xy[2 * i + 1]);
  let open = [];
  for (let s = 0; s < n2; s += 1) {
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
      const q2 = roundedCrossing(ax, ay, bx, by, xy[4 * t], cy, xy[4 * t + 2], dy);
      if (q2 !== null) pts.push(q2.x, q2.y);
    }
    still.push(s);
    open = still;
  }
  const order = [];
  for (let at = 0; at < pts.length; at += 2) order.push(at);
  order.sort((p, q2) => pts[p] - pts[q2] || pts[p + 1] - pts[q2 + 1]);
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
  const { n: n2, xy, net: segNet } = segmentsOf(operands);
  const { x, y: y2 } = hotCentres(n2, xy);
  const m = x.length;
  const low = [];
  const high = [];
  const seg = [];
  for (let s = 0; s < n2; s += 1) {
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
  const order = seg.map((_, i) => i).sort((p, q2) => low[p] - low[q2] || high[p] - high[q2]);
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
function piecesCross(c) {
  const { x, y: y2, from, to } = c;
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
    let n2 = 0;
    for (let i = 0; i < kept; i += 1) {
      const t = open[i];
      const d = to[t];
      if (x[d] <= ax) continue;
      open[n2] = t;
      n2 += 1;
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
    open[n2] = e;
    kept = n2 + 1;
  }
  return false;
}
function cyclesOf(c) {
  const { k, x, y: y2, from, to, net } = c;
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
    let out2 = round[start[v]];
    for (let i = start[v] + 1; i < start[v + 1]; i += 1) {
      const h = round[i];
      const a = origin(out2 ^ 1);
      const b = origin(h ^ 1);
      if (orient2d(x[v], y2[v], x[a], y2[a], x[b], y2[b]) > 0) out2 = h;
    }
    const outer = cycleOf[out2];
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
    for (let q2 = 0; q2 < queue.length; q2 += 1) {
      const f2 = queue[q2];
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
function ringsKept(c, cy, keep, straight) {
  const { x, y: y2, from, to } = c;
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
    const c = cut(operands);
    check(!piecesCross(c), PIECES_CROSS);
    const cy = cyclesOf(c);
    return ok(keeps2.map((keep) => ringsKept(c, cy, keep, straight)), []);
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

// ../../../s9-wt/plat/packages/kernel/src/arr/booleans.ts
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

// ../../../s9-wt/plat/packages/kernel/src/arr/buffer.ts
var SAGITTA_CM = 2;
function maxArcStep(r) {
  const q2 = divScaled(SAGITTA_CM, r, "length");
  if (q2 === null) return PI;
  const c = 1 - q2;
  if (c <= -1) return PI;
  const s = Math.sqrt(Math.max(0, 1 - c * c));
  return Math.min(PI, 2 * dmath.atan2(s, c));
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
function rot(n2, phi) {
  const c = dmath.cos(phi);
  const s = dmath.sin(phi);
  return { x: n2.x * c - n2.y * s, y: n2.x * s + n2.y * c };
}
function part(points) {
  const out2 = [];
  for (const q2 of points) {
    const s = snap(q2.x, q2.y);
    if (!s.ok) return "range";
    const last = out2[out2.length - 1];
    if (last === void 0 || last.x !== s.value.x || last.y !== s.value.y) out2.push(s.value);
  }
  while (out2.length > 1 && out2[0].x === out2[out2.length - 1].x && out2[0].y === out2[out2.length - 1].y) out2.pop();
  if (out2.length < 3) return null;
  const a = area2(out2);
  if (a === 0) return null;
  return a > 0 ? out2 : out2.reverse();
}
function arcPoints(v, w, n1, sweep, first, last, fromCentre) {
  const m = arcSteps(Math.abs(sweep), w);
  const pts = fromCentre ? [v, first] : [first];
  for (let k = 1; k < m; k += 1) {
    const t = ratio(sweep * k, m, "count");
    const n2 = rot(n1, t.ok ? t.value : 0);
    pts.push({ x: v.x + n2.x * w, y: v.y + n2.y * w });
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
  const cross2 = u1.x * u2.y - u1.y * u2.x;
  const dot = u1.x * u2.x + u1.y * u2.y;
  const theta = turn === 0 ? PI : dmath.atan2(Math.abs(cross2), dot);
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
    return chains.map((c) => c.map(() => halfWidthCm));
  }
  const total = chains.reduce((s, c) => s + c.length, 0);
  if (halfWidthCm.length !== total) bad();
  const out2 = [];
  let k = 0;
  for (const c of chains) {
    const ws = [];
    for (let i = 0; i < c.length; i += 1) {
      const w = halfWidthCm[k];
      k += 1;
      if (!(w >= 0 && w < Infinity)) bad();
      ws.push(w);
    }
    out2.push(ws);
  }
  return out2;
}
function bufferParts(chains, halfWidthCm, joins, ends) {
  if (joins !== "round" && joins !== "square" && joins !== "miter") throw new RangeError(`buffer: unknown join ${String(joins)}`);
  if (ends !== "round" && ends !== "square" && ends !== "flat") throw new RangeError(`buffer: unknown end ${String(ends)}`);
  for (const c of chains) {
    const bad = offLattice(c);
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
      const q2 = pts[pts.length - 1];
      if (q2 !== void 0 && q2.x === p.x && q2.y === p.y) return;
      pts.push({ x: p.x, y: p.y });
      ws.push(widths[ci][i]);
    });
    const n2 = pts.length;
    if (n2 < 2) return;
    const dirs = [];
    for (let i = 0; i + 1 < n2; i += 1) dirs.push(unitOf({ x: pts[i + 1].x - pts[i].x, y: pts[i + 1].y - pts[i].y }));
    if (ws[0] > 0) push(endPoints(pts[0], { x: -dirs[0].x, y: -dirs[0].y }, ws[0], ends));
    for (let i = 0; i + 1 < n2; i += 1) {
      const p = pts[i];
      const q2 = pts[i + 1];
      const u = dirs[i];
      if (i > 0 && ws[i] > 0) {
        const a = pts[i - 1];
        const o = orient2d(a.x, a.y, p.x, p.y, q2.x, q2.y);
        const forward = (p.x - a.x) * (q2.x - p.x) + (p.y - a.y) * (q2.y - p.y);
        if (!(o === 0 && forward > 0)) push(joinPoints(p, dirs[i - 1], u, o > 0 ? 1 : o < 0 ? -1 : 0, ws[i], joins));
      }
      push([left(p, u, ws[i]), p, right(p, u, ws[i]), right(q2, u, ws[i + 1]), q2, left(q2, u, ws[i + 1])]);
    }
    if (ws[n2 - 1] > 0) push(endPoints(pts[n2 - 1], dirs[n2 - 2], ws[n2 - 1], ends));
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

// ../../../s9-wt/plat/vendor/simplex-noise@4.0.3/dist/esm/simplex-noise.js
var SQRT3 = /* @__PURE__ */ Math.sqrt(3);
var SQRT5 = /* @__PURE__ */ Math.sqrt(5);
var F2 = 0.5 * (SQRT3 - 1);
var G2 = (3 - SQRT3) / 6;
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

// ../../../s9-wt/plat/packages/kernel/src/adapters/simplex-noise.ts
var SIMPLEX2_DRAWS = 255;
function seededSimplex2(stream) {
  return createNoise2D(() => stream.float01());
}

// ../../../s9-wt/plat/packages/kernel/src/noise/index.ts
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
  for (let n2 = 1; n2 <= octaves; n2 += 1) {
    sum += a;
    a *= gain;
    const inv = ratio(1, sum, "count");
    if (!inv.ok) return err(inv.code, inv.detail);
    invSum[n2] = inv.value;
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
function checkOctaves(n2, s, what) {
  if (!(Number.isInteger(n2) && n2 >= 1 && n2 <= s.octaves)) {
    throw new RangeError(`${what}: ${String(n2)} octaves, the sampler holds 1 \u2026 ${String(s.octaves)}`);
  }
}
function octaveNorm(octaves, stream) {
  const s = held(stream);
  checkOctaves(octaves, s, "octaveNorm");
  return s.invSum[octaves];
}
function octaveRow(out2, x0, dx, n2, y2, octave, stream) {
  const s = held(stream);
  if (!(Number.isInteger(octave) && octave >= 0 && octave < s.octaves)) {
    throw new RangeError(`octaveRow: octave ${String(octave)}, the sampler holds 0 \u2026 ${String(s.octaves - 1)}`);
  }
  if (!(Number.isInteger(n2) && n2 >= 0 && n2 <= out2.length)) throw new RangeError(`octaveRow: ${String(n2)} values into ${String(out2.length)}`);
  const f2 = s.freq[octave];
  const a = s.amp[octave];
  const field = s.fields[octave];
  const ox = s.offX[octave];
  const yy = y2 * f2 + s.offY[octave];
  for (let i = 0; i < n2; i += 1) out2[i] = a * field((x0 + i * dx) * f2 + ox, yy);
}
function fbmRow(out2, x0, dx, n2, y2, octaves, stream) {
  const s = held(stream);
  checkOctaves(octaves, s, "fbmRow");
  if (!(Number.isInteger(n2) && n2 >= 0 && n2 <= out2.length)) throw new RangeError(`fbmRow: ${String(n2)} values into ${String(out2.length)}`);
  const inv = s.invSum[octaves];
  for (let i = 0; i < n2; i += 1) {
    const x = x0 + i * dx;
    let sum = 0;
    for (let o = 0; o < octaves; o += 1) {
      const f2 = s.freq[o];
      sum += s.amp[o] * s.fields[o](x * f2 + s.offX[o], y2 * f2 + s.offY[o]);
    }
    out2[i] = sum * inv;
  }
}

// ../../../s9-wt/plat/packages/site/src/terrain/range.ts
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
  writeRow(start, values, n2) {
    if (!(Number.isInteger(start) && Number.isInteger(n2) && start >= 0 && n2 >= 0 && n2 <= values.length && start + n2 <= this.heights.length)) {
      throw new RangeError(`height write: cells ${String(start)} \u2026 ${String(start + n2 - 1)} outside the raster`);
    }
    const h = this.heights;
    for (let i = 0; i < n2; i += 1) h[start + i] = this.checked(values[i]);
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

// ../../../s9-wt/plat/packages/site/src/terrain/sampler.ts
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
      const n2 = hydro.cols * hydro.rows;
      if (!(n2 > 0 && terrain.flowDir.length === n2 && terrain.flowAccum.length === n2 && invHydro.ok)) {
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

// ../../../s9-wt/plat/packages/site/src/terrain/grid.ts
function arenaReach(frame) {
  const reach = 0.5 + frame.marginShare;
  return { x: Math.ceil(frame.widthCm * reach), y: Math.ceil(frame.heightCm * reach) };
}
function rasterGrid(t) {
  return { cellCm: t.cellCm, cols: t.cols, rows: t.rows, originX: t.originX, originY: t.originY };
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
function cellCentre(g, c, invCols2) {
  const i = c % g.cols;
  const j = Math.round((c - i) * invCols2);
  return { x: centreX(g, i), y: centreY(g, j) };
}

// ../../../s9-wt/plat/packages/site/src/hydro/field.ts
var D8_DX = Object.freeze([1, 1, 0, -1, -1, -1, 0, 1]);
var D8_DY = Object.freeze([0, 1, 1, 1, 0, -1, -1, -1]);
var D8_NAMES = Object.freeze(["E", "NE", "N", "NW", "W", "SW", "S", "SE"]);
var NO_FLOW = 255;
function pointCm(x, y2) {
  return { x, y: y2 };
}
function cellCount(g) {
  return g.cols * g.rows;
}
function invOfCols(cols) {
  const r = ratio(1, cols, "count");
  if (!r.ok) throw new RangeError(`hydro grid: ${String(cols)} columns`);
  return r.value;
}
function invCols(g) {
  return invOfCols(g.cols);
}
function rowOf(c, i, inv) {
  return Math.round((c - i) * inv);
}
function onBorder(g, i, j) {
  return i === 0 || j === 0 || i === g.cols - 1 || j === g.rows - 1;
}
function outwardCode(g, i, j) {
  const w = i === 0;
  const e = i === g.cols - 1;
  const s = j === 0;
  const n2 = j === g.rows - 1;
  if (s && w) return 5;
  if (s && e) return 7;
  if (n2 && w) return 3;
  if (n2 && e) return 1;
  if (w) return 4;
  if (e) return 0;
  if (s) return 6;
  if (n2) return 2;
  return -1;
}
function codeOf(i, j, i2, j2) {
  const dx = i2 - i;
  const dy = j2 - j;
  for (let k = 0; k < 8; k += 1) if (D8_DX[k] === dx && D8_DY[k] === dy) return k;
  return -1;
}
function hydroField(terrain, grid) {
  const n2 = cellCount(grid);
  const heights = new Int32Array(n2);
  const out2 = heightWriter(heights, terrain.reliefLimitCm);
  const sampler = terrainSampler(terrain, 1);
  for (let j = 0; j < grid.rows; j += 1) {
    const y2 = centreY(grid, j);
    for (let i = 0; i < grid.cols; i += 1) {
      out2.write(j * grid.cols + i, sampler.heightAt(pointCm(centreX(grid, i), y2)));
    }
  }
  return {
    grid,
    limitCm: terrain.reliefLimitCm,
    heightCm: heights,
    filledCm: new Int32Array(0),
    flatRank: new Uint32Array(0),
    flowDir: new Uint8Array(0),
    flowAccum: new Uint32Array(0)
  };
}

// ../../../s9-wt/plat/packages/site/src/hydro/flood.ts
var NONE = 4294967295;
function priorityFlood(grid, lakeThresholdCm = Infinity) {
  const g = grid.grid;
  const cols = g.cols;
  const rows = g.rows;
  const n2 = cellCount(g);
  const h = grid.heightCm;
  if (h.length !== n2 || n2 === 0) throw new RangeError("priorityFlood: the heights do not match the grid");
  let lo2 = h[0];
  let hi2 = h[0];
  for (let c = 1; c < n2; c += 1) {
    const v = h[c];
    if (v < lo2) lo2 = v;
    if (v > hi2) hi2 = v;
  }
  const filled = new Int32Array(n2);
  const out2 = heightWriter(filled, grid.limitCm);
  const head = new Uint32Array(hi2 - lo2 + 1).fill(NONE);
  const next = new Uint32Array(n2);
  const closed = new Uint8Array(n2);
  const inv = invCols(g);
  let taken = 0;
  for (let j = 0; j < rows; j += 1) {
    for (let i = 0; i < cols; i += 1) {
      if (!onBorder(g, i, j)) continue;
      const c = j * cols + i;
      closed[c] = 1;
      out2.write(c, h[c]);
      const b = h[c] - lo2;
      next[c] = head[b];
      head[b] = c;
    }
  }
  for (let b = 0; b < head.length; ) {
    const c = head[b];
    if (c === NONE) {
      b += 1;
      continue;
    }
    head[b] = next[c];
    taken += 1;
    const level = b + lo2;
    const ci = c % cols;
    const cj = Math.round((c - ci) * inv);
    for (let k = 0; k < 8; k += 1) {
      const i = ci + D8_DX[k];
      const j = cj + D8_DY[k];
      if (i < 0 || j < 0 || i >= cols || j >= rows) continue;
      const m = j * cols + i;
      if (closed[m] === 1) continue;
      closed[m] = 1;
      const f2 = h[m] > level ? h[m] : level;
      out2.write(m, f2);
      const fb = f2 - lo2;
      next[m] = head[fb];
      head[fb] = m;
    }
  }
  grid.filledCm = filled;
  const { depressions, lakeMask } = depressionsOf(grid, lakeThresholdCm);
  return { depressions, lakeMask, cells: taken };
}
function depressionsOf(grid, lakeThresholdCm) {
  const g = grid.grid;
  const cols = g.cols;
  const rows = g.rows;
  const n2 = cellCount(g);
  const h = grid.heightCm;
  const f2 = grid.filledCm;
  const seen = new Uint8Array(n2);
  const lakeMask = new Uint8Array(n2);
  const queue = new Uint32Array(n2);
  const inv = invCols(g);
  const out2 = [];
  for (let s = 0; s < n2; s += 1) {
    if (seen[s] === 1 || !(f2[s] > h[s])) continue;
    const level = f2[s];
    let qh = 0;
    let qt = 0;
    queue[qt] = s;
    qt += 1;
    seen[s] = 1;
    let lowest = s;
    while (qh < qt) {
      const c = queue[qh];
      qh += 1;
      if (h[c] < h[lowest]) lowest = c;
      const ci = c % cols;
      const cj = Math.round((c - ci) * inv);
      for (let k = 0; k < 8; k += 1) {
        const i = ci + D8_DX[k];
        const j = cj + D8_DY[k];
        if (i < 0 || j < 0 || i >= cols || j >= rows) continue;
        const m = j * cols + i;
        if (seen[m] === 1 || f2[m] !== level || !(f2[m] > h[m])) continue;
        seen[m] = 1;
        queue[qt] = m;
        qt += 1;
      }
    }
    const depthCm = level - h[lowest];
    const lake = depthCm > lakeThresholdCm;
    if (lake) for (let q2 = 0; q2 < qt; q2 += 1) lakeMask[queue[q2]] = 1;
    out2.push({ first: s, cells: qt, spillCm: level, depthCm, lowest, lake });
  }
  return { depressions: out2, lakeMask };
}

// ../../../s9-wt/plat/packages/site/src/hydro/flats.ts
function hasLower(f2, cols, rows, c, i, j) {
  const v = f2[c];
  for (let k = 0; k < 8; k += 1) {
    const x = i + D8_DX[k];
    const y2 = j + D8_DY[k];
    if (x < 0 || y2 < 0 || x >= cols || y2 >= rows) continue;
    if (f2[y2 * cols + x] < v) return true;
  }
  return false;
}
function resolveFlats(grid) {
  const g = grid.grid;
  const cols = g.cols;
  const rows = g.rows;
  const n2 = cellCount(g);
  const f2 = grid.filledCm;
  if (f2.length !== n2) throw new RangeError("resolveFlats: the field is not flooded (priorityFlood first)");
  const inv = invCols(g);
  const flat = new Uint8Array(n2);
  let flatCells = 0;
  for (let j = 0; j < rows; j += 1) {
    for (let i = 0; i < cols; i += 1) {
      const c = j * cols + i;
      if (onBorder(g, i, j)) continue;
      if (!hasLower(f2, cols, rows, c, i, j)) {
        flat[c] = 1;
        flatCells += 1;
      }
    }
  }
  const rank = new Uint32Array(n2);
  grid.flatRank = rank;
  if (flatCells === 0) return { flatCells: 0, flats: 0, unresolved: 0 };
  const low = [];
  const high = [];
  for (let j = 0; j < rows; j += 1) {
    for (let i = 0; i < cols; i += 1) {
      const c = j * cols + i;
      const v = f2[c];
      for (let k = 0; k < 8; k += 1) {
        const x = i + D8_DX[k];
        const y2 = j + D8_DY[k];
        if (x < 0 || y2 < 0 || x >= cols || y2 >= rows) continue;
        const m = y2 * cols + x;
        if (flat[c] === 0 && flat[m] === 1 && f2[m] === v) {
          low.push(c);
          break;
        }
        if (flat[c] === 1 && f2[m] > v) {
          high.push(c);
          break;
        }
      }
    }
  }
  const label = new Uint32Array(n2);
  const queue = new Uint32Array(n2);
  let flats = 0;
  for (const s of low) {
    if (label[s] !== 0) continue;
    flats += 1;
    const v = f2[s];
    let qh = 0;
    let qt = 0;
    label[s] = flats;
    queue[qt] = s;
    qt += 1;
    while (qh < qt) {
      const c = queue[qh];
      qh += 1;
      const ci = c % cols;
      const cj = Math.round((c - ci) * inv);
      for (let k = 0; k < 8; k += 1) {
        const x = ci + D8_DX[k];
        const y2 = cj + D8_DY[k];
        if (x < 0 || y2 < 0 || x >= cols || y2 >= rows) continue;
        const m = y2 * cols + x;
        if (label[m] !== 0 || f2[m] !== v) continue;
        label[m] = flats;
        queue[qt] = m;
        qt += 1;
      }
    }
  }
  const away = new Uint32Array(n2);
  const flatHeight = new Uint32Array(flats + 1);
  bfs(high, (c) => label[c] !== 0, (c, step) => {
    away[c] = step;
    if (step > flatHeight[label[c]]) flatHeight[label[c]] = step;
  });
  let reached = 0;
  bfs(low, () => true, (c, step) => {
    if (flat[c] === 1) {
      rank[c] = 2 * step + (away[c] > 0 ? flatHeight[label[c]] - away[c] : 0);
      reached += 1;
    }
  });
  return { flatCells, flats, unresolved: flatCells - reached };
  function bfs(seeds, admit, visit) {
    const mark = new Uint8Array(n2);
    let qt = 0;
    for (const s of seeds) {
      if (mark[s] === 1 || !admit(s)) continue;
      mark[s] = 1;
      queue[qt] = s;
      qt += 1;
    }
    let qh = 0;
    let step = 1;
    let levelEnd = qt;
    while (qh < qt) {
      const c = queue[qh];
      qh += 1;
      visit(c, step);
      const ci = c % cols;
      const cj = Math.round((c - ci) * inv);
      for (let k = 0; k < 8; k += 1) {
        const x = ci + D8_DX[k];
        const y2 = cj + D8_DY[k];
        if (x < 0 || y2 < 0 || x >= cols || y2 >= rows) continue;
        const m = y2 * cols + x;
        if (mark[m] === 1 || flat[m] === 0 || label[m] !== label[c]) continue;
        mark[m] = 1;
        queue[qt] = m;
        qt += 1;
      }
      if (qh === levelEnd) {
        step += 1;
        levelEnd = qt;
      }
    }
  }
}

// ../../../s9-wt/plat/packages/site/src/hydro/d8.ts
function slopeKey(drop, k) {
  const d2 = drop * drop;
  return (k & 1) === 0 ? d2 * 2 : d2;
}
function flowCode(grid, f2, rank, i, j) {
  const g = grid.grid;
  const cols = g.cols;
  const rows = g.rows;
  const c = j * cols + i;
  const steep = steepest(f2, cols, rows, c, i, j);
  if (steep >= 0) return steep;
  if (onBorder(g, i, j)) return outwardCode(g, i, j);
  const v = f2[c];
  const own = rank[c];
  let best = -1;
  let bestRank = own;
  for (let k = 0; k < 8; k += 1) {
    const x = i + D8_DX[k];
    const y2 = j + D8_DY[k];
    if (x < 0 || y2 < 0 || x >= cols || y2 >= rows) continue;
    const m = y2 * cols + x;
    if (f2[m] !== v) continue;
    if (rank[m] < bestRank) {
      bestRank = rank[m];
      best = k;
    }
  }
  return best >= 0 ? best : NO_FLOW;
}
function d8(grid) {
  const g = grid.grid;
  const n2 = cellCount(g);
  const f2 = grid.filledCm;
  const rank = grid.flatRank;
  if (f2.length !== n2 || rank.length !== n2) throw new RangeError("d8: the field is not flooded and resolved (priorityFlood, resolveFlats first)");
  const dir = new Uint8Array(n2);
  let undefinedCells = 0;
  for (let j = 0; j < g.rows; j += 1) {
    for (let i = 0; i < g.cols; i += 1) {
      const k = flowCode(grid, f2, rank, i, j);
      dir[j * g.cols + i] = k;
      if (k === NO_FLOW) undefinedCells += 1;
    }
  }
  grid.flowDir = dir;
  return { cells: n2, undefinedCells };
}
function downstream(grid, c, i, j) {
  const k = grid.flowDir[c];
  if (k === NO_FLOW) return -1;
  const x = i + D8_DX[k];
  const y2 = j + D8_DY[k];
  if (x < 0 || y2 < 0 || x >= grid.grid.cols || y2 >= grid.grid.rows) return -1;
  return y2 * grid.grid.cols + x;
}
function accumulate(grid) {
  const g = grid.grid;
  const cols = g.cols;
  const n2 = cellCount(g);
  if (grid.flowDir.length !== n2) throw new RangeError("accumulate: the field has no directions (d8 first)");
  const inv = invCols(g);
  const into = new Uint32Array(n2);
  const target = new Float64Array(n2);
  for (let c = 0; c < n2; c += 1) {
    const i = c % cols;
    const t = downstream(grid, c, i, Math.round((c - i) * inv));
    target[c] = t;
    if (t >= 0) into[t] += 1;
  }
  const acc = new Uint32Array(n2).fill(1);
  const queue = new Uint32Array(n2);
  let qt = 0;
  for (let c = 0; c < n2; c += 1) {
    if (into[c] === 0) {
      queue[qt] = c;
      qt += 1;
    }
  }
  let qh = 0;
  while (qh < qt) {
    const c = queue[qh];
    qh += 1;
    const t = target[c];
    if (t < 0) continue;
    acc[t] += acc[c];
    into[t] -= 1;
    if (into[t] === 0) {
      queue[qt] = t;
      qt += 1;
    }
  }
  if (qt !== n2) throw new Error(`accumulate: ${String(n2 - qt)} cells lie on a drainage cycle`);
  grid.flowAccum = acc;
  return { cells: n2 };
}
function recomputeCorridors(grid, corridors) {
  const g = grid.grid;
  const cols = g.cols;
  const rows = g.rows;
  const n2 = cellCount(g);
  const inv = invCols(g);
  const inCorridor = new Uint8Array(n2);
  const f2 = grid.filledCm;
  const lowered = /* @__PURE__ */ new Map();
  for (const cor of corridors) {
    if (cor.cells.length !== cor.bedCm.length) throw new RangeError("recomputeCorridors: one bed per corridor cell");
    for (let q2 = 0; q2 < cor.cells.length; q2 += 1) {
      const c = cor.cells[q2];
      inCorridor[c] = 1;
      const b = cor.bedCm[q2];
      lowered.set(c, b < f2[c] ? b : f2[c]);
    }
  }
  const surface2 = grid.filledCm;
  const writer = heightWriter(surface2, grid.limitCm);
  for (const [c, b] of lowered) writer.write(c, b);
  let corridorCells = 0;
  for (const cor of corridors) {
    const cs = cor.cells;
    for (let q2 = 0; q2 < cs.length; q2 += 1) {
      const c = cs[q2];
      const ci = c % cols;
      const cj = rowOf(c, ci, inv);
      let code;
      if (q2 + 1 < cs.length) {
        const m = cs[q2 + 1];
        const mi = m % cols;
        code = codeOf(ci, cj, mi, rowOf(m, mi, inv));
      } else if (cor.exit >= 0) {
        const mi = cor.exit % cols;
        code = codeOf(ci, cj, mi, rowOf(cor.exit, mi, inv));
      } else {
        code = outwardCode(g, ci, cj);
      }
      if (code < 0) throw new RangeError(`recomputeCorridors: corridor cell ${String(c)} does not step to an 8-neighbour`);
      grid.flowDir[c] = code;
      grid.flatRank[c] = 0;
      corridorCells += 1;
    }
  }
  let neighbours = 0;
  const done = new Uint8Array(n2);
  for (const cor of corridors) {
    for (const c of cor.cells) {
      const ci = c % cols;
      const cj = rowOf(c, ci, inv);
      for (let k = 0; k < 8; k += 1) {
        const x = ci + D8_DX[k];
        const y2 = cj + D8_DY[k];
        if (x < 0 || y2 < 0 || x >= cols || y2 >= rows) continue;
        const m = y2 * cols + x;
        if (inCorridor[m] === 1 || done[m] === 1) continue;
        done[m] = 1;
        neighbours += 1;
        const best = steepest(surface2, cols, rows, m, x, y2);
        if (best >= 0) {
          grid.flowDir[m] = best;
          grid.flatRank[m] = 0;
        }
      }
    }
  }
  return { corridorCells, neighbours };
}
function steepest(f2, cols, rows, c, i, j) {
  const v = f2[c];
  let best = -1;
  let bestKey = 0;
  for (let k = 0; k < 8; k += 1) {
    const x = i + D8_DX[k];
    const y2 = j + D8_DY[k];
    if (x < 0 || y2 < 0 || x >= cols || y2 >= rows) continue;
    const drop = v - f2[y2 * cols + x];
    if (drop <= 0) continue;
    const key = slopeKey(drop, k);
    if (key > bestKey) {
      bestKey = key;
      best = k;
    }
  }
  return best;
}

// ../../../s9-wt/plat/packages/site/src/hydro/course.ts
function lengthQuotient(num, den) {
  const r = ratio(num, den, "length");
  if (!r.ok) throw new RangeError(`course: a length of ${String(den)} cm`);
  return r.value;
}
function chaikin(points, rounds) {
  let cur = points.map((p) => ({ x: p.x, y: p.y }));
  for (let r = 0; r < rounds && cur.length > 2; r += 1) {
    const out2 = [cur[0]];
    for (let i = 0; i + 1 < cur.length; i += 1) {
      const a = cur[i];
      const b = cur[i + 1];
      out2.push({ x: 0.75 * a.x + 0.25 * b.x, y: 0.75 * a.y + 0.25 * b.y });
      out2.push({ x: 0.25 * a.x + 0.75 * b.x, y: 0.25 * a.y + 0.75 * b.y });
    }
    out2.push(cur[cur.length - 1]);
    cur = out2;
  }
  return cur;
}
function rounded(points) {
  const out2 = [];
  for (const p of points) {
    const x = Math.round(p.x);
    const y2 = Math.round(p.y);
    const last = out2[out2.length - 1];
    if (last !== void 0 && last.x === x && last.y === y2) continue;
    out2.push({ x: x === 0 ? 0 : x, y: y2 === 0 ? 0 : y2 });
  }
  return out2;
}
function arcLengths(points) {
  const out2 = new Float64Array(points.length);
  for (let i = 1; i < points.length; i += 1) {
    const dx = points[i].x - points[i - 1].x;
    const dy = points[i].y - points[i - 1].y;
    out2[i] = out2[i - 1] + Math.sqrt(dx * dx + dy * dy);
  }
  return out2;
}
function pointAtArc(points, arcs, s) {
  const n2 = points.length;
  if (s <= 0 || n2 === 1) return { x: points[0].x, y: points[0].y };
  if (s >= arcs[n2 - 1]) return { x: points[n2 - 1].x, y: points[n2 - 1].y };
  let i = 1;
  while (i < n2 - 1 && arcs[i] < s) i += 1;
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
function cellIndexAt(g, x, y2) {
  const { i, j } = cellAt(g, x, y2);
  return j * g.cols + i;
}
function cellAt(g, x, y2) {
  let i = Math.floor(lengthQuotient(x - g.originX, g.cellCm));
  let j = Math.floor(lengthQuotient(y2 - g.originY, g.cellCm));
  if (i < 0) i = 0;
  if (j < 0) j = 0;
  if (i > g.cols - 1) i = g.cols - 1;
  if (j > g.rows - 1) j = g.rows - 1;
  return { i, j };
}
function rasterise(g, points, loopErase) {
  const cells = [];
  const at = [];
  const pos = /* @__PURE__ */ new Map();
  const push = (x, y2) => {
    const { i, j } = cellAt(g, x, y2);
    const c = j * g.cols + i;
    if (cells.length > 0 && cells[cells.length - 1] === c) return;
    if (loopErase) {
      const seen = pos.get(c);
      if (seen !== void 0) {
        for (let k = seen + 1; k < cells.length; k += 1) pos.delete(cells[k]);
        cells.length = seen + 1;
        for (let v = 0; v < at.length; v += 1) if (at[v] > seen) at[v] = seen;
        return;
      }
      pos.set(c, cells.length);
    }
    cells.push(c);
  };
  const half3 = g.cellCm * 0.5;
  for (let v = 0; v < points.length; v += 1) {
    const b = points[v];
    if (v > 0) {
      const a = points[v - 1];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.sqrt(dx * dx + dy * dy);
      const steps = Math.max(1, Math.ceil(lengthQuotient(len, half3)));
      for (let s = 1; s < steps; s += 1) {
        const t = ratio(s, steps, "count");
        const tv = t.ok ? t.value : 0;
        push(a.x + dx * tv, a.y + dy * tv);
      }
    }
    push(b.x, b.y);
    at.push(cells.length - 1);
  }
  return { cells, at };
}

// ../../../s9-wt/plat/packages/site/src/hydro/carve.ts
function rasterGeom(t) {
  return rasterGrid(t);
}
function planCarve(terrain, course, carveMaxCm) {
  const g = rasterGeom(terrain);
  const { cells, at } = rasterise(g, course, true);
  const h = terrain.heightCm;
  const bedCm = [];
  let bed = Infinity;
  let maxCarveCm = 0;
  let exceedCell = -1;
  for (let k = 0; k < cells.length; k += 1) {
    const v = h[cells[k]];
    if (v < bed) bed = v;
    bedCm.push(bed);
    const cut2 = v - bed;
    if (cut2 > maxCarveCm) maxCarveCm = cut2;
    if (cut2 > carveMaxCm && exceedCell < 0) exceedCell = k;
  }
  const vertexBedCm = at.map((k) => bedCm[k]);
  let firstExceed = -1;
  if (exceedCell >= 0) {
    for (let v = 0; v < at.length; v += 1) {
      if (at[v] >= exceedCell) {
        firstExceed = v;
        break;
      }
    }
    if (firstExceed < 0) firstExceed = at.length - 1;
  }
  return { cells, bedCm, vertexBedCm, maxCarveCm, firstExceed };
}
var JointBed = class {
  /** `before`: the height raster before any carve (read, never written). */
  constructor(before2, carveMaxCm) {
    this.before = before2;
    this.carveMaxCm = carveMaxCm;
  }
  before;
  carveMaxCm;
  bed = /* @__PURE__ */ new Map();
  chains = [];
  /** The beds with `chain` laid beside the admitted chains, or null when a cell would be cut past the cap. */
  settle(chain) {
    const bed = new Map(this.bed);
    const all = [...this.chains, chain];
    let changed = true;
    while (changed) {
      changed = false;
      for (const ch of all) {
        let run = Infinity;
        for (const c of ch) {
          const now = bed.get(c);
          const v = now ?? this.before[c];
          if (v < run) run = v;
          if (now === void 0 || run < now) {
            if (now !== void 0) changed = true;
            bed.set(c, run);
          }
        }
      }
    }
    for (const [c, v] of bed) if (this.before[c] - v > this.carveMaxCm) return null;
    return bed;
  }
  /** Whether `chain` can be laid beside the admitted chains within the cap. Changes nothing. */
  fits(chain) {
    return this.settle(chain) !== null;
  }
  /** Lays `chain` beside the admitted chains when it fits (true); otherwise changes nothing (false). */
  add(chain) {
    const bed = this.settle(chain);
    if (bed === null) return false;
    this.bed = bed;
    this.chains.push(chain);
    return true;
  }
  /** Whether raster cell c lies on an admitted chain (a centreline cell). */
  has(c) {
    return this.bed.has(c);
  }
  /** The bed of raster cell c: its joint bed on an admitted chain, else its height before any carve. */
  bedOf(c) {
    return this.bed.get(c) ?? this.before[c];
  }
  /** The admitted beds, in the order their cells were first laid. */
  entries() {
    return this.bed.entries();
  }
};
function carveJoint(terrain, before2, beds, courses, carveMaxCm) {
  const g = rasterGeom(terrain);
  const h = terrain.heightCm;
  const out2 = heightWriter(h, terrain.reliefLimitCm);
  for (const [c, v] of beds.entries()) if (h[c] !== v) out2.write(c, v);
  for (const { course, halfWidthCm } of courses) {
    if (halfWidthCm.length !== course.length) throw new RangeError("carveJoint: one half-width per course vertex");
    const { cells, at } = rasterise(g, course, true);
    if (!beds.has(cells[0])) continue;
    const channel = /* @__PURE__ */ new Map();
    for (let v = 0; v + 1 < course.length; v += 1) {
      const a = course[v];
      const b = course[v + 1];
      const r = Math.max(halfWidthCm[v], halfWidthCm[v + 1]);
      const r2 = r * r;
      const bed = beds.bedOf(cells[at[v]]);
      const lo2 = cellAt(g, Math.min(a.x, b.x) - r, Math.min(a.y, b.y) - r);
      const hi2 = cellAt(g, Math.max(a.x, b.x) + r, Math.max(a.y, b.y) + r);
      for (let j = lo2.j; j <= hi2.j; j += 1) {
        const y2 = centreY(g, j);
        for (let i = lo2.i; i <= hi2.i; i += 1) {
          const c = j * g.cols + i;
          if (beds.has(c)) continue;
          const x = centreX(g, i);
          if (pointSegDist2({ x, y: y2 }, a, b) > r2) continue;
          const now = h[c];
          if (now <= bed) continue;
          const floor = before2[c] - carveMaxCm;
          const target = bed > floor ? bed : floor;
          if (target >= now) continue;
          const prev = channel.get(c);
          if (prev === void 0 || target < prev) channel.set(c, target);
        }
      }
    }
    for (const [c, v] of channel) out2.write(c, v);
  }
  return out2.warnings();
}

// ../../../s9-wt/plat/packages/site/src/hydro/params.ts
var MEANDER_SAME_SIDE = 0.2;
var MEANDER_MIN_SHARE = 0.4;
var KNOT_DEVIATION_CELLS = 1;
var SURFACE_CAP_SHARE = 0.5;
var CHAIKIN_ROUNDS = 3;
var RETRACE_MAX = 3;
var CORE_SHARE = 0.25;
var ESTUARY_LENGTH_M = 400;
var ESTUARY_FACTOR = 2.5;
var BANK_EASE_SHARE = 0.125;
function hydroParams(tables, rung) {
  const t = tables.table("terrain");
  const band = (cell) => {
    const [lo2, hi2] = t.pair("river", cell);
    return Object.freeze([lo2 * 100, hi2 * 100]);
  };
  return Object.freeze({
    rung,
    hydroCellCm: t.num(rung, "hydroCellM") * 100,
    hydroCoarseCellCm: t.num(rung, "hydroCoarseCellM") * 100,
    carveMaxCm: t.num(rung, "carveMaxCm"),
    w0Cm: t.num("river", "w0M") * 100,
    exponent: t.num("river", "exponent"),
    riverBandCm: band("widthBandM.river"),
    tributaryBandCm: band("widthBandM.tributary"),
    controlSpacingCm: t.num("river", "controlSpacingM") * 100,
    lakeThresholdCm: t.num("river", "lakeThresholdCm")
  });
}

// ../../../s9-wt/plat/packages/site/src/hydro/surface.ts
var NO_PARENT = 4294967295;
function surfaceCapCm(carveMaxCm) {
  return Math.floor(carveMaxCm * SURFACE_CAP_SHARE);
}
function riverSurface(field, outlet, walls, capCm) {
  const g = field.grid;
  const cols = g.cols;
  const rows = g.rows;
  const n2 = cellCount(g);
  const h = field.heightCm;
  if (h.length !== n2 || outlet.length !== n2 || walls.length !== n2) throw new RangeError("riverSurface: the masks do not match the grid");
  let lo2 = h[0];
  let hi2 = h[0];
  for (let c = 1; c < n2; c += 1) {
    const v = h[c];
    if (v < lo2) lo2 = v;
    if (v > hi2) hi2 = v;
  }
  const head = new Uint32Array(hi2 - lo2 + 1).fill(NO_PARENT);
  const tail = new Uint32Array(hi2 - lo2 + 1).fill(NO_PARENT);
  const next = new Uint32Array(n2).fill(NO_PARENT);
  const levelCm = new Int32Array(n2);
  const level = heightWriter(levelCm, field.limitCm);
  const admitted = new Uint8Array(n2);
  const parent = new Uint32Array(n2).fill(NO_PARENT);
  const seeds = new Uint8Array(n2);
  const push = (c, at) => {
    level.write(c, at);
    admitted[c] = 1;
    const b = at - lo2;
    next[c] = NO_PARENT;
    if (tail[b] === NO_PARENT) head[b] = c;
    else next[tail[b]] = c;
    tail[b] = c;
  };
  for (let c = 0; c < n2; c += 1) {
    if (outlet[c] === 1 && walls[c] === 0) {
      seeds[c] = 1;
      push(c, h[c]);
    }
  }
  const inv = invCols(g);
  for (let b = 0; b < head.length; ) {
    const c = head[b];
    if (c === NO_PARENT) {
      b += 1;
      continue;
    }
    head[b] = next[c];
    if (head[b] === NO_PARENT) tail[b] = NO_PARENT;
    const lv = b + lo2;
    const ci = c % cols;
    const cj = Math.round((c - ci) * inv);
    for (let k = 0; k < 8; k += 1) {
      const i = ci + D8_DX[k];
      const j = cj + D8_DY[k];
      if (i < 0 || j < 0 || i >= cols || j >= rows) continue;
      const m = j * cols + i;
      if (admitted[m] === 1 || walls[m] === 1) continue;
      const f2 = h[m] > lv ? h[m] : lv;
      if (f2 - h[m] > capCm) continue;
      parent[m] = c;
      push(m, f2);
    }
  }
  return { levelCm, admitted, parent, outlet: seeds };
}

// ../../../s9-wt/plat/packages/site/src/hydro/trace.ts
var MeanderDraws = class {
  constructor(stream) {
    this.stream = stream;
  }
  stream;
  sides = [0];
  shares = [0];
  /** Knot k's side (+1 left of the line, −1 right) and its share of half the spacing, in [MEANDER_MIN_SHARE, 1]. */
  get(k) {
    while (this.sides.length <= k) {
      const u1 = this.stream.float01();
      const u2 = this.stream.float01();
      const prev = this.sides[this.sides.length - 1];
      const side = prev === 0 ? u1 < 0.5 ? 1 : -1 : u1 < MEANDER_SAME_SIDE ? prev : -prev;
      this.sides.push(side);
      this.shares.push(MEANDER_MIN_SHARE + (1 - MEANDER_MIN_SHARE) * u2);
    }
    return { side: this.sides[k], share: this.shares[k] };
  }
};
function edgePoint(g, cell, reach, code) {
  let { x, y: y2 } = cellCentre(g, cell, invOfCols(g.cols));
  const dx = code < 0 ? 0 : D8_DX[code];
  const dy = code < 0 ? 0 : D8_DY[code];
  if (dx > 0) x = reach.x;
  if (dx < 0) x = -reach.x;
  if (dy > 0) y2 = reach.y;
  if (dy < 0) y2 = -reach.y;
  if (x > reach.x) x = reach.x;
  if (x < -reach.x) x = -reach.x;
  if (y2 > reach.y) y2 = reach.y;
  if (y2 < -reach.y) y2 = -reach.y;
  return { x: Math.round(x), y: Math.round(y2) };
}
function descentLine(field, surface2, start, stop, events) {
  const g = field.grid;
  const cols = g.cols;
  const rows = g.rows;
  const n2 = cellCount(g);
  const inv = invCols(g);
  const h = field.heightCm;
  const lv = surface2.levelCm;
  const adm = surface2.admitted;
  const visited = new Uint8Array(n2);
  const cells = [start];
  visited[start] = 1;
  const joinBeside = (ci, cj) => {
    if (stop === void 0) return -1;
    for (let k = 0; k < 8; k += 1) {
      const x = ci + D8_DX[k];
      const y2 = cj + D8_DY[k];
      if (x < 0 || y2 < 0 || x >= cols || y2 >= rows) continue;
      const m = y2 * cols + x;
      if (stop[m] === 1) return m;
    }
    return -1;
  };
  const step = (c2, ci, cj) => {
    const own = adm[c2] === 1 ? lv[c2] : h[c2];
    let best = -1;
    let bestKey = 0;
    let lowest = -1;
    for (let k = 0; k < 8; k += 1) {
      const x = ci + D8_DX[k];
      const y2 = cj + D8_DY[k];
      if (x < 0 || y2 < 0 || x >= cols || y2 >= rows) continue;
      const m = y2 * cols + x;
      if (adm[m] === 0 || visited[m] === 1) continue;
      if (lowest < 0 || lv[m] < lv[lowest]) lowest = m;
      const drop = own - lv[m];
      if (drop <= 0) continue;
      const key = slopeKey(drop, k);
      if (key > bestKey) {
        bestKey = key;
        best = m;
      }
    }
    if (best >= 0) return best;
    if (adm[c2] === 1) {
      const p = surface2.parent[c2];
      return p !== NO_PARENT && visited[p] === 0 ? p : -1;
    }
    return lowest;
  };
  let sinkLevel = -1;
  let sinkLow = 0;
  const closeSink = () => {
    if (sinkLevel >= 0) events.push({ rung: "carve", value: sinkLevel - sinkLow });
    sinkLevel = -1;
  };
  let c = start;
  for (let guard = 0; guard < n2; guard += 1) {
    const ci = c % cols;
    const cj = rowOf(c, ci, inv);
    if (adm[c] === 1 && lv[c] > h[c]) {
      if (sinkLevel !== lv[c]) {
        closeSink();
        sinkLevel = lv[c];
        sinkLow = h[c];
      } else if (h[c] < sinkLow) sinkLow = h[c];
    } else closeSink();
    if (cells.length > 1) {
      const join = joinBeside(ci, cj);
      if (join >= 0) {
        closeSink();
        return { cells, end: { kind: "join", cell: join } };
      }
      if (surface2.outlet[c] === 1) {
        closeSink();
        return { cells, end: { kind: "frame", cell: c } };
      }
    }
    const m = step(c, ci, cj);
    if (m < 0) {
      closeSink();
      return { cells, end: { kind: "stuck", cell: c } };
    }
    visited[m] = 1;
    cells.push(m);
    c = m;
  }
  closeSink();
  return { cells, end: { kind: "stuck", cell: c } };
}
function inletMasks(g, inlet, stop) {
  const n2 = g.cols * g.rows;
  const ii = inlet % g.cols;
  const ij = rowOf(inlet, ii, invOfCols(g.cols));
  const edge = new Uint8Array(n2);
  const outlet = new Uint8Array(n2);
  for (let j = 0; j < g.rows; j += 1) {
    for (let i = 0; i < g.cols; i += 1) {
      if (!onBorder(g, i, j)) continue;
      const sameEdge = ii === 0 && i === 0 || ii === g.cols - 1 && i === g.cols - 1 || ij === 0 && j === 0 || ij === g.rows - 1 && j === g.rows - 1;
      if (sameEdge) edge[j * g.cols + i] = 1;
      else outlet[j * g.cols + i] = 1;
    }
  }
  if (stop !== void 0) {
    for (let c = 0; c < n2; c += 1) if (stop[c] === 1) outlet[c] = 1;
  }
  return { edge, outlet };
}
function centreOf(g, c) {
  return cellCentre(g, c, invOfCols(g.cols));
}
function knotsAlong(g, startAt, cells, endAt, firstOrdinal, draws, scale, opts) {
  const sp = opts.spacingCm * scale;
  const half3 = sp * 0.5;
  const sp2 = sp * sp;
  const half22 = half3 * half3;
  const tol = KNOT_DEVIATION_CELLS * g.cellCm;
  const tol2 = tol * tol;
  const bound = half3 - 1;
  const out2 = [];
  let ordinal = firstOrdinal;
  let prev = startAt;
  let from = 0;
  const bends = (q2) => {
    const b = centreOf(g, cells[q2]);
    for (let r = from + 1; r < q2; r += 1) if (pointSegDist2(centreOf(g, cells[r]), prev, b) > tol2) return true;
    return false;
  };
  for (let q2 = 1; q2 < cells.length; q2 += 1) {
    let pick = q2;
    if (q2 - 1 > from && bends(q2)) pick = q2 - 1;
    else {
      const b = centreOf(g, cells[q2]);
      const ddx = b.x - prev.x;
      const ddy = b.y - prev.y;
      if (ddx * ddx + ddy * ddy < sp2) continue;
    }
    q2 = pick;
    from = pick;
    const base = centreOf(g, cells[pick]);
    const dx = base.x - prev.x;
    const dy = base.y - prev.y;
    const d2 = dx * dx + dy * dy;
    const ex = endAt.x - base.x;
    const ey = endAt.y - base.y;
    if (ex * ex + ey * ey <= half22) break;
    const len = Math.sqrt(d2);
    const { side, share } = draws.get(ordinal);
    let mag = share * (len < sp ? len * 0.5 : half3);
    if (mag > bound) mag = bound;
    let at = { x: base.x, y: base.y };
    const ux = ratio(dx, len, "length");
    const uy = ratio(dy, len, "length");
    if (ux.ok && uy.ok) at = { x: base.x - uy.value * side * mag, y: base.y + ux.value * side * mag };
    const rx = opts.reach.x - 1;
    const ry = opts.reach.y - 1;
    at = { x: Math.round(Math.min(rx, Math.max(-rx, at.x))), y: Math.round(Math.min(ry, Math.max(-ry, at.y))) };
    const ox = at.x - base.x;
    const oy = at.y - base.y;
    out2.push({ ordinal, at, base, offsetCm: Math.sqrt(ox * ox + oy * oy) });
    ordinal += 1;
    prev = base;
  }
  return out2;
}
function knotVertices(course, knots) {
  const out2 = [];
  let from = 0;
  for (const k of knots) {
    let best = from;
    let bestD = Infinity;
    for (let v = from; v < course.length; v += 1) {
      const dx = course[v].x - k.at.x;
      const dy = course[v].y - k.at.y;
      const d = dx * dx + dy * dy;
      if (d < bestD) {
        bestD = d;
        best = v;
      }
    }
    out2.push(best);
    from = best;
  }
  return out2;
}
function traceRiver(grid, inlet, stream, opts) {
  const g = grid.grid;
  const draws = stream instanceof MeanderDraws ? stream : new MeanderDraws(stream);
  const events = [];
  const n2 = cellCount(g);
  let kept = [{ ordinal: 0, at: { x: inlet.at.x, y: inlet.at.y }, base: { x: inlet.at.x, y: inlet.at.y }, offsetCm: 0 }];
  let startCell = inlet.cell;
  const masks = inletMasks(g, inlet.cell, opts.stop);
  const closed = new Uint8Array(n2);
  let scale = 1;
  let last = null;
  for (let retrace = 0; retrace <= RETRACE_MAX; retrace += 1) {
    const walls = Uint8Array.from(masks.edge);
    for (let c = 0; c < n2; c += 1) if (closed[c] === 1) walls[c] = 1;
    if (startCell !== inlet.cell) walls[startCell] = 0;
    const surface3 = riverSurface(grid, masks.outlet, walls, surfaceCapCm(opts.carveMaxCm));
    const line2 = descentLine(grid, surface3, startCell, opts.stop, events);
    const endAt2 = lineEnd(g, line2, opts.reach);
    const startAt = kept[kept.length - 1].at;
    const fresh = knotsAlong(g, startAt, line2.cells, endAt2, kept.length, draws, scale, opts);
    const knots2 = [...kept, ...fresh];
    knots2.push({ ordinal: knots2.length, at: endAt2, base: endAt2, offsetCm: 0 });
    const course2 = rounded(chaikin(knots2.map((k) => k.at), CHAIKIN_ROUNDS));
    const touch = course2.length >= 4 ? firstSelfTouch(course2, opts.clearanceCm) : null;
    const plan2 = planCarve(opts.terrain, course2, opts.carveMaxCm);
    let failAt = -1;
    let cutAt = -1;
    let failure = null;
    if (touch !== null) {
      failAt = touch.i;
      cutAt = touch.j;
      failure = "touch";
    }
    if (plan2.firstExceed >= 0 && (cutAt < 0 || plan2.firstExceed < cutAt)) {
      failAt = plan2.firstExceed;
      cutAt = plan2.firstExceed;
      failure = "carve";
    }
    if (failure === null && line2.end.kind === "stuck") {
      failAt = course2.length - 1;
      cutAt = course2.length;
      failure = "stuck";
    }
    last = { ok: failure === null, failure, failAt, cutAt, course: course2, knots: knots2, plan: plan2, end: line2.end, scale, events };
    if (failure === null || retrace === RETRACE_MAX) break;
    const at = knotVertices(course2, knots2);
    let lastBefore = 0;
    for (let k = 0; k < knots2.length; k += 1) if (at[k] < failAt) lastBefore = k;
    const good = failure === "touch" ? 0 : Math.max(0, lastBefore - 1);
    const shut = lineFault(grid, opts, kept, line2.cells, endAt2, line2.end, failure);
    for (const c of shut) closed[c] = 1;
    kept = knots2.slice(0, good + 1);
    scale *= 0.5;
    events.push({ rung: "retrace", value: good, cause: failure, ...shut.length > 0 ? { closed: shut } : {} });
    const gk = kept[kept.length - 1].base;
    const kc = cellIndexAt(g, gk.x, gk.y);
    startCell = kept.length === 1 ? inlet.cell : kc;
  }
  if (last === null) throw new Error("traceRiver: no try ran");
  if (last.ok) return last;
  const surface2 = riverSurface(grid, masks.outlet, masks.edge, surfaceCapCm(opts.carveMaxCm));
  const tried = [];
  const line = descentLine(grid, surface2, inlet.cell, opts.stop, tried);
  if (line.end.kind === "stuck") return last;
  const endAt = lineEnd(g, line, opts.reach);
  const knots = [{ ordinal: 0, at: { x: inlet.at.x, y: inlet.at.y }, base: { x: inlet.at.x, y: inlet.at.y }, offsetCm: 0 }];
  for (let q2 = 1; q2 < line.cells.length; q2 += 1) {
    const b = centreOf(g, line.cells[q2]);
    const at = { x: Math.round(b.x), y: Math.round(b.y) };
    knots.push({ ordinal: knots.length, at, base: b, offsetCm: Math.sqrt((at.x - b.x) * (at.x - b.x) + (at.y - b.y) * (at.y - b.y)) });
  }
  knots.push({ ordinal: knots.length, at: endAt, base: endAt, offsetCm: 0 });
  const course = rounded(chaikin(knots.map((k) => k.at), CHAIKIN_ROUNDS));
  if (course.length >= 4 && firstSelfTouch(course, opts.clearanceCm) !== null) return last;
  const plan = planCarve(opts.terrain, course, opts.carveMaxCm);
  if (plan.firstExceed >= 0) return last;
  events.push({ rung: "retrace", value: 0, cause: last.failure ?? "carve" }, ...tried);
  return { ok: true, failure: null, failAt: -1, cutAt: -1, course, knots, plan, end: line.end, scale: 0, events };
}
function lineEnd(g, line, reach) {
  const lastCell = line.cells[line.cells.length - 1];
  if (line.end.kind === "frame") {
    const lc = lastCell % g.cols;
    return edgePoint(g, lastCell, reach, outwardCode(g, lc, rowOf(lastCell, lc, invOfCols(g.cols))));
  }
  const p = centreOf(g, line.end.kind === "join" ? line.end.cell : lastCell);
  return { x: Math.round(p.x), y: Math.round(p.y) };
}
function lineFault(grid, opts, kept, cells, endAt, end, failure) {
  const g = grid.grid;
  const start = cells[0];
  const keep = (cs) => [...new Set(cs)].filter((c) => c !== start);
  if (failure === "stuck") return keep([end.cell]);
  const pts = kept.map((k2) => k2.at);
  for (let q2 = 1; q2 < cells.length; q2 += 1) pts.push(centreOf(g, cells[q2]));
  pts.push(endAt);
  const line = rounded(chaikin(pts, CHAIKIN_ROUNDS));
  if (failure === "touch") {
    const t = line.length >= 4 ? firstSelfTouch(line, opts.clearanceCm) : null;
    return t === null ? [] : keep(rasterise(g, [line[t.j], line[t.j + 1]], false).cells);
  }
  const plan = planCarve(opts.terrain, line, opts.carveMaxCm);
  if (plan.firstExceed < 0) return [];
  const r = rasterGeom(opts.terrain);
  let k = 0;
  while (k < plan.cells.length && opts.terrain.heightCm[plan.cells[k]] - plan.bedCm[k] <= opts.carveMaxCm) k += 1;
  if (k >= plan.cells.length) return [];
  const rc = cellCentre(r, plan.cells[k], invOfCols(r.cols));
  return keep([cellIndexAt(g, rc.x, rc.y)]);
}

// ../../../s9-wt/plat/packages/model/src/stage/lifecycle.ts
function generatedLifecycle(epoch) {
  if (!Number.isSafeInteger(epoch) || epoch < 0) throw new RangeError(`generatedLifecycle: epoch ${epoch} is not a whole number \u2265 0`);
  return { existence: "generated", flags: { locked: false, pinned: false, edited: false, assigned: false }, since: { epoch: epoch === 0 ? 0 : epoch, seq: 0 } };
}

// ../../../s9-wt/plat/packages/site/src/terrain/types.ts
var RELIEF_CLASSES = Object.freeze(["plain", "rolling", "hilly", "mountainous"]);
var GROUND_CLASSES = Object.freeze(["alluvial", "gravel", "low", "ordinary"]);

// ../../../s9-wt/plat/packages/site/src/terrain/params.ts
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

// ../../../s9-wt/plat/packages/site/src/terrain/primitives.ts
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

// ../../../s9-wt/plat/packages/site/src/terrain/heightfield.ts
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
  const out2 = heightWriter(heights, p.reliefLimitCm);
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
      let n2 = (1 - s) * ((1 - t) * coarse[a] + t * coarse[a + 1]) + s * ((1 - t) * coarse[a + nx] + t * coarse[a + nx + 1]);
      if (fineRow && i >= in0 && i < in1) {
        const inX = halfW - Math.abs(cxs[i]);
        const w = Math.min(1, Math.min(inX, inY) * ig);
        n2 += w * fine[i] * norm;
      }
      const prim = prepared.length === 0 ? 0 : primitivesOffsetCm(prepared, cxs[i], cy);
      value[i] = half3 * (n2 + 1) + prim;
    }
    out2.writeRow(j * cols, value, cols);
  }
  const warnings = out2.warnings();
  return ok(record(spec, grid, heights, datumCm, request), warnings);
}
function flatTerrain(spec, heightCm = 0, datumCm = 0) {
  if (!Number.isInteger(datumCm)) return err("E_OUT_OF_RANGE", "datum");
  const grid = heightGrid(spec.frame, spec.params.cellCm);
  const heights = new Int32Array(grid.cols * grid.rows);
  const out2 = heightWriter(heights, spec.params.reliefLimitCm);
  for (let i = 0; i < heights.length; i += 1) out2.write(i, heightCm);
  return ok(record(spec, grid, heights, datumCm === 0 ? 0 : datumCm, null), out2.warnings());
}

// ../../../s9-wt/plat/packages/tables/data/bands.json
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

// ../../../s9-wt/plat/packages/tables/data/cut.json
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

// ../../../s9-wt/plat/packages/tables/data/district.json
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

// ../../../s9-wt/plat/packages/tables/data/faces.json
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

// ../../../s9-wt/plat/packages/tables/data/fields.json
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

// ../../../s9-wt/plat/packages/tables/data/granularity.json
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

// ../../../s9-wt/plat/packages/tables/data/interior.json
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

// ../../../s9-wt/plat/packages/tables/data/ladder.json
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

// ../../../s9-wt/plat/packages/tables/data/lattice.json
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

// ../../../s9-wt/plat/packages/tables/data/regimes.json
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

// ../../../s9-wt/plat/packages/tables/data/terrain.json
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

// ../../../s9-wt/plat/packages/tables/data/walls.json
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

// ../../../s9-wt/plat/packages/tables/data/ways.json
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

// ../../../s9-wt/plat/packages/tables/src/loader/registry.ts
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

// ../../../s9-wt/plat/packages/tables/src/cell/provenance.ts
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

// ../../../s9-wt/plat/packages/tables/src/cell/unit.ts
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

// ../../../s9-wt/plat/packages/tables/src/cell/cell.ts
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

// ../../../s9-wt/plat/packages/tables/src/loader/table.ts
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
  const out2 = [raw.value, ...presets].find((v) => typeof v === "number" && !(v >= b.lo && v <= b.hi));
  return out2 === void 0 ? null : `${String(out2)} lies outside [${String(b.lo)}, ${String(b.hi)}]: ${b.why}`;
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
  const out2 = {
    value: frozenValue(raw.value),
    unit: raw.unit,
    provenance: raw.provenance,
    calibratable: raw.calibratable
  };
  if (raw.evidence !== void 0) out2.evidence = Object.freeze([...raw.evidence]);
  if (raw.note !== void 0) out2.note = raw.note;
  if (raw.ownerRule !== void 0) out2.ownerRule = raw.ownerRule;
  if (raw.extension !== void 0) {
    const e = raw.extension;
    out2.extension = Object.freeze({ over: e.over, mode: e.mode });
  }
  if (raw.presets !== void 0) {
    const ps = raw.presets;
    const copy = {};
    for (const id of sortedKeys(ps)) copy[id] = Object.freeze({ value: frozenValue(ps[id].value), provenance: ps[id].provenance });
    out2.presets = Object.freeze(copy);
  }
  return Object.freeze(out2);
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

// ../../../s9-wt/plat/packages/tables/src/loader/view.ts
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
    const cut2 = key.indexOf("/");
    const h = cut2 < 0 ? t.rowHash(key) : cellSliceHash(key, t.cell(key.slice(0, cut2), key.slice(cut2 + 1)));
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

// ../../../s9-wt/plat/packages/tables/src/loader/bands.ts
var BAND_IDS = ["squalid", "poor", "modest", "comfortable", "prosperous", "rich"];

// ../../../s9-wt/plat/packages/tables/src/loader/ladder.ts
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
  const [base, populationWeight, wealthWeight, cap2] = SEWER_LAW.map((k) => t.num(rung, `layers.sewers.law.${k}`));
  return { existence, law: { base, populationWeight, wealthWeight, cap: cap2 } };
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

// ../../../s9-wt/plat/packages/site/src/terrain/strategy.ts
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

// ../../../s9-wt/plat/packages/site/src/hydro/strategy.ts
var ATTEMPTS = 3;
var UNIT_SCALE = 1048576;
function riverId(kind, ordinal) {
  return `water:${kind}:${String(ordinal)}`;
}
var HYDROLOGY_ROW = Object.freeze({
  section: "\xA712.4",
  row: "S1 hydrology",
  unit: "hydrology(terrain, grid, lakeThresholdCm)",
  steps: Object.freeze(["priorityFlood", "resolveFlats", "d8", "accumulate"]),
  reportedAt: "CITY",
  /** The design's receipt (§2.3; `fixall_kernel_r2_hydro`), ms: [low, high] per rung. */
  designMs: Object.freeze({ TOWN: Object.freeze([6.2, 7]), CITY: Object.freeze([15.9, 17.2]), METROPOLIS: Object.freeze([25.3, 26.5]) }),
  /** §12.4's cell count at CITY (≈ 102 000: 320² at 25 m over frame and margin). */
  designCellsCity: 102e3
});
function hydrology(terrain, grid, lakeThresholdCm) {
  const field = hydroField(terrain, grid);
  const flood = priorityFlood(field, lakeThresholdCm);
  const flats = resolveFlats(field);
  const dir = d8(field);
  accumulate(field);
  return { field, flood, flats, d8: dir };
}
function edgeCells(field, edge) {
  const g = field.grid;
  const out2 = [];
  if (edge === 0 || edge === 2) {
    const i = edge === 0 ? g.cols - 1 : 0;
    for (let j = 0; j < g.rows; j += 1) out2.push(j * g.cols + i);
  } else {
    const j = edge === 1 ? g.rows - 1 : 0;
    for (let i = 0; i < g.cols; i += 1) out2.push(j * g.cols + i);
  }
  return out2;
}
function lineApproach(g, cells) {
  const inv = invCols(g);
  let best = Infinity;
  for (const c of cells) {
    const { x, y: y2 } = cellCentre(g, c, inv);
    const d = x * x + y2 * y2;
    if (d < best) best = d;
  }
  return best;
}
var EDGE_CODE = [0, 2, 4, 6];
function edgeSurface(field, edge, capCm, stop) {
  const cells = edgeCells(field, edge);
  const masks = inletMasks(field.grid, cells[cells.length >> 1], stop);
  return riverSurface(field, masks.outlet, masks.edge, surfaceCapCm(capCm));
}
function descends(field, surface2, c, capCm) {
  const g = field.grid;
  const ci = c % g.cols;
  const cj = rowOf(c, ci, invCols(g));
  const top = field.heightCm[c] + surfaceCapCm(capCm);
  for (let k = 0; k < 8; k += 1) {
    const x = ci + D8_DX[k];
    const y2 = cj + D8_DY[k];
    if (x < 0 || y2 < 0 || x >= g.cols || y2 >= g.rows) continue;
    const m = y2 * g.cols + x;
    if (surface2.admitted[m] === 1 && surface2.levelCm[m] <= top) return true;
  }
  return false;
}
function inletOf(field, reach, frameHalf, bearingCdeg, shift, exclude, capCm, stop) {
  const g = field.grid;
  let edge;
  let px;
  let py;
  let surface2;
  if (bearingCdeg !== void 0) {
    const th = bearingCdeg * RAD_PER_CDEG;
    const dx = dmath.sin(th);
    const dy = dmath.cos(th);
    const ax = Math.abs(dx);
    const ay = Math.abs(dy);
    if (reach.x * ay <= reach.y * ax) {
      edge = dx > 0 ? 0 : 2;
      px = dx > 0 ? reach.x : -reach.x;
      py = lengthQuotient(reach.x * dy * UNIT_SCALE, ax * UNIT_SCALE);
    } else {
      edge = dy > 0 ? 1 : 3;
      py = dy > 0 ? reach.y : -reach.y;
      px = lengthQuotient(reach.y * dx * UNIT_SCALE, ay * UNIT_SCALE);
    }
    surface2 = edgeSurface(field, edge, capCm, stop);
  } else {
    let best = 0;
    let bestMean = -Infinity;
    for (const e of [0, 1, 2, 3]) {
      if (e === exclude) continue;
      const cells2 = edgeCells(field, e);
      let sum = 0;
      for (const c of cells2) sum += field.heightCm[c];
      const mean = ratio(sum, cells2.length, "count");
      const m = mean.ok ? mean.value : -Infinity;
      if (m > bestMean) {
        bestMean = m;
        best = e;
      }
    }
    edge = best;
    surface2 = edgeSurface(field, edge, capCm, stop);
    const cells = edgeCells(field, edge);
    const len = cells.length;
    const a = Math.floor(len * 0.25);
    const b = Math.max(a + 1, Math.ceil(len * 0.75));
    let pick = cells[len >> 1];
    let pickD = Infinity;
    let pickLen = -1;
    for (let q2 = a; q2 < b && q2 < len; q2 += 1) {
      if (!descends(field, surface2, cells[q2], capCm)) continue;
      const line = descentLine(field, surface2, cells[q2], stop, []);
      if (line.end.kind === "stuck") continue;
      const d = lineApproach(g, line.cells);
      if (d < pickD || d === pickD && line.cells.length > pickLen) {
        pickD = d;
        pickLen = line.cells.length;
        pick = cells[q2];
      }
    }
    const p = edgePoint(g, pick, reach, EDGE_CODE[edge]);
    px = p.x;
    py = p.y;
  }
  const alongX = edge === 1 || edge === 3;
  const half3 = alongX ? reach.x : reach.y;
  const fh = alongX ? frameHalf.x : frameHalf.y;
  let along = alongX ? px : py;
  if (shift !== null) along += (shift - 0.5) * fh;
  const lim = Math.min(half3 - g.cellCm, fh);
  if (along > lim) along = lim;
  if (along < -lim) along = -lim;
  const onEdge = (v) => {
    const r = Math.round(v);
    return edge === 0 ? { x: reach.x, y: r } : edge === 2 ? { x: -reach.x, y: r } : edge === 1 ? { x: r, y: reach.y } : { x: r, y: -reach.y };
  };
  const cellOf = (p) => {
    const c = cellAt(g, p.x, p.y);
    const i = edge === 0 ? g.cols - 1 : edge === 2 ? 0 : c.i;
    const j = edge === 1 ? g.rows - 1 : edge === 3 ? 0 : c.j;
    return j * g.cols + i;
  };
  let at = onEdge(along);
  let cell = cellOf(at);
  if (!descends(field, surface2, cell, capCm)) {
    const cells = edgeCells(field, edge);
    const origin = alongX ? g.originX : g.originY;
    const q0 = alongX ? cell % g.cols : rowOf(cell, cell % g.cols, invCols(g));
    for (let d = 1; d < cells.length; d += 1) {
      let moved = false;
      for (const q2 of [q0 - d, q0 + d]) {
        if (q2 < 0 || q2 >= cells.length) continue;
        const centre = origin + (q2 + 0.5) * g.cellCm;
        if (centre > lim || centre < -lim || !descends(field, surface2, cells[q2], capCm)) continue;
        at = onEdge(centre);
        cell = cells[q2];
        moved = true;
        break;
      }
      if (moved) break;
    }
  }
  return { inlet: { cell, at }, edge };
}
function betterRiver(a, b) {
  if (a.trace.ok !== b.trace.ok) return a.trace.ok;
  return a.dist2 < b.dist2;
}
function centreDist2(course) {
  let best = Infinity;
  const o = { x: 0, y: 0 };
  for (let v = 0; v + 1 < course.length; v += 1) {
    const d = pointSegDist2(o, course[v], course[v + 1]);
    if (d < best) best = d;
  }
  if (course.length === 1) best = course[0].x * course[0].x + course[0].y * course[0].y;
  return best;
}
function truncated(terrain, course, at, carveMaxCm) {
  let end = Math.max(2, Math.min(course.length, at));
  for (; end > 2; end -= 1) {
    if (planCarve(terrain, course.slice(0, end), carveMaxCm).firstExceed < 0) break;
  }
  return course.slice(0, end);
}
function chainOf(g, course, joined) {
  const cells = rasterise(g, course, true).cells;
  if (joined >= 0 && cells[cells.length - 1] !== joined) cells.push(joined);
  return cells;
}
function settled(joint, g, course, joined) {
  let cur = course;
  for (; ; ) {
    const chain = chainOf(g, cur, cur === course ? joined : -1);
    if (joint.add(chain)) return { course: cur, chain, laid: true };
    if (cur.length <= 2) return { course: cur, chain, laid: false };
    cur = cur.slice(0, cur.length - 1);
  }
}
function corridorOf(field, course, join, stop) {
  const g = field.grid;
  let cells = rasterise(g, course, true).cells;
  if (stop !== void 0) {
    const k = cells.findIndex((c) => stop[c] === 1);
    if (k > 0) return { cells: cells.slice(0, k), exit: cells[k] };
    if (k === 0) return { cells: [], exit: -1 };
    return connect(g, cells, join, stop);
  }
  const inv = invCols(g);
  for (let guard = 0; guard < g.cols + g.rows; guard += 1) {
    const c = cells[cells.length - 1];
    const i = c % g.cols;
    const j = rowOf(c, i, inv);
    if (onBorder(g, i, j)) break;
    const { di, dj } = nearestSide(g, i, j);
    cells = [...cells, (j + dj) * g.cols + i + di];
  }
  return { cells, exit: -1 };
}
function nearestSide(g, i, j) {
  const d = [g.cols - 1 - i, g.rows - 1 - j, i, j];
  let k = 0;
  for (let q2 = 1; q2 < 4; q2 += 1) if (d[q2] < d[k]) k = q2;
  return k === 0 ? { di: 1, dj: 0 } : k === 1 ? { di: 0, dj: 1 } : k === 2 ? { di: -1, dj: 0 } : { di: 0, dj: -1 };
}
function connect(g, cells, target, stop) {
  const out2 = [...cells];
  const inv = invCols(g);
  const ti = target % g.cols;
  const tj = rowOf(target, ti, inv);
  for (let guard = 0; guard < g.cols + g.rows; guard += 1) {
    const c = out2[out2.length - 1];
    const i = c % g.cols;
    const j = rowOf(c, i, inv);
    if (Math.abs(ti - i) <= 1 && Math.abs(tj - j) <= 1) break;
    const next = (j + Math.sign(tj - j)) * g.cols + i + Math.sign(ti - i);
    if (stop[next] === 1) return { cells: out2, exit: next };
    out2.push(next);
  }
  return { cells: out2, exit: target };
}
function widthCm(params, accCells, cellCm, band) {
  const s = ratio(cellCm, params.hydroCellCm, "length");
  const scale = s.ok ? s.value : 1;
  const acc = accCells * scale * scale;
  const w = params.w0Cm * dmath.pow(acc, params.exponent);
  const clamped = w < band[0] ? band[0] : w > band[1] ? band[1] : w;
  return Math.round(clamped);
}
function runRivers(bp2, terrain, water, ctx, opts = {}) {
  const rung = ctx.rung.rung;
  if (!isBaseRung2(rung)) return err("E_OUT_OF_RANGE", "rung");
  if (!(terrain.cols >= 2 && terrain.rows >= 2 && terrain.heightCm.length === terrain.cols * terrain.rows)) return err("E_OUT_OF_RANGE", "terrain");
  const frame = siteFrame(bp2.size, ctx.rung, ctx.tables);
  if (!frame.ok) return err(frame.code, frame.detail);
  const params = hydroParams(ctx.tables, rung);
  const reach = arenaReach(frame.value);
  const frameHalf = { x: frame.value.widthCm * 0.5, y: frame.value.heightCm * 0.5 };
  const extent = rasterGeom(terrain);
  const ladderUses = [];
  const requested = [];
  const warnings = [];
  const concern = CONCERNS["water.river"];
  const keyOf = (attempt) => keyText({ entity: "town", stage: STAGES.S1, concern, ...ctx.streamOpts(concern, TOWN_ROOT, attempt) });
  let cellCm = opts.hydroCoarsen === true ? params.hydroCoarseCellCm : params.hydroCellCm;
  let grid = hydroGridOver(extent, cellCm);
  const limit = opts.hydroCellsLimit ?? Infinity;
  let workCut = null;
  const count = cellCount(grid);
  if (count > limit) {
    const coarsened = cellCm !== params.hydroCoarseCellCm;
    workCut = { counter: "hydro.cells", count, limit, coarsened, fromCellCm: cellCm, toCellCm: params.hydroCoarseCellCm };
    ladderUses.push({ cause: "F-WORK", code: "work_cut", rung: 1, name: "coarsen", tier: 4, entity: terrain.id, key: keyOf(0), value: count });
    cellCm = params.hydroCoarseCellCm;
    grid = hydroGridOver(extent, cellCm);
  }
  const hyd = hydrology(terrain, grid, params.lakeThresholdCm);
  const field = hyd.field;
  const bodies = [];
  const outcomes = [];
  const request = bp2.site.river;
  if (request !== null && request !== void 0) {
    const streams = /* @__PURE__ */ new Map();
    const streamOf = (attempt) => {
      let s = streams.get(attempt);
      if (s === void 0) {
        const stream = ctx.stream(concern, TOWN_ROOT, ctx.streamOpts(concern, TOWN_ROOT, attempt));
        const shift = attempt > 0 ? stream.float01() : null;
        s = { stream, shift };
        streams.set(attempt, s);
      }
      return s;
    };
    const coreR = CORE_SHARE * Math.min(frame.value.widthCm, frame.value.heightCm);
    const corridors = [];
    const stopMask = new Uint8Array(cellCount(field.grid));
    const plans = [];
    const before2 = Int32Array.from(terrain.heightCm);
    const joint = new JointBed(before2, params.carveMaxCm);
    const chains = [];
    const corridorOwner = new Float64Array(cellCount(field.grid)).fill(-1);
    const joinedCell = (trace) => {
      if (trace.end.kind !== "join") return -1;
      const owner = corridorOwner[trace.end.cell];
      if (owner < 0) return -1;
      const end = trace.course[trace.course.length - 1];
      const inv = invOfCols(extent.cols);
      let best = -1;
      let bestD = Infinity;
      for (const c of chains[owner].chain) {
        const i = c % extent.cols;
        const x = extent.originX + (i + 0.5) * extent.cellCm - end.x;
        const y2 = extent.originY + (rowOf(c, i, inv) + 0.5) * extent.cellCm - end.y;
        const d = x * x + y2 * y2;
        if (d < bestD) {
          bestD = d;
          best = c;
        }
      }
      return best;
    };
    const mainId = riverId("river", 0);
    let mainEdge = -1;
    let chosen = null;
    let fallback = null;
    for (let attempt = 0; attempt < ATTEMPTS; attempt += 1) {
      const s = streamOf(attempt);
      const { inlet, edge } = inletOf(field, reach, frameHalf, request.inflowBearingCdeg, s.shift, -1, params.carveMaxCm);
      const trace = traceRiver(field, inlet, new MeanderDraws(s.stream), { terrain, carveMaxCm: params.carveMaxCm, spacingCm: params.controlSpacingCm, clearanceCm: params.riverBandCm[0], reach });
      for (const e of trace.events) {
        ladderUses.push({ cause: "F-RIVER", rung: e.rung === "carve" ? 1 : 2, name: e.rung, tier: 2, entity: mainId, key: keyOf(attempt), value: e.value });
      }
      const delivered = trace.ok ? trace.course : truncated(terrain, trace.course, trace.cutAt, params.carveMaxCm);
      const dist2 = centreDist2(delivered);
      const core = dist2 <= coreR * coreR;
      const cand = { trace, attempt, core, edge, dist2, course: delivered };
      if (trace.ok && core) {
        chosen = cand;
        break;
      }
      if (fallback === null || betterRiver(cand, fallback)) fallback = cand;
      if (attempt + 1 < ATTEMPTS) ladderUses.push({ cause: "F-RIVER", rung: 3, name: "inlet", tier: 3, entity: mainId, key: keyOf(attempt + 1), value: attempt + 1 });
    }
    const main = chosen ?? fallback;
    if (main !== null) {
      mainEdge = main.edge;
      const fits = main.trace.ok;
      const course = main.course;
      let corridor = null;
      if (fits && main.trace.end.kind === "frame") {
        const cor = corridorOf(field, course, -1, void 0);
        corridor = cor.cells;
        corridors.push({ cells: cor.cells, bedCm: runningMin(field, cor.cells), exit: -1 });
        for (const c of cor.cells) {
          stopMask[c] = 1;
          corridorOwner[c] = plans.length;
        }
      }
      chains.push(settled(joint, extent, course, -1));
      plans.push({ id: mainId, kind: "river", trace: main.trace, course, corridor, band: params.riverBandCm, mouth: request.mouth === "estuary" || request.mouth === "delta", ordinal: 0 });
      const delivered = fits && main.core ? "full" : "degraded";
      requested.push({ feature: "river", delivered, tier: delivered === "full" ? tierOf(main.trace, main.attempt) : 4, entity: mainId, ...delivered === "full" ? {} : { cause: "F-RIVER" } });
      outcomes.push({ id: mainId, kind: "river", attempt: main.attempt, fits, reachesCore: main.core, outfall: fits ? "frame" : "sink", maxCarveCm: planCarve(terrain, course, params.carveMaxCm).maxCarveCm, corridor: corridor !== null });
    }
    if (request.mouth === "delta") requested.push({ feature: "river.mouth.delta", delivered: "degraded", tier: 4, entity: mainId, cause: "M1: distributaries (\xA74b); the estuary widening built" });
    if (request.islands !== void 0 && request.islands > 0) requested.push({ feature: "river.islands", delivered: "omitted", tier: 6, entity: mainId, cause: "M1: river islands (\xA74b)" });
    const tribs = request.tributaries ?? [];
    for (let t = 0; t < tribs.length; t += 1) {
      const id = riverId("tributary", t);
      const joinable = corridors.length > 0;
      let best = null;
      for (let attempt = 0; attempt < ATTEMPTS; attempt += 1) {
        const s = streamOf(attempt);
        const { inlet } = inletOf(field, reach, frameHalf, tribs[t].inflowBearingCdeg, s.shift, mainEdge, params.carveMaxCm, joinable ? stopMask : void 0);
        const trace = traceRiver(field, inlet, new MeanderDraws(s.stream), {
          terrain,
          carveMaxCm: params.carveMaxCm,
          spacingCm: params.controlSpacingCm,
          clearanceCm: params.tributaryBandCm[0],
          reach,
          ...joinable ? { stop: stopMask } : {}
        });
        for (const e of trace.events) {
          ladderUses.push({ cause: "F-RIVER", rung: e.rung === "carve" ? 1 : 2, name: e.rung, tier: 2, entity: id, key: keyOf(attempt), value: e.value });
        }
        const fit = trace.ok && joint.fits(chainOf(extent, trace.course, joinedCell(trace)));
        if (best === null || fit && !best.fit) best = { trace, attempt, fit };
        if (fit) break;
        if (attempt + 1 < ATTEMPTS) ladderUses.push({ cause: "F-RIVER", rung: 3, name: "inlet", tier: 3, entity: id, key: keyOf(attempt + 1), value: attempt + 1 });
      }
      if (best === null) continue;
      const fits = best.fit;
      const own = best.trace.ok ? best.trace.course : truncated(terrain, best.trace.course, best.trace.cutAt, params.carveMaxCm);
      const laid = settled(joint, extent, own, fits ? joinedCell(best.trace) : -1);
      chains.push(laid);
      const course = laid.course;
      let corridor = null;
      const joined = best.trace.end.kind === "join";
      if (fits) {
        const cor = corridorOf(field, course, best.trace.end.cell, joined ? stopMask : void 0);
        if (cor.cells.length > 0) {
          corridor = cor.cells;
          corridors.push({ cells: cor.cells, bedCm: runningMin(field, cor.cells), exit: joined ? cor.exit : -1 });
          for (const c of cor.cells) {
            stopMask[c] = 1;
            corridorOwner[c] = plans.length;
          }
        }
      }
      const receiver = joined && fits ? corridorOwner[best.trace.end.cell] : -1;
      plans.push({ id, kind: "tributary", trace: best.trace, course, corridor, band: params.tributaryBandCm, mouth: false, ...receiver >= 0 ? { flowTo: plans[receiver].id } : {}, ordinal: t });
      requested.push({ feature: `river.tributary.${String(t)}`, delivered: fits ? "full" : "degraded", tier: fits ? tierOf(best.trace, best.attempt) : 4, entity: id, ...fits ? {} : { cause: "F-RIVER" } });
      outcomes.push({ id, kind: "tributary", attempt: best.attempt, fits, reachesCore: true, outfall: fits ? joined ? "join" : "frame" : "sink", maxCarveCm: planCarve(terrain, course, params.carveMaxCm).maxCarveCm, corridor: corridor !== null });
    }
    if (corridors.length > 0) {
      recomputeCorridors(field, corridors);
      accumulate(field);
    }
    const profiles = [];
    const carves = [];
    for (let k = 0; k < plans.length; k += 1) {
      const p = plans[k];
      const widths = widthProfile(field, params, p.course, p.corridor, p.band, cellCm, p.mouth);
      profiles.push(widths);
      if (!chains[k].laid) continue;
      carves.push({ course: p.course, halfWidthCm: widths.map((w) => w * 0.5) });
      let deepest = 0;
      for (const c of rasterise(extent, p.course, true).cells) if (before2[c] - joint.bedOf(c) > deepest) deepest = before2[c] - joint.bedOf(c);
      outcomes[k].maxCarveCm = deepest;
    }
    warnings.push(...carveJoint(terrain, before2, joint, carves, params.carveMaxCm));
    for (let k = 0; k < plans.length; k += 1) {
      const p = plans[k];
      const course = p.course;
      const widths = profiles[k];
      const used = course === p.trace.course ? p.trace.knots : knotsUpTo(p.trace, course);
      bodies.push({
        id: p.id,
        kind: p.kind,
        face: { owner: p.id, level: 0 },
        shore: { role: "shore", entity: p.id },
        course: course.map((q2) => ({ x: q2.x, y: q2.y })),
        controls: used.map((k2, o) => ({ ordinal: o, at: { x: k2.at.x, y: k2.at.y } })),
        nextControl: used.length,
        widthProfile: Int32Array.from(widths.slice(0, course.length)),
        ...p.flowTo !== void 0 ? { flowTo: p.flowTo } : {},
        lifecycle: generatedLifecycle(ctx.epoch)
      });
    }
  }
  terrain.hydro = field.grid;
  terrain.flowDir = field.flowDir;
  terrain.flatRank = field.flatRank;
  terrain.flowAccum = field.flowAccum;
  let undefinedCells = 0;
  for (const k of field.flowDir) if (k > 7) undefinedCells += 1;
  const report = {
    work: { "hydro.cells": hyd.flood.cells },
    workCut,
    ladderUses,
    requested,
    hydrology: {
      cellCm: field.grid.cellCm,
      cols: field.grid.cols,
      rows: field.grid.rows,
      d8Undefined: undefinedCells,
      flatCells: hyd.flats.flatCells,
      flats: hyd.flats.flats,
      depressions: hyd.flood.depressions
    },
    rivers: outcomes,
    warnings
  };
  return ok({ water: { bodies: [...water.bodies, ...bodies], bridges: water.bridges }, report }, warnings);
}
function tierOf(trace, attempt) {
  if (attempt > 0) return 3;
  return trace.events.length > 0 ? 2 : 0;
}
function knotsUpTo(trace, course) {
  const end = course[course.length - 1];
  const at = knotVertices(trace.course, trace.knots);
  const out2 = [];
  trace.knots.forEach((k, q2) => {
    if (at[q2] < course.length - 1) out2.push({ ...k, ordinal: out2.length });
  });
  out2.push({ ordinal: out2.length, at: { x: end.x, y: end.y }, base: { x: end.x, y: end.y }, offsetCm: 0 });
  return out2;
}
function runningMin(field, cells) {
  const out2 = [];
  let m = Infinity;
  for (const c of cells) {
    const v = field.heightCm[c];
    if (v < m) m = v;
    out2.push(m);
  }
  return out2;
}
function easeWidths(widths, arcs) {
  const out2 = [...widths];
  for (let v = out2.length - 2; v >= 0; v -= 1) {
    const eased = Math.round(out2[v + 1] - 2 * BANK_EASE_SHARE * (arcs[v + 1] - arcs[v]));
    if (eased > out2[v]) out2[v] = eased;
  }
  return out2;
}
function widthProfile(field, params, course, corridor, band, cellCm, estuary) {
  const g = field.grid;
  const onCorridor = /* @__PURE__ */ new Map();
  if (corridor !== null) corridor.forEach((c, k) => onCorridor.set(c, k));
  const law = [];
  let acc = 1;
  let lastK = -1;
  for (const p of course) {
    const c = cellIndexAt(g, p.x, p.y);
    const k = onCorridor.get(c);
    if (corridor === null) {
      if (field.flowAccum[c] > acc) acc = field.flowAccum[c];
    } else if (k !== void 0 && k >= lastK) {
      lastK = k;
      if (field.flowAccum[c] > acc) acc = field.flowAccum[c];
    }
    const w = widthCm(params, acc, cellCm, band);
    law.push(law.length > 0 && law[law.length - 1] > w ? law[law.length - 1] : w);
  }
  const arcs = arcLengths(course);
  const out2 = easeWidths(law, arcs);
  if (estuary && course.length > 1) {
    const total = arcs[arcs.length - 1];
    const e = ESTUARY_LENGTH_M * 100;
    for (let v = 0; v < course.length; v += 1) {
      const into = arcs[v] - (total - e);
      if (into <= 0) continue;
      const r = ratio(into, e, "length");
      const share = r.ok ? Math.min(1, r.value) : 1;
      out2[v] = Math.round(out2[v] * (1 + (ESTUARY_FACTOR - 1) * share));
    }
  }
  return out2;
}
function riverStrategy(opts = {}) {
  return Object.freeze({
    rivers(bp2, terrain, water, ctx, _k) {
      const run = runRivers(bp2, terrain, water, ctx, opts);
      if (!run.ok) return err(run.code, run.detail);
      if (opts.onReport !== void 0) opts.onReport(run.value.report);
      return ok(run.value.water, run.warnings);
    }
  });
}
var baseRivers = riverStrategy();

// ../../../s9-wt/plat/packages/site/src/water/params.ts
var SLIVER_AREA_CM2 = 4e4;
var SEED_DEPTH_CM = 100;
var ESTUARY_SPLIT_M = ESTUARY_LENGTH_M;

// ../../../s9-wt/plat/packages/site/src/water/geometry.ts
function reachOf(frame) {
  return arenaReach(frame);
}
function outerRing(reach) {
  const p = (x, y2) => ({ x, y: y2 });
  return [p(-reach.x, -reach.y), p(reach.x, -reach.y), p(reach.x, reach.y), p(-reach.x, reach.y)];
}
function lp2(q2) {
  return { x: Math.round(q2.x), y: Math.round(q2.y) };
}
function onRing(reach, q2) {
  return Math.abs(q2.x) === reach.x || Math.abs(q2.y) === reach.y;
}
function ringGap(reach, q2) {
  return Math.min(reach.x - Math.abs(q2.x), reach.y - Math.abs(q2.y));
}
function quot(n2, d) {
  const r = ratio(n2, d, "length");
  return r.ok ? r.value : 0;
}
function area22(ring) {
  let s = 0;
  const n2 = ring.length;
  for (let i = 0; i < n2; i += 1) {
    const a = ring[i];
    const b = ring[i + 1 === n2 ? 0 : i + 1];
    s += a.x * b.y - b.x * a.y;
  }
  return s;
}
function insideRings(rings, q2) {
  let inside = false;
  for (const ring of rings) {
    const n2 = ring.length;
    for (let i = 0; i < n2; i += 1) {
      const a = ring[i];
      const b = ring[i + 1 === n2 ? 0 : i + 1];
      const o = (b.x - a.x) * (q2.y - a.y) - (b.y - a.y) * (q2.x - a.x);
      if (o === 0 && Math.min(a.x, b.x) <= q2.x && q2.x <= Math.max(a.x, b.x) && Math.min(a.y, b.y) <= q2.y && q2.y <= Math.max(a.y, b.y)) return false;
      if (a.y > q2.y !== b.y > q2.y && (b.y > a.y ? o > 0 : o < 0)) inside = !inside;
    }
  }
  return inside;
}
function segDist2(q2, a, b) {
  return pointSegDist2(q2, a, b);
}
function footOn(q2, a, b) {
  const t = Math.max(0, segParam(q2, a, b));
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}
function ringsDist2(rings, q2) {
  let best = Infinity;
  for (const ring of rings) {
    const n2 = ring.length;
    for (let i = 0; i < n2; i += 1) {
      const d = segDist2(q2, ring[i], ring[i + 1 === n2 ? 0 : i + 1]);
      if (d < best) best = d;
    }
  }
  return best;
}
function lineOf(points) {
  return { points, arcs: arcLengths(points) };
}
function nearestOnLine(line, q2) {
  const pts = line.points;
  let best = Infinity;
  let arc = 0;
  let side = 0;
  for (let i = 0; i + 1 < pts.length; i += 1) {
    const a = pts[i];
    const b = pts[i + 1];
    const f2 = footOn(q2, a, b);
    const dx = f2.x - q2.x;
    const dy = f2.y - q2.y;
    const d = dx * dx + dy * dy;
    if (d < best) {
      best = d;
      const ex = f2.x - a.x;
      const ey = f2.y - a.y;
      arc = line.arcs[i] + Math.sqrt(ex * ex + ey * ey);
      const o = (b.x - a.x) * (q2.y - a.y) - (b.y - a.y) * (q2.x - a.x);
      side = o > 0 ? 1 : o < 0 ? -1 : 0;
    }
  }
  if (pts.length === 1) {
    const dx = pts[0].x - q2.x;
    const dy = pts[0].y - q2.y;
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
    const n2 = ring.length;
    for (let i = 0; i < n2; i += 1) {
      const a = ring[i];
      const b = ring[i + 1 === n2 ? 0 : i + 1];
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

// ../../../s9-wt/plat/packages/site/src/water/offset.ts
var CAP_STEPS = 12;
function sub(a, b) {
  return { x: a.x - b.x, y: a.y - b.y };
}
function unitOf2(v) {
  const len = Math.sqrt(v.x * v.x + v.y * v.y);
  if (len < 1) return null;
  return { x: quot(v.x, len), y: quot(v.y, len) };
}
function segCross(a, b, c, d) {
  const rx = b.x - a.x;
  const ry = b.y - a.y;
  const sx = d.x - c.x;
  const sy = d.y - c.y;
  const den = rx * sy - ry * sx;
  const qx = c.x - a.x;
  const qy = c.y - a.y;
  const scaled = den * 1024;
  if (!(Math.abs(scaled) >= 1)) return null;
  const t = quot((qx * sy - qy * sx) * 1024, scaled);
  const u = quot((qx * ry - qy * rx) * 1024, scaled);
  if (t < 0 || t > 1 || u < 0 || u > 1) return null;
  return { t, at: { x: a.x + rx * t, y: a.y + ry * t } };
}
function offsets(pts, half3, startNormal, endNormal) {
  const n2 = pts.length;
  const dirs = [];
  for (let i = 0; i + 1 < n2; i += 1) {
    const u = unitOf2(sub(pts[i + 1], pts[i]));
    if (u === null) return null;
    dirs.push(u);
  }
  const left2 = [];
  const right2 = [];
  for (let i = 0; i < n2; i += 1) {
    const h = half3[i];
    const p = pts[i];
    let nPrev = i > 0 ? { x: -dirs[i - 1].y, y: dirs[i - 1].x } : null;
    let nNext = i < n2 - 1 ? { x: -dirs[i].y, y: dirs[i].x } : null;
    if (i === 0 && startNormal !== void 0) nNext = startNormal;
    if (i === n2 - 1 && endNormal !== void 0) nPrev = endNormal;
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
  let q2 = line.slice();
  const holes = [];
  for (let guard = 0; guard < 1e4; guard += 1) {
    let cut2 = null;
    const closed = q2.length > 3 && q2[0].x === q2[q2.length - 1].x && q2[0].y === q2[q2.length - 1].y;
    outer: for (let i = 0; i + 1 < q2.length; i += 1) {
      for (let j = i + 2; j + 1 < q2.length; j += 1) {
        if (closed && i === 0 && j === q2.length - 2) continue;
        const x = segCross(q2[i], q2[i + 1], q2[j], q2[j + 1]);
        if (x !== null) {
          cut2 = { i, j, at: x.at };
          break outer;
        }
      }
    }
    if (cut2 === null) return { line: q2, holes };
    const loop = [cut2.at, ...q2.slice(cut2.i + 1, cut2.j + 1)];
    if (!covered(loop, chain, maxHalf)) {
      if (depth > 0) return { refused: "a pocket inside a pocket" };
      const inner = eraseLoops([...loop, cut2.at], chain, maxHalf, depth + 1);
      if ("refused" in inner) return inner;
      holes.push(inner.line.slice(0, inner.line.length - 1));
    }
    q2 = [...q2.slice(0, cut2.i + 1), cut2.at, ...q2.slice(cut2.j + 1)];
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
function cap(c, from, h, outward) {
  const out2 = [];
  const a = { x: quot(from.x - c.x, h), y: quot(from.y - c.y, h) };
  const turn = a.x * outward.y - a.y * outward.x >= 0 ? 1 : -1;
  for (let k = 1; k < CAP_STEPS; k += 1) {
    const th = turn * PI2 * k / CAP_STEPS;
    const cs = dmath.cos(th);
    const sn = dmath.sin(th);
    out2.push({ x: c.x + (a.x * cs - a.y * sn) * h, y: c.y + (a.x * sn + a.y * cs) * h });
  }
  return out2;
}
function offsetRing(pts, half3, caps, normals = {}) {
  const n2 = pts.length;
  if (n2 < 2) return { refused: "fewer than two points" };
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
  const endDir = unitOf2(sub(pts[n2 - 1], pts[n2 - 2]));
  if (caps[1] === "round") ring.push(...cap(pts[n2 - 1], right2[right2.length - 1], half3[n2 - 1], endDir));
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
    const out2 = [];
    for (let i = 0; i < pts.length; i += 1) {
      const p = pts[i];
      const q2 = pts[i + 1 === pts.length ? 0 : i + 1];
      const dp = ax * p.x + ay * p.y - lim;
      const dq = ax * q2.x + ay * q2.y - lim;
      if (dp <= 0) out2.push(p);
      if (dp < 0 && dq > 0 || dp > 0 && dq < 0) {
        const t = quot(dp * 1024, (dp - dq) * 1024);
        const x = p.x + (q2.x - p.x) * t;
        const y2 = p.y + (q2.y - p.y) * t;
        out2.push(ax !== 0 ? { x: ax * lim, y: y2 } : { x, y: ay * lim });
      }
    }
    pts = out2;
  }
  return pts;
}
function snapRing(ring) {
  const out2 = [];
  for (const q2 of ring) {
    const p = lp2(q2);
    const last = out2[out2.length - 1];
    if (last !== void 0 && last.x === p.x && last.y === p.y) continue;
    out2.push(p);
    while (out2.length >= 3) {
      const a = out2[out2.length - 3];
      const c = out2[out2.length - 1];
      if (a.x !== c.x || a.y !== c.y) break;
      out2.splice(out2.length - 2, 2);
    }
  }
  while (out2.length > 1 && out2[0].x === out2[out2.length - 1].x && out2[0].y === out2[out2.length - 1].y) out2.pop();
  if (out2.length < 3 || area22(out2) === 0) return null;
  return out2;
}
function meets(a, b, c, d) {
  const o1 = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
  const o2 = (b.x - a.x) * (d.y - a.y) - (b.y - a.y) * (d.x - a.x);
  const o3 = (d.x - c.x) * (a.y - c.y) - (d.y - c.y) * (a.x - c.x);
  const o4 = (d.x - c.x) * (b.y - c.y) - (d.y - c.y) * (b.x - c.x);
  if ((o1 > 0 && o2 < 0 || o1 < 0 && o2 > 0) && (o3 > 0 && o4 < 0 || o3 < 0 && o4 > 0)) return true;
  const on = (p, q2, r) => Math.min(p.x, q2.x) <= r.x && r.x <= Math.max(p.x, q2.x) && Math.min(p.y, q2.y) <= r.y && r.y <= Math.max(p.y, q2.y);
  return o1 === 0 && on(a, b, c) || o2 === 0 && on(a, b, d) || o3 === 0 && on(c, d, a) || o4 === 0 && on(c, d, b);
}
function boxes(ring) {
  const n2 = ring.length;
  const b = new Float64Array(4 * n2);
  for (let i = 0; i < n2; i += 1) {
    const p = ring[i];
    const q2 = ring[i + 1 === n2 ? 0 : i + 1];
    b[4 * i] = Math.min(p.x, q2.x);
    b[4 * i + 1] = Math.min(p.y, q2.y);
    b[4 * i + 2] = Math.max(p.x, q2.x);
    b[4 * i + 3] = Math.max(p.y, q2.y);
  }
  return b;
}
function isSimple(ring) {
  const n2 = ring.length;
  const b = boxes(ring);
  for (let i = 0; i < n2; i += 1) {
    const a = ring[i];
    const a2 = ring[i + 1 === n2 ? 0 : i + 1];
    for (let j = i + 1; j < n2; j += 1) {
      if (b[4 * j] > b[4 * i + 2] || b[4 * j + 2] < b[4 * i] || b[4 * j + 1] > b[4 * i + 3] || b[4 * j + 3] < b[4 * i + 1]) continue;
      const c = ring[j];
      const c2 = ring[j + 1 === n2 ? 0 : j + 1];
      const adjacent = j === i + 1 || i === 0 && j === n2 - 1;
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
function onRings(rings, q2) {
  for (const r of rings) {
    const m = r.length;
    for (let j = 0; j < m; j += 1) {
      const a = r[j];
      const b = r[j + 1 === m ? 0 : j + 1];
      if (Math.min(a.x, b.x) - ON_CM > q2.x || Math.max(a.x, b.x) + ON_CM < q2.x || Math.min(a.y, b.y) - ON_CM > q2.y || Math.max(a.y, b.y) + ON_CM < q2.y) continue;
      if (segDist2(q2, a, b) <= ON_CM * ON_CM) return true;
    }
  }
  return false;
}
var ON_CM = 2;
var SHRINK_CM = 5;
function clearOf(ring, earlier) {
  if (earlier.length === 0) return true;
  const n2 = ring.length;
  const on = ring.map((q2) => onRings(earlier, q2));
  for (let i = 0; i < n2; i += 1) {
    const j = i + 1 === n2 ? 0 : i + 1;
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
  const n2 = pts.length;
  if (n2 < 2) return { refused: "fewer than two points" };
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
  const n2 = ring.length;
  if (n2 < 4) return n2 === 3 ? ring.slice() : null;
  let far = 0;
  let farD = -1;
  for (let i = 1; i < n2; i += 1) {
    const dx = ring[i].x - ring[0].x;
    const dy = ring[i].y - ring[0].y;
    if (dx * dx + dy * dy > farD) {
      farD = dx * dx + dy * dy;
      far = i;
    }
  }
  const keep = new Uint8Array(n2);
  keep[0] = 1;
  keep[far] = 1;
  for (let i = 0; i < n2; i += 1) if (fixed(ring[i])) keep[i] = 1;
  const tol2 = RING_TOL_CM * RING_TOL_CM;
  const stack = [
    [0, far],
    [far, n2]
  ];
  while (stack.length > 0) {
    const [a, b] = stack.pop();
    if (b - a < 2) continue;
    const pa = ring[a];
    const pb = ring[b % n2];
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
  const out2 = [];
  const min2 = RING_CLEAR_CM * RING_CLEAR_CM / 4;
  for (let i = 0; i < n2; i += 1) {
    if (keep[i] === 0) continue;
    const last = out2[out2.length - 1];
    if (last !== void 0 && !fixed(ring[i])) {
      const dx = ring[i].x - last.x;
      const dy = ring[i].y - last.y;
      if (dx * dx + dy * dy < min2) continue;
    }
    out2.push(ring[i]);
  }
  for (let changed = true; changed && out2.length > 3; ) {
    changed = false;
    for (let i = 0; i < out2.length && out2.length > 3; i += 1) {
      const v = out2[i];
      if (fixed(v)) continue;
      const a = out2[(i + out2.length - 1) % out2.length];
      const b = out2[(i + 1) % out2.length];
      const ax = a.x - v.x;
      const ay = a.y - v.y;
      const bx = b.x - v.x;
      const by = b.y - v.y;
      const dot = ax * bx + ay * by;
      if (dot > 0 && dot * dot > NEEDLE_COS * NEEDLE_COS * (ax * ax + ay * ay) * (bx * bx + by * by)) {
        out2.splice(i, 1);
        changed = true;
        i -= 1;
      }
    }
    if (changed) continue;
    const at = out2.findIndex((w, i) => {
      if (fixed(w)) return false;
      const a = out2[(i + out2.length - 1) % out2.length];
      const b = out2[(i + 1) % out2.length];
      return barbAt(a, w, b) || barbAt(b, w, a);
    });
    if (at < 0) break;
    out2.splice(at, 1);
    changed = true;
  }
  while (out2.length > 3 && !fixed(out2[out2.length - 1])) {
    const dx = out2[0].x - out2[out2.length - 1].x;
    const dy = out2[0].y - out2[out2.length - 1].y;
    if (dx * dx + dy * dy >= min2) break;
    out2.pop();
  }
  return out2.length >= 3 && area22(out2) !== 0 ? out2 : null;
}
function clearRing(ring) {
  const n2 = ring.length;
  const b = boxes(ring);
  const c2 = RING_CLEAR_CM * RING_CLEAR_CM;
  for (let v = 0; v < n2; v += 1) {
    const q2 = ring[v];
    for (let s = 0; s < n2; s += 1) {
      if (s === v || (s + 1) % n2 === v || s === (v + 1) % n2 || (s + 2) % n2 === v) continue;
      if (b[4 * s] - RING_CLEAR_CM > q2.x || b[4 * s + 2] + RING_CLEAR_CM < q2.x || b[4 * s + 1] - RING_CLEAR_CM > q2.y || b[4 * s + 3] + RING_CLEAR_CM < q2.y) continue;
      if (segDist2(q2, ring[s], ring[(s + 1) % n2]) < c2) return false;
    }
  }
  return true;
}
function nearMiddles(ring) {
  const n2 = ring.length;
  const c2 = RING_CLEAR_CM * RING_CLEAR_CM;
  const out2 = [];
  for (let v = 0; v < n2; v += 1) {
    const q2 = ring[v];
    for (let s = 0; s < n2; s += 1) {
      if (s === v || (s + 1) % n2 === v || s === (v + 1) % n2 || (s + 2) % n2 === v) continue;
      const f2 = footOn(q2, ring[s], ring[(s + 1) % n2]);
      if ((f2.x - q2.x) * (f2.x - q2.x) + (f2.y - q2.y) * (f2.y - q2.y) < c2) out2.push({ x: (f2.x + q2.x) * 0.5, y: (f2.y + q2.y) * 0.5 });
    }
  }
  return out2;
}
function ringsApart(a, b) {
  if (meetsAny(a, [b])) return false;
  const c2 = RING_CLEAR_CM * RING_CLEAR_CM;
  for (const [p, q2] of [
    [a, b],
    [b, a]
  ]) {
    const bq = boxes(q2);
    const m = q2.length;
    for (const v of p) {
      for (let s = 0; s < m; s += 1) {
        if (bq[4 * s] - RING_CLEAR_CM > v.x || bq[4 * s + 2] + RING_CLEAR_CM < v.x || bq[4 * s + 1] - RING_CLEAR_CM > v.y || bq[4 * s + 3] + RING_CLEAR_CM < v.y) continue;
        if (segDist2(v, q2[s], q2[(s + 1) % m]) < c2) return false;
      }
    }
  }
  return true;
}

// ../../../s9-wt/plat/packages/site/src/water/polygons.ts
function estuaryId(river) {
  const n2 = river.lastIndexOf(":");
  return `water:estuary:${n2 >= 0 ? river.slice(n2 + 1) : "0"}`;
}
function splitEstuary(bodies, reach, mouth) {
  if (mouth !== "estuary" && mouth !== "delta") return bodies.slice();
  const out2 = [];
  let done = false;
  for (const b of bodies) {
    const course = b.course ?? [];
    const widths = b.widthProfile;
    if (done || b.kind !== "river" || course.length < 2 || widths === void 0 || widths.length !== course.length || !onRing(reach, course[course.length - 1])) {
      out2.push(b);
      continue;
    }
    const arcs = arcLengths(course);
    const total = arcs[arcs.length - 1];
    const cut2 = total - ESTUARY_SPLIT_M * 100;
    if (cut2 < ESTUARY_SPLIT_M * 100) {
      out2.push(b);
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
    out2.push(river, estuary);
  }
  return out2;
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
    river.controls = b.controls.filter((c) => nearestOnLine(lineOf(course), c.at).arc <= cut2);
    river.nextControl = b.nextControl ?? river.controls.length;
  }
  return { river, at, wAt };
}
function unit(a, b) {
  return unitOf2({ x: b.x - a.x, y: b.y - a.y });
}
function chainOf2(body, reach, earlier) {
  const course = body.course ?? [];
  const widths = body.widthProfile;
  if (course.length < 2 || widths === void 0 || widths.length !== course.length) return null;
  const pts = course.map((q2) => lp2(q2));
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
  const n2 = course.length;
  const lastDir = unit(course[n2 - 2], course[n2 - 1]);
  if (lastDir !== null && onRing(reach, course[n2 - 1])) {
    endOut = true;
    pts.push(prolonged(course[n2 - 1], lastDir, widths[n2 - 1] + 100, half3[half3.length - 1], reach));
    half3.push(half3[half3.length - 1]);
  } else if (body.flowTo !== void 0) {
    let best = null;
    for (const e of earlier) {
      const line = e.course;
      if (line === void 0 || line.length < 2) continue;
      const near = nearestOnLine(lineOf(line), course[n2 - 1]);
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
  const n2 = pts.length;
  if (n2 <= 2) return { pts: pts.slice(), half: half3.slice() };
  const keep = new Uint8Array(n2);
  keep[0] = 1;
  keep[n2 - 1] = 1;
  const stack = [[0, n2 - 1]];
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
  const out2 = [];
  const hw = [];
  for (let i = 0; i < n2; i += 1) {
    if (keep[i] === 0) continue;
    out2.push(pts[i]);
    hw.push(half3[i]);
  }
  return { pts: out2, half: hw };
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
function onBoundary(ring, q2) {
  return ringsDist2([ring], q2) === 0;
}
function partsWithSeeds(body, rings) {
  const course = body.course ?? [];
  const depth2 = SEED_DEPTH_CM * SEED_DEPTH_CM;
  const parts = [];
  const lost = [];
  for (const part2 of partsOf(rings)) {
    const seeds = [];
    for (const q2 of course) {
      if (!insideRings(part2, q2)) continue;
      if (ringsDist2(part2, q2) < depth2) continue;
      seeds.push(lp2(q2));
    }
    if (seeds.length === 0) {
      const q2 = interiorSeed(part2);
      if (q2 !== null) seeds.push(q2);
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
  const n2 = outer.length;
  const depth2 = SEED_DEPTH_CM * SEED_DEPTH_CM;
  for (let i = 0; i < n2; i += 1) {
    const a = outer[i];
    const b = outer[i + 1 === n2 ? 0 : i + 1];
    const u = unit(a, b);
    if (u === null) continue;
    for (let d = SEED_DEPTH_CM + 1, k = 0; k < 4; d *= 2, k += 1) {
      const q2 = lp2({ x: (a.x + b.x) * 0.5 - u.y * d, y: (a.y + b.y) * 0.5 + u.x * d });
      if (insideRings(part2, q2) && ringsDist2(part2, q2) >= depth2) return q2;
    }
  }
  return null;
}
var PART_DROPPED = `a part with no point ${String(SEED_DEPTH_CM)} cm inside, dropped: `;
function withVertex(ring, seg, q2) {
  const n2 = ring.length;
  const a = ring[seg];
  const b = ring[(seg + 1) % n2];
  if (a.x === q2.x && a.y === q2.y) return { ring: ring.slice(), at: seg };
  if (b.x === q2.x && b.y === q2.y) return { ring: ring.slice(), at: (seg + 1) % n2 };
  return { ring: [...ring.slice(0, seg + 1), q2, ...ring.slice(seg + 1)], at: seg + 1 };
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
  const chain = chainOf2(joined, reach, earlier);
  if (chain === null) return "course";
  const simple = simplifyChain(chain.pts, chain.half);
  const fast = fastRings(joined, simple, chain, [], reach, covered2);
  if (typeof fast === "string") return fast;
  const cut2 = ec[0];
  const n2 = leftNormal(rc[rc.length - 2], ec[1]);
  if (n2 === void 0) return "cut";
  const outer = fast[0];
  const l = rayHit([outer], cut2, n2);
  const r = rayHit([outer], cut2, { x: -n2.x, y: -n2.y });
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
    const out3 = [];
    for (let k = from; ; k = (k + 1) % m) {
      out3.push(ring[k]);
      if (k === to) break;
    }
    return out3;
  };
  const a = side(iL, iR);
  const b = side(iR, iL);
  const mid = rc[rc.length >> 1];
  const riverSide = insideRings([a], mid) ? a : insideRings([b], mid) ? b : null;
  if (riverSide === null) return "cut";
  const estSide = riverSide === a ? b : a;
  const holes = fast.slice(1);
  const out2 = { river: [riverSide], estuary: [estSide] };
  for (const h of holes) (insideRings([riverSide], h[0]) ? out2.river : out2.estuary).push(h);
  for (const q2 of [riverSide, estSide]) {
    if (area22(q2) === 0 || !isSimple(q2) || !clearRing(q2)) return "cut";
  }
  return out2;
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
    const chain = chainOf2(body, reach, earlier);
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
  return (q2) => onRing(reach, q2) || cuts.some((c) => Math.abs(c.x - q2.x) <= FIXED_BAND_CM && Math.abs(c.y - q2.y) <= FIXED_BAND_CM) || covered2.length > 0 && ringsDist2(covered2, q2) <= FIXED_BAND_CM * FIXED_BAND_CM;
}
function provedRings(rings, reach, covered2) {
  const fixed = fixedVertices(reach, covered2);
  const out2 = [];
  for (const r of rings) {
    const c = cleanRing(r, fixed);
    if (c === null || area22(r) < 0 && Math.abs(area22(c)) < 2 * SLIVER_AREA_CM2) continue;
    out2.push(c);
  }
  const cause = proveRings(out2, covered2);
  return cause === null ? out2 : `not clear (${cause})`;
}
var OVERLAY_REACH_CM = 37;
var MENDED = "mended on the kernel's rings: ";
function withoutRepeats(ring) {
  const out2 = ring.filter((q2, i) => i === 0 || q2.x !== ring[i - 1].x || q2.y !== ring[i - 1].y);
  while (out2.length > 1 && out2[0].x === out2[out2.length - 1].x && out2[0].y === out2[out2.length - 1].y) out2.pop();
  return out2;
}
function edgeRings(rings, reach) {
  const onto = (v, lim) => {
    const gap = Math.abs(lim - Math.abs(v));
    return gap > 0 && gap <= OVERLAY_REACH_CM ? Math.sign(v) * lim : v;
  };
  const out2 = rings.map((r) => {
    if (r.every((q2) => onto(q2.x, reach.x) === q2.x && onto(q2.y, reach.y) === q2.y)) return r;
    const moved = withoutRepeats(r.map((q2) => ({ x: onto(q2.x, reach.x), y: onto(q2.y, reach.y) })));
    return moved.length >= 3 ? moved : r;
  });
  return out2.every((r, i) => r === rings[i]) ? rings : out2;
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
  const out2 = [];
  const how = /* @__PURE__ */ new Set();
  for (const r of rings) {
    const c = cleanRing(r, fixed);
    if (c === null || area22(r) < 0 && Math.abs(area22(c)) < 2 * SLIVER_AREA_CM2) continue;
    const welded = weldRing(c, covered2, reach);
    const w = covered2.length === 0 ? c : dropFolds(welded, reach, every);
    if (welded !== c) how.add("its banks drawn onto the shore they lie beside");
    else if (w.length < c.length) how.add("a fold along the shore dropped");
    if (every && covered2.length > 0) {
      const kept = dropFolds(welded, reach);
      const lost = Math.round((area22(kept) - area22(w)) * 5e-5);
      const gone = kept.filter((q2) => !w.includes(q2));
      if (lost > 0 && gone.length > 0) {
        const at = gone.reduce((m, q2) => q2.x < m.x || q2.x === m.x && q2.y < m.y ? q2 : m);
        how.add(`corners of ${String(lost)} m\xB2 in all from (${String(at.x)}, ${String(at.y)}) cut off`);
      }
    }
    const j = dropJogs(w, fixed);
    if (j.length < w.length) how.add("a jog of the bank dropped");
    out2.push(j);
  }
  return { rings: out2, how: [...how], left: proveRings(out2, covered2) ?? (throughWater(out2, covered2) ? "through an earlier body" : null) };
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
    const q2 = pointAtArc(course, arcs, cut2);
    const into = earlier.find((e) => insideRings(e.parts.flatMap((p) => p.rings), q2));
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
    const q2 = pointAtArc(chain, arcs, at + d);
    if (insideRings(covered2, q2) || Math.abs(q2.x) >= reach.x || Math.abs(q2.y) >= reach.y) return false;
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
    const arcs = part2[0].map((q2) => nearestOnLine(line, q2).arc);
    const to = arcs.reduce((m, v) => Math.max(m, v));
    if (proveRings(part2, covered2) === null && !throughWater(part2, covered2)) {
      kept.push(...part2);
      keptArea += area;
      keptTo = Math.max(keptTo, to);
      longest = Math.max(longest, to - arcs.reduce((m, v) => Math.min(m, v)));
    } else {
      leftArea += area;
      left2.push({ area, at: part2[0].reduce((m, q2) => q2.x < m.x || q2.x === m.x && q2.y < m.y ? q2 : m), to });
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
  const out2 = ring.map((q2) => {
    if (onRing(reach, q2)) return q2;
    let best = null;
    let bestD = Infinity;
    for (const r of covered2) {
      for (let i = 0; i < r.length; i += 1) {
        const f2 = footOn(q2, r[i], r[i + 1 === r.length ? 0 : i + 1]);
        const d = (f2.x - q2.x) * (f2.x - q2.x) + (f2.y - q2.y) * (f2.y - q2.y);
        if (d < bestD) {
          bestD = d;
          best = f2;
        }
      }
    }
    if (best === null || bestD <= FIXED_BAND_CM * FIXED_BAND_CM || bestD > OVERLAY_REACH_CM * OVERLAY_REACH_CM) return q2;
    any = true;
    return lp2(best);
  });
  if (!any) return ring;
  const kept = withoutRepeats(out2);
  return kept.length >= 3 ? kept : ring;
}
function dropFolds(ring, reach, every = false) {
  globalThis.__folds = (globalThis.__folds ?? 0) + 1;
  const out2 = ring.slice();
  for (let i = 0; i < out2.length && out2.length > 3; i += 1) {
    const v = out2[i];
    if (onRing(reach, v)) continue;
    const a = out2[(i + out2.length - 1) % out2.length];
    const b = out2[(i + 1) % out2.length];
    const ax = a.x - v.x;
    const ay = a.y - v.y;
    const bx = b.x - v.x;
    const by = b.y - v.y;
    const dot = ax * bx + ay * by;
    const a2 = ax * ax + ay * ay;
    const b2 = bx * bx + by * by;
    if (dot <= 0 || dot * dot <= NEEDLE_COS * NEEDLE_COS * a2 * b2) continue;
    if (!every && (a2 <= b2 ? segDist2(a, v, b) : segDist2(b, v, a)) > OVERLAY_REACH_CM * OVERLAY_REACH_CM) continue;
    out2.splice(i, 1);
    i = -1;
  }
  return out2;
}
function dropJogs(ring, fixed) {
  const out2 = ring.slice();
  const c2 = RING_CLEAR_CM * RING_CLEAR_CM;
  for (let changed = true; changed; ) {
    changed = false;
    for (let i = 0; i < out2.length && out2.length > 4; i += 1) {
      const n2 = out2.length;
      const m = out2[i];
      const a = out2[(i + n2 - 1) % n2];
      const b = out2[(i + 1) % n2];
      if (segDist2(a, b, out2[(i + 2) % n2]) >= c2 && segDist2(b, out2[(i + n2 - 2) % n2], a) >= c2) continue;
      if (segDist2(m, a, b) > c2 || fixed(m)) continue;
      out2.splice(i, 1);
      i -= 1;
      changed = true;
    }
  }
  return out2;
}
function throughWater(rings, covered2) {
  const on = (q2) => ringsDist2(covered2, q2) <= FIXED_BAND_CM * FIXED_BAND_CM;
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
  let out2 = ring;
  for (let pass = 0; pass <= ring.length; pass += 1) {
    const next = cutTip(out2, reach) ?? cutTip(out2.slice().reverse(), reach)?.reverse();
    if (next === void 0) break;
    out2 = next;
  }
  return out2;
}
function tipsCut(rings, reach, covered2) {
  const cut2 = rings.map((r) => squareTips(r, reach));
  return cut2.some((r, i) => r !== rings[i]) && proveRings(cut2, covered2) === null ? cut2 : rings;
}
function cutTip(r, reach) {
  const n2 = r.length;
  const at = (k) => r[(k % n2 + n2) % n2];
  for (let i = 0; i < n2; i += 1) {
    const v = r[i];
    const q2 = at(i - 1);
    const p = at(i + 1);
    const ax = Math.abs(v.x) === reach.x && q2.x === v.x ? "x" : Math.abs(v.y) === reach.y && q2.y === v.y ? "y" : null;
    if (ax === null || p[ax] === v[ax]) continue;
    const dot = (q2.x - v.x) * (p.x - v.x) + (q2.y - v.y) * (p.y - v.y);
    const cross2 = (q2.x - v.x) * (p.y - v.y) - (q2.y - v.y) * (p.x - v.x);
    if (dot <= 0 || Math.abs(cross2) >= TIP_TAN * dot) continue;
    const depth = (z) => Math.abs(z[ax] - v[ax]);
    let k = 1;
    while (k < n2 - 1 && depth(at(i + k)) <= TIP_CUT_CM) k += 1;
    const a = at(i + k - 1);
    const b = at(i + k);
    if (depth(b) <= TIP_CUT_CM) continue;
    const al = ax === "x" ? "y" : "x";
    const way = Math.sign(q2[al] - v[al]);
    const foot = Math.round(a[al] + (b[al] - a[al]) * quot(TIP_CUT_CM - depth(a), depth(b) - depth(a)));
    let back = 1;
    while (back < n2 - k && at(i - back)[ax] === v[ax] && (at(i - back)[al] - foot) * way < TIP_CUT_CM) back += 1;
    if ((foot - v[al]) * way <= 0 || at(i - back)[ax] !== v[ax]) continue;
    const on = { ...v, [al]: foot };
    const inside = { ...on, [ax]: v[ax] - Math.sign(v[ax]) * TIP_CUT_CM };
    const out2 = [on, inside];
    for (let j = k; j <= n2 - back; j += 1) out2.push(at(i + j));
    return out2;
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
  const n2 = simple.pts.length;
  if (endNormal !== void 0) for (const sgn of [1, -1]) cuts.push({ x: Math.round(simple.pts[n2 - 1].x + sgn * endNormal.x * simple.half[n2 - 1]), y: Math.round(simple.pts[n2 - 1].y + sgn * endNormal.y * simple.half[n2 - 1]) });
  if (startNormal !== void 0) for (const sgn of [1, -1]) cuts.push({ x: Math.round(simple.pts[0].x + sgn * startNormal.x * simple.half[0]), y: Math.round(simple.pts[0].y + sgn * startNormal.y * simple.half[0]) });
  const ring = snapped === null ? null : cleanRing(snapped, fixedVertices(reach, covered2, cuts));
  if (ring === null) return "empty";
  if (ring.some((q2) => !onRing(reach, q2) && ringGap(reach, q2) < RING_CLEAR_CM)) return "near the edge";
  const rings = [ring];
  for (const h of raw.holes) {
    if (h.some((q2) => Math.abs(q2.x) >= reach.x || Math.abs(q2.y) >= reach.y)) return "hole at the edge";
    const sh = snapRing(h);
    const hole = sh === null ? null : cleanRing(sh);
    if (hole === null || Math.abs(area22(hole)) < 2 * SLIVER_AREA_CM2) continue;
    if (!insideRings([ring], hole[0])) return "hole outside";
    rings.push(area22(hole) > 0 ? hole.reverse() : hole);
  }
  return proveRings(rings, covered2) ?? rings;
}
function foldWarnings(ws) {
  const out2 = [];
  for (const w of ws) {
    const same = out2.find((o) => o.code === w.code);
    if (same === void 0) out2.push({ code: w.code, count: w.count });
    else same.count += w.count;
  }
  return out2;
}

// ../../../s9-wt/plat/packages/site/test/hydro/fixtures.ts
var fixtures_exports = {};
__export(fixtures_exports, {
  RIDGE_Y_CM: () => RIDGE_Y_CM,
  SMALL: () => SMALL,
  basin: () => basin,
  bowl: () => bowl,
  eastward: () => eastward,
  gully: () => gully,
  valley: () => valley,
  valleyFallingEast: () => valleyFallingEast,
  valleyWithCrater: () => valleyWithCrater,
  valleyWithGully: () => valleyWithGully,
  valleyWithRidge: () => valleyWithRidge,
  valleyWithSide: () => valleyWithSide,
  valleyWithSink: () => valleyWithSink
});
var SMALL = { areaHa: 100 };
function bowl(xm, ym, cx, cy, radiusM, depthM) {
  const dx = xm - cx;
  const dy = ym - cy;
  const t2 = (dx * dx + dy * dy) / (radiusM * radiusM);
  return t2 >= 1 ? 0 : -depthM * (1 - t2) * (1 - t2);
}
function valley(x, y2) {
  const xm = x / 100;
  const ym = y2 / 100;
  const t = xm / 300;
  const trough = Math.abs(t) >= 1 ? 0 : -6 * (1 - t * t) * (1 - t * t);
  return 50 + 0.02 * ym + trough;
}
function valleyWithSink(x, y2) {
  return valley(x, y2) + bowl(x / 100, y2 / 100, 0, 200, 50, 3);
}
function valleyWithCrater(x, y2) {
  return valley(x, y2) + bowl(x / 100, y2 / 100, 0, 400, 150, 12);
}
var RIDGE_Y_CM = 3e4;
function valleyWithRidge(x, y2) {
  return valley(x, y2) + (Math.abs(y2 - RIDGE_Y_CM) < 400 ? 6 : 0);
}
function valleyFallingEast(x, y2) {
  const xm = x / 100;
  return valley(x, y2) - (xm > 200 ? 0.05 * (xm - 200) : 0);
}
function eastward(x, y2) {
  return 50 - 0.02 * (x / 100) + 1e-3 * (y2 / 100);
}
function valleyWithSide(x, y2) {
  const xm = x / 100;
  const ym = y2 / 100;
  const base = valley(x, y2);
  if (xm < 0) return base;
  const side = 44 + 2e-3 * xm + 1e-3 * ym * ym;
  return Math.min(base, side);
}
function gully(x, y2) {
  return 50 + 0.02 * (y2 / 100) + Math.min(Math.abs(x / 100 - 12.5), 30);
}
function basin(x, y2) {
  return 30 + 0.05 * (Math.max(Math.abs(x), Math.abs(y2)) / 100);
}
function valleyWithGully(x, y2) {
  const xm = x / 100;
  const base = valley(x, y2);
  if (xm < 0) return base;
  return Math.min(base, 44 + 5e-3 * xm + Math.min(Math.abs(y2 / 100 - 12.5), 30));
}

// ../../../s9-wt/plat/packages/site/test/hydro/support.ts
var TABLES = tableView();
var CITY = hydroParams(TABLES, "CITY");
var D8_STEPS = Object.freeze({
  dx: Object.freeze([1, 1, 0, -1, -1, -1, 0, 1]),
  dy: Object.freeze([0, 1, 1, 1, 0, -1, -1, -1])
});
function frameOf2(size, rung = "CITY") {
  const f2 = siteFrame(size, rungProfile(rung), TABLES);
  if (!f2.ok) throw new Error(f2.detail);
  return f2.value;
}
function terrainFrom(size, heightM, rung = "CITY") {
  const f2 = frameOf2(size, rung);
  const made = flatTerrain({ id: "terrain:test", key: GROUND_KEY, frame: f2, params: terrainParams(TABLES, rung), epoch: 0 }, 0, 0);
  if (!made.ok) throw new Error(made.detail);
  const t = made.value;
  for (let j = 0; j < t.rows; j += 1) {
    const y2 = t.originY + (j + 0.5) * t.cellCm;
    for (let i = 0; i < t.cols; i += 1) {
      const x = t.originX + (i + 0.5) * t.cellCm;
      t.heightCm[j * t.cols + i] = Math.round(heightM(x, y2) * 100);
    }
  }
  return t;
}

// ../support.ts
var TABLES2 = tableView();
function townKey(seed) {
  return entityKey(seedKey(seed), [0, 0], { layer: "ground", part: 0 });
}
function siteContext(seed, rung = "CITY", epoch = 0) {
  const rng = createRng();
  const keys = /* @__PURE__ */ new Map([[TOWN_ROOT, townKey(seed)]]);
  return {
    doc: void 0,
    plats: {},
    tables: TABLES2,
    rung: rungProfile(rung),
    report: void 0,
    epoch,
    stream(concern, entity, opts) {
      const k = keys.get(entity);
      if (k === void 0) throw new Error(`no entity key for handle ${String(entity)}`);
      return rng.stream(k, STAGES.S1, concern, opts);
    },
    streamOpts(_concern, _entity, attempt = 0) {
      return { reroll: 0, attempt, epoch, salt: 0 };
    }
  };
}
var SMALL_FRAME = { widthCm: 5e4, heightCm: 3e4, aspect: 5 / 3, marginShare: 0.5 };
var SMALL_ARENA = { FRAME: SMALL_FRAME, REACH: reachOf(SMALL_FRAME), OPTS: { key: GROUND_KEY, stage: STAGES.S1, workLimit: 1e9 } };

// e.mts
import { readFileSync } from "node:fs";
var R = { x: 8e4, y: 8e4 };
var pt = (x, y2) => ({ x, y: y2 });
var box = (x, y2, w, h) => [pt(x, y2), pt(x + w, y2), pt(x + w, y2 + h), pt(x, y2 + h)];
var wb = (id, c, e = {}) => ({ id, kind: "tributary", course: c, widthProfile: Int32Array.from(c.map(() => 600)), ...e });
var two2 = [{ body: wb("water:river:0", []), parts: [{ rings: [box(-4e4, -1e3, 4e4, 2e3)], seeds: [] }] }, { body: wb("water:estuary:0", []), parts: [{ rings: [box(0, -1e3, 4e4, 2e3)], seeds: [] }] }];
for (const x0 of [-5001, -5050]) for (const xe of [5e3]) {
  const t = wb("water:tributary:0", [pt(x0, 3e4), pt(x0, 0), pt(xe, 0)]);
  console.log("mouth over the cut line x=0, start", x0, JSON.stringify(endedAtWater(t, [box(x0 - 300, 1e3, 600, 29e3)], two2, R).course));
}
{
  const t = wb("water:tributary:0", [pt(-5e3, 3e4), pt(-5e3, 0), pt(0, 0)]);
  console.log("mouth ending on the cut line", JSON.stringify(endedAtWater(t, [box(-5300, 1e3, 600, 29e3)], two2, R).course));
}
if (process.argv[2]) process.exit(0);
var H = { ...fixtures_exports, dome: (x, y2) => 50 - 0.03 * (Math.hypot(x, y2) / 100), bowlR: (x, y2) => 30 + 0.05 * (Math.hypot(x, y2) / 100) };
var out = 0;
var n = 0;
var sharp = [];
for (const id of readFileSync("ids.txt", "utf8").split(";")) {
  const [, h, c, bS, tn, mouth, sS] = id.split(" ");
  const b = Number(bS);
  const terrain = terrainFrom(SMALL, H[h]);
  const at = (d) => ({ inflowBearingCdeg: (b + d + 360) % 360 * 100 });
  const tr = tn === "t1" ? [at(90)] : tn === "t2" ? [at(90), at(-90)] : [at(90), at(-90), at(180)];
  const w = runRivers({ size: SMALL, site: { river: { inflowBearingCdeg: b * 100, tributaries: tr, ...mouth === "none" ? {} : { mouth } } } }, terrain, { bodies: [], bridges: [] }, siteContext(Number(sS)), c === "coarse" ? { hydroCoarsen: true } : {});
  const p = waterPolygons(w.value.water.bodies, R, { mouth });
  for (const r of p.value.reaches) {
    const o = w.value.water.bodies.find((q2) => q2.id === r.body.id);
    if (o && r.body.kind === "tributary" && r.body !== o) {
      n += 1;
      const e = p.value.reaches.find((q2) => q2.body.id === r.body.flowTo);
      if (!insideRings(e.parts.flatMap((q2) => q2.rings), r.body.course.at(-1))) out += 1;
    }
    if (p.value.fallbacks.some((f2) => f2.id === r.body.id && f2.why.includes("mended"))) for (const ring of r.parts.flatMap((q2) => q2.rings)) ring.forEach((v, i) => {
      if (onRing(R, v)) return;
      const a = ring[(i + 1) % ring.length], d = ring[(i + ring.length - 1) % ring.length];
      const t = Math.abs(Math.atan2((a.x - v.x) * (d.y - v.y) - (a.y - v.y) * (d.x - v.x), (a.x - v.x) * (d.x - v.x) + (a.y - v.y) * (d.y - v.y))) * 57.29578;
      if (t < 5) sharp.push([id, r.body.id, Math.round(t * 100) / 100]);
    });
  }
}
console.log("ended", n, "end point not inside flowTo water", out);
console.log("corners under 5 deg", sharp.length, JSON.stringify(sharp.sort((a, b) => a[2] - b[2]).slice(0, 6)));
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
