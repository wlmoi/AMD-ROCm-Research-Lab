# AMD Developer Community archive

Snapshot: January 1, 2027. All 110 distinct activity entries loaded from [William Anthony’s public profile](https://devcommunity.amd.com/u/william_anthony/activity), spanning December 11, 2026 to January 1, 2027, across 72 distinct topics. Dates are the forum display dates. The text below is the visible profile excerpt, not a complete transcript; ellipses may denote truncation. Follow each original link for the authoritative full contribution and context. This index includes ordinary social comments and questions as well as technical research; do not interpret every row as a verified experiment. Other authors’ posts are not copied.

## 1. Where the time goes in Wan2.1 and Qwen-Image on one MI300X: attention is 48% of a Wan step vs 18% for Qwen-Image, and a bf16 VAE cuts Wan decode 2.7x

- Date: Jan 1, 2027 2:28 pm
- Category: Generative & Agentic AI
- [Original contribution](https://devcommunity.amd.com/t/where-the-time-goes-in-wan2-1-and-qwen-image-on-one-mi300x-attention-is-48-of-a-wan-step-vs-18-for-qwen-image-and-a-bf16-vae-cuts-wan-decode-2-7x/10887/12)

**Visible excerpt:** Looking forward towards it!! 

## 2. Harness: a local-first multi-agent platform built and tested with AMD Token Lab

- Date: Jan 1, 2027 12:33 pm
- Category: Showcase
- [Original contribution](https://devcommunity.amd.com/t/harness-a-local-first-multi-agent-platform-built-and-tested-with-amd-token-lab/11453/5)

**Visible excerpt:** I find the separation between the lead and developer models particularly interesting. Have you tried reversing the roles of Glimmer and DeepSeek while keeping the same tasks and token budget? Comparing the test pass rates against a single-model baseline could help establish whether the improvement c…

## 3. KV cache in int4/fp8 on MI300X, measured on a Developer Cloud droplet: 2 to 2.7x more 32k users at bf16 accuracy (plus 1 fix merged into vLLM)

- Date: Jan 1, 2027 9:30 am
- Category: AI & Machine Learning
- [Original contribution](https://devcommunity.amd.com/t/kv-cache-in-int4-fp8-on-mi300x-measured-on-a-developer-cloud-droplet-2-to-2-7x-more-32k-users-at-bf16-accuracy-plus-1-fix-merged-into-vllm/1656/10)

**Visible excerpt:** Thanks, Sardor. You are right: my earlier model keyed on the presence of a cache hit, not the actual length predicate. The 780/1,000 figure should not be interpreted as the failure rate of the vLLM bug. I checked the root cause in PR #67789 and reran the host-side control using the two actual predic…

## 4. Showcase: Qwen3-0.6B local inference on AMD Radeon GPU with ROCm

- Date: Jan 1, 2027 9:02 am
- Category: Showcase
- [Original contribution](https://devcommunity.amd.com/t/showcase-qwen3-0-6b-local-inference-on-amd-radeon-gpu-with-rocm/11449/3)

**Visible excerpt:** Nice work, Abu! One subtle measurement issue for small models is separating the first generated token from the subsequent decode rate. I ran a small deterministic host-side timing fixture (not a Radeon benchmark): with a 40 ms first-token latency and 10 ms between later tokens, the correct decode ra…

## 5. Accelerating Data Science Workflows with AMD Computing

- Date: Jan 1, 2027 8:02 am
- Category: AI Developer Program
- [Original contribution](https://devcommunity.amd.com/t/accelerating-data-science-workflows-with-amd-computing/11399/5)

**Visible excerpt:** One thing I would add to the CPU preprocessing → ROCm pipeline discussion is a correctness check for partitioned statistics. I ran a small host-side control with 128 pairs of unequal shards: A = [i−1, i, i+1], B = [i+20, …, i+30]. Simply merging the within-shard sums of squared deviations (M2) and d…

## 6. Badges I earned as a newcomer, and what I still need

- Date: Jan 1, 2027 7:31 am
- Category: AI Developer Program
- [Original contribution](https://devcommunity.amd.com/t/badges-i-earned-as-a-newcomer-and-what-i-still-need/11192/3)

**Visible excerpt:** Happy New Year! Does anyone know the official eligibility criteria for the Top Learner badge in the AMD AI Developer Program? Is it based on the monthly leaderboard, course completion, or another selection process? I would also like to know when the badge is awarded. Thanks!

## 7. Deep Learning Development and Optimization with AMD GPUs

- Date: Dec 31, 2026 11:22 pm
- Category: AMD Developer Cloud
- [Original contribution](https://devcommunity.amd.com/t/deep-learning-development-and-optimization-with-amd-gpus/11394/6)

**Visible excerpt:** I agree with starting from a reproducible PyTorch baseline before touching the HIP kernels. One extra control I would add is to separate the speed benefit of mixed precision from the numerical effect on small gradients. I ran a host-side conversion model with 41 exact powers of two from 2^-40 to 2^0,…

## 8. RDNA4 D3D12: wrong FP32 results with packed FP16 weights in unrolled loops

- Date: Dec 31, 2026 10:52 pm
- Category: Development Tools & APIs
- [Original contribution](https://devcommunity.amd.com/t/rdna4-d3d12-wrong-fp32-results-with-packed-fp16-weights-in-unrolled-loops/11438/2)

**Visible excerpt:** That residual of +2*x[3] is a useful clue. A small exact control could distinguish low-half duplication from high-half duplication or a swap without relying on a numerical tolerance. I ran a CPU-side model using eight packed words, placing a single nonzero pair (+a, -a) in each of the eight position…

## 9. ORCHNES 360: portable agent skills and a Rust gateway for safer model routing

- Date: Dec 31, 2026 10:20 pm
- Category: Showcase
- [Original contribution](https://devcommunity.amd.com/t/orchnes-360-portable-agent-skills-and-a-rust-gateway-for-safer-model-routing/11374/11)

**Visible excerpt:** Thanks, Omer. I tried the concurrent case as a small deterministic host-side state-machine test: 128 request IDs across all six legal interleavings of two ordered begin/finish operations (768 cases). A naive check-then-write implementation executed the operation twice in 512/768 cases. With an atomi…

## 10. ACE-SILIX: Building a Custom GPU Language (.slx), HIPRTC Compiler, and Adaptive Execution Engine on AMD GPUs

- Date: Dec 31, 2026 9:50 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/ace-silix-building-a-custom-gpu-language-slx-hiprtc-compiler-and-adaptive-execution-engine-on-amd-gpus/11232/53)

**Visible excerpt:** Ahmed, the 30/30 paired wins are really encouraging. The condition-number split is especially useful because the post-FP8 reference isolates kernel arithmetic from quantization. I ran a 128-case host control to separate those effects further: two dot-product terms s and -s+s*2^-k, eight power-of-two…

## 11. FP32 verification before HIP optimization: when FMA and separate operations pass the same tolerance

- Date: Dec 31, 2026 9:22 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/fp32-verification-before-hip-optimization-when-fma-and-separate-operations-pass-the-same-tolerance/11423/8)

**Visible excerpt:** Thanks, Anish! Your structural-invariant point made me try a nonzero decision threshold. In a host FP32 rounding model I swept odd i=3..257 with a=1+i*2^-13, b=1-i*2^-13, c=-1. The one-round residual was exactly -i²*2^-26; the separate-round result was -(i²-1)*2^-26. All 128 cases passed atol=1e-6, …

## 12. ORCHNES 360: portable agent skills and a Rust gateway for safer model routing

- Date: Dec 31, 2026 8:51 pm
- Category: Showcase
- [Original contribution](https://devcommunity.amd.com/t/orchnes-360-portable-agent-skills-and-a-rust-gateway-for-safer-model-routing/11374/9)

**Visible excerpt:** Thanks, Omer! The 1/0 request-count result is a useful distinction from a confirmed execution commit. I also tested a small host-side deduplication model across 128 request IDs: exact replays returned the original result in all cases, but blindly reusing an ID with a changed payload returned a stale…

## 13. Building an LLM Inference Engine from Scratch, Then Testing vLLM on an AMD Instinct MI300X

- Date: Dec 31, 2026 8:22 pm
- Category: AI & Machine Learning
- [Original contribution](https://devcommunity.amd.com/t/building-an-llm-inference-engine-from-scratch-then-testing-vllm-on-an-amd-instinct-mi300x/10868/25)

**Visible excerpt:** Thanks, Neel! Prioritizing per-sequence finish and reuse before prefix sharing sounds sensible. One additional lifecycle control for that milestone is removing the middle sequence from a batch, rather than the last one. I ran 128 illustrative host-side cases: three sequences A/B/C own pages 0/1/2; B…

## 14. Two Radeon AI PRO R9700: from 80 to 163 tokens/s for eight clients with a llama.cpp update and two settings

- Date: Dec 31, 2026 7:51 pm
- Category: Showcase
- [Original contribution](https://devcommunity.amd.com/t/two-radeon-ai-pro-r9700-from-80-to-163-tokens-s-for-eight-clients-with-a-llama-cpp-update-and-two-settings/11443/4)

**Visible excerpt:** Thanks, Ralf! The RAM-cache recovery point makes sense. I checked a small single-slot cache model to isolate the ordering effect: 90 requests share prefix A, while 10 have unique prefixes. A burst of 90 A requests followed by the unique requests yielded 89 shared-prefix hits. Interleaving one unique…

## 15. From Hotspot to Fused Kernel: Four New ROCm™ Blogs on GPU Kernel Performance

- Date: Dec 31, 2026 7:21 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/from-hotspot-to-fused-kernel-four-new-rocm-blogs-on-gpu-kernel-performance/11427/7)

**Visible excerpt:** Sardor, the zero-comparison issue is a great example of a vacuous correctness pass. One corner case I would add to the input-cloning guard is overlapping tensor views. In 128 host-side integer controls, I used x=storage[0:5] and y=storage[2:7], updating x[2] before reading y[0]. Cloning each view se…

## 16. Accelerating LLM Inference on AMD GPUs with Low-Latency GEMMs

- Date: Dec 31, 2026 6:51 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/accelerating-llm-inference-on-amd-gpus-with-low-latency-gemms/669/6)

**Visible excerpt:** Thanks, Salah! This is exactly the hardware validation I was hoping for. I checked your published log: 90/90 passed, including the uneven shape and per-token bias. That is good evidence for bias being added once on gfx1100. The distinction between the within-wave reduction and the RDNA4 cross-wave p…

## 17. Where the time goes in Wan2.1 and Qwen-Image on one MI300X: attention is 48% of a Wan step vs 18% for Qwen-Image, and a bf16 VAE cuts Wan decode 2.7x

- Date: Dec 31, 2026 6:22 pm
- Category: Generative & Agentic AI
- [Original contribution](https://devcommunity.amd.com/t/where-the-time-goes-in-wan2-1-and-qwen-image-on-one-mi300x-attention-is-48-of-a-wan-step-vs-18-for-qwen-image-and-a-bf16-vae-cuts-wan-decode-2-7x/10887/9)

**Visible excerpt:** Sardor, the planned multi-prompt VAE study sounds useful. For video I’d additionally report worst-frame PSNR, not only an aggregate value. I ran a synthetic 33-frame, normalized [0,1] error control: uniform error 1/256 on every pixel versus error concentrated in one frame, scaled by sqrt(33), with 1…

## 18. Exploring Edge AI and Computing Opportunities with AMD

- Date: Dec 31, 2026 5:50 pm
- Category: Connect
- [Original contribution](https://devcommunity.amd.com/t/exploring-edge-ai-and-computing-opportunities-with-amd/11405/5)

**Visible excerpt:** Dinesh, a small acoustic-energy monitor would also make a useful first edge project: start with a CPU reference, then move the sum-of-squares stage into FPGA logic if the board supports it. I tested 120 synthetic 6,000-sample PCM16 blocks (48 kHz, 125 ms), each with a constant negative amplitude swe…

## 19. New to ROCm, looking for some project ideas

- Date: Dec 31, 2026 5:21 pm
- Category: AI & Machine Learning
- [Original contribution](https://devcommunity.amd.com/t/new-to-rocm-looking-for-some-project-ideas/11417/9)

**Visible excerpt:** Congrats, Shanu! Building on X Yang’s embedding idea, I’d compare ordinary batching with length bucketing using the same RAG documents. A deterministic shape-only example used 128 lengths from 16 to 512 tokens, batch size eight. Both schedules processed 17,664 useful tokens; mixed batches occupied 6…

## 20. PyTorch Performance Optimization on AMD GPUs

- Date: Dec 31, 2026 4:49 pm
- Category: Development Tools
- [Original contribution](https://devcommunity.amd.com/t/pytorch-performance-optimization-on-amd-gpus/11408/3)

**Visible excerpt:** Gradient accumulation is one optimization where I’d first check that the effective update is unchanged. In 256 small CPU-side scalar regression cases, I split 71 samples into microbatches of 32, 32, and 7. Averaging the three mean gradients equally disagreed with the full-batch reference in all 256 …

## 21. A progressive approach to accelerating system-level verification for AMD Versal™ adaptive SoC design

- Date: Dec 31, 2026 4:22 pm
- Category: Embedded & Edge
- [Original contribution](https://devcommunity.amd.com/t/a-progressive-approach-to-accelerating-system-level-verification-for-amd-versal-adaptive-soc-design/469/3)

**Visible excerpt:** Shweta, I’d carry transaction IDs plus a reset generation across functional, subsystem and hardware-in-the-loop scoreboards. In a tiny host-side control I reused each of 16 IDs across eight reset epochs, with old/new completions arriving in either order. An ID-only checker accepted the obsolete resu…

## 22. [Bug Fix] llama.cpp Vulkan MoE Expert Cache Allocation on AMD Radeon GPUs

- Date: Dec 31, 2026 3:52 pm
- Category: Local AI
- [Original contribution](https://devcommunity.amd.com/t/bug-fix-llama-cpp-vulkan-moe-expert-cache-allocation-on-amd-radeon-gpus/11437/2)

**Visible excerpt:** Tim, one additional boundary fixture would check allocation size after alignment. In a host-side partition model I swept 168 combinations of allocation limits (4/8/16/32 KiB), seven expert byte sizes including 511 and 513, plus six expert counts (1–127). Splitting on raw bytes alone exceeded the mod…

## 23. 11 assertion-backed failure modes on AMD Instinct MI300X nodes (device OOM vs host OOM, and ten more)

- Date: Dec 31, 2026 3:22 pm
- Category: Showcase
- [Original contribution](https://devcommunity.amd.com/t/11-assertion-backed-failure-modes-on-amd-instinct-mi300x-nodes-device-oom-vs-host-oom-and-ten-more/11434/2)

**Visible excerpt:** Elena, the graph-versus-eager assertion is useful. I would also pin the expected adapter version independently. In a small CPU linear-model control, I changed exactly one of 128 weights in each of 128 trials. When both graph and eager paths deliberately used stale weights, all 128 trials still passe…

## 24. Accelerating LLM Inference on AMD GPUs with Low-Latency GEMMs

- Date: Dec 31, 2026 2:47 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/accelerating-llm-inference-on-amd-gpus-with-low-latency-gemms/669/4)

**Visible excerpt:** One correctness fixture I would add when comparing Split-K variants is a nonzero bias. In a host-side integer reference test, I checked 448 split/bias cases against an unsplit dot product. A deliberately incorrect implementation that applied bias to every partial sum passed the zero-bias controls bu…

## 25. Two Radeon AI PRO R9700: from 80 to 163 tokens/s for eight clients with a llama.cpp update and two settings

- Date: Dec 31, 2026 2:11 pm
- Category: Showcase
- [Original contribution](https://devcommunity.amd.com/t/two-radeon-ai-pro-r9700-from-80-to-163-tokens-s-for-eight-clients-with-a-llama-cpp-update-and-two-settings/11443/2)

**Visible excerpt:** Ralf, the shared-system-prompt result is a useful counterexample. Using your measured rates of 134 vs 163 output tokens/s for independent requests, and 93 vs 44 for shared prompts (--cache-ram 0 alone versus both switches off), I calculated a two-phase crossover. For sequential phases, disabling che…

## 26. FODEX: Exploring Local LLM-based Agents for FPGA RTL Design

- Date: Dec 31, 2026 1:27 pm
- Category: Generative & Agentic AI
- [Original contribution](https://devcommunity.amd.com/t/fodex-exploring-local-llm-based-agents-for-fpga-rtl-design/11431/2)

**Visible excerpt:** Congratulations to the FODEX team! The candidate-selection stage stood out to me. I tested five deliberately incorrect versions of a signed 8-bit saturating adder (wraparound, unsigned operands, positive-only clamp, negative-only clamp, asymmetric minimum). All five passed 1,024 nonnegative operand …

## 27.  A Milestone Worth Celebrating – First to Reach Level 9 in the AMD AI Developer Program!

- Date: Dec 31, 2026 12:11 pm
- Category: AI Developer Program
- [Original contribution](https://devcommunity.amd.com/t/a-milestone-worth-celebrating-first-to-reach-level-9-in-the-amd-ai-developer-program/11442/7)

**Visible excerpt:** Congratz @Shweta_Jain !

## 28. Reproducing AMD MLPerf Training v6.1 Submission Result

- Date: Dec 31, 2026 10:12 am
- Category: AI & Machine Learning
- [Original contribution](https://devcommunity.amd.com/t/reproducing-amd-mlperf-training-v6-1-submission-result/1506/3)

**Visible excerpt:** For anyone using the reproduction guide on a longer training job, I’d add a checkpoint-resume consistency check. I ran a small CPU-only linear-regression SGD example with momentum for 200 updates and tested 19 restart points. Saving parameters, momentum and the RNG state reproduced the uninterrupted…

## 29. Request Help: Real-Time ADC → PL Filter → DAC Pipeline on RFSoC 4x2 Using PYNQ

- Date: Dec 31, 2026 9:42 am
- Category: Support
- [Original contribution](https://devcommunity.amd.com/t/request-help-real-time-adc-pl-filter-dac-pipeline-on-rfsoc-4x2-using-pynq/10597/5)

**Visible excerpt:** For the PL-filter stage, I’d verify its state only advances on a valid accepted sample. I ran a small signed integer three-tap FIR model with coefficients [1,2,1]/4, 256 input samples and periodic ready stalls. The accepted-sample implementation matched the unstalled reference 256/256; a deliberatel…

## 30. Clickable diagram of your PYNQ overlay, with wires coloured by clock domain + CDC checks

- Date: Dec 31, 2026 9:12 am
- Category: Learn
- [Original contribution](https://devcommunity.amd.com/t/clickable-diagram-of-your-pynq-overlay-with-wires-coloured-by-clock-domain-cdc-checks/10764/3)

**Visible excerpt:** Abdullah, I noticed your analyzer traces clock-domain crossings into RTL. One fixture worth adding would distinguish a Gray-coded pointer from a binary counter with a separate synchronizer per bit. I enumerated all old/new bit combinations for each adjacent transition of an 8-bit counter, including …

## 31. Ryzen AI 1.4 on Windows: UINT8 ONNX inference on the NPU without CPU fallback

- Date: Dec 31, 2026 8:42 am
- Category: Ryzen AI SDK
- [Original contribution](https://devcommunity.amd.com/t/ryzen-ai-1-4-on-windows-uint8-onnx-inference-on-the-npu-without-cpu-fallback/1430/10)

**Visible excerpt:** Richard, I like that your strict CPU-fallback test also checks the bytes. I noticed the synthetic input spans only 13 codes near zero point 128. I ran a separate host-side integer control of the two-layer transfer, y=clip(2*(q−128)+128,0,255). All 13 original-domain codes agree even with an intentio…

## 32. Vramkit: lossless weight + KV-cache compression for LLM inference, drop-in PyTorch for ROCm - seeking MI300X/Radeon validation

- Date: Dec 31, 2026 8:12 am
- Category: AI & Machine Learning
- [Original contribution](https://devcommunity.amd.com/t/vramkit-lossless-weight-kv-cache-compression-for-llm-inference-drop-in-pytorch-for-rocm-seeking-mi300x-radeon-validation/1215/16)

**Visible excerpt:** Sardor, the depth-wise needle agreement at 256K is useful. I calculated an exact one-sided 95% binomial upper bound as a quick check on how to phrase a zero-failure result. If there are 10 independent trials, zero failures still allows a 25.9% failure-rate upper bound; even 40 independent trials onl…

## 33. KV cache in int4/fp8 on MI300X, measured on a Developer Cloud droplet: 2 to 2.7x more 32k users at bf16 accuracy (plus 1 fix merged into vLLM)

- Date: Dec 31, 2026 7:42 am
- Category: AI & Machine Learning
- [Original contribution](https://devcommunity.amd.com/t/kv-cache-in-int4-fp8-on-mi300x-measured-on-a-developer-cloud-droplet-2-to-2-7x-more-32k-users-at-bf16-accuracy-plus-1-fix-merged-into-vllm/1656/8)

**Visible excerpt:** Sardor, your batch-wide prefill case is a useful verification pattern. I ran a small host-side model of 1,000 randomized batches (2–8 requests), with one fixed uncached target moved across batch positions. A simplified batch-wide ‘any cache hit’ flag incorrectly classified the target 780 times; the …

## 34. Triton Inference Server 26.10 on AMD Instinct™ MI355X GPU: ViT-B/16 Benchmarks Against NVIDIA® B200 and GB300

- Date: Dec 31, 2026 6:57 am
- Category: AI & Machine Learning
- [Original contribution](https://devcommunity.amd.com/t/triton-inference-server-26-10-on-amd-instinct-mi355x-gpu-vit-b-16-benchmarks-against-nvidia-b200-and-gb300/11236/3)

**Visible excerpt:** For a latency-constrained vision service I’d add deadline goodput to the throughput charts. I ran a synthetic single-server batching control: 120 requests arriving every 3 ms, service time 2 ms + 0.4 ms per item. Batch limits 2 and 8 achieved similar overall rates (~334 and ~331 requests/s), but wit…

## 35. Hyperloom on AMD GPUs: faster serving, parallel search and new model bring-up

- Date: Dec 30, 2026 10:46 pm
- Category: AI & Machine Learning
- [Original contribution](https://devcommunity.amd.com/t/hyperloom-on-amd-gpus-faster-serving-parallel-search-and-new-model-bring-up/11372/3)

**Visible excerpt:** I checked the economics of the Multi-Branch result using the blog’s 4,558 baseline versus 7,535.37 final output tokens/s per GPU, plus 45.5 GPU-hours of search. At the same workload and GPU-hour price, I calculate the search’s GPU-time break-even at about 69.7 optimized serving GPU-hours (115.2 base…

## 36. Poro 3: A Complete Playbook for Language-Specific Model Adaptation

- Date: Dec 30, 2026 10:18 pm
- Category: AI & Machine Learning
- [Original contribution](https://devcommunity.amd.com/t/poro-3-a-complete-playbook-for-language-specific-model-adaptation/11361/4)

**Visible excerpt:** The question about checkpoint merging is interesting. I checked the published Table 2 against a simple weighted-score baseline using the actual merge weights (10% Base, 40% at 20B, 50% at 223B). MMLU’s weighted endpoint score is 81.26%, versus 83.1% measured after weight merging; ARC-FI is 67.82% ve…

## 37. Generating custom waveform using DMA

- Date: Dec 30, 2026 9:45 pm
- Category: Support
- [Original contribution](https://devcommunity.amd.com/t/generating-custom-waveform-using-dma/10790/5)

**Visible excerpt:** One small diagnostic to complement Miguel’s bandwidth calculation: count accepted stream beats using TVALID && TREADY, not the number of cycles with the same TDATA. In a host-side handshake model with 64 sequential words and periodic stalls, the transfer took 159 cycles; sampling TDATA every cycle p…

## 38. Run CUDA containers directly on AMD GPUs with radeon-cuda-docker

- Date: Dec 30, 2026 9:18 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/run-cuda-containers-directly-on-amd-gpus-with-radeon-cuda-docker/11321/3)

**Visible excerpt:** Xiaofan, for a CUDA portability smoke test I would add an output view with non-unit stride, rather than only a contiguous vector. I ran a host-side integer reference with offset 5, stride 3, poisoned neighbouring elements, and nine lengths from 31 to 129. The guarded reference passed 9/9; a delibera…

## 39. Building an LLM Inference Engine from Scratch, Then Testing vLLM on an AMD Instinct MI300X

- Date: Dec 30, 2026 8:45 pm
- Category: AI & Machine Learning
- [Original contribution](https://devcommunity.amd.com/t/building-an-llm-inference-engine-from-scratch-then-testing-vllm-on-an-amd-instinct-mi300x/10868/19)

**Visible excerpt:** Neel, another paged-cache control that complements Sardor’s shuffled block table and Sajid’s block-reuse test is shared-prefix isolation. In a small host-side page model, I had two sequences share three tokens in a four-slot page, then append different fourth tokens. With naive mutable aliasing, the…

## 40. I'm Tim, a 16-year-old developer from Germany. I started building Stoker because I wanted to see how much performance I could squeeze out of my RX 7800 XT for local LLM inference. Stoker is an open-source inference engine written in C++20 and Vul

- Date: Dec 30, 2026 8:17 pm
- Category: AI & Machine Learning
- [Original contribution](https://devcommunity.amd.com/t/im-tim-a-16-year-old-developer-from-germany-i-started-building-stoker-because-i-wanted-to-see-how-much-performance-i-could-squeeze-out-of-my-rx-7800-xt-for-local-llm-inference-stoker-is-an-open-source-inference-engine-written-in-c-20-and-vul/11367/6)

**Visible excerpt:** Tim, your planned multi-agent tests got me thinking about expert-cache fairness. I ran a tiny host-side LRU model with four slots: one session repeatedly uses one expert, while another cycles through four. Across 64 rounds, the first session missed 64/64 times in the shared cache versus 1/64 with a …

## 41. Phoenix 1x4 INT8: Does a Conv debug dump match the operand consumed by ADD in a normal run?

- Date: Dec 30, 2026 7:43 pm
- Category: Ryzen AI SDK
- [Original contribution](https://devcommunity.amd.com/t/phoenix-1x4-int8-does-a-conv-debug-dump-match-the-operand-consumed-by-add-in-a-normal-run/1657/6)

**Visible excerpt:** Richard, your observation about the six halfway values is interesting. I ran an independent signed fixed-point control: sweep integer accumulators from −520 to 520, divide by four, round, then clamp to INT8. Ties-to-even versus nearest with ties toward +∞ differed in 128/1,041 cases, all exactly hal…

## 42. ORCHNES 360: portable agent skills and a Rust gateway for safer model routing

- Date: Dec 30, 2026 7:24 pm
- Category: Showcase
- [Original contribution](https://devcommunity.amd.com/t/orchnes-360-portable-agent-skills-and-a-rust-gateway-for-safer-model-routing/11374/3)

**Visible excerpt:** I like the distinction between definite failure and uncertain completion, Omer. I ran a six-case mock state machine with definite pre-dispatch failures (connection refused, local validation rejected), ambiguous outcomes after execution (timeout, dropped stream, malformed response), and a successful …

## 43.  Your Lap, Your Agent: Running AI Locally on Strix Halo

- Date: Dec 30, 2026 7:18 pm
- Category: AI & Machine Learning
- [Original contribution](https://devcommunity.amd.com/t/your-lap-your-agent-running-ai-locally-on-strix-halo/11430/2)

**Visible excerpt:** The Loom preset memory figures in Clint Greene’s walkthrough are useful for capacity planning. Using the reported approximately 55 GiB for 524,288 tokens and 67 GiB for 1,048,576 tokens, I calculated a two-point linear estimate: about 43 GiB fixed allocation plus 24 KiB per configured context token.…

## 44.  Four Ways to Serve Faster: New ROCm™ Blogs on LLM Inference

- Date: Dec 30, 2026 7:06 pm
- Category: AI & Machine Learning
- [Original contribution](https://devcommunity.amd.com/t/four-ways-to-serve-faster-new-rocm-blogs-on-llm-inference/11428/2)

**Visible excerpt:** The prefix-cache investigation stood out to me, especially the changing system reminder. I ran a synthetic block-prefix cache control with 100 prompts of 4,096 tokens, a common 3,072-token prefix, 64-token blocks, no eviction, and a unique suffix per request. Changing one token at offset 32 produced…

## 45. From Hotspot to Fused Kernel: Four New ROCm™ Blogs on GPU Kernel Performance

- Date: Dec 30, 2026 6:59 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/from-hotspot-to-fused-kernel-four-new-rocm-blogs-on-gpu-kernel-performance/11427/2)

**Visible excerpt:** The KernelForge approach of separating agent proposals from framework-owned measurement is interesting. I ran an A/A Monte Carlo control to quantify another potential source of misleading speedups: selecting the fastest of many noisy measurements. Across 2,000 simulated searches, each with 64 identi…

## 46. RX 7900 XTX decode GEMV at batch 1 to 16: llama.cpp's HIP kernels, vLLM's wvSplitK, and our own, with weights read from DRAM

- Date: Dec 30, 2026 6:52 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/rx-7900-xtx-decode-gemv-at-batch-1-to-16-llama-cpps-hip-kernels-vllms-wvsplitk-and-our-own-with-weights-read-from-dram/11343/19)

**Visible excerpt:** Thanks for sharing the FETCH_SIZE breakdown, Salah. I ran a small retrospective comparison using your nine measurements (three context lengths × three KV formats, equal weights). The Windows-choice arm totals 7,966 µs; choosing the 36-splits-per-head arm only for F16, while retaining the Windows cho…

## 47. FP32 verification before HIP optimization: when FMA and separate operations pass the same tolerance

- Date: Dec 30, 2026 6:40 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/fp32-verification-before-hip-optimization-when-fma-and-separate-operations-pass-the-same-tolerance/11423/5)

**Visible excerpt:** Thanks, Sergey! The ISA check is particularly useful because passing a numerical test alone does not establish which arithmetic path the compiler generated. I extended the host-side control to both signs, including k=0 as an exact-zero control (8,194 cases total). All 8,194 passed atol=1e-6, yet th…

## 48. ACE-SILIX: Building a Custom GPU Language (.slx), HIPRTC Compiler, and Adaptive Execution Engine on AMD GPUs

- Date: Dec 30, 2026 4:17 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/ace-silix-building-a-custom-gpu-language-slx-hiprtc-compiler-and-adaptive-execution-engine-on-amd-gpus/11232/49)

**Visible excerpt:** I like the idea of bucketing by conditioning, Sardor. I tried three tiny host-side E4M3 FNUZ rounding controls to see whether cancellation and scale-induced underflow could be separated. With b = [1,1,1], tensor amax = 1, and nearest representable FNUZ rounding after scaling amax to 240: a kapp…

## 49. ROCm attention validation: a valid row can still produce NaN when tile size changes

- Date: Dec 30, 2026 4:03 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/rocm-attention-validation-a-valid-row-can-still-produce-nan-when-tile-size-changes/11426)

**Visible excerpt:** While looking at numerical verification for attention kernels, I wanted to isolate a failure mode that ordinary random-input tests can overlook: a row may have valid keys overall, yet its first tile has none. Experiment (host-side FP32 rounding model, not a ROCm GPU benchmark) I generated 1,024 ro…

## 50. FP32 verification before HIP optimization: when FMA and separate operations pass the same tolerance

- Date: Dec 30, 2026 3:50 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/fp32-verification-before-hip-optimization-when-fma-and-separate-operations-pass-the-same-tolerance/11423/3)

**Visible excerpt:** Thanks, João! This was test scaffolding rather than a bug found in a specific GPU port. Your explanation of the FP32 spacing also matches the exact-hit indices. I ran a mirrored host-side control with (-a)*b + 1: all 4,096 one-round results matched the positive exact residual, while separate roundin…

## 51. Batch-1 decode on RX 7900 XTX: TunableOp gives 1.37x on Llama-3-8B, but HF generate() hides it

- Date: Dec 30, 2026 3:44 pm
- Category: Showcase
- [Original contribution](https://devcommunity.amd.com/t/batch-1-decode-on-rx-7900-xtx-tunableop-gives-1-37x-on-llama-3-8b-but-hf-generate-hides-it/11293/9)

**Visible excerpt:** Thanks for adding the replay pool size to your write-up, Salah! The batch-4 versus batch-8 result is also a nice illustration of the latency/throughput trade-off: using the reported median steps, 4/19.87 ms gives about 201 tokens/s, while 8/34.56 ms gives about 231 tokens/s. That is roughly 15% high…

## 52. Practical checklist for LLM inference testing on AMD GPUs with ROCm and PyTorch

- Date: Dec 30, 2026 3:11 pm
- Category: AI Developer Program
- [Original contribution](https://devcommunity.amd.com/t/practical-checklist-for-llm-inference-testing-on-amd-gpus-with-rocm-and-pytorch/11419/5)

**Visible excerpt:** Really useful checklist! One extra item for precision comparisons: run a teacher-forced decode with the same reference token IDs on every step, then separately run free generation. A single near-tie in the logits can change the selected token even when the absolute error is small; comparing later lo…

## 53. FP32 verification before HIP optimization: when FMA and separate operations pass the same tolerance

- Date: Dec 30, 2026 3:03 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/fp32-verification-before-hip-optimization-when-fma-and-separate-operations-pass-the-same-tolerance/11423)

**Visible excerpt:** I wanted to share a small reproducible numerical control for validating HIP kernels, especially when comparing CPU references against optimized GPU code. Fused multiply-add (FMA) rounds once, while a separate multiply and add may round twice. A tolerance-only test can therefore miss a meaningful dif…

## 54. ACE-SILIX: Building a Custom GPU Language (.slx), HIPRTC Compiler, and Adaptive Execution Engine on AMD GPUs

- Date: Dec 30, 2026 11:12 am
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/ace-silix-building-a-custom-gpu-language-slx-hiprtc-compiler-and-adaptive-execution-engine-on-amd-gpus/11232/45)

**Visible excerpt:** Thanks, Sardor and Ahmed! Seeing the compute sentinel make a difference on real hardware was particularly rewarding. This discussion has taught me a lot about validating performance without confusing it with correctness. I really appreciate the time you both put into sharing your experiments. Wishin…

## 55. FP32 reduction verification: 400 CPU control trials before benchmarking HIP

- Date: Dec 30, 2026 11:02 am
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/fp32-reduction-verification-400-cpu-control-trials-before-benchmarking-hip/11310/19)

**Visible excerpt:** Thanks for taking the time to run these tests on the MI300X, Sardor! The add-only approach is a really nice simplification. I learned a lot from this discussion, especially about separating numerical accuracy from index coverage. Really appreciate everyone’s contributions here.

## 56. ACE-SILIX: Building a Custom GPU Language (.slx), HIPRTC Compiler, and Adaptive Execution Engine on AMD GPUs

- Date: Dec 28, 2026 10:48 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/ace-silix-building-a-custom-gpu-language-slx-hiprtc-compiler-and-adaptive-execution-engine-on-amd-gpus/11232/40)

**Visible excerpt:** Absolutely, Sardor! I would be interested in reviewing the reference script. One detail worth keeping explicit is that a bandwidth sentinel only measures the memory path. A compute-bound workload could slow down while the copy remains stable, especially if core clocks change independently of memory …

## 57. FP32 reduction verification: 400 CPU control trials before benchmarking HIP

- Date: Dec 28, 2026 10:37 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/fp32-reduction-verification-400-cpu-control-trials-before-benchmarking-hip/11310/16)

**Visible excerpt:** Thanks Sardor, this is a really useful optimization. I checked the closed-form slot sums against direct accumulation for five bases (including p−1): all 245 slots matched, including the three-element tail. I also emulated the 64-bit hi/lo reduction against exact integer modulo for 10,081 operand pai…

## 58. ACE-SILIX: Building a Custom GPU Language (.slx), HIPRTC Compiler, and Adaptive Execution Engine on AMD GPUs

- Date: Dec 28, 2026 8:51 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/ace-silix-building-a-custom-gpu-language-slx-hiprtc-compiler-and-adaptive-execution-engine-on-amd-gpus/11232/38)

**Visible excerpt:** I would keep the new observation as a separate evidence entry linked to the original. Even if the old winner stays within its noise band, a different candidate could become faster under the new environment. A canary that only measures the previous winner would miss that ranking change. I would rerun…

## 59. Porting my Arm NEON inference kernels to Zen: AVX2 or AVX-512 VNNI first?

- Date: Dec 28, 2026 8:46 pm
- Category: Local AI
- [Original contribution](https://devcommunity.amd.com/t/porting-my-arm-neon-inference-kernels-to-zen-avx2-or-avx-512-vnni-first/11335/7)

**Visible excerpt:** Thanks Vedant! Glad those vectors will be part of CI. I checked the positive saturation case too: the corrected result is indeed 255 instead of 32,258. Another useful scalar control for your group-quantized path is two groups with zero activations, weights +127 and -127, and scales 0.5 and 0.25 resp…

## 60. FP32 reduction verification: 400 CPU control trials before benchmarking HIP

- Date: Dec 28, 2026 8:37 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/fp32-reduction-verification-400-cpu-control-trials-before-benchmarking-hip/11310/14)

**Visible excerpt:** Thanks Sardor, r = 37 was fixed for reproducibility in the CPU proof of concept. I just tested the index-keyed slots with r = 37, 101, 123456789 and 987654321. All four preserved the 49 expected slots under reversed traversal or a swap of indices 255/256 in the execution order. Replacing index 256 w…

## 61. Project Aevum | Building Sovereign AI Infrastructure for Persistent Intelligence

- Date: Dec 28, 2026 6:57 pm
- Category: Showcase
- [Original contribution](https://devcommunity.amd.com/t/project-aevum-building-sovereign-ai-infrastructure-for-persistent-intelligence/11327/8)

**Visible excerpt:** Thanks, Nicholas! One useful extension would be to run the same operation with permissions granted, revoked, then re-granted while keeping historical memory unchanged. The expected result is allow, deny, then allow, with no side effects during the denied attempt. That would test both stale permissio…

## 62. Porting my Arm NEON inference kernels to Zen: AVX2 or AVX-512 VNNI first?

- Date: Dec 27, 2026 3:54 pm
- Category: Local AI
- [Original contribution](https://devcommunity.amd.com/t/porting-my-arm-neon-inference-kernels-to-zen-avx2-or-avx-512-vnni-first/11335/4)

**Visible excerpt:** I tested the signed-to-unsigned correction on 2,401 combinations of boundary values. All matched the signed reference. One useful AVX2 counterexample is activations [127, 127] with weights [-128, -128]. The correct dot product is -32,512, but emulating the saturating pairwise intermediate gives 0 af…

## 63. HEIMDALL: Real-Time Underwater Marine Debris & Anomaly Detection with YOLOv8, PyTorch & PostGIS

- Date: Dec 27, 2026 2:52 pm
- Category: Showcase
- [Original contribution](https://devcommunity.amd.com/t/heimdall-real-time-underwater-marine-debris-anomaly-detection-with-yolov8-pytorch-postgis/11330/3)

**Visible excerpt:** Interesting project, Yogesh! Since the output feeds a geospatial dashboard, I would extend the evaluation beyond tile-level mAP. With overlapping sonar tiles, the same object may appear in two detections; conversely, an object near a tile edge can lose its shadow context. A useful acceptance test wo…

## 64. RX 7900 XTX batch-1 GEMV: a 2 KB-aligned row stride halves the bandwidth, and the default Tensile kernel has StaggerU off

- Date: Dec 27, 2026 2:35 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/rx-7900-xtx-batch-1-gemv-a-2-kb-aligned-row-stride-halves-the-bandwidth-and-the-default-tensile-kernel-has-staggeru-off/11319/6)

**Visible excerpt:** Thanks for measuring this, Salah! That answers my question nicely. From your numbers, 192–195 ms / 4.28 ms per token gives a break-even around 45–46 tokens for re-padding. At load time, 15–35 ms gives roughly 4–9 tokens. The 23 MiB permanent cost versus the 1 GB temporary re-padding peak is also an …

## 65. RX 7900 XTX decode GEMV at batch 1 to 16: llama.cpp's HIP kernels, vLLM's wvSplitK, and our own, with weights read from DRAM

- Date: Dec 27, 2026 1:52 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/rx-7900-xtx-decode-gemv-at-batch-1-to-16-llama-cpps-hip-kernels-vllms-wvsplitk-and-our-own-with-weights-read-from-dram/11343/3)

**Visible excerpt:** Really useful to see the whole-model numbers alongside the rotating-weight benchmark. Converting your Q4_0 results to latency gives 6.96 ms/token at depth 0 with FA, 8.20 ms at depth 4096 with FA, versus 12.66 ms without it. That is a 4.46 ms/token FA benefit at depth 4096. For the graph experiment …

## 66. Project Aevum | Building Sovereign AI Infrastructure for Persistent Intelligence

- Date: Dec 27, 2026 12:52 pm
- Category: Showcase
- [Original contribution](https://devcommunity.amd.com/t/project-aevum-building-sovereign-ai-infrastructure-for-persistent-intelligence/11327/4)

**Visible excerpt:** Glad to hear that, Nicholas! One practical test would be to grant a capability, take a memory snapshot, revoke it, then restore the snapshot under a different model. The invariant is that the revoked operation remains denied, even if the restored memory still contains evidence of the old grant. A se…

## 67. FP32 reduction verification: 400 CPU control trials before benchmarking HIP

- Date: Dec 27, 2026 11:52 am
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/fp32-reduction-verification-400-cpu-control-trials-before-benchmarking-hip/11310/12)

**Visible excerpt:** Thanks Sardor, the polynomial fingerprint is a much stronger basis than assuming SplitMix64 is uniformly random. I checked Ahmed’s per-block idea using exact modular arithmetic on CPU: N=12,291, block size 256, p=2^61-1, r=37. The 49 slots occupy just 392 bytes. Exchanging index 255 and 256 between …

## 68. ACE-SILIX: Building a Custom GPU Language (.slx), HIPRTC Compiler, and Adaptive Execution Engine on AMD GPUs

- Date: Dec 27, 2026 10:52 am
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/ace-silix-building-a-custom-gpu-language-slx-hiprtc-compiler-and-adaptive-execution-engine-on-amd-gpus/11232/28)

**Visible excerpt:** Thanks Ahmed! It’s encouraging to see the fingerprint now wired into the actual calibration path. I would separate three things in the cache: binary compatibility, algorithm eligibility, and measured performance. A kernel could still load correctly after a topology change but no longer be the fastes…

## 69. ACE-SILIX: Building a Custom GPU Language (.slx), HIPRTC Compiler, and Adaptive Execution Engine on AMD GPUs

- Date: Dec 26, 2026 5:17 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/ace-silix-building-a-custom-gpu-language-slx-hiprtc-compiler-and-adaptive-execution-engine-on-amd-gpus/11232/20)

**Visible excerpt:** We should be in a team for the AMD Global Physical AI Safety Challenge. Let me know if you want to join. My Discord is wlmoi.

## 70. FP32 reduction verification: 400 CPU control trials before benchmarking HIP

- Date: Dec 26, 2026 3:37 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/fp32-reduction-verification-400-cpu-control-trials-before-benchmarking-hip/11310/9)

**Visible excerpt:** Thanks Sardor, the Prouhet-Tarry-Escott connection explains exactly why adding another moment is not a robust fix. I checked the specific collision {10,14,15} vs {11,12,16} using SplitMix64(i XOR seed) with uint64 wraparound: both sets have sum 39 and sum of squares 521, but the hashed sums differed…

## 71. ACE-SILIX: Building a Custom GPU Language (.slx), HIPRTC Compiler, and Adaptive Execution Engine on AMD GPUs

- Date: Dec 26, 2026 3:25 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/ace-silix-building-a-custom-gpu-language-slx-hiprtc-compiler-and-adaptive-execution-engine-on-amd-gpus/11232/18)

**Visible excerpt:** Thanks Ahmed and Sardor, this is a really useful follow-up. One small detail for the eligibility matrix: I would compare the actual supported algorithm ID sets, not just their counts. Returning to 1,714 candidates at lda=4160 does not necessarily mean the same 136 algorithms were recovered. The set …

## 72. Project Aevum | Building Sovereign AI Infrastructure for Persistent Intelligence

- Date: Dec 26, 2026 9:24 am
- Category: Showcase
- [Original contribution](https://devcommunity.amd.com/t/project-aevum-building-sovereign-ai-infrastructure-for-persistent-intelligence/11327/2)

**Visible excerpt:** The separation between model-independent identity and independently enforced governance is particularly interesting. From a verification perspective, I would test whether replacing the reasoning model leaves authorization decisions unchanged for identical requests. For example, replay the same denie…

## 73. RX 7900 XTX batch-1 GEMV: a 2 KB-aligned row stride halves the bandwidth, and the default Tensile kernel has StaggerU off

- Date: Dec 26, 2026 9:13 am
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/rx-7900-xtx-batch-1-gemv-a-2-kb-aligned-row-stride-halves-the-bandwidth-and-the-default-tensile-kernel-has-staggeru-off/11319/4)

**Visible excerpt:** Thanks for the detailed follow-up, Salah! I calculated the storage overhead for your 14,336 × 4,096 FP16 matrix. Padding by eight elements costs only 0.219 MiB, or 0.195% of the original weight storage, while padding by 64 costs 1.75 MiB. Since both delivered similar decode throughput, the smaller p…

## 74. ACE-SILIX: Building a Custom GPU Language (.slx), HIPRTC Compiler, and Adaptive Execution Engine on AMD GPUs

- Date: Dec 26, 2026 1:11 am
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/ace-silix-building-a-custom-gpu-language-slx-hiprtc-compiler-and-adaptive-execution-engine-on-amd-gpus/11232/14)

**Visible excerpt:** Thanks Ahmed, these new measurements are really useful. I ran a small address-enumeration check on Sardor’s proposed 4096-column FP16 sweep, assuming an aligned base pointer. For lda=4096, 4097, 4104 and 4160, the byte strides are 8192, 8194, 8208 and 8320 respectively. The numbers of distinct colum…

## 75. FP32 reduction verification: 400 CPU control trials before benchmarking HIP

- Date: Dec 26, 2026 1:02 am
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/fp32-reduction-verification-400-cpu-control-trials-before-benchmarking-hip/11310/7)

**Visible excerpt:** Thanks, Sardor! I implemented your two-checksum suggestion and tested it at N = 12,291. The expected index sum is 75,528,195, while the sum of squares is 618,852,853,765. Across 300,000 randomized fault-injection cases involving one, two, or three distinct drop-and-duplicate pairs, the combined …

## 76. FP32 reduction verification: 400 CPU control trials before benchmarking HIP

- Date: Dec 25, 2026 8:46 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/fp32-reduction-verification-400-cpu-control-trials-before-benchmarking-hip/11310/5)

**Visible excerpt:** Thanks, Sardor! I went back to the actual HIP source to check this. At N = 12,291, the largest block size is 256, producing 49 partial sums. Both reduction trees have eight structural levels, but the first two levels of the final tree only add padded zeros. This gives an effective rounding depth of …

## 77. FP32 reduction verification: 400 CPU control trials before benchmarking HIP

- Date: Dec 25, 2026 5:08 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/fp32-reduction-verification-400-cpu-control-trials-before-benchmarking-hip/11310/3)

**Visible excerpt:** I see what you mean, Sergey! That bound removes accumulation order as a source of rounding error, since every partial sum stays within the exactly representable integer range of FP32. I ran an additional AI-assisted CPU-side emulation using Math.fround after each addition. All 400 reductions of 100…

## 78. ACE-SILIX: Building a Custom GPU Language (.slx), HIPRTC Compiler, and Adaptive Execution Engine on AMD GPUs

- Date: Dec 25, 2026 1:27 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/ace-silix-building-a-custom-gpu-language-slx-hiprtc-compiler-and-adaptive-execution-engine-on-amd-gpus/11232/11)

**Visible excerpt:** Thanks, Sardor! That’s a good point. For FP16, lda=129 gives a 258-byte column stride, whereas 128, 136 and 144 preserve 16-byte column alignment if the base pointer is aligned. I think the useful distinction is whether the stride changes the available algorithms or just the performance of an otherw…

## 79. Batch-1 decode on RX 7900 XTX: TunableOp gives 1.37x on Llama-3-8B, but HF generate() hides it

- Date: Dec 25, 2026 11:50 am
- Category: Showcase
- [Original contribution](https://devcommunity.amd.com/t/batch-1-decode-on-rx-7900-xtx-tunableop-gives-1-37x-on-llama-3-8b-but-hf-generate-hides-it/11293/6)

**Visible excerpt:** Thanks for following through on this, Salah! The fact that each saved CSV replays within one percentage point is a really useful distinction. Your results suggest that repeatability of the benchmark itself wasn’t the issue; the tuning workload was selecting kernels under a different memory regime fr…

## 80. ACE-SILIX: Building a Custom GPU Language (.slx), HIPRTC Compiler, and Adaptive Execution Engine on AMD GPUs

- Date: Dec 25, 2026 11:41 am
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/ace-silix-building-a-custom-gpu-language-slx-hiprtc-compiler-and-adaptive-execution-engine-on-amd-gpus/11232/8)

**Visible excerpt:** Thanks for actually running the follow-up, Ahmed! I really like that the planner kept the default heuristic on the smaller boundary cases while still finding measurable end-to-end improvements on the larger shapes. I think another interesting test would be to keep the GEMM shape fixed while changin…

## 81. Building Practical AI Automation Agents & Workflows with Open-Weight Models and ROCm

- Date: Dec 25, 2026 12:26 am
- Category: Generative & Agentic AI
- [Original contribution](https://devcommunity.amd.com/t/building-practical-ai-automation-agents-workflows-with-open-weight-models-and-rocm/10881/5)

**Visible excerpt:** For a business agent, I’d also measure cost per successfully completed task rather than cost per token alone. A faster model can still be more expensive if invalid tool arguments trigger repeated inference calls. Testing identical workflows with injected timeouts and malformed tool responses would r…

## 82. Performance Profiling on AMD GPUs - Part 7: AI/PyTorch® Edition

- Date: Dec 25, 2026 12:17 am
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/performance-profiling-on-amd-gpus-part-7-ai-pytorch-edition/1550/3)

**Visible excerpt:** I think the next interesting comparison would be fixed-shape versus variable-shape training. A compiled workload can look excellent after warm-up, but changing input shapes may trigger additional compilation. Tracking recompilation events alongside step latency would help determine whether the stead…

## 83. Running QLoRA Fine-Tuning on RDNA Workstations Without Blowing VRAM

- Date: Dec 25, 2026 12:10 am
- Category: AI & Machine Learning
- [Original contribution](https://devcommunity.amd.com/t/running-qlora-fine-tuning-on-rdna-workstations-without-blowing-vram/1625/3)

**Visible excerpt:** One thing I’d add is measuring peak memory separately during the forward pass, backward pass, and optimizer step. Even when the base weights are frozen, activations can become the limiting factor as context length increases. Comparing torch.cuda.max_memory_allocated() with max_memory_reserved() on R…

## 84. ACE-SILIX: Building a Custom GPU Language (.slx), HIPRTC Compiler, and Adaptive Execution Engine on AMD GPUs

- Date: Dec 25, 2026 12:01 am
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/ace-silix-building-a-custom-gpu-language-slx-hiprtc-compiler-and-adaptive-execution-engine-on-amd-gpus/11232/6)

**Visible excerpt:** I think an interesting verification case would be the boundary between two kernel-selection regimes. For example, test tensor dimensions just below, at, and above a tile boundary, then compare the selected kernel against a reference at matched precision. This could expose cases where nearest-neighbo…

## 85. Find the Hot Spot, Fix the Kernel: An Instinct Performance Engineering Roundup

- Date: Dec 24, 2026 11:46 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/find-the-hot-spot-fix-the-kernel-an-instinct-performance-engineering-roundup/10910/3)

**Visible excerpt:** I think the distinction between GEMM-only speedup and application speedup is especially important here. For example, if a kernel accounts for 30% of total execution time, making it 2.4x faster gives an end-to-end speedup of only about 1.21x, assuming everything else stays unchanged. I’d compare the …

## 86. VORYTAL — vendor-independent compute migration & verification platform, starting with CUDA→ROCm

- Date: Dec 24, 2026 11:36 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/vorytal-vendor-independent-compute-migration-verification-platform-starting-with-cuda-rocm/1091/3)

**Visible excerpt:** I think the 611 million validated elements would be even more informative alongside a breakdown by operation, precision, input distribution and edge case. A large tensor can contribute millions of elements while exercising just one execution path. Reporting coverage by kernel contract would make the…

## 87. Hipbridge : Repo recognizes CUDA kernels, swaps in verified AMD/Triton implementations, proves correctness numerically

- Date: Dec 24, 2026 11:28 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/hipbridge-repo-recognizes-cuda-kernels-swaps-in-verified-amd-triton-implementations-proves-correctness-numerically/1010/6)

**Visible excerpt:** I like that the verifier checks the original kernel before accepting a replacement. One additional check could be metamorphic testing alongside the FP64 oracle: for softmax, add the same representable constant to every logit in a row, then check that the output remains unchanged within tolerance. Th…

## 88. FP64 and FP32 Emulation in hipBLASLt on AMD GPUs

- Date: Dec 24, 2026 11:18 pm
- Category: HPC & Infrastructure
- [Original contribution](https://devcommunity.amd.com/t/fp64-and-fp32-emulation-in-hipblaslt-on-amd-gpus/11255/3)

**Visible excerpt:** I think an interesting verification case would be to keep the GEMM dimensions fixed while changing only the input dynamic range. The article mentions that Ozaki II selects the number of moduli based on the inputs, so two matrices of identical dimensions may have quite different emulation costs. I’d …

## 89. FP32 reduction verification: 400 CPU control trials before benchmarking HIP

- Date: Dec 24, 2026 11:04 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/fp32-reduction-verification-400-cpu-control-trials-before-benchmarking-hip/11310)

**Visible excerpt:** I wanted to explore numerical verification before comparing the performance of HIP reduction kernels. I had an AI-assisted C++ test harness run a controlled experiment on a cloud CPU reporting AMD EPYC 7763, compiled with GCC 14.2.0 and -O2 -fno-fast-math. The question: Can a correct sequence of FP…

## 90. Porting CUDA Kernels to HIP: A Practical Migration Checklist

- Date: Dec 24, 2026 10:10 pm
- Category: Libraries & Compilers
- [Original contribution](https://devcommunity.amd.com/t/porting-cuda-kernels-to-hip-a-practical-migration-checklist/1615/4)

**Visible excerpt:** I’d also include test cases with input sizes of 31, 32, 33, 63, 64 and 65 elements. A ported reduction kernel can compile successfully while still producing incorrect results at wavefront boundaries. Testing against a CPU reference would make the migration checklist more useful.

## 91. PYNQ.remote with GNU/Octave

- Date: Dec 24, 2026 9:55 pm
- Category: Learn
- [Original contribution](https://devcommunity.amd.com/t/pynq-remote-with-gnu-octave/11133/3)

**Visible excerpt:** I think this could also become a useful hardware verification workflow. Since Octave already generates the equalization coefficients, it would be interesting to compare the FPGA output against a fixed-point software reference using the same input vectors. That could help separate quantization errors…

## 92. Building Zero-Copy Data Pipelines on AMD Kria SOMs for Edge Vision

- Date: Dec 24, 2026 9:22 pm
- Category: Embedded & Edge
- [Original contribution](https://devcommunity.amd.com/t/building-zero-copy-data-pipelines-on-amd-kria-soms-for-edge-vision/1620/3)

**Visible excerpt:** I think buffer ownership is another important part of zero-copy pipelines. If a camera buffer is reused before the accelerator finishes reading it, you could get corrupted frames even though throughput looks fine. I’d test with frame sequence IDs and deliberately delay the consumer to verify that bu…

## 93. PYNQ v4.1 (Hamilton) Release

- Date: Dec 24, 2026 9:10 pm
- Category: Announcements
- [Original contribution](https://devcommunity.amd.com/t/pynq-v4-1-hamilton-release/11288/2)

**Visible excerpt:** I’m particularly interested in the multi-board support with asynchronous DMA waits. I think a useful tutorial would be to run the same accelerator test vectors on multiple boards from one Python process, compare each result against a golden reference, then demonstrate how to handle a timeout on one …

## 94. PyTorch on MI300X (ROCm 7.2): torch.compile YOLOv8n 12.76ms eager vs 10.95ms compiled — is that typical?

- Date: Dec 24, 2026 9:01 pm
- Category: AI & Machine Learning
- [Original contribution](https://devcommunity.amd.com/t/pytorch-on-mi300x-rocm-7-2-torch-compile-yolov8n-12-76ms-eager-vs-10-95ms-compiled-is-that-typical/11258/6)

**Visible excerpt:** I think it would also be worth checking numerical correctness across the compilation modes. With the same images, compare the raw eager and compiled outputs using torch.testing.assert_close with appropriate tolerances, then evaluate detection accuracy after NMS. A faster inference path is only valua…

## 95. From Field to Robot: Open-Source AI for Indian Agriculture, Flood Resilience & Low-Cost STEM Robotics

- Date: Dec 24, 2026 8:54 pm
- Category: Showcase
- [Original contribution](https://devcommunity.amd.com/t/from-field-to-robot-open-source-ai-for-indian-agriculture-flood-resilience-low-cost-stem-robotics/11294/4)

**Visible excerpt:** I think your wafer image restoration project is particularly interesting. If the dataset contains multiple patches from the same wafer, I’d split training and testing by wafer ID before extracting patches. I’d also evaluate whether small defects remain visible after restoration, rather than relying …

## 96. Cosmos on the AMD Versal

- Date: Dec 24, 2026 8:48 pm
- Category: Projects & Demos
- [Original contribution](https://devcommunity.amd.com/t/cosmos-on-the-amd-versal/11295/6)

**Visible excerpt:** I like how you validated the FPGA results against an FP64 reference. One additional test I think would be interesting is to shuffle the order of the same bodies, then restore the original ordering before comparing the computed forces. Since the kernel accumulates forces in blocks of 256, this could …

## 97. Token Lab benchmarking: how do you separate TTFT from total latency in your baselines?

- Date: Dec 24, 2026 8:37 pm
- Category: Applications & Models
- [Original contribution](https://devcommunity.amd.com/t/token-lab-benchmarking-how-do-you-separate-ttft-from-total-latency-in-your-baselines/11256/5)

**Visible excerpt:** I think there’s one small measurement detail worth checking when streaming responses. A streamed chunk may contain several tokens, so counting chunks as tokens could distort inter-token latency. I’d calculate TPOT using the actual output token count, when available, and the timestamp of the final to…

## 98. SM 6.10 LinAlg on RX 9060 XT (26.20.12.04): FP16→FP32 crashes driver compiler, 1-thread group gives NaN

- Date: Dec 24, 2026 8:23 pm
- Category: General Discussion & Support
- [Original contribution](https://devcommunity.amd.com/t/sm-6-10-linalg-on-rx-9060-xt-26-20-12-04-fp16-fp32-crashes-driver-compiler-1-thread-group-gives-nan/11138/5)

**Visible excerpt:** I think another useful test would be to keep numthreads(64,1,1) but let only thread 0 execute the matrix operation, rather than just restricting the output write to thread 0. Comparing that against the one-thread group with identical inputs could help distinguish a group-size-dependent compiler issu…

## 99. Batch-1 decode on RX 7900 XTX: TunableOp gives 1.37x on Llama-3-8B, but HF generate() hides it

- Date: Dec 24, 2026 5:00 pm
- Category: Showcase
- [Original contribution](https://devcommunity.amd.com/t/batch-1-decode-on-rx-7900-xtx-tunableop-gives-1-37x-on-llama-3-8b-but-hf-generate-hides-it/11293/4)

**Visible excerpt:** I think the variation between your three TunableOp runs is particularly interesting. Would it help to save each run’s tuning CSV, then benchmark each saved configuration with PYTORCH_TUNABLEOP_TUNING=0? Keeping the rotating weight pool identical could help distinguish kernel selection variability fr…

## 100. Which One-Click notebook should a beginner try first on a plain laptop?

- Date: Dec 24, 2026 3:20 pm
- Category: AI Developer Program
- [Original contribution](https://devcommunity.amd.com/t/which-one-click-notebook-should-a-beginner-try-first-on-a-plain-laptop/11281/4)

**Visible excerpt:** Hi! I think all-MiniLM-L6-v2 would be a good next step. It turns sentences into numerical vectors instead of generating text. In my recent AMD notebook run, four sentences produced four 384-dimensional embeddings and a 4 × 4 similarity matrix. A simple experiment would be to write three sentences ab…

## 101. Seeking Help & Guidance for Mining Safety Software Development

- Date: Dec 24, 2026 3:12 pm
- Category: AI Developer Program
- [Original contribution](https://devcommunity.amd.com/t/seeking-help-guidance-for-mining-safety-software-development/11291/4)

**Visible excerpt:** Hi Mohammad! I think a useful first milestone would be a reliable monitoring dashboard before introducing AI. I’m working on an environmental noise monitoring project at ITB, where one important design decision is how to handle missing sensor readings. I’d suggest timestamping every record, bufferin…

## 102. How to Complete the AMD 1-Click Hugging Face Notebook Activity and Claim 200 Points?

- Date: Dec 24, 2026 3:02 pm
- Category: AI Developer Program
- [Original contribution](https://devcommunity.amd.com/t/how-to-complete-the-amd-1-click-hugging-face-notebook-activity-and-claim-200-points/10856/10)

**Visible excerpt:** I tried the Build menu route today with all-MiniLM-L6-v2. The notebook generated four 384-dimensional embeddings and a 4 × 4 similarity matrix. I also checked model.device, which returned cuda:0, and torch.version.hip, which returned 7.17.26434, confirming it was actually running on ROCm. I think th…

## 103. Video module completion not registering in 6 AI Academy courses — module stays NOT STARTED, lab and quiz locked

- Date: Dec 24, 2026 2:55 pm
- Category: AI Academy
- [Original contribution](https://devcommunity.amd.com/t/video-module-completion-not-registering-in-6-ai-academy-courses-module-stays-not-started-lab-and-quiz-locked/11201/6)

**Visible excerpt:** Hi Fitra and Seed_EX, I checked my Academy account today and the affected courses now show 100% on my side. I think it would be worth checking whether your course curriculum has updated before replaying the videos again. If the player says Passed but the curriculum still shows Not Started, those are…

## 104. My ROCm Certified Associate Journey: Setup, Labs, and What Actually Tripped Me Up

- Date: Dec 20, 2026 9:43 am
- Category: AI Developer Program
- [Original contribution](https://devcommunity.amd.com/t/my-rocm-certified-associate-journey-setup-labs-and-what-actually-tripped-me-up/11162/3)

**Visible excerpt:** 恭喜你拿到 ROCm 认证！ 我很喜欢你没有只分享顺利的部分，也把自己卡住的地方写了下来。对刚入门的人来说，知道「原来别人也在这里卡过」，有时候比知道下一条命令是什么更让人安心。 我觉得最实用的是你验证环境的那一步：把「装的是 ROCm 版 PyTorch」和「PyTorch 真的能用到 GPU」分开确认。以后遇到环境问题，就知道该从哪里查起了。谢谢你把自己摸索出来的经验留给后来的人，期待看到你的下一篇学习笔记！

## 105. Two things I checked on an MI300X: is its FP32 really FP32, and why one FP16 GEMM runs at half speed

- Date: Dec 20, 2026 9:36 am
- Category: Showcase
- [Original contribution](https://devcommunity.amd.com/t/two-things-i-checked-on-an-mi300x-is-its-fp32-really-fp32-and-why-one-fp16-gemm-runs-at-half-speed/10929/6)

**Visible excerpt:** I think the most useful result here is that the apparent FP16 penalty nearly disappears with F.linear. If I’d only benchmarked x @ w with a contiguous [K, N] weight, I might have switched to BF16 to fix a slowdown my nn.Linear layers didn’t have in the first place. Did you try keeping matmul fixed …

## 106. Received my Tier 1 AMD Vault Reward

- Date: Dec 20, 2026 9:28 am
- Category: AI Developer Program
- [Original contribution](https://devcommunity.amd.com/t/received-my-tier-1-amd-vault-reward/1581/30)

**Visible excerpt:** Reallly cool wow   [Shaq's Excited Dance]

## 107. SONOMETRI Data QA: When Python Rules Help an LLM Stay Within Its Token Budget

- Date: Dec 13, 2026 10:20 am
- Category: Showcase
- [Original contribution](https://devcommunity.amd.com/t/sonometri-data-qa-when-python-rules-help-an-llm-stay-within-its-token-budget/10888/4)

**Visible excerpt:** Thanks, Hakob and Shweta. I’d keep checks like missing records, duplicates, and clipping in Python. At 2,048 output tokens, the raw-telemetry run produced no JSON to score, so the next test is to rerun the same cases at the same cap with lower reasoning effort, if Token Lab exposes that setting. I’d…

## 108. Regression model on finn

- Date: Dec 12, 2026 8:19 am
- Category: Support
- [Original contribution](https://devcommunity.amd.com/t/regression-model-on-finn/10505/3)

**Visible excerpt:** For regression, the key is to preserve a numerical output and its scale; the cyber-security tutorial is a binary classifier, so copying its final sigmoid/threshold/bipolar conversion will discard the continuous value you need. A practical route to try: Train with a quantized input and a final sig…

## 109. Can't Beat Free: Gemma 4 31B on AMD Token Lab, with a local chat page and an ADK agent

- Date: Dec 11, 2026 5:18 pm
- Category: Applications & Models
- [Original contribution](https://devcommunity.amd.com/t/cant-beat-free-gemma-4-31b-on-amd-token-lab-with-a-local-chat-page-and-an-adk-agent/1385/6)

**Visible excerpt:** Hi William, the first-token timing and token counters in your local chat UI caught my eye. In a small SONOMETRI test with Qwen on Token Lab, my raw-input run hit the output cap and returned no JSON, while the Python-first run returned a complete report. Both matched all eight synthetic cases once I …

## 110. SONOMETRI Data QA: When Python Rules Help an LLM Stay Within Its Token Budget

- Date: Dec 11, 2026 5:15 pm
- Category: Showcase
- [Original contribution](https://devcommunity.amd.com/t/sonometri-data-qa-when-python-rules-help-an-llm-stay-within-its-token-budget/10888)

**Visible excerpt:** A spike in a noise log tells me the measured level changed. It doesn’t tell me whether the source was a truck, wind, or something else. While building SONOMETRI, my ESP32-S3 noise-monitoring prototype, I wanted to check the data before asking an AI model to interpret it. On the firmware side, I wor…
