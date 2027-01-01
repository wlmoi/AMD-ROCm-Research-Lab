// Source-parameter follow-ups and supplemental controls. Run with Node.js.
// No GPU or external API. Original code unavailable unless explicitly noted.
'use strict';
const rows = [];
function recordCheck(id, name, actual, passed) {
  if (!passed) throw Error(id + ' ' + name + ': ' + JSON.stringify(actual));
  rows.push({ id, name, actual });
}
const close = (a, b, t = 1e-9) => Math.abs(a - b) <= t;
// Case 2, contribution 57,60,67,70,75. Exact modular arithmetic, new fixtures.
function testModularSlotAndProductChecks() {
  const p = (1n << 61n) - 1n,
    N = 12291,
    B = 256;
  const mod = (x) => ((x % p) + p) % p;
  function pow(a, n) {
    let r = 1n;
    for (; n > 0n; n >>= 1n, a = mod(a * a)) if (n & 1n) r = mod(r * a);
    return r;
  }
  function sum(r, n) {
    if (r === 1n) return BigInt(n);
    return mod((pow(r, BigInt(n)) - 1n) * pow(r - 1n, p - 2n));
  }
  let slotChecks = 0,
    ownershipDetected = 0;
  for (let r of [37n, 101n, 123456789n, 987654321n, p - 1n]) {
    let slots = [],
      s = 0n,
      power = 1n;
    for (let i = 0; i < N; i++) {
      s = mod(s + power);
      power = mod(power * r);
      if ((i + 1) % B === 0 || i === N - 1) {
        slots.push(s);
        s = 0n;
      }
    }
    for (let j = 0; j < slots.length; j++) {
      let expected = mod(pow(r, BigInt(j * B)) * sum(r, Math.min(B, N - j * B)));
      slotChecks += slots[j] === expected;
    }
    let delta = mod(pow(r, 256n) - pow(r, 255n));
    ownershipDetected +=
      delta !== 0n &&
      mod(slots[0] + delta) !== slots[0] &&
      mod(slots[1] - delta) !== slots[1] &&
      mod(delta - delta) === 0n;
  }
  const mask = (1n << 64n) - 1n;
  function splitmix(x) {
    x = (x + 0x9e3779b97f4a7c15n) & mask;
    x = ((x ^ (x >> 30n)) * 0xbf58476d1ce4e5b9n) & mask;
    x = ((x ^ (x >> 27n)) * 0x94d049bb133111ebn) & mask;
    return x ^ (x >> 31n);
  }
  let hashed = 0;
  for (let i = 0n; i < 10000n; i++) {
    let h = (a) => a.reduce((s, v) => (s + splitmix(BigInt(v) ^ i)) & mask, 0n);
    hashed += h([10, 14, 15]) !== h([11, 12, 16]);
  }
  let pairs = 0;
  let values = Array.from({ length: 100 }, (_, i) =>
    i % 2 === 0 ? BigInt(i) * 1234567n : p - BigInt(i)
  );
  for (let a of values)
    for (let b of values) {
      let product = a * b;
      let lo = product & mask,
        hi = product >> 64n;
      let reduced = mod((lo & p) + (lo >> 61n) + (hi << 3n));
      pairs += reduced === mod(product);
    }
  for (let a of values.slice(0, 9))
    for (let b of values.slice(0, 9)) {
      let product = a * b;
      let reduced = mod((product & p) + (product >> 61n));
      pairs += reduced === mod(product);
    }
  recordCheck(
    2,
    'modular slot, hash and product checks',
    { slotChecks, ownershipDetected, hashed, pairs },
    slotChecks === 245 && ownershipDetected === 5 && hashed === 10000 && pairs === 10081
  );
}

