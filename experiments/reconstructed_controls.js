// Deterministic host controls; new fixtures, not original GPU benchmarks.
'use strict';
const rows = [];
function recordCheck(id, name, actual, passed) {
  if (!passed) throw Error(id + ' ' + name + ': ' + JSON.stringify(actual));
  rows.push({ id, name, actual });
}
const roundFloat32 = Math.fround,
  clamp = (value, min, max) => Math.min(max, Math.max(min, value));
let seed = 123456789;
function nextRandom() {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
  return seed / 4294967296;
}
function shuffleInPlace(values) {
  for (let i = values.length - 1; i > 0; i--) {
    let j = Math.floor(nextRandom() * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}
function testReductionAccuracy() {
  const lengths = [12288, 12291];
  const trialsPerLength = 100;
  const cancellationPattern = [2 ** 24, 1, -(2 ** 24)];
  let exactOnes = 0;
  let minimumSum = Infinity;
  let maximumSum = -Infinity;

  for (const length of lengths) {
    for (let trial = 0; trial < trialsPerLength; trial++) {
      const onesSum = Array(length)
        .fill(1)
        .reduce((sum, value) => roundFloat32(sum + value), 0);
      exactOnes += onesSum === length;

      const values = shuffleInPlace(
        Array.from({ length }, (_, index) => cancellationPattern[index % 3])
      );
      const roundedSum = values.reduce((sum, value) => roundFloat32(sum + value), 0);
      minimumSum = Math.min(minimumSum, roundedSum);
      maximumSum = Math.max(maximumSum, roundedSum);
    }
  }
  recordCheck(
    1,
    'ones and shuffled cancellation',
    { good: exactOnes, lo: minimumSum, hi: maximumSum },
    exactOnes === 200 && maximumSum < 4096
  );
}

function testIndexFingerprint() {
  let p = (1n << 61n) - 1n,
    r = 37n;
  function fp(a) {
    return a.reduce((s, i) => {
      let v = 1n;
      for (let j = 0; j < i; j++) v = (v * r) % p;
      return (s + v) % p;
    }, 0n);
  }
  let a = [10, 14, 15],
    b = [11, 12, 16];
  let m = (x) => [x.length, x.reduce((s, v) => s + v, 0), x.reduce((s, v) => s + v * v, 0)];
  recordCheck(
    2,
    'moments collide but fingerprints differ',
    { moments: m(a), different: fp(a) !== fp(b) },
    JSON.stringify(m(a)) === JSON.stringify(m(b)) && fp(a) !== fp(b)
  );
}

function testFmaCancellation() {
  let n = 0;
  for (let i = 3; i <= 257; i += 2) {
    let a = 1 + i * 2 ** -23,
      b = 1 - i * 2 ** -23,
      x = roundFloat32(a * b - 1),
      y = roundFloat32(roundFloat32(a * b) - 1);
    n += x !== y && Math.abs(x - y) <= 1e-6;
  }
  recordCheck(3, 'odd FMA differences', { different: n }, n === 128);
}

function testPrecisionUnderflow() {
  let x = Array.from({ length: 41 }, (_, i) => 2 ** (i - 40));
  let z = x.filter((v) => v <= 2 ** -25).length,
    s = x.filter((v) => v * 1024 <= 2 ** -25).length,
    b = x.filter((v) => v <= 2 ** -134).length;
  recordCheck(
    4,
    'underflow threshold at exact half ties',
    { fp16: z, scaled: s, bf16: b, overflow: 128 * 1024 > 65504 },
    z === 16 && s === 6 && b === 0 && 128 * 1024 > 65504
  );
}

function testFp8Conditioning() {
  let delta = 2 ** -12,
    ratios = Array.from({ length: 128 }, (_, i) => delta / 2 ** (-i / 8));
  recordCheck(
    5,
    'normalized perturbation and cancellation',
    { normalized: delta, min: ratios[0], max: ratios.at(-1) },
    ratios.at(-1) > 1
  );
}

function testPackedLaneFaults() {
  let low = 0,
    high = 0,
    swap = 0;
  for (let i = 0; i < 16; i++) {
    let w = Array.from({ length: 16 }, (_, j) => j + 1),
      x = Array.from({ length: 16 }, (_, j) => +(j === i));
    let dot = (a, b) => a.reduce((s, v, j) => s + v * b[j], 0),
      ref = dot(x, w);
    low +=
      ref !==
      dot(
        x,
        w.map((v, j) => w[j & ~1])
      );
    high +=
      ref !==
      dot(
        x,
        w.map((v, j) => w[j | 1])
      );
    swap +=
      ref !==
      dot(
        x,
        w.map((v, j) => w[j ^ 1])
      );
  }
  recordCheck(6, 'packed lane faults', { low, high, swap }, low === 8 && high === 8 && swap === 16);
}

function testFixedPointRounding() {
  function even(x) {
    let a = Math.floor(x),
      d = x - a;
    return d === 0.5 ? (a % 2 === 0 ? a : a + 1) : Math.round(x);
  }
  let dif = 0,
    sat = 0;
  for (let i = -520; i <= 520; i++) {
    let a = even(i / 4),
      b = Math.round(i / 4);
    dif += clamp(a, -128, 127) !== clamp(b, -128, 127);
    sat += a !== clamp(a, -128, 127);
  }
  recordCheck(7, 'fixed rounding', { different: dif, saturated: sat }, dif === 128 && sat === 17);
}

function testSignedDotCorrection() {
  let vals = [-128, -127, -1, 0, 1, 126, 127],
    n = 0;
  for (let a of vals)
    for (let b of vals)
      for (let c of vals)
        for (let d of vals) n += a * c + b * d === (a + 128) * c + (b + 128) * d - 128 * (c + d);
  recordCheck(8, 'signed to unsigned dot correction', { cases: n }, n === 2401);
}

function testSplitKBias() {
  let checks = 0,
    bad = 0;
  for (let s = 1; s <= 7; s++)
    for (let b of [0, -3, -2, -1, 1, 2, 3, 4])
      for (let k = 0; k < 8; k++) {
        let p = Array.from({ length: s }, (_, j) => (j + 1) * (k + 1));
        let sum = p.reduce((a, v) => a + v, 0),
          wrong = p.reduce((a, v) => a + v + b, 0);
        checks++;
        bad += wrong !== sum + b;
      }
  recordCheck(
    13,
    'split-K bias reconstructed grid',
    { cases: checks, bad },
    checks === 448 && bad === 336
  );
}

function testStrideAlignment() {
  let strides = [4096, 4097, 4104, 4160].map((x) => 2 * x);
  recordCheck(
    14,
    'FP16 strides',
    { strides, aligned16: strides.map((x) => x % 16 === 0) },
    strides.join() === '8192,8194,8208,8320'
  );
}

function testNoisyTunerSelection() {
  let rng = () =>
      Math.sqrt(-2 * Math.log(Math.max(nextRandom(), 1e-12))) *
      Math.cos(2 * Math.PI * nextRandom()),
    apparent = 0,
    retained = 0,
    sum = 0;
  for (let t = 0; t < 2000; t++) {
    let best = Infinity;
    for (let k = 0; k < 64; k++) best = Math.min(best, ((rng() + rng() + rng()) * 0.02) / 3);
    sum -= best;
    apparent += best <= -0.02;
    let h = 0;
    for (let j = 0; j < 30; j++) h += (rng() * 0.02) / 30;
    retained += h <= -0.02;
  }
  recordCheck(
    15,
    'noisy tuner heldout',
    { trials: 2000, apparent, retained, meanPercent: (100 * sum) / 2000 },
    apparent > 1000 && retained < 10
  );
}

function testStridedOutput() {
  let n = 0,
    mut = 0;
  for (let len of [31, 32, 33, 63, 64, 65, 127, 128, 129]) {
    let a = Array(5 + len * 3 + 5).fill(-777),
      b = a.slice();
    for (let i = 0; i < len; i++) {
      a[5 + i * 3] = i;
      b[5 + i] = i;
    }
    n += a.every((v, j) =>
      j >= 5 && (j - 5) % 3 === 0 && (j - 5) / 3 < len ? v === (j - 5) / 3 : v === -777
    );
    mut += a.some((v, j) => v !== b[j]);
  }
  recordCheck(17, 'stride and sentinel', { pass: n, mutationsCaught: mut }, n === 9 && mut === 9);
}

function testContinuationPredicate() {
  let dif = 0;
  for (let s of [64, 128, 512, 1024, 4096, 8192])
    for (let d = -2; d <= 2; d++)
      for (let rev of [false, true]) {
        let q = [s + d, 1],
          seq = [s + d, s];
        if (rev) {
          q.reverse();
          seq.reverse();
        }
        dif += Math.max(...q) === Math.max(...seq) && seq.some((v, i) => v > q[i]);
      }
  recordCheck(28, 'mixed cached/fresh predicate fixture', { cases: 60, unsafe: dif }, dif === 36);
}

function testDecodeTiming() {
  let first = 40,
    interval = 10,
    n = 10,
    total = first + (n - 1) * interval;
  recordCheck(
    29,
    'TTFT exclusion',
    { correct: 1000 / interval, incorrect: (1000 * n) / total },
    total === 130
  );
}

function testCopyOnWrite() {
  let n = 0,
    corrupt = 0;
  for (let i = 0; i < 256; i++) {
    let shared = [i, 2, 3, 0],
      naive = shared.slice(),
      other = naive;
    naive[3] = 99;
    corrupt += other[3] !== 0;
    let copy = shared.slice();
    copy[3] = 99;
    n += shared[3] === 0 && copy[3] === 99;
  }
  recordCheck(
    30,
    'copy-on-write page isolation',
    { pass: n, corrupt },
    n === 256 && corrupt === 256
  );
}

function testCacheThroughputModel() {
  let shared = 93,
    independent = 134,
    sharedOff = 44,
    independentOff = 163,
    crossover =
      (1 / sharedOff - 1 / shared) /
      (1 / sharedOff - 1 / shared + 1 / independent - 1 / independentOff),
    effective = (f, a, b) => 1 / (f / a + (1 - f) / b);
  recordCheck(
    31,
    'external rates serial workload',
    {
      crossover,
      on80: effective(0.8, independent, shared),
      off80: effective(0.8, independentOff, sharedOff),
    },
    crossover > 0.9 && crossover < 1
  );
}

function testLengthBucketing() {
  let lens = Array.from({ length: 16 }, (_, i) => 8 * (i + 1)).flatMap((x) => Array(8).fill(x));
  let pad = (a) => {
    let n = 0;
    for (let i = 0; i < a.length; i += 8) n += 8 * Math.max(...a.slice(i, i + 8));
    return n;
  };
  let mixed = Array.from({ length: 128 }, (_, i) => lens[(i % 16) * 8 + Math.floor(i / 16)]);
  recordCheck(
    32,
    'new length-bucketing fixture',
    { useful: lens.reduce((a, b) => a + b, 0), mixed: pad(mixed), sorted: pad(lens) },
    pad(mixed) > pad(lens) && pad(lens) === 8704
  );
}

function testAlignedAllocations() {
  let correct = 0,
    rawWrong = 0;
  for (let lim of [512, 768, 1024, 1280, 1536, 1792, 2048])
    for (let bytes of [129, 257, 385, 513])
      for (let n = 1; n <= 6; n++) {
        let raw = Math.min(n, Math.floor(lim / bytes)),
          p = Math.ceil(bytes / 256) * 256;
        rawWrong += raw * p > lim;
        let safe = Math.min(n, Math.floor(lim / p));
        correct += safe * p <= lim;
      }
  recordCheck(
    33,
    'new aligned allocation grid',
    { cases: 168, correct, rawWrong },
    correct === 168 && rawWrong > 0
  );
}

function testStaleAdapter() {
  let count = 0;
  for (let i = 1; i <= 128; i++) {
    let old = i,
      newWeight = i + 1,
      x = (i % 7) + 1;
    count += old * x === old * x && old * x !== newWeight * x;
  }
  recordCheck(34, 'stale adapter false agreement', { detected: count }, count === 128);
}

function testDeadlineGoodput() {
  function sim(limit) {
    let finish = 0,
      next = 0,
      lat = [];
    while (next < 120) {
      let count = Math.min(limit, 120 - next),
        start = Math.max(finish, (next + count - 1) * 3);
      finish = start + 2 + 0.4 * count;
      for (let j = 0; j < count; j++) lat.push(finish - (next + j) * 3);
      next += count;
    }
    return {
      throughput: 120000 / finish,
      p95: lat.sort((a, b) => a - b)[113],
      goodput10: lat.filter((v) => v <= 10).length,
    };
  }
  let a = sim(2),
    b = sim(8);
  recordCheck(36, 'batch wait policy', { batch2: a, batch8: b }, a.goodput10 > b.goodput10);
}

function testCacheIsolation() {
  function cache(reserve) {
    let lru = [],
      missA = 0,
      missB = 0,
      access = (x, a) => {
        let i = lru.indexOf(x);
        if (i >= 0) {
          lru.splice(i, 1);
          lru.push(x);
          return;
        }
        if (a) missA++;
        else missB++;
        if (lru.length === 4) lru.splice(reserve ? lru.findIndex((v) => v !== 'A') : 0, 1);
        lru.push(x);
      };
    for (let i = 0; i < 64; i++) {
      access('A', true);
      for (let j = 0; j < 4; j++) access('B' + j, false);
    }
    return { missA, missB };
  }
  let shared = cache(false),
    reserved = cache(true);
  recordCheck(
    37,
    'LRU isolation',
    { shared, reserved },
    shared.missA === 64 && reserved.missA === 1 && shared.missB === 256 && reserved.missB === 256
  );
}

function testAliasedViews() {
  let n = 0;
  for (let i = 0; i < 128; i++) {
    let v = new Int16Array([0, 1, 2, 3, 4, 5, 6]),
      back = v.slice(),
      x = back.subarray(0, 5),
      y = back.subarray(2, 7),
      stale = v.slice(2, 7);
    x[2] = i + 9;
    n += y[0] === i + 9 && stale[0] !== y[0];
  }
  recordCheck(43, 'aliased backing store', { detected: n }, n === 128);
}

function testCheckpointResume() {
  function train(state, end) {
    let s = { ...state };
    while (s.i < end) {
      s.rng = (Math.imul(s.rng, 1664525) + 1013904223) >>> 0;
      let x = s.rng / 2 ** 32;
      s.m = 0.9 * s.m + (s.w - x);
      s.w -= 0.01 * s.m;
      s.i++;
    }
    return s;
  }
  let start = { i: 0, w: 0.1, m: 0, rng: 3 },
    ref = train(start, 200),
    pass = 0,
    fail = 0;
  for (let k = 10; k < 200; k += 10) {
    let save = train(start, k),
      exact = train(save, 200),
      partial = train({ ...save, m: 0, rng: 3 }, 200);
    pass += JSON.stringify(exact) === JSON.stringify(ref);
    fail += partial.w !== ref.w;
  }
  recordCheck(45, 'checkpoint complete vs partial', { pass, fail }, pass === 19 && fail === 19);
}

function testPcmEnergyWidth() {
  let cap = 6000n * 32768n * 32768n,
    bits = cap.toString(2).length;
  recordCheck(49, 'full-scale PCM16 energy width', { sum: cap.toString(), bits }, bits === 43);
}

function testResetEpoch() {
  let good = 0;
  for (let id = 0; id < 16; id++)
    for (let e = 0; e < 8; e++)
      for (let staleFirst of [false, true]) {
        let a = staleFirst
          ? [
              [id, e - 1],
              [id, e],
            ]
          : [
              [id, e],
              [id, e - 1],
            ];
        good += a.filter(([i, g]) => i === id && g === e).length === 1;
      }
  recordCheck(50, 'reset epoch match', { passed: good }, good === 256);
}

function testSignedSaturation() {
  let n = 0,
    muts = [0, 0, 0, 0, 0];
  for (let x = -128; x < 128; x++)
    for (let y = -128; y < 128; y++) {
      let s = x + y,
        g = clamp(s, -128, 127),
        wrap = ((s + 128) & 255) - 128,
        vs = [
          wrap,
          Math.min(127, s),
          Math.max(-128, s),
          s < 0 ? 0 : Math.min(s, 127),
          clamp(s, -127, 126),
        ];
      vs.forEach((v, j) => (muts[j] += v !== g));
      n++;
    }
  recordCheck(
    51,
    'signed saturation mutation suite, new mutations',
    { count: n, mismatches: muts },
    n === 65536 && muts.every((v) => v > 0)
  );
}

function testStreamState() {
  let input = Array.from({ length: 256 }, (_, i) => i + 1),
    ref = [],
    got = [],
    bad = [],
    hist = [0, 0],
    fault = [0, 0];
  function advance(h, x) {
    let y = (h[0] + 2 * h[1] + x) / 4;
    h[0] = h[1];
    h[1] = x;
    return y;
  }
  for (let x of input) {
    ref.push(advance(hist, x));
    advance(fault, x);
    bad.push(advance(fault, x));
  }
  let h = [0, 0];
  for (let x of input) got.push(advance(h, x));
  recordCheck(
    52,
    'stalled update FIR reconstructed',
    {
      pass: got.filter((v, i) => v === ref[i]).length,
      bad: bad.filter((v, i) => v !== ref[i]).length,
    },
    got.every((v, i) => v === ref[i]) && bad.some((v, i) => v !== ref[i])
  );
}

function testGrayTransitions() {
  let binary = 0,
    gray = 0,
    bt = 0,
    gt = 0;
  for (let x = 0; x < 256; x++) {
    let y = (x + 1) % 256;
    for (let [a, b, isGray] of [
      [x, y, false],
      [x ^ (x >>> 1), y ^ (y >>> 1), true],
    ]) {
      let flip = a ^ b;
      for (let mask = 0; mask < 256; mask++) {
        if (mask & ~flip) continue;
        let z = (a & ~mask) | (b & mask);
        if (isGray) {
          gt++;
          gray += z !== a && z !== b;
        } else {
          bt++;
          binary += z !== a && z !== b;
        }
      }
    }
  }
  recordCheck(
    53,
    'mixed transition sampling',
    { binary, bt, gray, gt },
    binary === 1792 && bt === 2304 && gray === 0 && gt === 512
  );
}

function testQuantizedSaturation() {
  let dif = 0;
  for (let q = 0; q < 256; q++) {
    let x = 2 * (q - 128) + 128;
    dif += clamp(x, 0, 255) !== (x & 255);
  }
  recordCheck(54, 'saturation vs wrap', { different: dif }, dif === 128);
}

function testAtomicClaims() {
  let trials = 0,
    duplicates = 0,
    atomicPass = 0;
  for (let id = 0; id < 128; id++)
    for (let order of ['AABB', 'ABAB', 'ABBA', 'BAAB', 'BABA', 'BBAA']) {
      let seen = { A: 0, B: 0 },
        allowed = {},
        done = false,
        executed = 0,
        claimed = false,
        atomic = 0;
      for (let ch of order) {
        if (seen[ch]++ === 0) {
          allowed[ch] = !done;
          if (!claimed) {
            claimed = true;
            atomic++;
          }
        } else if (allowed[ch]) {
          executed++;
          done = true;
        }
      }
      trials++;
      duplicates += executed === 2;
      atomicPass += atomic === 1;
    }
  recordCheck(
    60,
    'atomic claim fixture',
    { interleavings: trials, duplicates, atomicPass },
    trials === 768 && duplicates === 512 && atomicPass === 768
  );
}

// Keep fixture order fixed so deterministic random streams remain comparable.
testReductionAccuracy();
testIndexFingerprint();
testFmaCancellation();
testPrecisionUnderflow();
testFp8Conditioning();
testPackedLaneFaults();
testFixedPointRounding();
testSignedDotCorrection();
testSplitKBias();
testStrideAlignment();
testNoisyTunerSelection();
testStridedOutput();
testContinuationPredicate();
testDecodeTiming();
testCopyOnWrite();
testCacheThroughputModel();
testLengthBucketing();
testAlignedAllocations();
testStaleAdapter();
testDeadlineGoodput();
testCacheIsolation();
testAliasedViews();
testCheckpointResume();
testPcmEnergyWidth();
testResetEpoch();
testSignedSaturation();
testStreamState();
testGrayTransitions();
testQuantizedSaturation();
testAtomicClaims();

for (let [id, name, actual, expected, tol] of [
  [16, 'Hyperloom break-even', 45.5 / (7535.37 / 4558 - 1), 69.7, 0.1],
  [18, 'external depth latency difference', 12.66 - 8.2, 4.46, 0.001],
  [19, 'repad MiB', (14336 * 8 * 2) / 1048576, 0.21875, 1e-8],
  [20, 'batch4 tok/s', 4 / 0.01987, 201.3, 0.1],
  [23, 'Amdahl', 1 / (0.7 + 0.3 / 2.4), 1.21212, 0.0001],
  [35, 'zero failures upper 10', 1 - 0.05 ** 0.1, 0.2589, 0.001],
  [38, 'KV KiB/token', ((67 - 55) * 1024 ** 2) / (1048576 - 524288), 24, 0.0001],
  [39, 'prefix reuse fraction', (99 * 3072) / (100 * 4096), 0.7425, 0.0001],
  [44, 'worst PSNR gap', 10 * Math.log10(33), 15.185, 0.01],
  ['N2', 'Vramkit single upper', 1 - 0.05 ** (1 / 299), 0.009969, 0.0001],
  ['N2', 'Vramkit Bonferroni upper', 1 - (0.05 / 9) ** (1 / 517), 0.009994, 0.0001],
])
  recordCheck(id, name, actual, Math.abs(actual - expected) <= tol);
console.log(JSON.stringify(rows, null, 2));
