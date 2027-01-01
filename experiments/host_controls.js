// Run with Node.js: node experiments/host_controls.js
// Synthetic fixtures. Not HIP, ROCm, or GPU benchmarks.
const assert = (condition, message) => {
  if (!condition) throw new Error(message);
};
function stats(xs) {
  const mean = xs.reduce((a, b) => a + b, 0) / xs.length;
  return { n: xs.length, mean, m2: xs.reduce((s, x) => s + (x - mean) ** 2, 0) };
}
function merge(a, b) {
  const d = b.mean - a.mean,
    n = a.n + b.n;
  return { n, mean: a.mean + (d * b.n) / n, m2: a.m2 + b.m2 + (d * d * a.n * b.n) / n };
}
let variancePassed = 0;
for (let i = 0; i < 128; i++) {
  const a = [i - 1, i, i + 1],
    b = Array.from({ length: 11 }, (_, j) => i + 20 + j);
  const aa = stats(a),
    bb = stats(b),
    ref = stats([...a, ...b]),
    got = merge(aa, bb);
  assert(Math.abs(got.m2 - ref.m2) < 1e-9, 'merged M2');
  assert(Math.abs(aa.m2 + bb.m2 - ref.m2) > 1e-9, 'negative control');
  variancePassed++;
}
let gradientPassed = 0,
  gradientNegative = 0;
for (let i = 0; i < 256; i++) {
  const values = Array.from({ length: 71 }, (_, j) => ((i * 37 + j * 13) % 127) - 63);
  const chunks = [values.slice(0, 32), values.slice(32, 64), values.slice(64)];
  const ref = stats(values).mean;
  const weighted = chunks.reduce((s, c) => s + stats(c).mean * c.length, 0) / 71;
  const naive = chunks.reduce((s, c) => s + stats(c).mean, 0) / 3;
  assert(Math.abs(weighted - ref) < 1e-9, 'weighted gradient mean');
  gradientNegative += +(Math.abs(naive - ref) > 1e-9);
  gradientPassed++;
}
let slotPassed = 0,
  falsePass = 0;
for (let offset = 0; offset < 8; offset++)
  for (const swap of [false, true])
    for (const mode of ['same', 'later-decode', 'earlier-prefill', 'split']) {
      const [a, b] = swap ? ['B', 'A'] : ['A', 'B'];
      const rows = [
        { id: a, step: offset + 1, phase: 'target', len: 16 },
        { id: b, step: offset + (mode === 'same' ? 1 : 2), phase: 'target', len: 16 },
      ];
      if (mode === 'later-decode' || mode === 'earlier-prefill') {
        const step = offset + (mode === 'later-decode' ? 3 : 0),
          phase = mode === 'later-decode' ? 'decode' : 'prefill';
        rows.push({ id: a, step, phase, len: 1 }, { id: b, step, phase, len: 1 });
      }
      const any = rows.some((x) => x.id === a && rows.some((y) => y.id === b && y.step === x.step));
      const exact = rows.some(
        (x) =>
          x.id === a &&
          x.phase === 'target' &&
          x.len === 16 &&
          rows.some((y) => y.id === b && y.phase === 'target' && y.len === 16 && y.step === x.step)
      );
      assert(exact === (mode === 'same'), 'same-step target predicate');
      if (any && !exact) falsePass++;
      slotPassed++;
    }
assert(
  variancePassed === 128 &&
    gradientPassed === 256 &&
    gradientNegative > 0 &&
    slotPassed === 64 &&
    falsePass === 32,
  'expected counts and negative control'
);
console.log(
  JSON.stringify(
    { variancePassed, gradientPassed, gradientNegative, slotPassed, falsePass },
    null,
    2
  )
);
