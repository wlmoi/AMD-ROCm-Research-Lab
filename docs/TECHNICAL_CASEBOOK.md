# Technical casebook

This study guide organizes the 110 published contributions into 65 technical case families plus one non-experimental participation group. Related follow-ups are grouped, not double-counted. The [full text](FULL_CONTRIBUTIONS.md) retains complete methods/results wherever the original author provided them. The [supplemental notebook](RESEARCH_NOTEBOOK.md) records the ten recent evidence briefs separately; they are preparation notes and may overlap published themes.

Evidence status: **CPU/host control** means a historical host-side experiment as described in its source, not necessarily independently rerun in this repository. **Reported own run** means the original contribution describes an execution. **Analysis** means arithmetic based on explicitly attributed measurements/assumptions. **Proposal** has no claimed implementation result. Only runnable files in experiments/ with verified execution logs are marked independently rerun. Native GPU reproduction remains an open item unless a specific author measured it.

## Coverage matrix

| Area | Case families | Source entries |
|---|---:|---:|
| Numerical correctness and reduction | 12 | 24 |
| GPU kernels, profiling and performance | 15 | 28 |
| Serving, inference and memory | 14 | 19 |
| Verification, statistics and model quality | 7 | 8 |
| RTL, FPGA and embedded | 10 | 11 |
| Agents and workflow reliability | 4 | 8 |
| Sensor QA, vision and data pipelines | 3 | 5 |
| Community and learning administration | 1 | 7 |
| Total | 66 | 110 |

## Numerical correctness and reduction

### Reduction accuracy is distinct from determinism

