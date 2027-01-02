// Run: node experiments/attention_boundary_controls.js
// Follow-up to https://devcommunity.amd.com/t/11426/2 (Junwei Luo).
// Extends the scalar host-side FP32 model in published_numerical_controls.js.
// Original baseline revision: 98daf55823bf8eea29f99a35ee5e4a8876e4d1d0.
// Host rerun (2027-01-02): 696 tiled cases, 2784 two-part merges.
// Guarded all pass; unguarded 480 nonempty + 24 empty rows yield NaN.
// Unguarded merges fail in 96 both-empty cases, one-empty merges pass.
// Max output error 2.2392466458853733e-7; max LSE error 3.0246679671108723e-5.
// This is a scalar numerical control, not a ROCm device or backward-pass result.
// FP64 direct softmax is the independent oracle; no GPU kernel is exercised.
'use strict';

const f = Math.fround;
const sizes = [16, 32, 64, 128];
const seeds = [1, 7, 42];
const outputTol = 1e-6;
const lseTol = 1e-4;

function empty() {
    return { m: -Infinity, z: 0, a: 0 };
}

function reference(scores, values) {
    const valid = scores.filter(x => x !== -Infinity);
    if (!valid.length) return { out: 0, lse: -Infinity };

    const m = Math.max(...valid);
    let z = 0;
    let a = 0;
    for (let i = 0; i < scores.length; i++) {
        if (scores[i] === -Infinity) continue;
        const w = Math.exp(scores[i] - m);
        z += w;
        a += w * values[i];
    }
    return { out: a / z, lse: m + Math.log(z) };
}

function online(scores, values, B, guard) {
    let state = empty();
    for (let j = 0; j < scores.length; j += B) {
        const end = Math.min(j + B, scores.length);
        const q = Math.max(...scores.slice(j, end));
        if (guard && q === -Infinity) continue;

        const m = Math.max(state.m, q);
        const alpha = f(Math.exp(f(state.m - m)));
        let z = f(state.z * alpha);
        let a = f(state.a * alpha);
        for (let i = j; i < end; i++) {
            if (scores[i] === -Infinity) continue;
            const w = f(Math.exp(f(scores[i] - m)));
            z = f(z + w);
            a = f(a + f(w * values[i]));
        }
        state = { m, z, a };
    }
    return state;
}

function merge(left, right, guard) {
    if (guard && left.z === 0) return right;
    if (guard && right.z === 0) return left;

    const m = Math.max(left.m, right.m);
    const x = f(Math.exp(f(left.m - m)));
    const y = f(Math.exp(f(right.m - m)));
    return {
        m,
        z: f(f(left.z * x) + f(right.z * y)),
        a: f(f(left.a * x) + f(right.a * y))
    };
}

function finish(s, guard) {
    if (guard && s.z === 0) return { out: 0, lse: -Infinity };
    return { out: f(s.a / s.z), lse: f(s.m + Math.log(s.z)) };
}

function row(B, prefix, shape, seed, offset) {
    let rnd = seed;
    function rand() {
        rnd = (Math.imul(rnd, 1664525) + 1013904223) >>> 0;
        return rnd / 2 ** 32;
    }

    const scores = [];
    const values = [];
    for (let i = 0; i < 3 * B + 1; i++) {
        const score = f(offset + 24 * (rand() - 0.5));
        const value = f(2 * rand() - 1);
        const p = rand();
        const keep = i >= prefix && (
            i === prefix ||
            shape === 'tail' ||
            (shape === 'sparse' && p >= 0.6) ||
            (shape === 'window' && i < prefix + B)
        );
        scores.push(keep ? score : -Infinity);
        values.push(value);
    }
    return { scores, values };
}

function check(got, want, label, stats) {
    if (!Number.isFinite(got.out)) throw Error(label + ': non-finite output');
    if (want.lse === -Infinity) {
        if (got.out !== 0 || got.lse !== -Infinity)
            throw Error(label + ': empty-row contract violated');
        stats.empty++;
        return;
    }
    if (!Number.isFinite(got.lse)) throw Error(label + ': non-finite LSE');
    const outErr = Math.abs(got.out - want.out);
    const lseErr = Math.abs(got.lse - want.lse);
    stats.maxOut = Math.max(stats.maxOut, outErr);
    stats.maxLse = Math.max(stats.maxLse, lseErr);
    if (outErr > outputTol || lseErr > lseTol)
        throw Error(label + ': reference mismatch');
}