// Case 5, contributions 10 and 48. Exact stated 3-row format and 128 perturbations.
function testFp8QuantizationRows() {
  function val(code) {
    let e = code >> 3,
      m = code & 7;
    return e === 0 ? m * 2 ** -10 : (1 + m / 8) * 2 ** (e - 8);
  }
  function quant(x, scale) {
    let t = Math.abs(x) * scale,
      best = 0,
      err = Infinity;
    for (let c = 0; c <= 127; c++) {
      let d = Math.abs(val(c) - t);
      if (d < err || (d === err && c % 2 === 0)) {
        best = c;
        err = d;
      }
    }
    return (Math.sign(x) * val(best)) / scale;
  }
  let vectors = [
    [2 ** -20, 2 ** -20, 0],
    [1, -(1 - 2 ** -7), 0],
    [1, -1, 2 ** -5],
  ];
  let results = vectors.map((a) => {
    let sum = a.reduce((s, x) => s + x, 0),
      l1 = a.reduce((s, x) => s + Math.abs(x), 0);
    let err = (scale) => Math.abs(a.reduce((s, x) => s + quant(x, scale), 0) - sum) / Math.abs(sum);
    return {
      kappa: l1 / Math.abs(sum),
      tensor: err(240),
      row: err(240 / Math.max(...a.map(Math.abs))),
    };
  });
  let rel = [];
  for (let sc = 0; sc < 8; sc++)
    for (let k = 1; k <= 16; k++) {
      let s = 2 ** sc,
        b = -s + s * 2 ** -k,
        err = 2 ** -12 * (Math.abs(s) + Math.abs(b));
      rel.push(err / Math.abs(s + b));
    }
  let above = rel.filter((x) => x > 1).length;
  recordCheck(
    5,
    'FP8 rows and conditioning',
    { results, min: Math.min(...rel), max: Math.max(...rel), above },
    JSON.stringify(results) ===
      JSON.stringify([
        { kappa: 1, tensor: 1, row: 0 },
        { kappa: 255, tensor: 1, row: 1 },
        { kappa: 65, tensor: 0, row: 0 },
      ]) && above === 40
  );
}

// Case 8, contributions 59 and 62. Scalar emulation, not AVX2 instruction execution.
function testSaturatingDotAndGroupScales() {
  let a = [127, 127],
    b = [-128, -128],
    signed = a.reduce((s, x, i) => s + x * b[i], 0),
    shift = a.reduce((s, x, i) => s + (x + 128) * b[i], 0),
    sat = Math.max(-32768, Math.min(32767, shift)),
    wrong = sat - 128 * (b[0] + b[1]);
  let grouped = 128 * 127 * 0.5 + 128 * -127 * 0.25,
    correct = 0;
  recordCheck(
    8,
    'saturation and group-scale correction',
    { signed, wrong, grouped, correct },
    signed === -32512 && wrong === 0 && grouped === 4064 && correct === 0
  );
}

// Case 49, contribution 18. Explicit reconstructed linear sweep of amplitudes.
function testPcmEnergyWrapSweep() {
  let wraps = 0;
  for (let i = 1; i <= 120; i++) {
    let a = BigInt(Math.ceil((i * 32768) / 120)),
      sum = 6000n * a * a;
    wraps += BigInt.asUintN(32, sum) !== sum;
  }
  recordCheck(49, 'PCM energy wrap sweep', { blocks: 120, wraps }, wraps === 117);
}

// Case 52, contribution 37. Explicit reconstructed ready pattern.
function testDmaHandshakeScoreboard() {
  let i = 0,
    cycle = 0,
    accepted = [],
    repeated = 0;
  while (i < 64) {
    let ready = cycle % 5 === 1 || cycle % 5 === 3;
    if (ready) accepted.push(i++);
    else repeated++;
    cycle++;
  }
  recordCheck(
    52,
    'DMA handshake beat scoreboard',
    { cycles: cycle, repeated, accepted: accepted.length },
    cycle === 159 && repeated === 95 && accepted.every((x, j) => x === j)
  );
}

// Supplemental N3: capacity estimates only, decimal GB vs binary GiB distinguished.
function testModelMemoryEstimate() {
  const kib = 1024,
    gib = 1024 ** 3,
    weights = 18.6e9,
    overhead = 2 * gib,
    per = 96 * kib;
  let budgets = [16, 24, 48].map((g) => ({
    GiB: g,
    capacity: Math.max(0, Math.floor((g * gib - weights - overhead) / per)),
  }));
  let contexts = [4096, 8192, 32768, 65536].map((tokens) => ({
    tokens,
    GiB: (weights + overhead + per * tokens) / gib,
  }));
  recordCheck(
    'N3',
    'Qwen memory model',
    { budgets, contexts },
    budgets[0].capacity === 0 &&
      budgets[2].capacity > budgets[1].capacity &&
      contexts.every((x, i) => i === 0 || x.GiB > contexts[i - 1].GiB)
  );
}