- **Evidence:** CPU controls.
- **Method / result:** N=12,288/12,291; all ones vs repeated [2^24,1,-2^24], 100 shuffled runs each. Ones passed 200/200. Cancellation ranges 0–276 vs exact 4,096 and 0–267 vs 4,097. Exact signed-integer tests succeeded in 400 reductions plus 118 one-hot boundaries; intermediate group sums localized 236 first-stage faults. Source-matched two-stage depth 14 yields gamma≈8.34e-7; numerical bound can be huge (~114,716), insufficient to prove coverage.
- **Limitation / next reproducibility step:** Exact integer oracle, intermediate workgroup scoreboard, fixed inputs, warmup and synchronized HIP events. Run atomic vs staged on AMD with block sizes 64/128/256 and repeat order; no native GPU claim.
- **Original contributions:** [#89](https://devcommunity.amd.com/t/fp32-reduction-verification-400-cpu-control-trials-before-benchmarking-hip/11310), [#55](https://devcommunity.amd.com/t/fp32-reduction-verification-400-cpu-control-trials-before-benchmarking-hip/11310/19), [#77](https://devcommunity.amd.com/t/fp32-reduction-verification-400-cpu-control-trials-before-benchmarking-hip/11310/3), [#76](https://devcommunity.amd.com/t/fp32-reduction-verification-400-cpu-control-trials-before-benchmarking-hip/11310/5).

### Index coverage and polynomial fingerprints

- **Evidence:** CPU controls + analytical bound.
- **Method / result:** 300k sampled drop/duplicate faults detected by moment sums, yet {10,14,15} and {11,12,16} collide in count/sum/squares. SplitMix64 differed on 10k seeds but universal probability not established. N=12,291, p=2^61−1, r=37 gives 49 slots/392 B; swapping actual ownership across 255/256 changes slot fingerprints but not global. Four bases preserved legal order; 245 closed-form slot checks and 10,081 hi/lo modulo pairs matched. Root bound ~5.33e−15 for fixed nonzero fault polynomial, uniformly random nonzero r.
- **Limitation / next reproducibility step:** Retain per-index counters for definitive coverage. Time checksum kernel, DtoH and host separately; sample fresh r and record seed; compare debug and uninstrumented native HIP.
- **Original contributions:** [#75](https://devcommunity.amd.com/t/fp32-reduction-verification-400-cpu-control-trials-before-benchmarking-hip/11310/7), [#70](https://devcommunity.amd.com/t/fp32-reduction-verification-400-cpu-control-trials-before-benchmarking-hip/11310/9), [#67](https://devcommunity.amd.com/t/fp32-reduction-verification-400-cpu-control-trials-before-benchmarking-hip/11310/12), [#60](https://devcommunity.amd.com/t/fp32-reduction-verification-400-cpu-control-trials-before-benchmarking-hip/11310/14), [#57](https://devcommunity.amd.com/t/fp32-reduction-verification-400-cpu-control-trials-before-benchmarking-hip/11310/16).

### FMA, signed zero and application thresholds

- **Evidence:** CPU controls.
- **Method / result:** Sweep k=1…4096 with a=1+k·2^-23, b=1−k·2^-23, c=−1: 4096 one-round exact, two-round exact only 2, zero 1448; all passed atol=1e−6. Mirrored sign and exact-zero controls: 8194 cases, 2896 nonzero→zero. Odd i=3…257: 128 threshold disagreements despite same sign, nonzero, tolerance pass.
- **Limitation / next reproducibility step:** Preserve actual comparison predicate, both signs, exact-zero/threshold cases. Compile explicit fused and separate HIP paths, runtime inputs, disassembly and flags. Original code in #53.
- **Original contributions:** [#53](https://devcommunity.amd.com/t/fp32-verification-before-hip-optimization-when-fma-and-separate-operations-pass-the-same-tolerance/11423), [#50](https://devcommunity.amd.com/t/fp32-verification-before-hip-optimization-when-fma-and-separate-operations-pass-the-same-tolerance/11423/3), [#47](https://devcommunity.amd.com/t/fp32-verification-before-hip-optimization-when-fma-and-separate-operations-pass-the-same-tolerance/11423/5), [#11](https://devcommunity.amd.com/t/fp32-verification-before-hip-optimization-when-fma-and-separate-operations-pass-the-same-tolerance/11423/8).

### Mixed precision underflow and loss scaling

- **Evidence:** CPU control.
- **Method / result:** 41 powers of two (2^-40…1): FP16 zeros 16, BF16 zeros 0. Scaling 1024 reduces FP16 zero count to 6, but 128 overflows after scaling.
- **Limitation / next reproducibility step:** Measure gradients zeroed, NaN/Inf, loss-scale changes and optimizer skips; matched time-to-validation-quality. Exponent range is not accuracy.
- **Original contributions:** [#7](https://devcommunity.amd.com/t/deep-learning-development-and-optimization-with-amd-gpus/11394/6).

### FP8 scale error versus cancellation

- **Evidence:** CPU control.
- **Method / result:** 128 analytical perturbation cases: normalized error 2^-12 fixed, relative 0.000732 to 31.9998, 40 above one from cancellation. E4M3 FNUZ three rows show well-conditioned underflow fixed by per-row scaling; highly conditioned row can be exact.
- **Limitation / next reproducibility step:** Separate absolute error, error/sum(abs(products)), condition number, row_amax/tensor_amax and weighted flushed mass; exact zero separate. Test on native kernels with post-quantization reference.
- **Original contributions:** [#10](https://devcommunity.amd.com/t/ace-silix-building-a-custom-gpu-language-slx-hiprtc-compiler-and-adaptive-execution-engine-on-amd-gpus/11232/53), [#48](https://devcommunity.amd.com/t/ace-silix-building-a-custom-gpu-language-slx-hiprtc-compiler-and-adaptive-execution-engine-on-amd-gpus/11232/49).

### Packed FP16 fault localization

- **Evidence:** CPU control.
- **Method / result:** 128 one-hot cases over eight packed words; low duplication 8 odd-index mismatches, high duplication 8 even, swap 16.
- **Limitation / next reproducibility step:** Use same oracle under unroll/loop and optimization levels; isolate dot product then second layer; inspect compiled shader; no driver bug reproduction.
- **Original contributions:** [#8](https://devcommunity.amd.com/t/rdna4-d3d12-wrong-fp32-results-with-packed-fp16-weights-in-unrolled-loops/11438/2).

### Fixed-point tie rounding

- **Evidence:** CPU control.
- **Method / result:** Signed accumulators −520…520 /4: tie-to-even versus ties toward +∞ differ 128/1041, all halfway; 17 saturated in even path.
- **Limitation / next reproducibility step:** Probe both signs and boundaries; inspect actual consumer operand, not just standalone conv dump.
- **Original contributions:** [#41](https://devcommunity.amd.com/t/phoenix-1x4-int8-does-a-conv-debug-dump-match-the-operand-consumed-by-add-in-a-normal-run/1657/6).

### NEON-to-x86 signed dot products

- **Evidence:** CPU control.
- **Method / result:** 2401 boundary combinations match signed-to-unsigned correction; AVX2 saturating pairwise intermediate collapses expected −32512 to 0. Positive saturation case 255 vs 32258; grouping scales differ even with zero activations.
- **Limitation / next reproducibility step:** Use exact scalar reference, signed extremes, zero activation, per-group scales, AVX2/VNNI path comparison.
- **Original contributions:** [#59](https://devcommunity.amd.com/t/porting-my-arm-neon-inference-kernels-to-zen-avx2-or-avx-512-vnni-first/11335/7), [#62](https://devcommunity.amd.com/t/porting-my-arm-neon-inference-kernels-to-zen-avx2-or-avx-512-vnni-first/11335/4).

### Tiled attention masked-row stability

- **Evidence:** CPU control.
- **Method / result:** 1024×256 rows, 768 nonempty with leading masked prefixes and 256 fully masked. Unguarded NaNs depend on tile sizes 16/32/64/128; guarded pass 1024/1024 each, max error 3.29e-7. Fully masked contract explicitly zero.
- **Limitation / next reproducibility step:** Use empty leading/middle tiles, final rows, independent FP64 reference and specified mask contract; execute actual ROCm block-size sweep. Original JS in #49.
- **Original contributions:** [#49](https://devcommunity.amd.com/t/rocm-attention-validation-a-valid-row-can-still-produce-nan-when-tile-size-changes/11426).

### Softmax metamorphic invariant

- **Evidence:** Proposal.
- **Method / result:** Adding a common representable constant to row logits should preserve probabilities under appropriate floating-point tolerance.
- **Limitation / next reproducibility step:** Use independent FP64 oracle and finite shift controls; compare numerical stability, shape boundary and actual backend.
- **Original contributions:** [#87](https://devcommunity.amd.com/t/hipbridge-repo-recognizes-cuda-kernels-swaps-in-verified-amd-triton-implementations-proves-correctness-numerically/1010/6).

### Emulated precision workload cost

- **Evidence:** Proposal.
- **Method / result:** Ozaki II modular count depends on input dynamic range even at fixed dimensions.
- **Limitation / next reproducibility step:** Hold M/N/K constant, sweep ranges, log selected modulus counts and numerical error.
- **Original contributions:** [#88](https://devcommunity.amd.com/t/fp64-and-fp32-emulation-in-hipblaslt-on-amd-gpus/11255/3).

### Wavefront boundary portability

- **Evidence:** Proposal.
- **Method / result:** Lengths 31/32/33/63/64/65 exercise tails that compile successfully but can be wrong.
- **Limitation / next reproducibility step:** Use independent CPU reference; explicitly validate mapping and wave size.
- **Original contributions:** [#90](https://devcommunity.amd.com/t/porting-cuda-kernels-to-hip-a-practical-migration-checklist/1615/4).


## GPU kernels, profiling and performance

### Split-K reduction epilogue

- **Evidence:** Host + external hardware.
- **Method / result:** 448 integer controls; per-split bias mutation fails 384 nonzero cases. Error (S−1)·bias. Salah’s published gfx1100 log: 90/90 external hardware checks.
- **Limitation / next reproducibility step:** Sweep nonzero/zero bias, uneven K and tail, target architecture; do not infer RDNA4 cross-wave validation from gfx1100.
- **Original contributions:** [#24](https://devcommunity.amd.com/t/accelerating-llm-inference-on-amd-gpus-with-low-latency-gemms/669/4), [#16](https://devcommunity.amd.com/t/accelerating-llm-inference-on-amd-gpus-with-low-latency-gemms/669/6).

### Adaptive kernel selection, eligibility and environment drift

- **Evidence:** Analysis + proposals + host address enumeration.
- **Method / result:** Cache binary compatibility, algorithm eligibility and measured performance independently; compare candidate ID sets not counts and runner-up after environment changes. Aligned FP16 lda=4096/4097/4104/4160 gives byte strides 8192/8194/8208/8320; alignment boundary changes eligibility. Compute sentinel complements memory-only sentinel.
- **Limitation / next reproducibility step:** Freeze environment fingerprint, pair candidate rankings, use held-out timing and exact reference around boundary shapes; separate correctness, eligibility and performance.
- **Original contributions:** [#54](https://devcommunity.amd.com/t/ace-silix-building-a-custom-gpu-language-slx-hiprtc-compiler-and-adaptive-execution-engine-on-amd-gpus/11232/45), [#56](https://devcommunity.amd.com/t/ace-silix-building-a-custom-gpu-language-slx-hiprtc-compiler-and-adaptive-execution-engine-on-amd-gpus/11232/40), [#58](https://devcommunity.amd.com/t/ace-silix-building-a-custom-gpu-language-slx-hiprtc-compiler-and-adaptive-execution-engine-on-amd-gpus/11232/38), [#68](https://devcommunity.amd.com/t/ace-silix-building-a-custom-gpu-language-slx-hiprtc-compiler-and-adaptive-execution-engine-on-amd-gpus/11232/28), [#71](https://devcommunity.amd.com/t/ace-silix-building-a-custom-gpu-language-slx-hiprtc-compiler-and-adaptive-execution-engine-on-amd-gpus/11232/18), [#74](https://devcommunity.amd.com/t/ace-silix-building-a-custom-gpu-language-slx-hiprtc-compiler-and-adaptive-execution-engine-on-amd-gpus/11232/14), [#78](https://devcommunity.amd.com/t/ace-silix-building-a-custom-gpu-language-slx-hiprtc-compiler-and-adaptive-execution-engine-on-amd-gpus/11232/11), [#80](https://devcommunity.amd.com/t/ace-silix-building-a-custom-gpu-language-slx-hiprtc-compiler-and-adaptive-execution-engine-on-amd-gpus/11232/8), [#84](https://devcommunity.amd.com/t/ace-silix-building-a-custom-gpu-language-slx-hiprtc-compiler-and-adaptive-execution-engine-on-amd-gpus/11232/6).

### Selection bias in noisy tuning

- **Evidence:** Synthetic Monte Carlo.
- **Method / result:** 2000 searches, 64 identical candidates, 2% Gaussian noise, 3 repeats: winner appears 2.71% faster; 1421 appear >=2%, zero retained >=2% on independent 30 repeats.
- **Limitation / next reproducibility step:** Held-out paired measurement, random order, confidence intervals, independent reference and reproducibility gate.
- **Original contributions:** [#45](https://devcommunity.amd.com/t/from-hotspot-to-fused-kernel-four-new-rocm-blogs-on-gpu-kernel-performance/11427/2).

### Hyperloom optimization economics

- **Evidence:** Analysis of published data.
- **Method / result:** Baseline 4558 vs 7535.37 tok/s/GPU; 45.5 search GPU-hours; break-even ~69.7 optimized serving GPU-hours (115.2 baseline) under equal price/workload.
- **Limitation / next reproducibility step:** Measure actual workload mix, GPU prices and storage/deployment cost; do not call forecast observed savings.
- **Original contributions:** [#35](https://devcommunity.amd.com/t/hyperloom-on-amd-gpus-faster-serving-parallel-search-and-new-model-bring-up/11372/3).

### CUDA compatibility for noncontiguous output

- **Evidence:** Host control.
- **Method / result:** Offset 5, stride 3, poisoned adjacent elements, nine lengths 31…129. Guarded reference 9/9; contiguous-only mutation fails.
- **Limitation / next reproducibility step:** Preserve stride, offset, aliasing and sentinel neighbors in genuine CUDA/HIP port.
- **Original contributions:** [#38](https://devcommunity.amd.com/t/run-cuda-containers-directly-on-amd-gpus-with-radeon-cuda-docker/11321/3).

### Decode kernel policy and attention depth

- **Evidence:** Analysis of external hardware.
- **Method / result:** Nine measurements stratified by three contexts and three KV formats; per-format split policy. Q4_0 FA depth 0 6.96 ms/token, depth4096 8.20 vs 12.66 without FA; 4.46 ms advantage at depth4096.
- **Limitation / next reproducibility step:** Benchmark on identical context, precision, graph/replay pool and full model; isolate bandwidth and launch overhead.
- **Original contributions:** [#46](https://devcommunity.amd.com/t/rx-7900-xtx-decode-gemv-at-batch-1-to-16-llama-cpps-hip-kernels-vllms-wvsplitk-and-our-own-with-weights-read-from-dram/11343/19), [#65](https://devcommunity.amd.com/t/rx-7900-xtx-decode-gemv-at-batch-1-to-16-llama-cpps-hip-kernels-vllms-wvsplitk-and-our-own-with-weights-read-from-dram/11343/3).

### GEMV row repadding

- **Evidence:** Analysis of external hardware.
- **Method / result:** Re-padding 192–195 ms amortizes in ~45–46 tokens at 4.28 ms saved/token; load-time 15–35 ms ~4–9 tokens. Padding 14,336×4096 FP16 by eight elements costs 0.219 MiB, 0.195%, versus 1.75 MiB for 64. Permanent vs temporary peak separate.
- **Limitation / next reproducibility step:** Measure copy, memory peak and end-to-end latency with same weight shape.
- **Original contributions:** [#64](https://devcommunity.amd.com/t/rx-7900-xtx-batch-1-gemv-a-2-kb-aligned-row-stride-halves-the-bandwidth-and-the-default-tensile-kernel-has-staggeru-off/11319/6), [#73](https://devcommunity.amd.com/t/rx-7900-xtx-batch-1-gemv-a-2-kb-aligned-row-stride-halves-the-bandwidth-and-the-default-tensile-kernel-has-staggeru-off/11319/4).

### TunableOp replay and batch scheduling

- **Evidence:** Analysis of external hardware.
- **Method / result:** Batch4 median 19.87ms ~201 tok/s; batch8 34.56ms ~231 tok/s, higher throughput at higher step latency. Saved tuning CSV replay within 1 percentage point suggests memory-regime mismatch rather than basic benchmark instability.
- **Limitation / next reproducibility step:** Freeze CSV, disable tuning for replay, rotate identical weights, record queue latency and end-to-end latency.
- **Original contributions:** [#51](https://devcommunity.amd.com/t/batch-1-decode-on-rx-7900-xtx-tunableop-gives-1-37x-on-llama-3-8b-but-hf-generate-hides-it/11293/9), [#79](https://devcommunity.amd.com/t/batch-1-decode-on-rx-7900-xtx-tunableop-gives-1-37x-on-llama-3-8b-but-hf-generate-hides-it/11293/6), [#99](https://devcommunity.amd.com/t/batch-1-decode-on-rx-7900-xtx-tunableop-gives-1-37x-on-llama-3-8b-but-hf-generate-hides-it/11293/4).

### Dynamic shapes and compiler warmup

- **Evidence:** Proposal.
- **Method / result:** A fixed shape after warmup can conceal recompilation cost at variable input sizes.
- **Limitation / next reproducibility step:** Count recompilations, graph breaks, warmup and steady-state distributions.
- **Original contributions:** [#82](https://devcommunity.amd.com/t/performance-profiling-on-amd-gpus-part-7-ai-pytorch-edition/1550/3).

### QLoRA memory peaks

- **Evidence:** Proposal.
- **Method / result:** Frozen base weights do not cap activation footprint.
- **Limitation / next reproducibility step:** Measure allocated/reserved memory by forward/backward/optimizer stage and context length.
- **Original contributions:** [#83](https://devcommunity.amd.com/t/running-qlora-fine-tuning-on-rdna-workstations-without-blowing-vram/1625/3).

### Amdahl end-to-end accounting

- **Evidence:** Analysis.
- **Method / result:** A 2.4x faster kernel consuming 30% of original runtime yields only ~1.21x application speedup.
- **Limitation / next reproducibility step:** Profile full wall time, report hotspot share before/after, compare measured e2e.
- **Original contributions:** [#85](https://devcommunity.amd.com/t/find-the-hot-spot-fix-the-kernel-an-instinct-performance-engineering-roundup/10910/3).

### Coverage versus element count

- **Evidence:** Proposal.
- **Method / result:** 611M validated elements does not prove diverse contracts or paths.
- **Limitation / next reproducibility step:** Break down by kernel operation, precision, distribution, shapes, negative controls and path coverage.
- **Original contributions:** [#86](https://devcommunity.amd.com/t/vorytal-vendor-independent-compute-migration-verification-platform-starting-with-cuda-rocm/1091/3).

### Eager vs compiled YOLO

- **Evidence:** Proposal.
- **Method / result:** Raw detection outputs may differ even when speed improves.
- **Limitation / next reproducibility step:** Same image and tolerances before NMS; compare detection metrics after NMS, measure time.
- **Original contributions:** [#94](https://devcommunity.amd.com/t/pytorch-on-mi300x-rocm-7-2-torch-compile-yolov8n-12-76ms-eager-vs-10-95ms-compiled-is-that-typical/11258/6).

### Shader compiler isolation

- **Evidence:** Proposal.
- **Method / result:** Preserve numthreads(64,1,1) but have thread zero execute matrix op, not just restrict output, to isolate group-size dependence.
- **Limitation / next reproducibility step:** Compare one-thread group, compiler optimization, output and device driver versions.
- **Original contributions:** [#98](https://devcommunity.amd.com/t/sm-6-10-linalg-on-rx-9060-xt-26-20-12-04-fp16-fp32-crashes-driver-compiler-1-thread-group-gives-nan/11138/5).

### FP16 layout vs precision confound

- **Evidence:** Proposal based on external observations.
- **Method / result:** FP16 penalty nearly disappears with F.linear; x@w contiguous [K,N] comparison can confound dtype with layout.
- **Limitation / next reproducibility step:** Fix matmul style and tensor strides; compare dtype separately, include packing amortization.
- **Original contributions:** [#105](https://devcommunity.amd.com/t/two-things-i-checked-on-an-mi300x-is-its-fp32-really-fp32-and-why-one-fp16-gemm-runs-at-half-speed/10929/6).


## Serving, inference and memory

### vLLM continuation predicate correction

- **Evidence:** Host control, corrected.
- **Method / result:** Initial 780/1000 any-hit toy model was NOT actual bug failure rate. Exact predicate old max(q_len)==max(seq_len) vs per-row no seq_len>q_len. 180 mixed cases incl S64…8192, d−2…+2 and row reversal: old unsafe 36/36 for equality and larger, 0 for smaller; proposed zero. Six all-fresh and six all-cached controls.
- **Limitation / next reproducibility step:** Log scheduled prefill rows rather than submission; assert actual target same-step (see notebook); native vLLM reproduction pending.
- **Original contributions:** [#3](https://devcommunity.amd.com/t/kv-cache-in-int4-fp8-on-mi300x-measured-on-a-developer-cloud-droplet-2-to-2-7x-more-32k-users-at-bf16-accuracy-plus-1-fix-merged-into-vllm/1656/10), [#33](https://devcommunity.amd.com/t/kv-cache-in-int4-fp8-on-mi300x-measured-on-a-developer-cloud-droplet-2-to-2-7x-more-32k-users-at-bf16-accuracy-plus-1-fix-merged-into-vllm/1656/8).

### TTFT versus time-per-output-token

- **Evidence:** Host control + proposal.
- **Method / result:** 40ms first token, 10ms later tokens; incorrect inclusion of first token distorts decode rate; chunks are not necessarily individual tokens.
- **Limitation / next reproducibility step:** Log true completion token counts, timestamp first visible and final token, compute TTFT and (N−1)/(Tfinal−Tfirst). Handle one token/empty output explicitly.
- **Original contributions:** [#4](https://devcommunity.amd.com/t/showcase-qwen3-0-6b-local-inference-on-amd-radeon-gpu-with-rocm/11449/3), [#97](https://devcommunity.amd.com/t/token-lab-benchmarking-how-do-you-separate-ttft-from-total-latency-in-your-baselines/11256/5).

### Paged KV ownership and sharing

- **Evidence:** Host controls.
- **Method / result:** Remove middle sequence, not last; preserve A/C owner mapping under page reuse. Two sequences sharing three tokens in four-slot page: naive mutation corrupts 256/256, COW preserves 256/256.
- **Limitation / next reproducibility step:** Dense oracle after each divergent append, free/reuse, compact and reset; native engine test pending.
- **Original contributions:** [#13](https://devcommunity.amd.com/t/building-an-llm-inference-engine-from-scratch-then-testing-vllm-on-an-amd-instinct-mi300x/10868/25), [#39](https://devcommunity.amd.com/t/building-an-llm-inference-engine-from-scratch-then-testing-vllm-on-an-amd-instinct-mi300x/10868/19).

### Ordering-dependent cache hit rates

- **Evidence:** Host + analytical.
- **Method / result:** 90 shared prefixes, ten unique: sequential burst 89 shared hits, interleaving reduces. Using Ralf external 134/163 independent, 93/44 shared rates, disabling checkpoint helps only >90% independent tokens under sequential phase assumptions; 80/20 predicts 123.1 vs105.8.
- **Limitation / next reproducibility step:** Run mixed concurrent production traces with per-class TTFT and throughput; separate request arrival mix from token mix.
- **Original contributions:** [#14](https://devcommunity.amd.com/t/two-radeon-ai-pro-r9700-from-80-to-163-tokens-s-for-eight-clients-with-a-llama-cpp-update-and-two-settings/11443/4), [#25](https://devcommunity.amd.com/t/two-radeon-ai-pro-r9700-from-80-to-163-tokens-s-for-eight-clients-with-a-llama-cpp-update-and-two-settings/11443/2).

### RAG length bucketing

- **Evidence:** Host shape control.
- **Method / result:** 128 lengths, batch8, 17,664 useful slots. Mixed 65,536 padded slots vs sorted 17,664; work proxy 33.55M vs5.67M.
- **Limitation / next reproducibility step:** Restore document order, verify same embedding/ranking; useful tok/s and latency, not proxy speedup.
- **Original contributions:** [#19](https://devcommunity.amd.com/t/new-to-rocm-looking-for-some-project-ideas/11417/9).

### MoE alignment-aware allocations

- **Evidence:** Host control.
- **Method / result:** 168 combinations of limits/expert sizes/counts; raw bytes partition exceeded limit 50 cases with 256B rounding; padded partition passed all.
- **Limitation / next reproducibility step:** Use actual backend alignment/version and non-divisible tail; test outputs and memory.
- **Original contributions:** [#22](https://devcommunity.amd.com/t/bug-fix-llama-cpp-vulkan-moe-expert-cache-allocation-on-amd-radeon-gpus/11437/2).

### Stale adapter false agreement

- **Evidence:** Host control.
- **Method / result:** Graph and eager stale weights agree in 128/128; independent new-version reference catches all; zero input catches none.
- **Limitation / next reproducibility step:** Pin requested version and check independent basis vectors, in-flight reload.
- **Original contributions:** [#23](https://devcommunity.amd.com/t/11-assertion-backed-failure-modes-on-amd-instinct-mi300x-nodes-device-oom-vs-host-oom-and-ten-more/11434/2).

### Zero-failure uncertainty

- **Evidence:** Analysis.
- **Method / result:** Zero failures in 10 independent trials gives 25.9% one-sided 95% upper bound, 40 trials 7.2%; within trial needles may correlate.
- **Limitation / next reproducibility step:** Random independent prompts and distractor patterns; paired BF16-vs-quantized disagreement, exact intervals.
- **Original contributions:** [#32](https://devcommunity.amd.com/t/vramkit-lossless-weight-kv-cache-compression-for-llm-inference-drop-in-pytorch-for-rocm-seeking-mi300x-radeon-validation/1215/16).

### Deadline goodput

- **Evidence:** Host scheduling control.
- **Method / result:** 120 requests arrive each 3 ms, service 2ms+0.4ms/item; batch limits 2/8 achieve ~334/331 requests/s yet latency differs.
- **Limitation / next reproducibility step:** Report completed-before-deadline rate, latency percentile and throughput under fixed arrival trace.
- **Original contributions:** [#34](https://devcommunity.amd.com/t/triton-inference-server-26-10-on-amd-instinct-mi355x-gpu-vit-b-16-benchmarks-against-nvidia-b200-and-gb300/11236/3).

### Expert cache fairness

- **Evidence:** Host control; external regression.
- **Method / result:** 4 slots, recurring session expert and second cycles four: shared misses first64/64, reserve one gives1/64, second256/256 both. Tim separate hardware results and regression linked in README.
- **Limitation / next reproducibility step:** Measure per-session hit rate, latency and starvation under actual traces; do not conflate synthetic misses and native GPU time.
- **Original contributions:** [#40](https://devcommunity.amd.com/t/im-tim-a-16-year-old-developer-from-germany-i-started-building-stoker-because-i-wanted-to-see-how-much-performance-i-could-squeeze-out-of-my-rx-7800-xt-for-local-llm-inference-stoker-is-an-open-source-inference-engine-written-in-c-20-and-vul/11367/6).

### Context capacity estimate

- **Evidence:** Analysis of external reports.
- **Method / result:** Two points ~55GiB at 524288 tokens and 67GiB at1048576 imply 43GiB fixed and 24KiB/token.
- **Limitation / next reproducibility step:** Check runtime KV cache format, reserved memory, context allocation, concurrency and OOM; no extrapolation guarantee.
- **Original contributions:** [#43](https://devcommunity.amd.com/t/your-lap-your-agent-running-ai-locally-on-strix-halo/11430/2).

### Prefix cache template stability

- **Evidence:** Host model.
- **Method / result:** 100×4096 prompts, common3072, block64: early changing token at32 leaves no reusable complete block; at3072 preserves304128/409600 cached tokens (74.25%).
- **Limitation / next reproducibility step:** Log first differing fully templated token and actual cache hits, preserve semantics of reminders.
- **Original contributions:** [#44](https://devcommunity.amd.com/t/four-ways-to-serve-faster-new-rocm-blogs-on-llm-inference/11428/2).

### Teacher-forcing versus free generation

- **Evidence:** Proposal.
- **Method / result:** Near-tie logits can change token path; later divergence then confounds numeric comparisons.
- **Limitation / next reproducibility step:** Same reference token IDs at each step for teacher forcing plus a separate free-generation metric.
- **Original contributions:** [#52](https://devcommunity.amd.com/t/practical-checklist-for-llm-inference-testing-on-amd-gpus-with-rocm-and-pytorch/11419/5).

### ROCm notebook smoke test

- **Evidence:** Reported own notebook run.
- **Method / result:** Four 384-dimensional MiniLM embeddings and 4×4 similarities; device cuda:0 and torch.version.hip 7.17.26434 reported.
- **Limitation / next reproducibility step:** Check device/runtime, reproducible prompts, reference CPU embedding tolerance; this verifies execution not throughput.
- **Original contributions:** [#100](https://devcommunity.amd.com/t/which-one-click-notebook-should-a-beginner-try-first-on-a-plain-laptop/11281/4), [#102](https://devcommunity.amd.com/t/how-to-complete-the-amd-1-click-hugging-face-notebook-activity-and-claim-200-points/10856/10).


## Verification, statistics and model quality

### Unequal partition weighting

- **Evidence:** Host controls.
- **Method / result:** 128 variance pairs need M2 between-means correction; first naive 8 vs true113.22959, corrected max1.42e−14. 256 scalar gradient cases split32/32/7; equally weighted disagreed all, 18 reversed sign; sample weighting passed.
- **Limitation / next reproducibility step:** Independent full batch/two-pass reference, actual sample count, uneven tail, one optimizer step before performance.
- **Original contributions:** [#5](https://devcommunity.amd.com/t/accelerating-data-science-workflows-with-amd-computing/11399/5), [#20](https://devcommunity.amd.com/t/pytorch-performance-optimization-on-amd-gpus/11408/3).

### Aliasing and vacuous verification

- **Evidence:** Host control.
- **Method / result:** Overlapping views x=storage[0:5], y=storage[2:7]; x[2] then y[0]. Separately cloned views stale all128; clone backing once preserves all128.
- **Limitation / next reproducibility step:** Preserve alias relationships per run while isolating reference/candidate; compare mutated declared inputs and output count >0.
- **Original contributions:** [#15](https://devcommunity.amd.com/t/from-hotspot-to-fused-kernel-four-new-rocm-blogs-on-gpu-kernel-performance/11427/7).

### Worst-frame vision fidelity

- **Evidence:** Mathematical control.
- **Method / result:** 33 frames; equal global PSNR48.16dB but concentrated error worst32.98 vs48.16.
- **Limitation / next reproducibility step:** Same latent for BF16/FP32, per-frame PSNR, temporal spikes, real video quality.
- **Original contributions:** [#17](https://devcommunity.amd.com/t/where-the-time-goes-in-wan2-1-and-qwen-image-on-one-mi300x-attention-is-48-of-a-wan-step-vs-18-for-qwen-image-and-a-bf16-vae-cuts-wan-decode-2-7x/10887/9).

### Checkpoint-resume equivalence

- **Evidence:** Host control.
- **Method / result:** 200 SGD steps, 19 restart points: params+momentum+RNG resumes exactly all19; params only differs all19.
- **Limitation / next reproducibility step:** Compare complete state and loss trajectory, not final metric only; repeat on distributed training.
- **Original contributions:** [#28](https://devcommunity.amd.com/t/reproducing-amd-mlperf-training-v6-1-submission-result/1506/3).

### Weight-merge validation

- **Evidence:** Analysis of external table.
- **Method / result:** Actual merge weights10/40/50; weighted MMLU endpoint81.26% vs83.1% measured after merge; weighted score is descriptive not weight-space prediction.
- **Limitation / next reproducibility step:** Repeat across benchmarks and confidence, evaluate exact merged model separately from score baseline.
- **Original contributions:** [#36](https://devcommunity.amd.com/t/poro-3-a-complete-playbook-for-language-specific-model-adaptation/11361/4).

### Group-level split and defect preservation

- **Evidence:** Proposal.
- **Method / result:** Patches of same wafer can leak between train/test, restoration metric may hide defects.
- **Limitation / next reproducibility step:** Split by wafer ID before tiling; assess defect preservation and heldout wafers.
- **Original contributions:** [#95](https://devcommunity.amd.com/t/from-field-to-robot-open-source-ai-for-indian-agriculture-flood-resilience-low-cost-stem-robotics/11294/4).

### Permutation equivariance for N-body

- **Evidence:** Proposal.
- **Method / result:** Shuffle bodies, unshuffle computed forces to compare with FP64 reference; block accumulation may alter rounding.
- **Limitation / next reproducibility step:** Use tolerances and invariants over permutations, block boundaries.
- **Original contributions:** [#96](https://devcommunity.amd.com/t/cosmos-on-the-amd-versal/11295/6).


## RTL, FPGA and embedded

### Fixed-point acoustic energy

- **Evidence:** Host controls.
- **Method / result:** 120×6000 PCM16 blocks at48kHz, 32-bit unsigned wraps117/120, full scale 6.442e12 needs43 bits.
- **Limitation / next reproducibility step:** Test exact integer reference, real ADC samples, reset/saturation, fixed-point level logic separately from SPL calibration.
- **Original contributions:** [#18](https://devcommunity.amd.com/t/exploring-edge-ai-and-computing-opportunities-with-amd/11405/5).

### Reset epoch scoreboard

- **Evidence:** Host control.
- **Method / result:** 16 IDs×8 reset epochs×2 arrival orders: ID-only obsolete accepted128/256, ID+epoch correct256/256.
- **Limitation / next reproducibility step:** Assert no stale completion across reset/reissue; actual AIE/PL integration/HIL pending.
- **Original contributions:** [#21](https://devcommunity.amd.com/t/a-progressive-approach-to-accelerating-system-level-verification-for-amd-versal-adaptive-soc-design/469/3).

### Mutation-based RTL verification

- **Evidence:** Host exhaustive.
- **Method / result:** Five faulty signed8 saturation adders pass all1024 [0,31] controls; signed exhaustive65536 catches each with8128–49152 mismatches.
- **Limitation / next reproducibility step:** Keep independent frozen golden suite, mutation score and tool diagnostics; candidate should not alter testbench.
- **Original contributions:** [#26](https://devcommunity.amd.com/t/fodex-exploring-local-llm-based-agents-for-fpga-rtl-design/11431/2).

### AXI Stream handshake and state update

- **Evidence:** Host controls.
- **Method / result:** Three-tap FIR [1,2,1]/4,256 samples with stalls: accepted-only state matches256/256, faulty valid-only 255 wrong. 64 DMA words transfer in159 cycles; count valid&&ready rather than repeated TDATA.
- **Limitation / next reproducibility step:** Use scoreboard accepted beats, deliberate backpressure, FIFO overflow/drop, contract for continuous ADC.
- **Original contributions:** [#29](https://devcommunity.amd.com/t/request-help-real-time-adc-pl-filter-dac-pipeline-on-rfsoc-4x2-using-pynq/10597/5), [#37](https://devcommunity.amd.com/t/generating-custom-waveform-using-dma/10790/5).

### CDC Gray pointers

- **Evidence:** Host combinational model.
- **Method / result:** 8-bit adjacent transitions incl wrap: binary mixed bit capture invalid1792/2304; Gray invalid0/512.
- **Limitation / next reproducibility step:** Not metastability proof; validate synchronizer, transition-rate and physical skew constraints, reset.
- **Original contributions:** [#30](https://devcommunity.amd.com/t/clickable-diagram-of-your-pynq-overlay-with-wires-coloured-by-clock-domain-cdc-checks/10764/3).

### Quantized NPU saturation

- **Evidence:** Host control.
- **Method / result:** Transfer clip(2(q−128)+128): 13 near center codes fail to expose wrap, all256 show128 mismatches, 64 each end.
- **Limitation / next reproducibility step:** Sweep edge codes0/63/64/191/192/255, dequantized clipped oracle, strict CPU-fallback check.
- **Original contributions:** [#31](https://devcommunity.amd.com/t/ryzen-ai-1-4-on-windows-uint8-onnx-inference-on-the-npu-without-cpu-fallback/1430/10).

### PYNQ equalizer fixed-point reference

- **Evidence:** Proposal.
- **Method / result:** Octave coefficients and FPGA data path need common fixed-point software oracle.
- **Limitation / next reproducibility step:** Same vectors, quantization, rounding and latency compensation.
- **Original contributions:** [#91](https://devcommunity.amd.com/t/pynq-remote-with-gnu-octave/11133/3).

### Zero-copy buffer ownership

- **Evidence:** Proposal.
- **Method / result:** Producer reuse before consumer completes can corrupt frame despite throughput.
- **Limitation / next reproducibility step:** Sequence IDs, test delayed consumer, explicit ownership and fences.
- **Original contributions:** [#92](https://devcommunity.amd.com/t/building-zero-copy-data-pipelines-on-amd-kria-soms-for-edge-vision/1620/3).

### Multi-board asynchronous verification

- **Evidence:** Proposal.
- **Method / result:** Independent board results and timeout isolation.
- **Limitation / next reproducibility step:** Identical vectors to every board, independent golden plus timeout and recovery per board.
- **Original contributions:** [#93](https://devcommunity.amd.com/t/pynq-v4-1-hamilton-release/11288/2).

### Regression on FINN

- **Evidence:** Proposal.
- **Method / result:** Binary classification thresholds destroy continuous regression value.
- **Limitation / next reproducibility step:** Train quantized regression model, preserve numerical output scale, compare MAE/MSE with fixed-point reference.
- **Original contributions:** [#108](https://devcommunity.amd.com/t/regression-model-on-finn/10505/3).


## Agents and workflow reliability

### Agent role attribution

- **Evidence:** Proposal.
- **Method / result:** Reverse Glimmer/DeepSeek roles, hold tasks/token budget and use single-model baseline.
- **Limitation / next reproducibility step:** 2×2 factorial, independent tests, failures and cost per accepted task.
- **Original contributions:** [#2](https://devcommunity.amd.com/t/harness-a-local-first-multi-agent-platform-built-and-tested-with-amd-token-lab/11453/5).

### At-most-once action and uncertain outcomes

- **Evidence:** Host state-machine controls.
- **Method / result:** 128 IDs × six interleavings: naive duplicate execution512/768, atomic claim exactly once768/768. Replay same payload returns original; changed payload rejects; loss acknowledgment replay safe in model. Pre-dispatch definite versus after-dispatch ambiguous distinct.
- **Limitation / next reproducibility step:** Crash between provider side effect and commit remains uncertain; provider dedupe or reconciliation, durable atomic claims and caller scope.
- **Original contributions:** [#9](https://devcommunity.amd.com/t/orchnes-360-portable-agent-skills-and-a-rust-gateway-for-safer-model-routing/11374/11), [#12](https://devcommunity.amd.com/t/orchnes-360-portable-agent-skills-and-a-rust-gateway-for-safer-model-routing/11374/9), [#42](https://devcommunity.amd.com/t/orchnes-360-portable-agent-skills-and-a-rust-gateway-for-safer-model-routing/11374/3).

### Authorization independent of model and historical memory

- **Evidence:** Proposal.
- **Method / result:** Grant→revoke→regrant should allow/deny/allow, restored snapshot cannot resurrect old grant, model replacement cannot change permissions.
- **Limitation / next reproducibility step:** Replay identical request with policy state, deny side-effect assertion, capability version and model variants.
- **Original contributions:** [#61](https://devcommunity.amd.com/t/project-aevum-building-sovereign-ai-infrastructure-for-persistent-intelligence/11327/8), [#66](https://devcommunity.amd.com/t/project-aevum-building-sovereign-ai-infrastructure-for-persistent-intelligence/11327/4), [#72](https://devcommunity.amd.com/t/project-aevum-building-sovereign-ai-infrastructure-for-persistent-intelligence/11327/2).

### Business agent cost per success

- **Evidence:** Proposal.
- **Method / result:** Cost/token ignores tool failures and retries.
- **Limitation / next reproducibility step:** Freeze workflow tasks and budget; inject timeout and malformed response; total latency/cost per independently accepted output.
- **Original contributions:** [#81](https://devcommunity.amd.com/t/building-practical-ai-automation-agents-workflows-with-open-weight-models-and-rocm/10881/5).


## Sensor QA, vision and data pipelines

### Sonar tile seam evaluation

- **Evidence:** Proposal.
- **Method / result:** Overlaps may duplicate detection or lose contextual shadow at edge.
- **Limitation / next reproducibility step:** Object-level global dedup, edge-distance/size stratification, geospatial matching, independent survey holdouts; no native AUV evaluation.
- **Original contributions:** [#63](https://devcommunity.amd.com/t/heimdall-real-time-underwater-marine-debris-anomaly-detection-with-yolov8-pytorch-postgis/11330/3).

### Reliable sensor data before ML

- **Evidence:** Proposal.
- **Method / result:** Timestamp records, represent missing readings, local buffering then delivery; missing not zero.
- **Limitation / next reproducibility step:** Test disconnect, duplicate and out-of-order records, independent ingestion metrics before ML.
- **Original contributions:** [#101](https://devcommunity.amd.com/t/seeking-help-guidance-for-mining-safety-software-development/11291/4).

### SONOMETRI Python-first audit and Token Lab

- **Evidence:** Reported own synthetic Token Lab run.
- **Method / result:** Eight synthetic scenarios Qwen3.8-27B. At2048 cap Python-first 8/8, raw telemetry no JSON; at6144 both8/8; seven expected findings, 429 vs2079 input tokens, 52.3 vs85.1s single pair. Python auditor 12 unit tests; no microphone audio or source inference.
- **Limitation / next reproducibility step:** Repeat multiple runs across devices/reboots and compare Python-only formatter; log output-cap failures/time-to-first-visible answer.
- **Original contributions:** [#107](https://devcommunity.amd.com/t/sonometri-data-qa-when-python-rules-help-an-llm-stay-within-its-token-budget/10888/4), [#109](https://devcommunity.amd.com/t/cant-beat-free-gemma-4-31b-on-amd-token-lab-with-a-local-chat-page-and-an-adk-agent/1385/6), [#110](https://devcommunity.amd.com/t/sonometri-data-qa-when-python-rules-help-an-llm-stay-within-its-token-budget/10888).


## Community and learning administration

### Non-experimental participation

- **Evidence:** Context only.
- **Method / result:** Social responses, badge eligibility questions, team invitation, academy curriculum progress and learning tips. #104 distinguishes installed ROCm software from actual GPU usability.
- **Limitation / next reproducibility step:** Archive only; do not count as experiments or new technical benchmarks.
- **Original contributions:** [#1](https://devcommunity.amd.com/t/where-the-time-goes-in-wan2-1-and-qwen-image-on-one-mi300x-attention-is-48-of-a-wan-step-vs-18-for-qwen-image-and-a-bf16-vae-cuts-wan-decode-2-7x/10887/12), [#6](https://devcommunity.amd.com/t/badges-i-earned-as-a-newcomer-and-what-i-still-need/11192/3), [#27](https://devcommunity.amd.com/t/a-milestone-worth-celebrating-first-to-reach-level-9-in-the-amd-ai-developer-program/11442/7), [#69](https://devcommunity.amd.com/t/ace-silix-building-a-custom-gpu-language-slx-hiprtc-compiler-and-adaptive-execution-engine-on-amd-gpus/11232/20), [#103](https://devcommunity.amd.com/t/video-module-completion-not-registering-in-6-ai-academy-courses-module-stays-not-started-lab-and-quiz-locked/11201/6), [#104](https://devcommunity.amd.com/t/my-rocm-certified-associate-journey-setup-labs-and-what-actually-tripped-me-up/11162/3), [#106](https://devcommunity.amd.com/t/received-my-tier-1-amd-vault-reward/1581/30).

## Reproduction readiness

- Reconstructed and executed: representative uneven-shard variance, weighted gradient and target-step scheduler controls in [host_controls.js](../experiments/host_controls.js).
- Original complete code available in full record #49 (masked attention) and #53 (FMA rounding); preserve exact fixture and output when migrating to runnable files.
- Other numerical controls, scheduling models and hardware proposals are retained in the casebook and full record; a source claim is not a new verification run.
