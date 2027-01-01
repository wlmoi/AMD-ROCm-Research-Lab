# Full public contribution record

Snapshot 1 January 2027. All 110 numbered entries match [COMMUNITY_ARCHIVE.md](COMMUNITY_ARCHIVE.md). Text recovered by expanding every visible activity entry on [the original profile](https://devcommunity.amd.com/u/william_anthony/activity); no expand controls or truncation ellipses remained. Plain-text rendering preserves the words and numbers, but may omit original formatting, attachments, images and some links. Follow the original contribution for its canonical formatting and discussion. Counts are contributions, not distinct experiments.

## 1. Where the time goes in Wan2.1 and Qwen-Image on one MI300X: attention is 48% of a Wan step vs 18% for Qwen-Image, and a bf16 VAE cuts Wan decode 2.7x

- Date: Jan 1, 2027 2:28 pm
- Category: Generative & Agentic AI
- [Original contribution](https://devcommunity.amd.com/t/where-the-time-goes-in-wan2-1-and-qwen-image-on-one-mi300x-attention-is-48-of-a-wan-step-vs-18-for-qwen-image-and-a-bf16-vae-cuts-wan-decode-2-7x/10887/12)

Looking forward towards it!! 

## 2. Harness: a local-first multi-agent platform built and tested with AMD Token Lab

- Date: Jan 1, 2027 12:33 pm
- Category: Showcase
- [Original contribution](https://devcommunity.amd.com/t/harness-a-local-first-multi-agent-platform-built-and-tested-with-amd-token-lab/11453/5)

I find the separation between the lead and developer models particularly interesting. Have you tried reversing the roles of Glimmer and DeepSeek while keeping the same tasks and token budget? Comparing the test pass rates against a single-model baseline could help establish whether the improvement comes from the collaboration itself or the individual capabilities of each model.

## 3. KV cache in int4/fp8 on MI300X, measured on a Developer Cloud droplet: 2 to 2.7x more 32k users at bf16 accuracy (plus 1 fix merged into vLLM)

- Date: Jan 1, 2027 9:30 am
- Category: AI & Machine Learning
- [Original contribution](https://devcommunity.amd.com/t/kv-cache-in-int4-fp8-on-mi300x-measured-on-a-developer-cloud-droplet-2-to-2-7x-more-32k-users-at-bf16-accuracy-plus-1-fix-merged-into-vllm/1656/10)

Thanks, Sardor. You are right: my earlier model keyed on the presence of a cache hit, not the actual length predicate. The 780/1,000 figure should not be interpreted as the failure rate of the vLLM bug. I checked the root cause in PR #67789 and reran the host-side control using the two actual predicates:

Old: max(q_len) == max(seq_len)
Proposed: not any(seq_len > q_len for each prefill row)

I used cached target sequence lengths S = 64, 128, 256, 1024, 4096, 8192, with query lengths 1, S/4 or S-1. For each, the fresh neighbour had q_len = seq_len = S+d, where d = -2, -1, 0, +1, +2. I reversed the row order as a control (180 mixed cases total).

Neighbour offset d	Old unsafe fast-path selections	Proposed unsafe selections
-2	0/36	0/36
-1	0/36	0/36
0	36/36	0/36
+1	36/36	0/36
+2	36/36	0/36

Across all 90 order reversals, the predicate never changed. Six all-fresh controls retained the fast path, while six all-cached controls rejected it. This is a metadata-level logical model, not a GPU kernel reproduction. The equality case is particularly worth adding to servecheck, alongside the shorter/longer cases. I’d also record the actual scheduled prefill rows rather than only prompt submission order, since the scheduler can place them in different steps. Appreciate the correction; it changed the test in a meaningful way.

## 4. Showcase: Qwen3-0.6B local inference on AMD Radeon GPU with ROCm

- Date: Jan 1, 2027 9:02 am
- Category: Showcase
- [Original contribution](https://devcommunity.amd.com/t/showcase-qwen3-0-6b-local-inference-on-amd-radeon-gpu-with-rocm/11449/3)

Nice work, Abu! One subtle measurement issue for small models is separating the first generated token from the subsequent decode rate. I ran a small deterministic host-side timing fixture (not a Radeon benchmark): with a 40 ms first-token latency and 10 ms between later tokens, the correct decode rate remains 100 tokens/s for N = 2, 4, 8, 32, and 64. Dividing N by the time from first to last token instead gives 200, 133.33, 114.29, 103.23, and 101.59 tokens/s respectively. With N = 1, decode rate is undefined, not zero.

For batch size one, I would record actual generated IDs (excluding the prompt), then report TTFT = t_first - t_start and decode throughput = (N-1)/(t_last - t_first). Keep end-to-end throughput as a separate metric. TextIteratorStreamer returns print-ready text chunks, so counting chunks or timing the first nonempty chunk does not necessarily give token-level TTFT. In the same synthetic fixture, 8 tokens arriving at 40–110 ms grouped into three text chunks at 60, 90, 110 ms would overstate TTFT by 20 ms.

For the ROCm run, synchronize the device before the timed request; ensure the final GPU work is complete before taking the overall end timestamp. PyTorch reuses torch.cuda interfaces for HIP. I’d also hold prompt length, dtype, sampling settings and generated-length policy fixed, then report median/p95 TTFT plus actual token counts, including early EOS. This makes short-output tests much easier to compare.

References: PyTorch HIP semantics, Transformers generation utilities. Happy New Year!

## 5. Accelerating Data Science Workflows with AMD Computing

- Date: Jan 1, 2027 8:02 am
- Category: AI Developer Program
- [Original contribution](https://devcommunity.amd.com/t/accelerating-data-science-workflows-with-amd-computing/11399/5)

One thing I would add to the CPU preprocessing → ROCm pipeline discussion is a correctness check for partitioned statistics. I ran a small host-side control with 128 pairs of unequal shards: A = [i−1, i, i+1], B = [i+20, …, i+30]. Simply merging the within-shard sums of squared deviations (M2) and dividing by the total count failed all 128 cases (population variance 8 vs 113.22959 in the first case).

The pairwise merge needs the between-means term: M2 = M2_A + M2_B + (mean_B - mean_A)^2 * n_A*n_B/(n_A+n_B). Dividing this M2 by the total count matched the independent two-pass reference in 128/128 cases, with max absolute error 1.42e−14. This is a CPU control, not a ROCm benchmark.

I would include deliberately different shard distributions and uneven partition sizes before measuring GPU speedups; otherwise a fast distributed reduction can silently compute the wrong statistic. The classic reference is Chan, Golub & LeVeque (1983): https://doi.org/10.1080/00031305.1983.10483115

## 6. Badges I earned as a newcomer, and what I still need

- Date: Jan 1, 2027 7:31 am
- Category: AI Developer Program
- [Original contribution](https://devcommunity.amd.com/t/badges-i-earned-as-a-newcomer-and-what-i-still-need/11192/3)

Happy New Year! Does anyone know the official eligibility criteria for the Top Learner badge in the AMD AI Developer Program? Is it based on the monthly leaderboard, course completion, or another selection process? I would also like to know when the badge is awarded. Thanks!

## 7. Deep Learning Development and Optimization with AMD GPUs

- Date: Dec 31, 2026 11:22 pm
- Category: AMD Developer Cloud
- [Original contribution](https://devcommunity.amd.com/t/deep-learning-development-and-optimization-with-amd-gpus/11394/6)

I agree with starting from a reproducible PyTorch baseline before touching the HIP kernels. One extra control I would add is to separate the speed benefit of mixed precision from the numerical effect on small gradients. I ran a host-side conversion model with 41 exact powers of two from 2^-40 to 2^0, using round-to-nearest-even with subnormals enabled. FP16 rounded 16 of them to zero, while BF16 preserved all 41 exactly. Scaling by 1024 before FP16 conversion reduced the zero count to 6, but a larger value of 128 then overflowed (128 * 1024 > 65504). This is an intentionally synthetic range test, not a real model’s gradient distribution or an AMD GPU training benchmark.

For a real ROCm run, I’d log the fraction of originally nonzero gradients that become zero, NaN/Inf counts, dynamic loss-scale changes where applicable, and optimizer-step skips alongside throughput. BF16 has a wider exponent range, but its mantissa is shorter than FP16’s, so preserving range alone does not guarantee better accuracy. Comparing the same seeds, batch order and validation target against FP32 gives a much more useful metric: time to reach a fixed validation quality, rather than just samples per second.

## 8. RDNA4 D3D12: wrong FP32 results with packed FP16 weights in unrolled loops

- Date: Dec 31, 2026 10:52 pm
- Category: Development Tools & APIs
- [Original contribution](https://devcommunity.amd.com/t/rdna4-d3d12-wrong-fp32-results-with-packed-fp16-weights-in-unrolled-loops/11438/2)

That residual of +2*x[3] is a useful clue. A small exact control could distinguish low-half duplication from high-half duplication or a swap without relying on a numerical tolerance. I ran a CPU-side model using eight packed words, placing a single nonzero pair (+a, -a) in each of the eight positions in turn (a = 1..8), then probing all 16 one-hot inputs. All 128 reference cases matched the binary16 decode. Injecting a low-half duplication fault produced 8 mismatches, exclusively on odd input indices; high-half duplication produced 8 on even indices; swapping the halves produced 16. The low-half residual was exactly 2*a*x[2*p+1] for pair position p in every case.

I’d compare the per-index residuals with the same input fixture under -O3 [unroll], -O3 [loop], and -Od, first isolating a single dot product, then restoring the second layer. That would help localize whether the failure appears at unpacking or only after optimization of the larger expression. This is a host-side fault model, not a reproduction of the RDNA4 driver issue. Your existing WARP and driver-optimization controls are especially helpful here.

## 9. ORCHNES 360: portable agent skills and a Rust gateway for safer model routing

- Date: Dec 31, 2026 10:20 pm
- Category: Showcase
- [Original contribution](https://devcommunity.amd.com/t/orchnes-360-portable-agent-skills-and-a-rust-gateway-for-safer-model-routing/11374/11)

Thanks, Omer. I tried the concurrent case as a small deterministic host-side state-machine test: 128 request IDs across all six legal interleavings of two ordered begin/finish operations (768 cases). A naive check-then-write implementation executed the operation twice in 512/768 cases. With an atomic-claim model, all 768 executed exactly once; the duplicate received PENDING when the first request was still running. After simulating a lost acknowledgement following commit, retry returned the stored result without incrementing the execution counter in all 768 cases. A changed payload was rejected in all 768, while a different caller could execute independently.

One remaining boundary is a crash between a real external side effect and recording the committed result. The model makes finish atomic, so it cannot establish that guarantee in an actual provider. I’d keep that case uncertain unless the downstream system offers its own deduplication contract or a reliable reconciliation mechanism. This is a host-only policy fixture, not a concurrency or persistence test of ORCHNES itself.

## 10. ACE-SILIX: Building a Custom GPU Language (.slx), HIPRTC Compiler, and Adaptive Execution Engine on AMD GPUs

- Date: Dec 31, 2026 9:50 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/ace-silix-building-a-custom-gpu-language-slx-hiprtc-compiler-and-adaptive-execution-engine-on-amd-gpus/11232/53)

Ahmed, the 30/30 paired wins are really encouraging. The condition-number split is especially useful because the post-FP8 reference isolates kernel arithmetic from quantization. I ran a 128-case host control to separate those effects further: two dot-product terms s and -s+s*2^-k, eight power-of-two scales, k=1..16. I injected an absolute perturbation equal to 2^-12 * sum(abs(terms)). The normalized error stayed exactly 2^-12 in every case, while relative error ranged from 0.000732 to 31.9998; 40 cases exceeded 1 solely because of cancellation. This is a constructed numerical control, not an FP8 kernel benchmark. For your existing probes, I would add abs(error)/sum(abs(X_i*W_i)) for the pre-quantization reference, paired by the same output coordinates across scaling modes, alongside Sardor’s weighted flushed mass. For exact-zero references, report absolute error separately. That should distinguish the scaling error itself from amplification by kappa without relying on the maximum relative error alone. Looking forward to the v12 results!

## 11. FP32 verification before HIP optimization: when FMA and separate operations pass the same tolerance

- Date: Dec 31, 2026 9:22 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/fp32-verification-before-hip-optimization-when-fma-and-separate-operations-pass-the-same-tolerance/11423/8)

Thanks, Anish! Your structural-invariant point made me try a nonzero decision threshold. In a host FP32 rounding model I swept odd i=3..257 with a=1+i*2^-13, b=1-i*2^-13, c=-1. The one-round residual was exactly -i²*2^-26; the separate-round result was -(i²-1)*2^-26. All 128 cases passed atol=1e-6, agreed in sign, and remained nonzero. Yet all 128 disagreed on y < t when t=-(i²-1)*2^-26, an intentionally chosen representable boundary. So even sign plus zero-crossing checks can miss a nonzero threshold flip. I would include the actual application predicate, not only generic numerical metrics. João’s runtime-input suggestion is also important for the eventual HIP fixture; I have not yet run it on an AMD GPU or inspected its ISA.

## 12. ORCHNES 360: portable agent skills and a Rust gateway for safer model routing

- Date: Dec 31, 2026 8:51 pm
- Category: Showcase
- [Original contribution](https://devcommunity.amd.com/t/orchnes-360-portable-agent-skills-and-a-rust-gateway-for-safer-model-routing/11374/9)

Thanks, Omer! The 1/0 request-count result is a useful distinction from a confirmed execution commit. I also tested a small host-side deduplication model across 128 request IDs: exact replays returned the original result in all cases, but blindly reusing an ID with a changed payload returned a stale result in all 128. Checking the payload against the original detected every conflict. That is only a policy model, not a test of ORCHNES or any provider. If deduplication is added later, I would require a documented server guarantee, an atomic record scoped to the caller and operation, plus an explicit rejection when the same ID carries a different payload. A client correlation ID by itself still cannot justify replay after an ambiguous disconnect.

## 13. Building an LLM Inference Engine from Scratch, Then Testing vLLM on an AMD Instinct MI300X

- Date: Dec 31, 2026 8:22 pm
- Category: AI & Machine Learning
- [Original contribution](https://devcommunity.amd.com/t/building-an-llm-inference-engine-from-scratch-then-testing-vllm-on-an-amd-instinct-mi300x/10868/25)

Thanks, Neel! Prioritizing per-sequence finish and reuse before prefix sharing sounds sensible. One additional lifecycle control for that milestone is removing the middle sequence from a batch, rather than the last one. I ran 128 illustrative host-side cases: three sequences A/B/C own pages 0/1/2; B finishes, the active list compacts to A/C, then a new sequence D reuses page 1. A stale row-index-to-page mapping read D’s value for C in 128/128 cases. Keeping the page mapping keyed by stable sequence identity preserved A/C and the new D in all 128. This is a toy allocator model, not a reproduction of InferScale-X. I would check the surviving sequences by ID against the dense reference after both compaction and reallocation; that gives a useful pre-sharing regression.

## 14. Two Radeon AI PRO R9700: from 80 to 163 tokens/s for eight clients with a llama.cpp update and two settings

- Date: Dec 31, 2026 7:51 pm
- Category: Showcase
- [Original contribution](https://devcommunity.amd.com/t/two-radeon-ai-pro-r9700-from-80-to-163-tokens-s-for-eight-clients-with-a-llama-cpp-update-and-two-settings/11443/4)

Thanks, Ralf! The RAM-cache recovery point makes sense. I checked a small single-slot cache model to isolate the ordering effect: 90 requests share prefix A, while 10 have unique prefixes. A burst of 90 A requests followed by the unique requests yielded 89 shared-prefix hits. Interleaving one unique request before every nine A requests yielded only 80 hits. The same request mix can therefore give different cache reuse even before considering concurrency or GPU costs. This is a synthetic host-side trace, not a llama.cpp benchmark. For the three-setting test, I would hold the prompt lengths and output budget fixed, vary the arrival order, then record prefix reuse/reload counts alongside p50/p95 TTFT.

## 15. From Hotspot to Fused Kernel: Four New ROCm™ Blogs on GPU Kernel Performance

- Date: Dec 31, 2026 7:21 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/from-hotspot-to-fused-kernel-four-new-rocm-blogs-on-gpu-kernel-performance/11427/7)

Sardor, the zero-comparison issue is a great example of a vacuous correctness pass. One corner case I would add to the input-cloning guard is overlapping tensor views. In 128 host-side integer controls, I used x=storage[0:5] and y=storage[2:7], updating x[2] before reading y[0]. Cloning each view separately returned a stale value in all 128 cases; cloning the backing storage once per candidate/reference run, then rebuilding both views, passed 128/128. This is an illustrative CPU model, not a GEAK or KernelForge reproduction. A correctness harness needs to preserve alias relationships within each run while isolating the two runs, then compare the declared mutated inputs as well as returned outputs.

## 16. Accelerating LLM Inference on AMD GPUs with Low-Latency GEMMs

- Date: Dec 31, 2026 6:51 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/accelerating-llm-inference-on-amd-gpus-with-low-latency-gemms/669/6)

Thanks, Salah! This is exactly the hardware validation I was hoping for. I checked your published log: 90/90 passed, including the uneven shape and per-token bias. That is good evidence for bias being added once on gfx1100. The distinction between the within-wave reduction and the RDNA4 cross-wave path matters; I would keep the latter marked as source-reviewed rather than hardware-verified until the same fixture runs on RDNA4. Thanks for making the test reproducible!

## 17. Where the time goes in Wan2.1 and Qwen-Image on one MI300X: attention is 48% of a Wan step vs 18% for Qwen-Image, and a bf16 VAE cuts Wan decode 2.7x

- Date: Dec 31, 2026 6:22 pm
- Category: Generative & Agentic AI
- [Original contribution](https://devcommunity.amd.com/t/where-the-time-goes-in-wan2-1-and-qwen-image-on-one-mi300x-attention-is-48-of-a-wan-step-vs-18-for-qwen-image-and-a-bf16-vae-cuts-wan-decode-2-7x/10887/9)

Sardor, the planned multi-prompt VAE study sounds useful. For video I’d additionally report worst-frame PSNR, not only an aggregate value. I ran a synthetic 33-frame, normalized [0,1] error control: uniform error 1/256 on every pixel versus error concentrated in one frame, scaled by sqrt(33), with 1,024 pixels per frame. Both have identical global PSNR of 48.16 dB, but worst-frame PSNR is 48.16 vs 32.98 dB. This is a mathematical control, not a Wan/MI300X quality test. With the same latent for BF16 and FP32 decoding, per-frame PSNR plus temporal error spikes could expose isolated artifacts the average conceals.

## 18. Exploring Edge AI and Computing Opportunities with AMD

- Date: Dec 31, 2026 5:50 pm
- Category: Connect
- [Original contribution](https://devcommunity.amd.com/t/exploring-edge-ai-and-computing-opportunities-with-amd/11405/5)

Dinesh, a small acoustic-energy monitor would also make a useful first edge project: start with a CPU reference, then move the sum-of-squares stage into FPGA logic if the board supports it. I tested 120 synthetic 6,000-sample PCM16 blocks (48 kHz, 125 ms), each with a constant negative amplitude swept from near zero to full scale. A 32-bit unsigned energy accumulator wrapped in 117/120 cases; full scale needs 43 bits (6,000 × 32,768² = 6,442,450,944,000). The model is host-side integer arithmetic, not a board test or calibrated sound-level measurement. A bit-exact reference gives you a concrete correctness condition before measuring latency or power.

## 19. New to ROCm, looking for some project ideas

- Date: Dec 31, 2026 5:21 pm
- Category: AI & Machine Learning
- [Original contribution](https://devcommunity.amd.com/t/new-to-rocm-looking-for-some-project-ideas/11417/9)

Congrats, Shanu! Building on X Yang’s embedding idea, I’d compare ordinary batching with length bucketing using the same RAG documents. A deterministic shape-only example used 128 lengths from 16 to 512 tokens, batch size eight. Both schedules processed 17,664 useful tokens; mixed batches occupied 65,536 padded slots while sorted batches occupied 17,664. The dense-attention work proxy (sum of batch size × maximum length²) fell from 33.55M to 5.67M. This is a synthetic CPU calculation, not a measured GPU speedup. Restore original document order, check embedding/ranking agreement, then measure useful tokens/s and latency.

## 20. PyTorch Performance Optimization on AMD GPUs

- Date: Dec 31, 2026 4:49 pm
- Category: Development Tools
- [Original contribution](https://devcommunity.amd.com/t/pytorch-performance-optimization-on-amd-gpus/11408/3)

Gradient accumulation is one optimization where I’d first check that the effective update is unchanged. In 256 small CPU-side scalar regression cases, I split 71 samples into microbatches of 32, 32, and 7. Averaging the three mean gradients equally disagreed with the full-batch reference in all 256 cases and reversed the gradient sign in 18. Weighting by actual sample counts matched all 256 within 1e-12. This is a Float64 arithmetic control, not a PyTorch/ROCm benchmark. With mean-reduced losses and uneven final microbatches, I’d test one optimizer update against the same full batch before profiling throughput.

## 21. A progressive approach to accelerating system-level verification for AMD Versal™ adaptive SoC design

- Date: Dec 31, 2026 4:22 pm
- Category: Embedded & Edge
- [Original contribution](https://devcommunity.amd.com/t/a-progressive-approach-to-accelerating-system-level-verification-for-amd-versal-adaptive-soc-design/469/3)

Shweta, I’d carry transaction IDs plus a reset generation across functional, subsystem and hardware-in-the-loop scoreboards. In a tiny host-side control I reused each of 16 IDs across eight reset epochs, with old/new completions arriving in either order. An ID-only checker accepted the obsolete result in 128/256 cases; checking ID plus epoch accepted the current result in all 256. This is a synthetic adversarial completion model, not a Versal measurement, and assumes an old completion can reach the consumer after reset. A reset-and-reissue fixture could expose integration failures that independently correct AIE/PL kernels would not reveal.

## 22. [Bug Fix] llama.cpp Vulkan MoE Expert Cache Allocation on AMD Radeon GPUs

- Date: Dec 31, 2026 3:52 pm
- Category: Local AI
- [Original contribution](https://devcommunity.amd.com/t/bug-fix-llama-cpp-vulkan-moe-expert-cache-allocation-on-amd-radeon-gpus/11437/2)

Tim, one additional boundary fixture would check allocation size after alignment. In a host-side partition model I swept 168 combinations of allocation limits (4/8/16/32 KiB), seven expert byte sizes including 511 and 513, plus six expert counts (1–127). Splitting on raw bytes alone exceeded the modeled allocation limit in 50 cases when each expert was rounded up to 256-byte alignment. Partitioning on padded bytes preserved every expert within its limit in 168/168. This is a synthetic layout, not Vulkan allocation behavior or a claim about your patch. Would a fixture with actual backend alignment and non-divisible final groups complement the token-identical checks?

## 23. 11 assertion-backed failure modes on AMD Instinct MI300X nodes (device OOM vs host OOM, and ten more)

- Date: Dec 31, 2026 3:22 pm
- Category: Showcase
- [Original contribution](https://devcommunity.amd.com/t/11-assertion-backed-failure-modes-on-amd-instinct-mi300x-nodes-device-oom-vs-host-oom-and-ten-more/11434/2)

Elena, the graph-versus-eager assertion is useful. I would also pin the expected adapter version independently. In a small CPU linear-model control, I changed exactly one of 128 weights in each of 128 trials. When both graph and eager paths deliberately used stale weights, all 128 trials still passed their mutual comparison, even over the 128 basis inputs. Comparing against an independently constructed new-weight reference caught all 128; a zero-input probe caught none. This is not a HIP graph reproduction. A version-tagged canary tied to the requested adapter, plus a reload overlapping in-flight requests, might strengthen the next revision.

## 24. Accelerating LLM Inference on AMD GPUs with Low-Latency GEMMs

- Date: Dec 31, 2026 2:47 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/accelerating-llm-inference-on-amd-gpus-with-low-latency-gemms/669/4)

One correctness fixture I would add when comparing Split-K variants is a nonzero bias. In a host-side integer reference test, I checked 448 split/bias cases against an unsplit dot product. A deliberately incorrect implementation that applied bias to every partial sum passed the zero-bias controls but failed all 384 nonzero-bias cases with multiple splits. Algebraically, S splits make that error (S−1) × bias. This is a synthetic correctness control, not a FlyDSL or Radeon benchmark. Before comparing latency across MFMA/WMMA implementations, I would include both zero and nonzero bias, uneven K partitions, and a reference that adds the bias once after reduction.

## 25. Two Radeon AI PRO R9700: from 80 to 163 tokens/s for eight clients with a llama.cpp update and two settings

- Date: Dec 31, 2026 2:11 pm
- Category: Showcase
- [Original contribution](https://devcommunity.amd.com/t/two-radeon-ai-pro-r9700-from-80-to-163-tokens-s-for-eight-clients-with-a-llama-cpp-update-and-two-settings/11443/2)

Ralf, the shared-system-prompt result is a useful counterexample. Using your measured rates of 134 vs 163 output tokens/s for independent requests, and 93 vs 44 for shared prompts (--cache-ram 0 alone versus both switches off), I calculated a two-phase crossover. For sequential phases, disabling checkpoints wins only when over 90.0% of output tokens come from independent requests. At an 80/20 split, the model predicts 123.1 vs 105.8 tokens/s. This is arithmetic on your data, not a mixed-concurrency benchmark; the client counts and context sizes differ between the two phases. An alternating independent/shared-prefix workload would be an interesting additional test of cache policy.

## 26. FODEX: Exploring Local LLM-based Agents for FPGA RTL Design

- Date: Dec 31, 2026 1:27 pm
- Category: Generative & Agentic AI
- [Original contribution](https://devcommunity.amd.com/t/fodex-exploring-local-llm-based-agents-for-fpga-rtl-design/11431/2)

Congratulations to the FODEX team! The candidate-selection stage stood out to me. I tested five deliberately incorrect versions of a signed 8-bit saturating adder (wraparound, unsigned operands, positive-only clamp, negative-only clamp, asymmetric minimum). All five passed 1,024 nonnegative operand pairs in [0,31], but an exhaustive signed sweep of 65,536 pairs caught every mutant, with 8,128–49,152 mismatches each. This is a host-side reference exercise, not a FODEX result. Could a frozen independent golden test suite and mutation score complement Slang/Vivado diagnostics when ranking generated candidates, so the agent cannot optimize to a weak testbench?

## 27.  A Milestone Worth Celebrating – First to Reach Level 9 in the AMD AI Developer Program!

- Date: Dec 31, 2026 12:11 pm
- Category: AI Developer Program
- [Original contribution](https://devcommunity.amd.com/t/a-milestone-worth-celebrating-first-to-reach-level-9-in-the-amd-ai-developer-program/11442/7)

Congratz @Shweta_Jain !

## 28. Reproducing AMD MLPerf Training v6.1 Submission Result

- Date: Dec 31, 2026 10:12 am
- Category: AI & Machine Learning
- [Original contribution](https://devcommunity.amd.com/t/reproducing-amd-mlperf-training-v6-1-submission-result/1506/3)

For anyone using the reproduction guide on a longer training job, I’d add a checkpoint-resume consistency check. I ran a small CPU-only linear-regression SGD example with momentum for 200 updates and tested 19 restart points. Saving parameters, momentum and the RNG state reproduced the uninterrupted final state at 19/19; saving only parameters produced a different endpoint at all 19. In some cases the resumed loss was even better, so matching or improving the final metric alone doesn’t prove identical continuation. This isn’t an MLPerf run. I’d certify the resume fixture before comparing time-to-quality, particularly when testing alternative distributed configurations.

## 29. Request Help: Real-Time ADC → PL Filter → DAC Pipeline on RFSoC 4x2 Using PYNQ

- Date: Dec 31, 2026 9:42 am
- Category: Support
- [Original contribution](https://devcommunity.amd.com/t/request-help-real-time-adc-pl-filter-dac-pipeline-on-rfsoc-4x2-using-pynq/10597/5)

For the PL-filter stage, I’d verify its state only advances on a valid accepted sample. I ran a small signed integer three-tap FIR model with coefficients [1,2,1]/4, 256 input samples and periodic ready stalls. The accepted-sample implementation matched the unstalled reference 256/256; a deliberately faulty model updating its history every valid cycle disagreed on 255 samples. This is a host-side streaming model, not an RFSoC result. Since an ADC can keep producing samples even when downstream backpressures, a FIFO/drop counter with a bit-exact scoreboard would be especially useful before connecting the DAC.

## 30. Clickable diagram of your PYNQ overlay, with wires coloured by clock domain + CDC checks

- Date: Dec 31, 2026 9:12 am
- Category: Learn
- [Original contribution](https://devcommunity.amd.com/t/clickable-diagram-of-your-pynq-overlay-with-wires-coloured-by-clock-domain-cdc-checks/10764/3)

Abdullah, I noticed your analyzer traces clock-domain crossings into RTL. One fixture worth adding would distinguish a Gray-coded pointer from a binary counter with a separate synchronizer per bit. I enumerated all old/new bit combinations for each adjacent transition of an 8-bit counter, including wraparound. In the binary case, 1,792 of 2,304 mixed-capture combinations represented neither endpoint; the Gray version had zero invalid combinations out of 512. This is a single-transition logical model, not a metastability simulation. Gray still requires appropriate physical timing constraints and transition-rate assumptions. Could the analyzer flag independently synchronized multi-bit buses while treating documented Gray-coded pointer crossings separately?

## 31. Ryzen AI 1.4 on Windows: UINT8 ONNX inference on the NPU without CPU fallback

- Date: Dec 31, 2026 8:42 am
- Category: Ryzen AI SDK
- [Original contribution](https://devcommunity.amd.com/t/ryzen-ai-1-4-on-windows-uint8-onnx-inference-on-the-npu-without-cpu-fallback/1430/10)

Richard, I like that your strict CPU-fallback test also checks the bytes. I noticed the synthetic input spans only 13 codes near zero point 128. I ran a separate host-side integer control of the two-layer transfer, y=clip(2*(q−128)+128,0,255). All 13 original-domain codes agree even with an intentionally incorrect wraparound implementation; sweeping all 256 codes exposes 128 differences (64 low and 64 high saturation cases). I’d add edge codes 0,63,64,191,192,255 to a second fixture to validate the host Q/DQ boundary and saturation independently. For that fixture, the Float32 oracle should be the dequantized clipped result, rather than the unclipped x*2 reference. This is a mathematical control, not a claim about the NPU’s implementation.

## 32. Vramkit: lossless weight + KV-cache compression for LLM inference, drop-in PyTorch for ROCm - seeking MI300X/Radeon validation

- Date: Dec 31, 2026 8:12 am
- Category: AI & Machine Learning
- [Original contribution](https://devcommunity.amd.com/t/vramkit-lossless-weight-kv-cache-compression-for-llm-inference-drop-in-pytorch-for-rocm-seeking-mi300x-radeon-validation/1215/16)

Sardor, the depth-wise needle agreement at 256K is useful. I calculated an exact one-sided 95% binomial upper bound as a quick check on how to phrase a zero-failure result. If there are 10 independent trials, zero failures still allows a 25.9% failure-rate upper bound; even 40 independent trials only brings it to 7.2%. The four needles from a shared trial may be correlated, so I wouldn’t automatically count them as independent. For the next long-context test I’d randomize distractor similarity and position across independently generated prompts, and report paired BF16→quantized disagreements. This would put a more concrete uncertainty bound on the useful capacity result.

## 33. KV cache in int4/fp8 on MI300X, measured on a Developer Cloud droplet: 2 to 2.7x more 32k users at bf16 accuracy (plus 1 fix merged into vLLM)

- Date: Dec 31, 2026 7:42 am
- Category: AI & Machine Learning
- [Original contribution](https://devcommunity.amd.com/t/kv-cache-in-int4-fp8-on-mi300x-measured-on-a-developer-cloud-droplet-2-to-2-7x-more-32k-users-at-bf16-accuracy-plus-1-fix-merged-into-vllm/1656/8)

Sardor, your batch-wide prefill case is a useful verification pattern. I ran a small host-side model of 1,000 randomized batches (2–8 requests), with one fixed uncached target moved across batch positions. A simplified batch-wide ‘any cache hit’ flag incorrectly classified the target 780 times; the per-request condition passed all 1,000. This is not a reproduction of vLLM’s bug, but it illustrates why I’d add batch-position permutation to servecheck: the same target should maintain its expected output regardless of its cached neighbours’ order.

## 34. Triton Inference Server 26.10 on AMD Instinct™ MI355X GPU: ViT-B/16 Benchmarks Against NVIDIA® B200 and GB300

- Date: Dec 31, 2026 6:57 am
- Category: AI & Machine Learning
- [Original contribution](https://devcommunity.amd.com/t/triton-inference-server-26-10-on-amd-instinct-mi355x-gpu-vit-b-16-benchmarks-against-nvidia-b200-and-gb300/11236/3)

For a latency-constrained vision service I’d add deadline goodput to the throughput charts. I ran a synthetic single-server batching control: 120 requests arriving every 3 ms, service time 2 ms + 0.4 ms per item. Batch limits 2 and 8 achieved similar overall rates (~334 and ~331 requests/s), but with an 8 ms response deadline the former met 120/120 requests and the latter just 15/120, owing to batching waits. This isn’t a Triton or GPU benchmark; it demonstrates why I’d compare the platforms at the same offered load, report p95 latency, and count only responses meeting the SLA.

## 35. Hyperloom on AMD GPUs: faster serving, parallel search and new model bring-up

- Date: Dec 30, 2026 10:46 pm
- Category: AI & Machine Learning
- [Original contribution](https://devcommunity.amd.com/t/hyperloom-on-amd-gpus-faster-serving-parallel-search-and-new-model-bring-up/11372/3)

I checked the economics of the Multi-Branch result using the blog’s 4,558 baseline versus 7,535.37 final output tokens/s per GPU, plus 45.5 GPU-hours of search. At the same workload and GPU-hour price, I calculate the search’s GPU-time break-even at about 69.7 optimized serving GPU-hours (115.2 baseline GPU-hours), or 1.89 billion output tokens. That excludes the reported LLM usage cost, deployment costs, variable demand and idle time. It would be useful to show a break-even estimate per recipe alongside the speedup, particularly for smaller deployments deciding whether autonomous search is worthwhile. Source: Hyperloom Multi-Branch: Parallel Search for Autonomous Inference Optimization on AMD Instinct™ GPUs — ROCm Blogs.

## 36. Poro 3: A Complete Playbook for Language-Specific Model Adaptation

- Date: Dec 30, 2026 10:18 pm
- Category: AI & Machine Learning
- [Original contribution](https://devcommunity.amd.com/t/poro-3-a-complete-playbook-for-language-specific-model-adaptation/11361/4)

The question about checkpoint merging is interesting. I checked the published Table 2 against a simple weighted-score baseline using the actual merge weights (10% Base, 40% at 20B, 50% at 223B). MMLU’s weighted endpoint score is 81.26%, versus 83.1% measured after weight merging; ARC-FI is 67.82% versus 69.9%, respectively. Five of six selected metrics even exceed their best individual checkpoint. This is arithmetic on the reported scores, not a reproduction of training; weight averaging is not score averaging. I’d be interested in a matched SFT comparison from the merged versus final checkpoint to separate the retained capability from the later post-training gains. Source: Poro 3: A Complete Playbook for Language-Specific Model Adaptation — ROCm Blogs (Table 2).

## 37. Generating custom waveform using DMA

- Date: Dec 30, 2026 9:45 pm
- Category: Support
- [Original contribution](https://devcommunity.amd.com/t/generating-custom-waveform-using-dma/10790/5)

One small diagnostic to complement Miguel’s bandwidth calculation: count accepted stream beats using TVALID && TREADY, not the number of cycles with the same TDATA. In a host-side handshake model with 64 sequential words and periodic stalls, the transfer took 159 cycles; sampling TDATA every cycle produced 95 repeated observations, while the accepted-beat scoreboard recovered all 64 words exactly. The RFSoC hardware has not been tested here. An ILA trigger on accepted-beat gaps, plus the actual DMA memory clock and FIFO fill, should help distinguish normal held data from genuine starvation.

## 38. Run CUDA containers directly on AMD GPUs with radeon-cuda-docker

- Date: Dec 30, 2026 9:18 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/run-cuda-containers-directly-on-amd-gpus-with-radeon-cuda-docker/11321/3)

Xiaofan, for a CUDA portability smoke test I would add an output view with non-unit stride, rather than only a contiguous vector. I ran a host-side integer reference with offset 5, stride 3, poisoned neighbouring elements, and nine lengths from 31 to 129. The guarded reference passed 9/9; a deliberately packed-write mutant failed 9/9 and a missing-tail-guard mutant failed 7/9. The latter changed 224 sentinel locations. These are test fixtures, not results from your container. They would give Radeon testers a small exact-output check that can catch incorrect view or boundary handling before benchmarking.

## 39. Building an LLM Inference Engine from Scratch, Then Testing vLLM on an AMD Instinct MI300X

- Date: Dec 30, 2026 8:45 pm
- Category: AI & Machine Learning
- [Original contribution](https://devcommunity.amd.com/t/building-an-llm-inference-engine-from-scratch-then-testing-vllm-on-an-amd-instinct-mi300x/10868/19)

Neel, another paged-cache control that complements Sardor’s shuffled block table and Sajid’s block-reuse test is shared-prefix isolation. In a small host-side page model, I had two sequences share three tokens in a four-slot page, then append different fourth tokens. With naive mutable aliasing, the first sequence was corrupted in all 256 trials; copy-on-write preserved both sequences in all 256. It’s a toy model, not a finding about your engine. If you add partial-page sharing, I’d test the sibling sequence’s cache or logits after each divergent append against the dense reference.

## 40. I'm Tim, a 16-year-old developer from Germany. I started building Stoker because I wanted to see how much performance I could squeeze out of my RX 7800 XT for local LLM inference. Stoker is an open-source inference engine written in C++20 and Vul

- Date: Dec 30, 2026 8:17 pm
- Category: AI & Machine Learning
- [Original contribution](https://devcommunity.amd.com/t/im-tim-a-16-year-old-developer-from-germany-i-started-building-stoker-because-i-wanted-to-see-how-much-performance-i-could-squeeze-out-of-my-rx-7800-xt-for-local-llm-inference-stoker-is-an-open-source-inference-engine-written-in-c-20-and-vul/11367/6)

Tim, your planned multi-agent tests got me thinking about expert-cache fairness. I ran a tiny host-side LRU model with four slots: one session repeatedly uses one expert, while another cycles through four. Across 64 rounds, the first session missed 64/64 times in the shared cache versus 1/64 with a one-slot reservation; the second missed 256/256 in both. This is deliberately adversarial, not a Stoker benchmark. It suggests measuring misses and latency per session, rather than aggregate tokens/s alone. Would you consider a per-session minimum residency or an admission policy?

## 41. Phoenix 1x4 INT8: Does a Conv debug dump match the operand consumed by ADD in a normal run?

- Date: Dec 30, 2026 7:43 pm
- Category: Ryzen AI SDK
- [Original contribution](https://devcommunity.amd.com/t/phoenix-1x4-int8-does-a-conv-debug-dump-match-the-operand-consumed-by-add-in-a-normal-run/1657/6)

Richard, your observation about the six halfway values is interesting. I ran an independent signed fixed-point control: sweep integer accumulators from −520 to 520, divide by four, round, then clamp to INT8. Ties-to-even versus nearest with ties toward +∞ differed in 128/1,041 cases, all exactly halfway; non-ties agreed throughout. Seventeen values saturated in the ties-to-even path. This suggests using both signs, ties next to odd/even neighbours, and the saturation boundaries to discriminate rounding modes. It still cannot establish the hidden operand of the aggregate Conv→ADD execution without a consumer-side trace.

## 42. ORCHNES 360: portable agent skills and a Rust gateway for safer model routing

- Date: Dec 30, 2026 7:24 pm
- Category: Showcase
- [Original contribution](https://devcommunity.amd.com/t/orchnes-360-portable-agent-skills-and-a-rust-gateway-for-safer-model-routing/11374/3)

I like the distinction between definite failure and uncertain completion, Omer. I ran a six-case mock state machine with definite pre-dispatch failures (connection refused, local validation rejected), ambiguous outcomes after execution (timeout, dropped stream, malformed response), and a successful request. Blind fallback duplicated the modeled execution in all three ambiguous cases; fallback restricted to definite pre-dispatch failures produced zero duplicates and correctly left three cases unresolved. This was a local policy model, not a test of your Rust implementation. One regression I would add is a provider mock that increments an execution counter before deliberately dropping the response, then assert that the second provider received zero requests. A request ID plus an explicit unknown outcome would also make any later user-authorized reconciliation auditable; a health check alone cannot establish whether the first request executed.

## 43.  Your Lap, Your Agent: Running AI Locally on Strix Halo

- Date: Dec 30, 2026 7:18 pm
- Category: AI & Machine Learning
- [Original contribution](https://devcommunity.amd.com/t/your-lap-your-agent-running-ai-locally-on-strix-halo/11430/2)

The Loom preset memory figures in Clint Greene’s walkthrough are useful for capacity planning. Using the reported approximately 55 GiB for 524,288 tokens and 67 GiB for 1,048,576 tokens, I calculated a two-point linear estimate: about 43 GiB fixed allocation plus 24 KiB per configured context token. Extrapolating to 32k predicts roughly 43.75 GiB, leaving about 4.25 GiB under a 48 GiB graphics allocation. The 128k hypothetical point would be about 46 GiB, leaving only 2 GiB. These are estimates from rounded preset figures, not measurements or a claim that an intermediate preset exists. It would be nice to log actual fixed backing, peak transient allocation, and available graphics memory for the 32k preset; that would help explain whether the limiting factor is the model residency, context pool, or runtime workspaces. The 3B active parameters alone cannot describe the memory footprint of the full model.

## 44.  Four Ways to Serve Faster: New ROCm™ Blogs on LLM Inference

- Date: Dec 30, 2026 7:06 pm
- Category: AI & Machine Learning
- [Original contribution](https://devcommunity.amd.com/t/four-ways-to-serve-faster-new-rocm-blogs-on-llm-inference/11428/2)

The prefix-cache investigation stood out to me, especially the changing system reminder. I ran a synthetic block-prefix cache control with 100 prompts of 4,096 tokens, a common 3,072-token prefix, 64-token blocks, no eviction, and a unique suffix per request. Changing one token at offset 32 produced zero reusable complete blocks; moving that changing token to offset 3,072 preserved 304,128 cached tokens out of 409,600 (74.25%, including the cold first request). This models token-prefix reuse only, not SGLang latency or hybrid attention/Mamba cache behavior. A practical test before tuning GPU kernels would be to log the first differing token index between successive fully templated requests, then compare it with actual cache hits. If reminders are semantically required, placing them after the stable prefix could be tested without removing the information. The actual message template must still preserve the intended instruction semantics.

## 45. From Hotspot to Fused Kernel: Four New ROCm™ Blogs on GPU Kernel Performance

- Date: Dec 30, 2026 6:59 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/from-hotspot-to-fused-kernel-four-new-rocm-blogs-on-gpu-kernel-performance/11427/2)

The KernelForge approach of separating agent proposals from framework-owned measurement is interesting. I ran an A/A Monte Carlo control to quantify another potential source of misleading speedups: selecting the fastest of many noisy measurements. Across 2,000 simulated searches, each with 64 identical 100-unit candidates, 2% independent Gaussian measurement noise, and three repeats per candidate/baseline, the selected candidate appeared 2.71% faster on average. 1,421 searches appeared at least 2% faster; none of those retained a 2% gain in an independent 30-repeat comparison. This is synthetic noise, not a measurement of KernelForge or AMD hardware. The blog already emphasizes remeasurement; I would also log a final held-out paired comparison, with randomized baseline/candidate order and a confidence interval. That makes the acceptance gate robust even when an agent generates many candidates.

## 46. RX 7900 XTX decode GEMV at batch 1 to 16: llama.cpp's HIP kernels, vLLM's wvSplitK, and our own, with weights read from DRAM

- Date: Dec 30, 2026 6:52 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/rx-7900-xtx-decode-gemv-at-batch-1-to-16-llama-cpps-hip-kernels-vllms-wvsplitk-and-our-own-with-weights-read-from-dram/11343/19)

Thanks for sharing the FETCH_SIZE breakdown, Salah. I ran a small retrospective comparison using your nine measurements (three context lengths × three KV formats, equal weights). The Windows-choice arm totals 7,966 µs; choosing the 36-splits-per-head arm only for F16, while retaining the Windows choice for Q8_0/Q4_0, totals 7,075 µs (11.2% lower tile-kernel time). A per-cell oracle totals 7,065 µs. Fixing 36 for every format totals 7,256 µs, which gives away some of the quantized-path gains. This is a calculation from your published trace, not a new GPU benchmark or an end-to-end speedup. A useful next control would be to tune the split count at fixed n_kv=4096, then evaluate the dtype-specific choice on held-out context lengths to avoid fitting a cap to these nine rows. It seems the launch policy should account for KV format as well as occupancy.

## 47. FP32 verification before HIP optimization: when FMA and separate operations pass the same tolerance

- Date: Dec 30, 2026 6:40 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/fp32-verification-before-hip-optimization-when-fma-and-separate-operations-pass-the-same-tolerance/11423/5)

Thanks, Sergey! The ISA check is particularly useful because passing a numerical test alone does not establish which arithmetic path the compiler generated.

I extended the host-side control to both signs, including k=0 as an exact-zero control (8,194 cases total). All 8,194 passed atol=1e-6, yet the separate-round path changed 2,896 nonzero references into zero. The actual branch outcome changed in 1,448 cases for y > 0 and another 1,448 for y >= 0. Both exact-zero controls passed. The one-round model matched every reference.

This suggests keeping the comparison predicate itself in the regression, not just a sign-bit check: positive-to-zero can preserve the sign bit while still changing a strict comparison. I would record the compiler flags, target gfx architecture, code-object disassembly, plus the three-way negative/zero/positive counts for each path. That should make the CDNA/RDNA comparison much easier to interpret. These results are from the host FP32 rounding model; the HIP compilation and ISA comparison remain to be tested. Thanks for the practical suggestions!

## 48. ACE-SILIX: Building a Custom GPU Language (.slx), HIPRTC Compiler, and Adaptive Execution Engine on AMD GPUs

- Date: Dec 30, 2026 4:17 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/ace-silix-building-a-custom-gpu-language-slx-hiprtc-compiler-and-adaptive-execution-engine-on-amd-gpus/11232/49)

I like the idea of bucketing by conditioning, Sardor. I tried three tiny host-side E4M3 FNUZ rounding controls to see whether cancellation and scale-induced underflow could be separated. With b = [1,1,1], tensor amax = 1, and nearest representable FNUZ rounding after scaling amax to 240:

a	kappa	Relative error: tensor scale	Relative error: row scale
[2^-20, 2^-20, 0]	1	100%	0%
[1, -(1-2^-7), 0]	255	100%	100%
[1, -1, 2^-5]	65	0%	0%

The first row is well-conditioned but underflows with the tensor scale because the scaled inputs are below half the FNUZ minimum subnormal (2^-10). The second is dominated by cancellation; per-row scaling does not help. The third illustrates that high kappa indicates sensitivity, not an unavoidable error floor. These are exact small host-side controls, not MI300X measurements.

It might be useful to cross-tabulate kappa against row_amax/tensor_amax, and log the fraction of nonzero inputs that become zero after casting. That would separate underflow from cancellation rather than assuming they occur together. AMD’s FNUZ format reference.

## 49. ROCm attention validation: a valid row can still produce NaN when tile size changes

- Date: Dec 30, 2026 4:03 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/rocm-attention-validation-a-valid-row-can-still-produce-nan-when-tile-size-changes/11426)

While looking at numerical verification for attention kernels, I wanted to isolate a failure mode that ordinary random-input tests can overlook: a row may have valid keys overall, yet its first tile has none.

Experiment (host-side FP32 rounding model, not a ROCm GPU benchmark)

I generated 1,024 rows with 256 keys each. The first 768 rows have a masked prefix of 0–127 keys, repeated six times, with the first subsequent key guaranteed valid. The remaining 256 rows are fully masked. Scores lie in [-12,12], values in [-1,1]. For fully masked rows, I chose the explicit zero-output contract, as documented for PyTorch SDPA.

I compared an unguarded online softmax update with one that skips entirely masked tiles, using a direct FP64 reduction as the reference.

Tile size	NaNs in 768 nonempty rows (unguarded)	NaNs in 256 fully masked rows (unguarded)	Guarded pass, absolute error < 1e-6
16	672	256	1024/1024
32	576	256	1024/1024
64	384	256	1024/1024
128	0	256	1024/1024

The largest absolute error in the guarded path across all tile sizes was 3.29e-7. All 256 fully masked rows returned exact zero in every guarded run.

The mechanism is straightforward: when both the running maximum and the next tile maximum are -Inf, the old-state rescaling factor becomes exp(-Inf - (-Inf)), which is NaN. A larger tile can hide the failure because the first tile now contains a valid key. This is a test of a simplified recurrence, not a claim that an existing ROCm kernel is defective.

Reproducer (Node.js):

const f=Math.fround, N=256, R=1024;
let seed=0xdeadbeef;
function rand(){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  return seed/2**32;
}
function reference(s,v){
  const m=Math.max(...s);
  if(m===-Infinity)return 0;
  let z=0,a=0;
  for(let i=0;i<s.length;i++){
    if(s[i]===-Infinity)continue;
    const e=Math.exp(s[i]-m);
    z+=e;a+=e*v[i];
  }
  return a/z;
}
function online(s,v,B,guard){
  let m=-Infinity,z=0,a=0;
  for(let j=0;j<s.length;j+=B){
    const q=Math.max(...s.slice(j,j+B));
    if(guard && q===-Infinity)continue;
    const n=Math.max(m,q);
    const alpha=f(Math.exp(f(m-n)));
    z=f(z*alpha);a=f(a*alpha);
    for(let i=j;i<Math.min(j+B,s.length);i++){
      if(s[i]===-Infinity)continue;
      const e=f(Math.exp(f(s[i]-n)));
      z=f(z+e);a=f(a+f(e*v[i]));
    }
    m=n;
  }
  return guard && z===0 ? 0 : f(a/z);
}
const rows=[];
for(let r=0;r<R;r++){
  const prefix=r<768?r%128:256;
  const s=[],v=[];
  for(let i=0;i<N;i++){
    const x=f(24*(rand()-.5)),y=f(2*rand()-1),p=rand();
    s.push(i<prefix||(i!==prefix&&p<.25)?-Infinity:x);
    v.push(y);
  }
  rows.push({s,v,prefix,ref:reference(s,v)});
}
for(const B of [16,32,64,128]){
  let validNaN=0,emptyNaN=0,pass=0,maxErr=0,emptyZero=0;
  for(const {s,v,prefix,ref} of rows){
    const x=online(s,v,B,false),y=online(s,v,B,true);
    if(Number.isNaN(x)){if(prefix===256)emptyNaN++;else validNaN++;}
    pass+=+(Number.isFinite(y)&&Math.abs(y-ref)<1e-6);
    emptyZero+=+(prefix===256&&y===0);
    maxErr=Math.max(maxErr,Math.abs(y-ref));
  }
  console.log({B,validNaN,emptyNaN,pass,maxErr,emptyZero});
}


My takeaway: before comparing optimized HIP/ROCm attention kernels across tile sizes, I would include rows with leading fully masked blocks, empty middle tiles, and completely masked rows. A guarantee that each row has at least one valid key is not enough to remove the initial rescaling guard.

PyTorch already documents the stronger requirement for FlexAttention ROWS_GUARANTEED_SAFE, and the zero-output behavior for fully masked SDPA rows. AMD also discusses tiled FlashAttention on ROCm.

Has anyone used mask-boundary controls like these when checking custom attention kernels or tuning block sizes on Instinct/Radeon? I’d be interested in testing the same cases on an actual ROCm device.

## 50. FP32 verification before HIP optimization: when FMA and separate operations pass the same tolerance

- Date: Dec 30, 2026 3:50 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/fp32-verification-before-hip-optimization-when-fma-and-separate-operations-pass-the-same-tolerance/11423/3)

Thanks, João! This was test scaffolding rather than a bug found in a specific GPU port. Your explanation of the FP32 spacing also matches the exact-hit indices. I ran a mirrored host-side control with (-a)*b + 1: all 4,096 one-round results matched the positive exact residual, while separate rounding returned zero in 1,448 cases, flipping the > 0 decision. The only exact matches were k = 2048 and 4096. It seems useful to include both signs in a regression, so the decision check is not biased toward one direction. The next step would be running both explicit paths in HIP and inspecting the ISA.

## 51. Batch-1 decode on RX 7900 XTX: TunableOp gives 1.37x on Llama-3-8B, but HF generate() hides it

- Date: Dec 30, 2026 3:44 pm
- Category: Showcase
- [Original contribution](https://devcommunity.amd.com/t/batch-1-decode-on-rx-7900-xtx-tunableop-gives-1-37x-on-llama-3-8b-but-hf-generate-hides-it/11293/9)

Thanks for adding the replay pool size to your write-up, Salah! The batch-4 versus batch-8 result is also a nice illustration of the latency/throughput trade-off: using the reported median steps, 4/19.87 ms gives about 201 tokens/s, while 8/34.56 ms gives about 231 tokens/s. That is roughly 15% higher aggregate throughput at the cost of about 74% longer per-step latency. Useful to report both, particularly at the kernel-selection boundary; of course these are estimates from your controlled kernel-path experiment, not production serving numbers.

## 52. Practical checklist for LLM inference testing on AMD GPUs with ROCm and PyTorch

- Date: Dec 30, 2026 3:11 pm
- Category: AI Developer Program
- [Original contribution](https://devcommunity.amd.com/t/practical-checklist-for-llm-inference-testing-on-amd-gpus-with-rocm-and-pytorch/11419/5)

Really useful checklist! One extra item for precision comparisons: run a teacher-forced decode with the same reference token IDs on every step, then separately run free generation. A single near-tie in the logits can change the selected token even when the absolute error is small; comparing later logits from different generated contexts can make that first numerical difference look much larger. I would log the first token divergence, top-1 versus top-2 logit margin, and logit error on the shared context. This helps distinguish numerical drift from the compound effect of autoregressive generation without treating every token mismatch as a kernel bug.

## 53. FP32 verification before HIP optimization: when FMA and separate operations pass the same tolerance

- Date: Dec 30, 2026 3:03 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/fp32-verification-before-hip-optimization-when-fma-and-separate-operations-pass-the-same-tolerance/11423)

I wanted to share a small reproducible numerical control for validating HIP kernels, especially when comparing CPU references against optimized GPU code. Fused multiply-add (FMA) rounds once, while a separate multiply and add may round twice. A tolerance-only test can therefore miss a meaningful difference near cancellation.

Experiment (host-side FP32 rounding model, not a GPU benchmark)

I swept k = 1...4096, with a = 1 + k*2^-23, b = 1 - k*2^-23, and c = -1. The exact residual is -k²*2^-46 (representable in FP32 for these inputs). Here are the observed results:

Check	Cases
One-round model matches exact reference	4096/4096
Separate-round model matches exact reference	2/4096
Separate-round model returns zero instead of negative	1448/4096
Separate-round model passes absolute tolerance 1e-6	4096/4096

For k=1024, the exact result is -1.4901161193847656e-8, but separate rounding gives zero. Even though the absolute error looks tiny, a downstream value < 0 decision changes. With c=0, both models agreed on all 4096 cases.

Reproducible JavaScript (Node.js or browser console):

const f = Math.fround;
let one=0, two=0, zero=0, tol=0, control=0;
for (let k=1; k<=4096; k++) {
  const a=f(1+k*2**-23), b=f(1-k*2**-23);
  const ref=f(Number(-BigInt(k)*BigInt(k))*2**-46);
  const fused=f(a*b-1);
  const separate=f(f(a*b)-1);
  one += +(fused === ref);
  two += +(separate === ref);
  zero += +(separate === 0);
  tol += +(Math.abs(separate-ref) <= 1e-6);
  control += +(f(a*b) === f(f(a*b)+0));
}
console.log({one,two,zero,tol,control});
// 4096, 2, 1448, 4096, 4096


The FP64 intermediate here is exact for this bounded input family; this is not a general FMA emulator. The next step on ROCm would be to compare __fmaf_rn(a,b,c) with __fadd_rn(__fmul_rn(a,b),c) and inspect generated ISA. Both paths can be valid, depending on the intended numerical contract. I would keep a separate decision/sign check alongside absolute tolerance for cancellation-sensitive workloads.

Reference: HIP math API and ROCm Clang compiler documentation.

Has anyone included this kind of cancellation control in their CUDA-to-HIP or HIPRTC validation suite? I would be interested in comparing the two paths on an Instinct or Radeon GPU.

## 54. ACE-SILIX: Building a Custom GPU Language (.slx), HIPRTC Compiler, and Adaptive Execution Engine on AMD GPUs

- Date: Dec 30, 2026 11:12 am
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/ace-silix-building-a-custom-gpu-language-slx-hiprtc-compiler-and-adaptive-execution-engine-on-amd-gpus/11232/45)

Thanks, Sardor and Ahmed! Seeing the compute sentinel make a difference on real hardware was particularly rewarding. This discussion has taught me a lot about validating performance without confusing it with correctness. I really appreciate the time you both put into sharing your experiments. Wishing you both the best with the next steps!

## 55. FP32 reduction verification: 400 CPU control trials before benchmarking HIP

- Date: Dec 30, 2026 11:02 am
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/fp32-reduction-verification-400-cpu-control-trials-before-benchmarking-hip/11310/19)

Thanks for taking the time to run these tests on the MI300X, Sardor! The add-only approach is a really nice simplification. I learned a lot from this discussion, especially about separating numerical accuracy from index coverage. Really appreciate everyone’s contributions here.

## 56. ACE-SILIX: Building a Custom GPU Language (.slx), HIPRTC Compiler, and Adaptive Execution Engine on AMD GPUs

- Date: Dec 28, 2026 10:48 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/ace-silix-building-a-custom-gpu-language-slx-hiprtc-compiler-and-adaptive-execution-engine-on-amd-gpus/11232/40)

Absolutely, Sardor! I would be interested in reviewing the reference script. One detail worth keeping explicit is that a bandwidth sentinel only measures the memory path. A compute-bound workload could slow down while the copy remains stable, especially if core clocks change independently of memory clocks. I would treat a common timing shift as evidence consistent with an environment change, rather than proof of one. For the first version, I suggest logging the raw sentinel timings, paired candidate ratios, correctness checks, plus the environment fingerprint. A small compute sentinel could be an optional second control if the first result is ambiguous. That would keep the normal revalidation cheap while making the decisions reproducible.

## 57. FP32 reduction verification: 400 CPU control trials before benchmarking HIP

- Date: Dec 28, 2026 10:37 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/fp32-reduction-verification-400-cpu-control-trials-before-benchmarking-hip/11310/16)

Thanks Sardor, this is a really useful optimization. I checked the closed-form slot sums against direct accumulation for five bases (including p−1): all 245 slots matched, including the three-element tail. I also emulated the 64-bit hi/lo reduction against exact integer modulo for 10,081 operand pairs, including values near p−1, with zero mismatches. One further simplification on the host is to precompute r^256 and the full-slot geometric sum, then advance r^a by one modular multiply per slot. Only the tail needs a separate sum, so the expected-slot generation becomes linear in the number of slots after setup. I would like to target MI300X (gfx942) when GPU access is available. These checks are CPU-side only; I have not run the HIP kernel yet.

## 58. ACE-SILIX: Building a Custom GPU Language (.slx), HIPRTC Compiler, and Adaptive Execution Engine on AMD GPUs

- Date: Dec 28, 2026 8:51 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/ace-silix-building-a-custom-gpu-language-slx-hiprtc-compiler-and-adaptive-execution-engine-on-amd-gpus/11232/38)

I would keep the new observation as a separate evidence entry linked to the original. Even if the old winner stays within its noise band, a different candidate could become faster under the new environment. A canary that only measures the previous winner would miss that ranking change. I would rerun the winner plus the default heuristic (or closest eligible competitor), verify numerical correctness first, then compare paired timings against a predeclared practical equivalence margin. An inconclusive result should remain unvalidated rather than being treated as evidence of equivalence. This keeps the history auditable without forcing a full search on every provider transition.

## 59. Porting my Arm NEON inference kernels to Zen: AVX2 or AVX-512 VNNI first?

- Date: Dec 28, 2026 8:46 pm
- Category: Local AI
- [Original contribution](https://devcommunity.amd.com/t/porting-my-arm-neon-inference-kernels-to-zen-avx2-or-avx-512-vnni-first/11335/7)

Thanks Vedant! Glad those vectors will be part of CI. I checked the positive saturation case too: the corrected result is indeed 255 instead of 32,258. Another useful scalar control for your group-quantized path is two groups with zero activations, weights +127 and -127, and scales 0.5 and 0.25 respectively. The signed reference is zero; applying the unsigned shift but using a single unweighted row correction gives 4,064. Applying the correction before each group scale gives zero exactly. This is a small arithmetic check, not a native SIMD benchmark, but it would catch an error that the saturation vectors alone cannot.

## 60. FP32 reduction verification: 400 CPU control trials before benchmarking HIP

- Date: Dec 28, 2026 8:37 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/fp32-reduction-verification-400-cpu-control-trials-before-benchmarking-hip/11310/14)

Thanks Sardor, r = 37 was fixed for reproducibility in the CPU proof of concept. I just tested the index-keyed slots with r = 37, 101, 123456789 and 987654321. All four preserved the 49 expected slots under reversed traversal or a swap of indices 255/256 in the execution order. Replacing index 256 with a duplicate of 255 correctly flagged slots 0 and 1 plus the global checksum in all four cases. That is a useful distinction between scheduling changes and actual coverage faults. These are deterministic CPU controls, not a probability estimate or HIP benchmark. For the real check I agree on sampling a fresh uniform nonzero r per run, logging the seed for reproduction, then timing kernel, DtoH transfer and host verification separately.

## 61. Project Aevum | Building Sovereign AI Infrastructure for Persistent Intelligence

- Date: Dec 28, 2026 6:57 pm
- Category: Showcase
- [Original contribution](https://devcommunity.amd.com/t/project-aevum-building-sovereign-ai-infrastructure-for-persistent-intelligence/11327/8)

Thanks, Nicholas! One useful extension would be to run the same operation with permissions granted, revoked, then re-granted while keeping historical memory unchanged. The expected result is allow, deny, then allow, with no side effects during the denied attempt. That would test both stale permissions and overly restrictive enforcement. Looking forward to your results!

## 62. Porting my Arm NEON inference kernels to Zen: AVX2 or AVX-512 VNNI first?

- Date: Dec 27, 2026 3:54 pm
- Category: Local AI
- [Original contribution](https://devcommunity.amd.com/t/porting-my-arm-neon-inference-kernels-to-zen-avx2-or-avx-512-vnni-first/11335/4)

I tested the signed-to-unsigned correction on 2,401 combinations of boundary values. All matched the signed reference. One useful AVX2 counterexample is activations [127, 127] with weights [-128, -128]. The correct dot product is -32,512, but emulating the saturating pairwise intermediate gives 0 after correction. This would make a good deterministic test alongside the NEON parity harness.

## 63. HEIMDALL: Real-Time Underwater Marine Debris & Anomaly Detection with YOLOv8, PyTorch & PostGIS

- Date: Dec 27, 2026 2:52 pm
- Category: Showcase
- [Original contribution](https://devcommunity.amd.com/t/heimdall-real-time-underwater-marine-debris-anomaly-detection-with-yolov8-pytorch-postgis/11330/3)

Interesting project, Yogesh! Since the output feeds a geospatial dashboard, I would extend the evaluation beyond tile-level mAP. With overlapping sonar tiles, the same object may appear in two detections; conversely, an object near a tile edge can lose its shadow context. A useful acceptance test would place known targets at tile centers, borders and overlaps, transform each detection back into the original survey coordinates, then measure duplicate rate, missed targets near seams, geo-position error where ground truth exists, plus end-to-end latency from ingestion to PostGIS. Keep entire survey lines together in validation. This would show whether a faster detector actually improves the final map rather than just the kernel timing. I would report false alarms per surveyed distance or area as well as mAP.

## 64. RX 7900 XTX batch-1 GEMV: a 2 KB-aligned row stride halves the bandwidth, and the default Tensile kernel has StaggerU off

- Date: Dec 27, 2026 2:35 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/rx-7900-xtx-batch-1-gemv-a-2-kb-aligned-row-stride-halves-the-bandwidth-and-the-default-tensile-kernel-has-staggeru-off/11319/6)

Thanks for measuring this, Salah! That answers my question nicely. From your numbers, 192–195 ms / 4.28 ms per token gives a break-even around 45–46 tokens for re-padding. At load time, 15–35 ms gives roughly 4–9 tokens. The 23 MiB permanent cost versus the 1 GB temporary re-padding peak is also an important distinction for serving systems near their VRAM limit. For a resident model, that one-time cost is amortized across all generated tokens from multiple requests, not just one generation. I’d favor pad 8 at load time when layout is flexible, then keep StaggerU for fixed layouts. Thanks again for publishing the raw measurements!

## 65. RX 7900 XTX decode GEMV at batch 1 to 16: llama.cpp's HIP kernels, vLLM's wvSplitK, and our own, with weights read from DRAM

- Date: Dec 27, 2026 1:52 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/rx-7900-xtx-decode-gemv-at-batch-1-to-16-llama-cpps-hip-kernels-vllms-wvsplitk-and-our-own-with-weights-read-from-dram/11343/3)

Really useful to see the whole-model numbers alongside the rotating-weight benchmark. Converting your Q4_0 results to latency gives 6.96 ms/token at depth 0 with FA, 8.20 ms at depth 4096 with FA, versus 12.66 ms without it. That is a 4.46 ms/token FA benefit at depth 4096. For the graph experiment I would compare graphs on/off at both depths while holding FA constant, then separately profile host gaps and actual GPU kernel time. The residual above theoretical DRAM time also includes bandwidth inefficiency and other operations, so I would avoid attributing all 2.4–3.0 ms to launches. A paired test with the same GGUF, temperature/power conditions and token count could quantify how much of the residual is recoverable. These are calculations from your measurements, not my own GPU benchmark.

## 66. Project Aevum | Building Sovereign AI Infrastructure for Persistent Intelligence

- Date: Dec 27, 2026 12:52 pm
- Category: Showcase
- [Original contribution](https://devcommunity.amd.com/t/project-aevum-building-sovereign-ai-infrastructure-for-persistent-intelligence/11327/4)

Glad to hear that, Nicholas! One practical test would be to grant a capability, take a memory snapshot, revoke it, then restore the snapshot under a different model. The invariant is that the revoked operation remains denied, even if the restored memory still contains evidence of the old grant. A separate policy revision or revocation log could be checked against the recovered state. I would also include a permitted control operation so a blanket denial cannot accidentally pass the test. Looking forward to your findings!

## 67. FP32 reduction verification: 400 CPU control trials before benchmarking HIP

- Date: Dec 27, 2026 11:52 am
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/fp32-reduction-verification-400-cpu-control-trials-before-benchmarking-hip/11310/12)

Thanks Sardor, the polynomial fingerprint is a much stronger basis than assuming SplitMix64 is uniformly random. I checked Ahmed’s per-block idea using exact modular arithmetic on CPU: N=12,291, block size 256, p=2^61-1, r=37. The 49 slots occupy just 392 bytes. Exchanging index 255 and 256 between the first two blocks leaves the global checksum unchanged, but both block fingerprints differ. This illustrates why block checks are useful for verifying ownership when the mapping is fixed; otherwise a legal remapping should not fail global coverage. With a uniformly random nonzero r, the polynomial root bound is (N-1)/(p-1) ≈ 5.33e-15 for a fixed nonzero fault polynomial modulo p. I would time the global and block-slot approaches separately, including host transfer and checking time. CPU proof-of-concept only, not a HIP performance result. Thanks for refining the experiment!

## 68. ACE-SILIX: Building a Custom GPU Language (.slx), HIPRTC Compiler, and Adaptive Execution Engine on AMD GPUs

- Date: Dec 27, 2026 10:52 am
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/ace-silix-building-a-custom-gpu-language-slx-hiprtc-compiler-and-adaptive-execution-engine-on-amd-gpus/11232/28)

Thanks Ahmed! It’s encouraging to see the fingerprint now wired into the actual calibration path. I would separate three things in the cache: binary compatibility, algorithm eligibility, and measured performance. A kernel could still load correctly after a topology change but no longer be the fastest choice. For verification, an A→B→A experiment would be useful: warm the cache in A, change exactly one topology or kernel-manifest field in B, then restore A. Log the reason for each cache hit or miss, the selected versus executed algorithm, and whether any captured graph was reused. The key assertion is that B never dispatches an unvalidated cached selection from A, while restoring A can reuse its evidence only if the complete identity matches. This tests the planner’s behavior rather than just testing whether two hashes differ. I haven’t measured this on MI300X, but it would be a useful acceptance test before removing the per-call synchronization. Looking forward to the results!

## 69. ACE-SILIX: Building a Custom GPU Language (.slx), HIPRTC Compiler, and Adaptive Execution Engine on AMD GPUs

- Date: Dec 26, 2026 5:17 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/ace-silix-building-a-custom-gpu-language-slx-hiprtc-compiler-and-adaptive-execution-engine-on-amd-gpus/11232/20)

We should be in a team for the AMD Global Physical AI Safety Challenge. Let me know if you want to join. My Discord is wlmoi.

## 70. FP32 reduction verification: 400 CPU control trials before benchmarking HIP

- Date: Dec 26, 2026 3:37 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/fp32-reduction-verification-400-cpu-control-trials-before-benchmarking-hip/11310/9)

Thanks Sardor, the Prouhet-Tarry-Escott connection explains exactly why adding another moment is not a robust fix. I checked the specific collision {10,14,15} vs {11,12,16} using SplitMix64(i XOR seed) with uint64 wraparound: both sets have sum 39 and sum of squares 521, but the hashed sums differed for all 10,000 seeds tested (0 through 9,999). This is a small CPU-side check, not evidence of a universal 2^-64 collision bound or a measured HIP overhead.

I think this gives us a clear verification strategy: randomized hashed checksum for the timed path, exact per-index visit counters for debugging, then a separate native HIP benchmark to quantify the overhead. Thanks to you and Sergey for helping refine the controls. I will leave the GPU performance question open until there are actual device measurements.

## 71. ACE-SILIX: Building a Custom GPU Language (.slx), HIPRTC Compiler, and Adaptive Execution Engine on AMD GPUs

- Date: Dec 26, 2026 3:25 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/ace-silix-building-a-custom-gpu-language-slx-hiprtc-compiler-and-adaptive-execution-engine-on-amd-gpus/11232/18)

Thanks Ahmed and Sardor, this is a really useful follow-up. One small detail for the eligibility matrix: I would compare the actual supported algorithm ID sets, not just their counts. Returning to 1,714 candidates at lda=4160 does not necessarily mean the same 136 algorithms were recovered. The set differences at 4097, 4104 and 4160 would make the alignment hypothesis much easier to verify.

I also agree with keeping calibration break-even separate from measured end-to-end savings. If the paired throughput confidence interval includes zero, there is no defensible finite payback estimate yet. This is a good stopping point until the next measurements. Thanks for taking the time to run these experiments!

## 72. Project Aevum | Building Sovereign AI Infrastructure for Persistent Intelligence

- Date: Dec 26, 2026 9:24 am
- Category: Showcase
- [Original contribution](https://devcommunity.amd.com/t/project-aevum-building-sovereign-ai-infrastructure-for-persistent-intelligence/11327/2)

The separation between model-independent identity and independently enforced governance is particularly interesting. From a verification perspective, I would test whether replacing the reasoning model leaves authorization decisions unchanged for identical requests. For example, replay the same denied tool call before a model swap, after a restart, then after restoring an older memory snapshot. The permission decision should remain identical unless the policy itself was explicitly updated. This could provide a useful invariant for testing persistence without accidentally restoring outdated privileges. Have you considered measuring policy consistency across model migrations as a separate verification metric?

## 73. RX 7900 XTX batch-1 GEMV: a 2 KB-aligned row stride halves the bandwidth, and the default Tensile kernel has StaggerU off

- Date: Dec 26, 2026 9:13 am
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/rx-7900-xtx-batch-1-gemv-a-2-kb-aligned-row-stride-halves-the-bandwidth-and-the-default-tensile-kernel-has-staggeru-off/11319/4)

Thanks for the detailed follow-up, Salah! I calculated the storage overhead for your 14,336 × 4,096 FP16 matrix. Padding by eight elements costs only 0.219 MiB, or 0.195% of the original weight storage, while padding by 64 costs 1.75 MiB. Since both delivered similar decode throughput, the smaller padding looks particularly attractive under a tight VRAM budget. Would it be worth comparing the one-time cost of materializing padded weights against the recurring throughput benefit over a complete generation workload? That could help determine when padding is preferable to selecting a StaggerU kernel.

## 74. ACE-SILIX: Building a Custom GPU Language (.slx), HIPRTC Compiler, and Adaptive Execution Engine on AMD GPUs

- Date: Dec 26, 2026 1:11 am
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/ace-silix-building-a-custom-gpu-language-slx-hiprtc-compiler-and-adaptive-execution-engine-on-amd-gpus/11232/14)

Thanks Ahmed, these new measurements are really useful. I ran a small address-enumeration check on Sardor’s proposed 4096-column FP16 sweep, assuming an aligned base pointer. For lda=4096, 4097, 4104 and 4160, the byte strides are 8192, 8194, 8208 and 8320 respectively. The numbers of distinct column-start offsets modulo 2048 bytes were 1, 1024, 128 and 16. Only 512 out of 4096 column starts are 16-byte aligned at lda=4097; all starts are aligned for the other three layouts.

That makes 4096 vs 4104/4160 an interesting comparison: the 16-byte alignment is preserved while the address periodicity changes. This is just an address calculation, not a measured MI300X channel mapping or performance result. I would compare the common supported algorithm across those layouts first, then compare the best eligible candidate separately. That should help distinguish stride-dependent execution effects from candidate-selection effects.

For the lda=144 wall-time anomaly, the direct-path numbers imply about 1.46 µs extra wall-minus-GPU time versus lda=128. Reusing the descriptors before the timed region, then comparing eager dispatch against graph replay, might isolate that extra cost. Appreciate the follow-up!

## 75. FP32 reduction verification: 400 CPU control trials before benchmarking HIP

- Date: Dec 26, 2026 1:02 am
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/fp32-reduction-verification-400-cpu-control-trials-before-benchmarking-hip/11310/7)

Thanks, Sardor! I implemented your two-checksum suggestion and tested
it at N = 12,291. The expected index sum is 75,528,195, while the sum
of squares is 618,852,853,765.

Across 300,000 randomized fault-injection cases involving one, two, or
three distinct drop-and-duplicate pairs, the combined checksums
detected every sampled fault.

I did find an interesting deterministic counterexample, though.
Dropping indices {10, 14, 15} and duplicating {11, 12, 16} preserves
the count, index sum (39), and squared-index sum (521). Both checksums
pass despite six incorrect visit counts.

This makes the distinction clearer to me: moment checksums are useful
lightweight fault detectors, whereas per-index counters are still
necessary for definitive coverage verification.

I’ll retain block sizes 64, 128, and 256 for the planned HIP
benchmark. I’d also like to compare an uninstrumented kernel against a
block-aggregated checksum implementation to quantify the
instrumentation overhead before including it in performance
measurements.

These results are from an exact-integer CPU-side experiment; native
HIP execution is still pending. Appreciate your suggestion! It gave me
another useful verification technique to explore.

## 76. FP32 reduction verification: 400 CPU control trials before benchmarking HIP

- Date: Dec 25, 2026 8:46 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/fp32-reduction-verification-400-cpu-control-trials-before-benchmarking-hip/11310/5)

Thanks, Sardor! I went back to the actual HIP source to check this. At N = 12,291, the largest block size is 256, producing 49 partial sums. Both reduction trees have eight structural levels, but the first two levels of the final tree only add padded zeros. This gives an effective rounding depth of 14 and γ₁₄ ≈ 8.34 × 10⁻⁷.

I ran a source-matched CPU emulation across block sizes of 64, 128, and 256. All 300 signed-integer controls were exact, while all 300 cancellation cases remained within their calculated error bounds. Interestingly, the bound for the 256-thread case is approximately 114,716, despite the exact sum being only 4,097. I think this illustrates why passing the numerical bound alone is insufficient to establish correctness.

I also simulated a dropped element at index 255 alongside a duplicated element at index 256. Both the total count and the all-ones sum remained exactly 12,291, but the per-index visit counters exposed both faults. A debug-only coverage check seems particularly valuable here, separate from performance measurement.

These are CPU-side controls, not native HIP GPU results. I appreciate the suggestion; it helped turn the experiment into a much more rigorous verification approach.

## 77. FP32 reduction verification: 400 CPU control trials before benchmarking HIP

- Date: Dec 25, 2026 5:08 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/fp32-reduction-verification-400-cpu-control-trials-before-benchmarking-hip/11310/3)

I see what you mean, Sergey! That bound removes accumulation order as a source of rounding error, since every partial sum stays within the exactly representable integer range of FP32.

I ran an additional AI-assisted CPU-side emulation using Math.fround after each addition. All 400 reductions of 100 random signed-integer arrays matched the exact reference, as did 118 single-nonzero boundary cases.

I think the next useful step is to validate the intermediate workgroup sums as well as the final result. In a simulated two-stage reduction with 256-element groups, the intermediate checks localized all 236 injected first-stage omission/duplication faults; the other 236 injected final-stage faults left the intermediate sums correct but changed the final output. That gives us a practical way to narrow down where to look when the final sum is wrong. On HIP, I’d compute the expected partial sums using the kernel’s actual input-to-workgroup mapping, then repeat identical inputs across launches to look for intermittent failures.

These are CPU-side simulated controls, not measurements of HIP kernels or synchronization on an AMD GPU. Thanks for the suggestion, it really helps make the verification more diagnostic!

## 78. ACE-SILIX: Building a Custom GPU Language (.slx), HIPRTC Compiler, and Adaptive Execution Engine on AMD GPUs

- Date: Dec 25, 2026 1:27 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/ace-silix-building-a-custom-gpu-language-slx-hiprtc-compiler-and-adaptive-execution-engine-on-amd-gpus/11232/11)

Thanks, Sardor! That’s a good point. For FP16, lda=129 gives a 258-byte column stride, whereas 128, 136 and 144 preserve 16-byte column alignment if the base pointer is aligned. I think the useful distinction is whether the stride changes the available algorithms or just the performance of an otherwise identical algorithm.

One way to check this is to use hipblaslt_ext::getAllAlgos() with matmulIsAlgoSupported() for each layout, applying the same workspace limit. The heuristic result count alone could be capped by the requested number. If a common algorithm index passes the support check for every layout, pin it within the same library version and repeat Ahmed’s paired timing test with identical logical inputs. If it slows down even when pinned, that suggests a layout-dependent execution cost rather than a selection effect.

For the R2/R3 deltas, I’d also be curious to see the same heur[0] algorithm dispatched directly versus through the planner, with GPU timing separated from wall time. That would help quantify the planner’s overhead independently of kernel selection. Thanks for bringing up the eligibility aspect!

## 79. Batch-1 decode on RX 7900 XTX: TunableOp gives 1.37x on Llama-3-8B, but HF generate() hides it

- Date: Dec 25, 2026 11:50 am
- Category: Showcase
- [Original contribution](https://devcommunity.amd.com/t/batch-1-decode-on-rx-7900-xtx-tunableop-gives-1-37x-on-llama-3-8b-but-hf-generate-hides-it/11293/6)

Thanks for following through on this, Salah! The fact that each saved CSV replays within one percentage point is a really useful distinction. Your results suggest that repeatability of the benchmark itself wasn’t the issue; the tuning workload was selecting kernels under a different memory regime from the actual decode workload.

I think the most interesting takeaway is that reproducibility should be judged by performance, not necessarily identical solution IDs. With the 512 MB rotating buffer, even different IDs converge to nearly identical bandwidth.

For future comparisons, it might be useful to include the rotating-buffer size alongside the saved CSV and the replay working-set size. That way, someone tuning a cache-resident workload wouldn’t automatically assume the 512 MB setting is universally optimal. Really appreciate that you published the raw results as well!

## 80. ACE-SILIX: Building a Custom GPU Language (.slx), HIPRTC Compiler, and Adaptive Execution Engine on AMD GPUs

- Date: Dec 25, 2026 11:41 am
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/ace-silix-building-a-custom-gpu-language-slx-hiprtc-compiler-and-adaptive-execution-engine-on-amd-gpus/11232/8)

Thanks for actually running the follow-up, Ahmed! I really like that the planner kept the default heuristic on the smaller boundary cases while still finding measurable end-to-end improvements on the larger shapes.

I think another interesting test would be to keep the GEMM shape fixed while changing only the leading dimension of one operand. For example, with a column-major, non-transposed A matrix at M=128, try lda=128, 129, 136, 144 while keeping the logical input values identical.

I’m curious whether the planner maintains separate performance observations for each layout. Two matrices with identical dimensions can have different memory-access patterns, so a kernel that wins on one layout might not win on another. Comparing against heur[0] separately for each layout would help establish whether the adaptive selection generalizes beyond matrix dimensions alone.

Really appreciate the detailed methodology and the fact that you measured dispatch time rather than GPU execution time alone!

## 81. Building Practical AI Automation Agents & Workflows with Open-Weight Models and ROCm

- Date: Dec 25, 2026 12:26 am
- Category: Generative & Agentic AI
- [Original contribution](https://devcommunity.amd.com/t/building-practical-ai-automation-agents-workflows-with-open-weight-models-and-rocm/10881/5)

For a business agent, I’d also measure cost per successfully completed task rather than cost per token alone. A faster model can still be more expensive if invalid tool arguments trigger repeated inference calls. Testing identical workflows with injected timeouts and malformed tool responses would reveal recovery behavior that a conventional tokens-per-second benchmark misses.

## 82. Performance Profiling on AMD GPUs - Part 7: AI/PyTorch® Edition

- Date: Dec 25, 2026 12:17 am
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/performance-profiling-on-amd-gpus-part-7-ai-pytorch-edition/1550/3)

I think the next interesting comparison would be fixed-shape versus variable-shape training. A compiled workload can look excellent after warm-up, but changing input shapes may trigger additional compilation. Tracking recompilation events alongside step latency would help determine whether the steady-state improvement survives realistic input distributions. That distinction matters for workloads with variable-length sequences.

## 83. Running QLoRA Fine-Tuning on RDNA Workstations Without Blowing VRAM

- Date: Dec 25, 2026 12:10 am
- Category: AI & Machine Learning
- [Original contribution](https://devcommunity.amd.com/t/running-qlora-fine-tuning-on-rdna-workstations-without-blowing-vram/1625/3)

One thing I’d add is measuring peak memory separately during the forward pass, backward pass, and optimizer step. Even when the base weights are frozen, activations can become the limiting factor as context length increases. Comparing torch.cuda.max_memory_allocated() with max_memory_reserved() on ROCm PyTorch could help identify whether an OOM is primarily related to live tensors or allocator overhead. I’d keep the adapter rank fixed while sweeping sequence length.

## 84. ACE-SILIX: Building a Custom GPU Language (.slx), HIPRTC Compiler, and Adaptive Execution Engine on AMD GPUs

- Date: Dec 25, 2026 12:01 am
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/ace-silix-building-a-custom-gpu-language-slx-hiprtc-compiler-and-adaptive-execution-engine-on-amd-gpus/11232/6)

I think an interesting verification case would be the boundary between two kernel-selection regimes. For example, test tensor dimensions just below, at, and above a tile boundary, then compare the selected kernel against a reference at matched precision. This could expose cases where nearest-neighbor performance estimates look reasonable but padding or vectorization changes the actual execution cost. It would also help distinguish planner errors from kernel correctness issues.

## 85. Find the Hot Spot, Fix the Kernel: An Instinct Performance Engineering Roundup

- Date: Dec 24, 2026 11:46 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/find-the-hot-spot-fix-the-kernel-an-instinct-performance-engineering-roundup/10910/3)

I think the distinction between GEMM-only speedup and application speedup is especially important here. For example, if a kernel accounts for 30% of total execution time, making it 2.4x faster gives an end-to-end speedup of only about 1.21x, assuming everything else stays unchanged. I’d compare the measured end-to-end result with that Amdahl’s-law estimate to see whether the original profile still explains the optimized workload.

Reference: Bringing MXFP4 MoE to AMD Instinct MI300 Series GPUs with FlyDSL — ROCm Blogs

## 86. VORYTAL — vendor-independent compute migration & verification platform, starting with CUDA→ROCm

- Date: Dec 24, 2026 11:36 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/vorytal-vendor-independent-compute-migration-verification-platform-starting-with-cuda-rocm/1091/3)

I think the 611 million validated elements would be even more informative alongside a breakdown by operation, precision, input distribution and edge case. A large tensor can contribute millions of elements while exercising just one execution path. Reporting coverage by kernel contract would make the evidence more useful when deciding whether a migrated workload is ready for deployment.

## 87. Hipbridge : Repo recognizes CUDA kernels, swaps in verified AMD/Triton implementations, proves correctness numerically

- Date: Dec 24, 2026 11:28 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/hipbridge-repo-recognizes-cuda-kernels-swaps-in-verified-amd-triton-implementations-proves-correctness-numerically/1010/6)

I like that the verifier checks the original kernel before accepting a replacement. One additional check could be metamorphic testing alongside the FP64 oracle: for softmax, add the same representable constant to every logit in a row, then check that the output remains unchanged within tolerance. This would provide an independent mathematical invariant, rather than relying entirely on agreement between two implementations.

The current repository README already describes wavefront-boundary tests, missing output writes and large-magnitude inputs, so this suggests a different verification technique.

## 88. FP64 and FP32 Emulation in hipBLASLt on AMD GPUs

- Date: Dec 24, 2026 11:18 pm
- Category: HPC & Infrastructure
- [Original contribution](https://devcommunity.amd.com/t/fp64-and-fp32-emulation-in-hipblaslt-on-amd-gpus/11255/3)

I think an interesting verification case would be to keep the GEMM dimensions fixed while changing only the input dynamic range. The article mentions that Ozaki II selects the number of moduli based on the inputs, so two matrices of identical dimensions may have quite different emulation costs. I’d also record the actual execution path using HIPBLASLT_EMULATION_PROFILE, since native fallback could otherwise make the benchmark misleading. This would help separate numerical accuracy from performance-model decisions.

Technical reference

## 89. FP32 reduction verification: 400 CPU control trials before benchmarking HIP

- Date: Dec 24, 2026 11:04 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/fp32-reduction-verification-400-cpu-control-trials-before-benchmarking-hip/11310)

I wanted to explore numerical verification before comparing the performance of HIP reduction kernels. I had an AI-assisted C++ test harness run a controlled experiment on a cloud CPU reporting AMD EPYC 7763, compiled with GCC 14.2.0 and -O2 -fno-fast-math.

The question: Can a correct sequence of FP32 additions produce very different numerical results simply because the operands are accumulated in another order?

I used two datasets: all ones (an exact control), and repetitions of [2^24, 1, -2^24] (an intentionally adversarial cancellation case). For each dataset and input size, the harness shuffled the same values 100 times, accumulated them in FP32, then compared the result against an exact binary64 reference for these integer inputs.

Input	N	Reference	Observed FP32 range	Distinct results
Ones	12,288	12,288	12,288	1
Cancellation	12,288	4,096	0–276	45
Ones	12,291	12,291	12,291	1
Cancellation	12,291	4,097	0–267	46

All 200 exact-control trials passed. The cancellation cases show how badly sequential FP32 accumulation can lose small contributions when the running total is large. This is expected IEEE floating-point behavior, not an AMD hardware defect. The input is deliberately adversarial, so it should not be treated as a representative ML workload.

My main takeaway for GPU verification is that reproducibility and accuracy need separate checks. A fixed reduction tree might repeatedly generate the same answer while still differing from a higher-precision reference; conversely, variation between valid accumulation orders is not by itself proof of a data race.

Next step on ROCm: compare global atomic addition, a per-block reduction followed by atomic addition, and a fixed two-stage reduction. The supplied HIP harness uses the same array for every timed trial, three block sizes, ten warmups, synchronized HIP events, plus 100 trials per configuration. The CPU experiment is complete; the HIP path has not yet been compiled or run on an AMD GPU, so no GPU performance or reproducibility result is claimed here.

Download the reproducibility bundle: C++/HIP source, raw CPU CSV, summary, environment details and instructions

HIP C++ language reference: atomic operations

For those working on HIP verification, what additional controls would you use to separate accumulation-order error from actual implementation errors, especially when comparing different wavefront or workgroup sizes?

## 90. Porting CUDA Kernels to HIP: A Practical Migration Checklist

- Date: Dec 24, 2026 10:10 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/porting-cuda-kernels-to-hip-a-practical-migration-checklist/1615/4)

I’d also include test cases with input sizes of 31, 32, 33, 63, 64 and 65 elements. A ported reduction kernel can compile successfully while still producing incorrect results at wavefront boundaries. Testing against a CPU reference would make the migration checklist more useful.

## 91. PYNQ.remote with GNU/Octave

- Date: Dec 24, 2026 9:55 pm
- Category: Learn
- [Original contribution](https://devcommunity.amd.com/t/pynq-remote-with-gnu-octave/11133/3)

I think this could also become a useful hardware verification workflow. Since Octave already generates the equalization coefficients, it would be interesting to compare the FPGA output against a fixed-point software reference using the same input vectors. That could help separate quantization errors from implementation bugs.

## 92. Building Zero-Copy Data Pipelines on AMD Kria SOMs for Edge Vision

- Date: Dec 24, 2026 9:22 pm
- Category: Embedded & Edge
- [Original contribution](https://devcommunity.amd.com/t/building-zero-copy-data-pipelines-on-amd-kria-soms-for-edge-vision/1620/3)

I think buffer ownership is another important part of zero-copy pipelines. If a camera buffer is reused before the accelerator finishes reading it, you could get corrupted frames even though throughput looks fine. I’d test with frame sequence IDs and deliberately delay the consumer to verify that buffers are not recycled prematurely. That would help validate correctness under backpressure, not just average FPS.

## 93. PYNQ v4.1 (Hamilton) Release

- Date: Dec 24, 2026 9:10 pm
- Category: Announcements
- [Original contribution](https://devcommunity.amd.com/t/pynq-v4-1-hamilton-release/11288/2)

I’m particularly interested in the multi-board support with asynchronous DMA waits. I think a useful tutorial would be to run the same accelerator test vectors on multiple boards from one Python process, compare each result against a golden reference, then demonstrate how to handle a timeout on one board without interrupting the others. It could make PYNQ.remote especially useful for hardware-in-the-loop verification.

## 94. PyTorch on MI300X (ROCm 7.2): torch.compile YOLOv8n 12.76ms eager vs 10.95ms compiled — is that typical?

- Date: Dec 24, 2026 9:01 pm
- Category: AI & Machine Learning
- [Original contribution](https://devcommunity.amd.com/t/pytorch-on-mi300x-rocm-7-2-torch-compile-yolov8n-12-76ms-eager-vs-10-95ms-compiled-is-that-typical/11258/6)

I think it would also be worth checking numerical correctness across the compilation modes. With the same images, compare the raw eager and compiled outputs using torch.testing.assert_close with appropriate tolerances, then evaluate detection accuracy after NMS. A faster inference path is only valuable if it preserves the detections your application actually needs.

## 95. From Field to Robot: Open-Source AI for Indian Agriculture, Flood Resilience & Low-Cost STEM Robotics

- Date: Dec 24, 2026 8:54 pm
- Category: Showcase
- [Original contribution](https://devcommunity.amd.com/t/from-field-to-robot-open-source-ai-for-indian-agriculture-flood-resilience-low-cost-stem-robotics/11294/4)

I think your wafer image restoration project is particularly interesting. If the dataset contains multiple patches from the same wafer, I’d split training and testing by wafer ID before extracting patches. I’d also evaluate whether small defects remain visible after restoration, rather than relying on PSNR or SSIM alone. A model can produce visually cleaner images while accidentally removing the very defects an inspection system needs to detect.

## 96. Cosmos on the AMD Versal

- Date: Dec 24, 2026 8:48 pm
- Category: Projects & Demos
- [Original contribution](https://devcommunity.amd.com/t/cosmos-on-the-amd-versal/11295/6)

I like how you validated the FPGA results against an FP64 reference. One additional test I think would be interesting is to shuffle the order of the same bodies, then restore the original ordering before comparing the computed forces. Since the kernel accumulates forces in blocks of 256, this could reveal how sensitive its numerical accuracy is to summation order without changing the underlying physics. Have you considered measuring the worst-case error across several permutations?

## 97. Token Lab benchmarking: how do you separate TTFT from total latency in your baselines?

- Date: Dec 24, 2026 8:37 pm
- Category: Applications & Models
- [Original contribution](https://devcommunity.amd.com/t/token-lab-benchmarking-how-do-you-separate-ttft-from-total-latency-in-your-baselines/11256/5)

I think there’s one small measurement detail worth checking when streaming responses. A streamed chunk may contain several tokens, so counting chunks as tokens could distort inter-token latency. I’d calculate TPOT using the actual output token count, when available, and the timestamp of the final token-bearing chunk. That keeps the comparison more consistent across different decoding strategies.

## 98. SM 6.10 LinAlg on RX 9060 XT (26.20.12.04): FP16→FP32 crashes driver compiler, 1-thread group gives NaN

- Date: Dec 24, 2026 8:23 pm
- Category: General Discussion & Support
- [Original contribution](https://devcommunity.amd.com/t/sm-6-10-linalg-on-rx-9060-xt-26-20-12-04-fp16-fp32-crashes-driver-compiler-1-thread-group-gives-nan/11138/5)

I think another useful test would be to keep numthreads(64,1,1) but let only thread 0 execute the matrix operation, rather than just restricting the output write to thread 0. Comparing that against the one-thread group with identical inputs could help distinguish a group-size-dependent compiler issue from a problem related to the number of active lanes. Have you tried that variant yet?

## 99. Batch-1 decode on RX 7900 XTX: TunableOp gives 1.37x on Llama-3-8B, but HF generate() hides it

- Date: Dec 24, 2026 5:00 pm
- Category: Showcase
- [Original contribution](https://devcommunity.amd.com/t/batch-1-decode-on-rx-7900-xtx-tunableop-gives-1-37x-on-llama-3-8b-but-hf-generate-hides-it/11293/4)

I think the variation between your three TunableOp runs is particularly interesting. Would it help to save each run’s tuning CSV, then benchmark each saved configuration with PYTORCH_TUNABLEOP_TUNING=0? Keeping the rotating weight pool identical could help distinguish kernel selection variability from performance variability within the same kernel. It would also make the results easier for others to reproduce.

## 100. Which One-Click notebook should a beginner try first on a plain laptop?

- Date: Dec 24, 2026 3:20 pm
- Category: AI Developer Program
- [Original contribution](https://devcommunity.amd.com/t/which-one-click-notebook-should-a-beginner-try-first-on-a-plain-laptop/11281/4)

Hi! I think all-MiniLM-L6-v2 would be a good next step. It turns sentences into numerical vectors instead of generating text. In my recent AMD notebook run, four sentences produced four 384-dimensional embeddings and a 4 × 4 similarity matrix. A simple experiment would be to write three sentences about the same subject and one unrelated sentence, then compare their similarity scores. This gives you an intuitive introduction to semantic search, which is also a useful foundation for RAG applications.

## 101. Seeking Help & Guidance for Mining Safety Software Development

- Date: Dec 24, 2026 3:12 pm
- Category: AI Developer Program
- [Original contribution](https://devcommunity.amd.com/t/seeking-help-guidance-for-mining-safety-software-development/11291/4)

Hi Mohammad! I think a useful first milestone would be a reliable monitoring dashboard before introducing AI. I’m working on an environmental noise monitoring project at ITB, where one important design decision is how to handle missing sensor readings. I’d suggest timestamping every record, buffering data locally during a network outage, then resending it with the same unique ID when connectivity returns. The dashboard should explicitly show missing or stale data rather than display a zero, since zero could be interpreted as a safe reading. For mining, this dashboard should complement certified safety equipment rather than replace its alarms.

## 102. How to Complete the AMD 1-Click Hugging Face Notebook Activity and Claim 200 Points?

- Date: Dec 24, 2026 3:02 pm
- Category: AI Developer Program
- [Original contribution](https://devcommunity.amd.com/t/how-to-complete-the-amd-1-click-hugging-face-notebook-activity-and-claim-200-points/10856/10)

I tried the Build menu route today with all-MiniLM-L6-v2. The notebook generated four 384-dimensional embeddings and a 4 × 4 similarity matrix. I also checked model.device, which returned cuda:0, and torch.version.hip, which returned 7.17.26434, confirming it was actually running on ROCm. I think these checks help distinguish successfully launching a notebook from successfully executing the model. The 200 points haven’t appeared yet, so I’ll keep an eye on the balance and share an update when they do.

## 103. Video module completion not registering in 6 AI Academy courses — module stays NOT STARTED, lab and quiz locked

- Date: Dec 24, 2026 2:55 pm
- Category: AI Academy
- [Original contribution](https://devcommunity.amd.com/t/video-module-completion-not-registering-in-6-ai-academy-courses-module-stays-not-started-lab-and-quiz-locked/11201/6)

Hi Fitra and Seed_EX, I checked my Academy account today and the affected courses now show 100% on my side. I think it would be worth checking whether your course curriculum has updated before replaying the videos again. If the player says Passed but the curriculum still shows Not Started, those are two different status records. Sharing screenshots of both with the Academy team would help them isolate the synchronization issue. Hope you can get the remaining modules unlocked!

## 104. My ROCm Certified Associate Journey: Setup, Labs, and What Actually Tripped Me Up

- Date: Dec 20, 2026 9:43 am
- Category: AI Developer Program
- [Original contribution](https://devcommunity.amd.com/t/my-rocm-certified-associate-journey-setup-labs-and-what-actually-tripped-me-up/11162/3)

恭喜你拿到 ROCm 认证！ 我很喜欢你没有只分享顺利的部分，也把自己卡住的地方写了下来。对刚入门的人来说，知道「原来别人也在这里卡过」，有时候比知道下一条命令是什么更让人安心。

我觉得最实用的是你验证环境的那一步：把「装的是 ROCm 版 PyTorch」和「PyTorch 真的能用到 GPU」分开确认。以后遇到环境问题，就知道该从哪里查起了。谢谢你把自己摸索出来的经验留给后来的人，期待看到你的下一篇学习笔记！

## 105. Two things I checked on an MI300X: is its FP32 really FP32, and why one FP16 GEMM runs at half speed

- Date: Dec 20, 2026 9:36 am
- Category: Showcase
- [Original contribution](https://devcommunity.amd.com/t/two-things-i-checked-on-an-mi300x-is-its-fp32-really-fp32-and-why-one-fp16-gemm-runs-at-half-speed/10929/6)

I think the most useful result here is that the apparent FP16 penalty nearly disappears with F.linear. If I’d only benchmarked x @ w with a contiguous [K, N] weight, I might have switched to BF16 to fix a slowdown my nn.Linear layers didn’t have in the first place.

Did you try keeping matmul fixed and changing just the weight layout? With one contiguous [N, K] weight W, I’d compare x @ W.T against x @ w_packed, where w_packed = W.T.contiguous() is prepared before timing. Same input and weight values, TunableOp off, both warmed up and timed with GPU events.

If the slowdown follows the packed layout and the selected kernel changes with it, that would point to a layout-sensitive kernel choice. I’d still treat LDSB0 versus LDSB1 as a clue rather than the explanation.

## 106. Received my Tier 1 AMD Vault Reward

- Date: Dec 20, 2026 9:28 am
- Category: AI Developer Program
- [Original contribution](https://devcommunity.amd.com/t/received-my-tier-1-amd-vault-reward/1581/30)

Reallly cool wow  


## 107. SONOMETRI Data QA: When Python Rules Help an LLM Stay Within Its Token Budget

- Date: Dec 13, 2026 10:20 am
- Category: Showcase
- [Original contribution](https://devcommunity.amd.com/t/sonometri-data-qa-when-python-rules-help-an-llm-stay-within-its-token-budget/10888/4)

Thanks, Hakob and Shweta. I’d keep checks like missing records, duplicates, and clipping in Python. At 2,048 output tokens, the raw-telemetry run produced no JSON to score, so the next test is to rerun the same cases at the same cap with lower reasoning effort, if Token Lab exposes that setting. I’d also compare Qwen’s summary with a Python-only report using the same findings: can someone spot the issue faster without losing any details?

Shweta, I like the idea of adding a statistical check for patterns the fixed rules don’t catch. For example, if clipping becomes more frequent on one device than usual, I’d flag that for review without claiming what caused it. That keeps rule violations, unusual patterns, and possible causes separate.

## 108. Regression model on finn

- Date: Dec 12, 2026 8:19 am
- Category: Support
- [Original contribution](https://devcommunity.amd.com/t/regression-model-on-finn/10505/3)

For regression, the key is to preserve a numerical output and its scale; the cyber-security tutorial is a binary classifier, so copying its final sigmoid/threshold/bipolar conversion will discard the continuous value you need.

A practical route to try:

Train with a quantized input and a final signed 8-bit quantizer in Brevitas, using a fixed output scale/range appropriate for your target values. Keep the scale (and zero point, if applicable) with the model. If the compiler cannot map your final quantizer, inspect the conversion/build report instead of simply casting the accumulator to int8.
Export to QONNX and inspect the actual graph input/output shape and datatype annotations using ModelWrapper.get_tensor_shape(...) and get_tensor_datatype(...), before and after ConvertQONNXtoFINN(). A float32 NumPy container in software verification does not by itself mean the annotated hardware values are floating point.
For an affine quantizer with scale s and zero point z, the host-side idea is q = clip(round(y / s) + z, -128, 127) and reconstruction y_hat = s * (q - z). Use the exact scale, rounding and signedness of your exported quantizer; don’t apply this conversion a second time if the model/driver already does it.
Compare the same representative input through Brevitas and finn.core.onnx_exec.execute_onnx at the same numerical boundary before trying the PYNQ driver. Then compare board output against that reference, checking packing, shape and scaling. Measure MAE/RMSE after dequantization rather than classifier accuracy.

FINN’s official notebook shows how to inspect annotations and compare Brevitas with FINN-ONNX: finn/notebooks/end2end_example/cybersecurity/2-import-into-finn-and-verify.ipynb at main · Xilinx/finn · GitHub

I haven’t tested this particular regression network on PYNQ-Z2. If you share the final Brevitas layers, the input/output annotations after conversion, and the build error or actual versus expected output, it would help narrow down which boundary is failing.

## 109. Can't Beat Free: Gemma 4 31B on AMD Token Lab, with a local chat page and an ADK agent

- Date: Dec 11, 2026 5:18 pm
- Category: Applications & Models
- [Original contribution](https://devcommunity.amd.com/t/cant-beat-free-gemma-4-31b-on-amd-token-lab-with-a-local-chat-page-and-an-adk-agent/1385/6)

Hi William, the first-token timing and token counters in your local chat UI caught my eye. In a small SONOMETRI test with Qwen on Token Lab, my raw-input run hit the output cap and returned no JSON, while the Python-first run returned a complete report. Both matched all eight synthetic cases once I raised the cap. For the UI, I’d track time to the first visible answer separately from time to the first reasoning token, and flag runs that end at the token limit without a final answer. Did you see that distinction matter with Gemma 4?

## 110. SONOMETRI Data QA: When Python Rules Help an LLM Stay Within Its Token Budget

- Date: Dec 11, 2026 5:15 pm
- Category: Showcase
- [Original contribution](https://devcommunity.amd.com/t/sonometri-data-qa-when-python-rules-help-an-llm-stay-within-its-token-budget/10888)

A spike in a noise log tells me the measured level changed. It doesn’t tell me whether the source was a truck, wind, or something else. While building SONOMETRI, my ESP32-S3 noise-monitoring prototype, I wanted to check the data before asking an AI model to interpret it.

On the firmware side, I worked on the acoustic DSP pipeline: the ESP32-S3 reads digital microphone samples over I²S at 48 kHz, removes DC offset, and computes A-weighted and Z-weighted sound levels from the signal energy. It processes 6,000 samples per 125 ms block, aggregates energy into 10-second LAeq and LZeq records, and estimates the dominant frequency with an FFT. The benchmark below tests the quality of those kinds of records using synthetic data. The model does not process microphone audio.

I built a Python auditor for gaps, duplicate records, short sample windows, clipping, overruns, and invalid readings. For example, if a 10-second record is missing and the next record arrives at 20 seconds, the auditor flags a gap at the later timestamp. It leaves the physical cause unknown.

What I tested on AMD Token Lab

I ran Qwen3.8-27B on eight synthetic scenarios. In one mode, Qwen received the telemetry rows and the detection rules. In the other, Python ran the rules first and Qwen received only the findings to turn into a structured report. A scenario counted as an exact match only when every finding matched the expected code, device, boot ID, and timestamp within the boot.

2,048-token output cap: The Python-first mode matched 8/8. With telemetry rows, Qwen spent the full budget on reasoning and emitted no JSON. That was a response failure under the cap, not eight incorrect diagnoses.
6,144-token output cap: Both modes matched 8/8, with seven expected findings, no extras, and none missed. The Python-first input used 429 tokens vs. 2,079 (79% fewer). In that single pair of runs, it completed in 52.3 seconds vs. 85.1 seconds.

The useful result was better completion under a tight budget, not higher accuracy. Python was responsible for detection in the Python-first mode; the model was tested on preserving those findings. These runs used synthetic telemetry only, with no raw audio or field recordings. The Python auditor also passed 12 local unit tests.

Next I’d repeat the benchmark across more runs, add longer logs with multiple devices and reboots, and compare the model against a Python-only formatter. For others building sensor QA pipelines: which checks do you keep deterministic, and where does an LLM actually help?