// N4: illustrative factorial, not actual agent role quality measurements.
function testFactorialEffects() {
  const y = { AA: 0.6, AB: 0.8, BA: 0.65, BB: 0.55 };
  let a = (y.BA + y.BB - y.AA - y.AB) / 2,
    b = (y.AB + y.BB - y.AA - y.BA) / 2,
    interaction = y.BB - y.BA - y.AB + y.AA;
  recordCheck(
    'N4',
    'factorial effects',
    { y, a, b, interaction },
    close(interaction, -0.3) && close(y.AB, 0.8)
  );
}

// N5: author-reported throughput; estimated copy time from assumed bandwidth.
function testLayoutAmortization() {
  let ops = 2 * 4096 * 4096 * 11008,
    saving = (ops / 82.5e12) * 1000 - (ops / 102.4e12) * 1000,
    bytes = 2 * 4096 * 11008 * 2;
  let cases = [100, 200, 500, 1000].map((bw) => ({
    bw,
    copyMs: (bytes / (bw * 1e9)) * 1000,
    uses: Math.ceil(((bytes / (bw * 1e9)) * 1000) / saving),
  }));
  recordCheck(
    'N5',
    'layout amortization',
    { saving, bytes, cases },
    close(saving, 0.870077, 0.00001) && bytes === 180355072 && cases[1].uses === 2
  );
}

// N6: synthetic quantization contrasts; no survey, classifier or field result.
function testQuantizationContrast() {
  let lin = (a, b, n) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1));
  let q = (x, r) => Math.max(0, Math.min(255, Math.round((255 * x) / r)));
  let out = [];
  for (let r of [1, 2, 4])
    for (let d of [0.001, 0.002, 0.004, 0.008]) {
      let hits = lin(0.2, 0.5, 64).filter((x) => q(x, r) === q(x + d, r)).length;
      out.push({ r, d, collisions: hits });
    }
  let clipped = [1, 2, 4].map((r) => ({
    r,
    count: lin(1.05, 3.95, 64).filter((x) => x > r).length,
  }));
  recordCheck(
    'N6',
    'contrast vs range',
    { cases: 768, out, clipped },
    out.find((x) => x.r === 4 && x.d === 0.004).collisions === 48 &&
      out.find((x) => x.r === 1 && x.d === 0.004).collisions === 0
  );
}

// N7: author measurements, isolate switch overhead only as sensitivity model.
function testCacheSwitchModel() {
  let old = 112.2,
    next = 129.5,
    saved = 108.26 - 5.62,
    implied = ((1000 / old - 1000 / next) * 1000) / saved;
  let counts = [0, 1, 4, 8, 11, 12, 16, 32, 64].map((k) => ({
    switches: k,
    savedMs: k * saved,
    impliedTps: 1000 / (1000 / old - (k * saved) / 1000),
  }));
  recordCheck(
    'N7',
    'switch overhead sensitivity',
    { implied, counts },
    close(implied, 11.6002, 0.001)
  );
}

// N8: all attempts count, success denominators must be independently verified.
function testTokensPerSuccess() {
  let cases = 0,
    reversals = 0;
  for (let a of [70, 75, 80, 85])
    for (let bt of [1100, 1200])
      for (let b of [90, 95]) {
        cases++;
        reversals += 1000 / (a / 100) > bt / (b / 100);
      }
  recordCheck(
    'N8',
    'token per success',
    { cases, reversals, exampleA: 1000 / 0.8, exampleB: 1100 / 0.95 },
    cases === 16 && reversals === 10
  );
}

// N9: reported timing coefficients, linear extrapolation only.
function testBackendCrossover() {
  let arms = {
    default: [14.7, 0.1915],
    triton: [24.4, 0.0091],
    attention: [10, 0.008],
    allAiter: [10.2, 0.0062],
  };
  let cases = [1, 16, 32, 54, 64, 112, 113, 128, 256, 512].map((n) => ({
    n,
    times: Object.fromEntries(
      Object.entries(arms).map(([k, [ttft, itl]]) => [k, ttft + (n - 1) * itl])
    ),
  }));
  let cross = cases.find((v) => v.times.allAiter < v.times.attention).n;
  recordCheck('N9', 'AITER crossover', { cross, cases }, cross === 113);
}

// Latest fixed-denominator control (supplemental, not additional archived post).
function testFixedDenominator() {
  let n = 0,
    apparent = 0;
  for (let a of [1, 2, 4, 8])
    for (let denom of [125, 150, 200, 300]) {
      n++;
      apparent += (1.2 * a) / denom < a / 100 && (1.2 * a) / 100 > a / 100;
    }
  recordCheck('N11', 'denominator reversal', { n, apparent }, n === 16 && apparent === 16);
}

