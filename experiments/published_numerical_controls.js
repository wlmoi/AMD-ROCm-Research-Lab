// Run: node experiments/published_numerical_controls.js
// Original public reproducer #53: https://devcommunity.amd.com/t/fp32-verification-before-hip-optimization-when-fma-and-separate-operations-pass-the-same-tolerance/11423
// Original public reproducer #49: https://devcommunity.amd.com/t/rocm-attention-validation-a-valid-row-can-still-produce-nan-when-tile-size-changes/11426
// Exact original algorithms retained; braces isolate duplicate bindings. Host only.
// Independently rerun in a JS host on Jan 1, 2027; the outputs match the source.
console.log('FMA bounded rounding model');
{
  const f = Math.fround;
  let one = 0,
    two = 0,
    zero = 0,
    tol = 0,
    control = 0;
  for (let k = 1; k <= 4096; k++) {
    const a = f(1 + k * 2 ** -23),
      b = f(1 - k * 2 ** -23);
    const ref = f(Number(-BigInt(k) * BigInt(k)) * 2 ** -46);
    const fused = f(a * b - 1);
    const separate = f(f(a * b) - 1);
    one += +(fused === ref);
    two += +(separate === ref);
    zero += +(separate === 0);
    tol += +(Math.abs(separate - ref) <= 1e-6);
    control += +(f(a * b) === f(f(a * b) + 0));
  }
  console.log({ one, two, zero, tol, control });
  if (one !== 4096 || two !== 2 || zero !== 1448 || tol !== 4096 || control !== 4096)
    throw Error('FMA control mismatch');
}
console.log('Tiled masked-attention recurrence model');
{
  const f = Math.fround,
    N = 256,
    R = 1024;
  let seed = 0xdeadbeef;
  function rand() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  }
  function reference(s, v) {
    const m = Math.max(...s);
    if (m === -Infinity) return 0;
    let z = 0,
      a = 0;
    for (let i = 0; i < s.length; i++) {
      if (s[i] === -Infinity) continue;
      const e = Math.exp(s[i] - m);
      z += e;
      a += e * v[i];
    }
    return a / z;
  }
  function online(s, v, B, guard) {
    let m = -Infinity,
      z = 0,
      a = 0;
    for (let j = 0; j < s.length; j += B) {
      const q = Math.max(...s.slice(j, j + B));
      if (guard && q === -Infinity) continue;
      const n = Math.max(m, q);
      const alpha = f(Math.exp(f(m - n)));
      z = f(z * alpha);
      a = f(a * alpha);
      for (let i = j; i < Math.min(j + B, s.length); i++) {
        if (s[i] === -Infinity) continue;
        const e = f(Math.exp(f(s[i] - n)));
        z = f(z + e);
        a = f(a + f(e * v[i]));
      }
      m = n;
    }
    return guard && z === 0 ? 0 : f(a / z);
  }
  const rows = [];
  for (let r = 0; r < R; r++) {
    const prefix = r < 768 ? r % 128 : 256;
    const s = [],
      v = [];
    for (let i = 0; i < N; i++) {
      const x = f(24 * (rand() - 0.5)),
        y = f(2 * rand() - 1),
        p = rand();
      s.push(i < prefix || (i !== prefix && p < 0.25) ? -Infinity : x);
      v.push(y);
    }
    rows.push({ s, v, prefix, ref: reference(s, v) });
  }
  for (const B of [16, 32, 64, 128]) {
    let validNaN = 0,
      emptyNaN = 0,
      pass = 0,
      maxErr = 0,
      emptyZero = 0;
    for (const { s, v, prefix, ref } of rows) {
      const x = online(s, v, B, false),
        y = online(s, v, B, true);
      if (Number.isNaN(x)) {
        if (prefix === 256) emptyNaN++;
        else validNaN++;
      }
      pass += +(Number.isFinite(y) && Math.abs(y - ref) < 1e-6);
      emptyZero += +(prefix === 256 && y === 0);
      maxErr = Math.max(maxErr, Math.abs(y - ref));
    }
    console.log({ B, validNaN, emptyNaN, pass, maxErr, emptyZero });
    // Audit gate: fail on both incorrect guarded output and a missing negative control.
    const expectedValidNaN = { 16: 672, 32: 576, 64: 384, 128: 0 }[B];
    if (
      pass !== 1024 ||
      emptyZero !== 256 ||
      !Number.isFinite(maxErr) ||
      maxErr >= 1e-6 ||
      validNaN !== expectedValidNaN ||
      emptyNaN !== 256
    )
      throw Error('Masked attention control mismatch B=' + B);
  }
}