const total = {
    tiled: 0, tilesBadNonempty: 0, tilesBadEmpty: 0, expectedBadNonempty: 0,
    merge: 0, mergeBad: 0, mergeBothEmpty: 0,
    mergeLeftEmpty: 0, mergeRightEmpty: 0, mergeNeitherEmpty: 0,
    empty: 0, maxOut: 0, maxLse: 0,
    trailingEmpty: 0
};

for (const B of sizes) {
    const prefixes = [0, B - 1, B, B + 1, 2 * B - 1, 2 * B, 2 * B + 1];
    const cases = prefixes.flatMap(p =>
        ['tail', 'sparse', 'window', 'single'].map(shape => [p, shape]));
    cases.push([3 * B + 1, 'empty']);

    for (const seed of seeds) {
        for (const offset of [0, -1000]) {
            for (const [prefix, shape] of cases) {
                const { scores, values } = row(B, prefix, shape, seed, offset);
                const ref = reference(scores, values);
                const label = [B, seed, offset, prefix, shape].join('/');
                const good = online(scores, values, B, true);
                check(finish(good, true), ref, label, total);
                total.tiled++;

                const bad = finish(online(scores, values, B, false), false);
                const emptyRow = ref.lse === -Infinity;
                const expectedNaN = prefix >= B;
                if (Number.isNaN(bad.out) !== expectedNaN)
                    throw Error(label + ': negative-control mismatch');
                if (emptyRow) total.tilesBadEmpty += +expectedNaN;
                else {
                    total.expectedBadNonempty += +expectedNaN;
                    total.tilesBadNonempty += +Number.isNaN(bad.out);
                }

                // After some valid keys have been seen, subsequent empty tiles are identity.
                if (shape === 'single') {
                    const cut = Math.min(scores.length, (Math.floor(prefix / B) + 1) * B);
                    const throughFirst = online(scores.slice(0, cut), values.slice(0, cut), B, true);
                    if (good.m !== throughFirst.m || good.z !== throughFirst.z ||
                        good.a !== throughFirst.a) throw Error(label + ': trailing tile changed state');
                    total.trailingEmpty++;
                }

                // Merge tile-aligned independent partials in both orders, including empty/empty.
                for (const split of [B, 2 * B]) {
                    const left = online(scores.slice(0, split), values.slice(0, split), B, true);
                    const right = online(scores.slice(split), values.slice(split), B, true);
                    for (const [l, r] of [[left, right], [right, left]]) {
                        check(finish(merge(l, r, true), true), ref, label + '/merge', total);
                        total.merge++;
                        if (l.z === 0 && r.z === 0) total.mergeBothEmpty++;
                        else if (l.z === 0) total.mergeLeftEmpty++;
                        else if (r.z === 0) total.mergeRightEmpty++;
                        else total.mergeNeitherEmpty++;
                        const unguarded = merge(l, r, false);
                        const badMerge = Number.isNaN(unguarded.z) || Number.isNaN(unguarded.a);
                        if (badMerge !== (l.z === 0 && r.z === 0))
                            throw Error(label + ': merge negative-control mismatch');
                        total.mergeBad += +badMerge;
                        if (!badMerge && !(l.z === 0 && r.z === 0))
                            check(finish(unguarded, false), ref, label + '/unguarded-nonempty-merge',
                                { empty: 0, maxOut: 0, maxLse: 0 });
                    }
                }
            }
        }
    }
}

if (!total.tilesBadNonempty || total.tilesBadNonempty !== total.expectedBadNonempty ||
    total.mergeBad !== total.mergeBothEmpty || !total.mergeLeftEmpty ||
    !total.mergeRightEmpty || !total.mergeNeitherEmpty || !total.trailingEmpty)
    throw Error('Missing coverage or negative control');

console.log(JSON.stringify(total, null, 2));