// Case 1: 100 signed arrays, four accumulation orders, 118 boundary vectors.
function testSignedReductionAndStageFaults() {
  const N = 12291,
    F = Math.fround;
  let seed = 0x12345678;
  const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
  let sums = 0;
  for (let t = 0; t < 100; t++) {
    let a = Array.from({ length: N }, () => Math.floor(rnd() * 255) - 127),
      exact = a.reduce((s, v) => s + v, 0),
      abs = a.reduce((s, v) => s + Math.abs(v), 0);
    if (abs >= 2 ** 24) throw Error('Fixture exceeds exact range');
    let orders = [
      a,
      a.slice().reverse(),
      a.slice().sort((x, y) => x - y),
      a.slice().sort((x, y) => y - x),
    ];
    for (let order of orders) sums += order.reduce((s, v) => F(s + v), 0) === exact;
  }
  let indices = [0, N - 1, N - 2];
  for (let k = 1; indices.length < 59; k++)
    for (let d of [-1, 0, 1]) {
      let v = k * 64 + d;
      if (indices.length < 59 && !indices.includes(v)) indices.push(v);
    }
  let boundaries = 0,
    firstFault = 0,
    finalFault = 0;
  for (let idx of indices)
    for (let sign of [-1, 1]) {
      let a = new Int32Array(N);
      a[idx] = sign;
      let groups = Array.from({ length: Math.ceil(N / 256) }, (_, j) =>
        a.slice(j * 256, (j + 1) * 256).reduce((s, v) => s + v, 0)
      );
      let total = groups.reduce((s, v) => s + v, 0);
      boundaries += total === sign;
      for (let delta of [-sign, sign]) {
        let bad = groups.slice();
        bad[Math.floor(idx / 256)] += delta;
        firstFault +=
          bad.some((v, j) => v !== groups[j]) && bad.reduce((s, v) => s + v, 0) !== total;
        finalFault += groups.reduce((s, v) => s + v, 0) === total && total + delta !== total;
      }
    }
  recordCheck(
    1,
    'signed, boundary and stage-localized controls',
    { sums, boundaries, firstFault, finalFault },
    sums === 400 && boundaries === 118 && firstFault === 236 && finalFault === 236
  );
}

// Case 2: sampled distinct drop/duplicate faults. Moment sums are not a proof.
function testSampledMomentFaults() {
  let seed = 1971,
    N = 12291,
    detected = 0;
  const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) % N;
  for (let k = 1; k <= 3; k++)
    for (let trial = 0; trial < 100000; trial++) {
      let a = [];
      while (a.length < 2 * k) {
        let x = rnd();
        if (!a.includes(x)) a.push(x);
      }
      let s = 0,
        q = 0;
      for (let j = 0; j < k; j++) {
        s += a[j] - a[j + k];
        q += a[j] ** 2 - a[j + k] ** 2;
      }
      detected += s !== 0 || q !== 0;
    }
  recordCheck(
    2,
    'sampled moment fault detection',
    { cases: 300000, detected },
    detected === 300000
  );
}

// N1: R9700 author's batch times; first-four output time is distinct from throughput.
function testBatchCrossover() {
  let b4 = 32.22,
    b8 = 26.99,
    crossover = (b4 - b8) / 4;
  let cases = [0, 1, 1.3075, 2, 4].map((delta) => {
    let first4 = 3 * delta + b4,
      all8 = 7 * delta + b8,
      second4 = Math.max(7 * delta, first4) + b4;
    return { delta, first4, all8, second4, firstFourSaving: all8 - first4 };
  });
  recordCheck(
    'N1',
    'R9700 first-four crossover',
    { crossover, cases },
    close(crossover, 1.3075) && cases[0].firstFourSaving < 0 && cases.at(-1).firstFourSaving > 0
  );
}

// Keep fixture order fixed so deterministic random streams remain comparable.
testModularSlotAndProductChecks();
testFp8QuantizationRows();
testSaturatingDotAndGroupScales();
testPcmEnergyWrapSweep();
testDmaHandshakeScoreboard();
testModelMemoryEstimate();
testFactorialEffects();
testLayoutAmortization();
testQuantizationContrast();
testCacheSwitchModel();
testTokensPerSuccess();
testBackendCrossover();
testFixedDenominator();
testSignedReductionAndStageFaults();
testSampledMomentFaults();
testBatchCrossover();

console.log(JSON.stringify(rows, null, 2));
