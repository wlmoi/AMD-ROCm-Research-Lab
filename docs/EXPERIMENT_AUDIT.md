# End-to-end reproducibility audit

Snapshot: January 1, 2027. All 66 case families in the [technical casebook](TECHNICAL_CASEBOOK.md) and all 10 [supplemental briefs](RESEARCH_NOTEBOOK.md) are accounted for here. Source links, historical numbers, assumptions, limitations and native follow-up steps are retained in those documents. Case numbers are the order of level-3 headings in the casebook; do not confuse these with the published contribution numbers (#1 through #110).

## Evidence and execution boundary

- P: Original published runnable code retained and executed.
- R: New deterministic host reconstruction, executed with assertions. It demonstrates the stated mechanism, but is not necessarily the historical fixture or original sample distribution. Historical and new observed values must not be conflated.
- A: Analytical calculation from stated parameters or external results, executable where the inputs are available. Not measured hardware performance.
- E: External hardware evidence only. No independent original hardware reproduction claimed here.
- U: Unrun proposal, missing original fixture/code or device-dependent measurement. The casebook documents the required next step.
- C: Non-experimental participation.

Run from repository root with Node.js 18 or later, no installation dependencies:

    node experiments/host_controls.js
    node experiments/published_numerical_controls.js
    node experiments/reconstructed_controls.js
    node experiments/supplemental_controls.js

The reconstructed suite was retrieved from GitHub after commit and executed in a host JS engine with the same deterministic source; all 41 assertion rows passed. This validates 39 numbered case families plus supplemental N2, not native experiments. The P and baseline R suites validate additional families 9 and 42. Case 3 includes both original and reconstructed controls. Native GPU benchmarking requires a matching AMD device, ROCm stack, exact tensors and launch parameters; no GPU run is represented by these scripts.

## Case-by-case traceability

Scripts: **RC** = [reconstructed_controls.js](../experiments/reconstructed_controls.js); **PC** = [published_numerical_controls.js](../experiments/published_numerical_controls.js); **HC** = [host_controls.js](../experiments/host_controls.js); **SC** = [supplemental_controls.js](../experiments/supplemental_controls.js). RC prints named case IDs and observed JSON, with fail-fast checks. For cases with multiple historical experiments, an R label does not imply every historic sub-experiment is reconstructed; consult the original casebook for additional fixture-specific work.

| Case | Topic | Type / executable | New observed result or gap |
|---:|---|---|---|
| 1 | Reduction | R RC | 200 exact ones; cancellation 0 to 258, new shuffle seed; SC: reconstructed 400 signed sums, 118 boundaries, 236 first and 236 final-stage faults. Source-matched HIP reduction tree still requires the original source. |
| 2 | Fingerprints | R RC | Moment collision [3,39,521], distinct polynomial fingerprints; SC: 245 slot checks, 10,000 SplitMix seeds, 10,081 modular products, 300,000 sampled moment faults; new seed and fixture. |
| 3 | FMA | P PC, R RC | Original 4096 one-round exact, 2 separate exact; 1448 zeros. New 128 odd sweep differences. |
| 4 | Mixed precision | R RC | FP16 zeros 16 to 6 after scaling; BF16 zero count 0; overflow confirmed by range. |
| 5 | FP8 cancellation | R RC | Normalized error 0.000244140625, relative max 14.6721 on new perturbation grid; SC: exact three FNUZ rows, all 128 conditioning cases, 40 relative error >1; scalar emulation. |
| 6 | Packed FP16 | R RC | 8 low-duplicate, 8 high-duplicate, 16 swap faults in 16 one-hot controls. |
| 7 | Fixed point rounding | R RC | 128 differences, 17 saturated. |
| 8 | Signed dot | R RC | 2401/2401 scalar identity; SC: signed -32512 versus saturated intermediate 0, group scale error4064 vs exact0; real instruction execution pending. |
| 9 | Masked attention | P PC | Four tile sizes, 1024/1024 each; empty rows zero; max error below 1e-6. |
| 10 | Softmax invariant | U | FP64 oracle and backend needed, proposal only. |
| 11 | Ozaki modular count | U | Actual implementation input range/selected modulus telemetry required. |
| 12 | Wavefront portability | U | Native wave size and mapping required. |
| 13 | Split-K epilogue | R RC + E | 448 cases, 336 faults on different split/bias grid; external gfx1100 checks not repeated. |
| 14 | Alignment and eligibility | R RC + U | Byte strides 8192,8194,8208,8320; actual algorithm eligibility/cache data needed. |
| 15 | Tuning selection bias | R RC | 2000 searches, 1843 apparent gains >=2%, 0 held-out; mean 2.7036%, new seed/noise generator. |
| 16 | Hyperloom economics | A RC + E | 69.6551 GPU-hour break-even, calculated from external rates. |
| 17 | Noncontiguous output | R RC | 9/9 sentinel fixtures detect contiguous mutation. |
| 18 | Decode depth | A RC + E | 4.46 ms difference from reported data, no native timing. |
| 19 | Repadding | A RC + E | 0.21875 MiB added for eight FP16 elements/row. |
| 20 | TunableOp | A RC + E | 201.3085 tok/s arithmetic from batch4 external latency. |
| 21 | Dynamic shapes | U | Compiler telemetry and representative shape distribution needed. |
| 22 | QLoRA peaks | U | Runtime allocator/optimizer traces required. |
| 23 | Amdahl | A RC | 1.212121 speedup from stated assumptions. |
| 24 | Coverage vs element count | U | Kernel path and negative-control logs absent. |
| 25 | Compiled YOLO | U | Exact detector model and matched inputs needed. |
| 26 | Shader isolation | U | Actual HLSL shader and AMD device required. |
| 27 | FP16 layout | E/U | Same physical strides and kernel path on device needed. |
| 28 | Continuation predicate | R RC + HC | 36 unsafe out of 60 new mixed cases; 64 target-phase checks, 32 broad false accepts. |
| 29 | TTFT/TPOT | R RC | 100 correct vs 76.923 tokens/sec for 10-token fixture. |
| 30 | Paged KV ownership | R RC | 256 isolated COW pages, 256 naive corruptions; actual allocator pending. |
| 31 | Cache ordering | A RC + E | Sequential rate crossover 0.900189; 80% independent 123.142 vs105.782 tok/s. Actual trace-dependent. |
| 32 | RAG bucketing | R RC | New 128 lengths: 8704 useful/sorted,12288 mixed slots. |
| 33 | MoE alignment | R RC | 168/168 safe, 53 raw partitions exceed alignment-aware cap on new grid. |
| 34 | Stale adapter | R RC | 128/128 independent version checks detect stale agreement on nonzero input. |
| 35 | Zero-failure bound | A RC | 25.8866% one-sided bound for 10 independent trials. |
| 36 | Deadline goodput | R RC | Batch2/8 333.519/331.309 req/s; 120/30 finish <=10ms in explicit batch wait policy. |
| 37 | Expert cache fairness | R RC + E | Shared misses 64/64; reserved 1/64, B misses256 both. Hardware author data distinct. |
| 38 | Context sizing | A RC + E | 24 KiB/token from reported two points. |
| 39 | Prefix cache | A RC | 0.7425 fraction of tokens reused for fixed assumptions. |
| 40 | Teacher-forced generation | U | Frozen model/token IDs and logits needed. |
| 41 | ROCm smoke | U (historical own run) | MiniLM notebook and AMD runtime need repeat, original result archived. |
| 42 | Unequal shards | R HC | 128 variance and 256 weighted gradient checks. |
| 43 | Aliasing | R RC | 128 stale independent clones detected using typed-array views. |
| 44 | Worst-frame PSNR | A RC | 15.1851 dB gap for 33 frames with concentrated error. |
| 45 | Resume | R RC | 19 complete-state passes and 19 partial-state divergences. |
| 46 | Weight merge | E/A | Actual endpoint table and model checkpoint needed for independent reproduction. |
| 47 | Wafer grouping | U | Dataset/wafer IDs needed. |
| 48 | N-body permutation | U | Kernel and exact initial positions needed. |
| 49 | PCM16 energy | A RC | Full-scale 6442450944000 requires43 bits; SC: 117/120 wraps in new explicit linear amplitude sweep. |
| 50 | Reset epoch | R RC | 256/256 new epoch matches. |
| 51 | Saturation mutations | R RC | 65536 signed exhaustive inputs; five new mutations detected 16384,8256,8128,32896,16641 times. |
| 52 | AXI handshake | R RC | 256 accepted-state FIR matches, 256 faulty-state differences in new all-stalled fixture. SC: 64 accepted beats, 159 cycles, 95 stalls using explicit reconstructed pattern. |
| 53 | CDC | R RC | Binary1792/2304 invalid, Gray0/512; no metastability proof. |
| 54 | Quantized saturation | R RC | 128/256 wrap mismatches. |
| 55 | Fixed-point equalizer | U | Exact coefficients/scaling and hardware data path required. |
| 56 | Buffer ownership | U | Producer/consumer implementation and fence behavior required. |
| 57 | Multi-board async | U | Physical boards and timeout trace needed. |
| 58 | FINN regression | U | Trained regression model and quantized outputs needed. |
| 59 | Agent role attribution | U | Frozen task set, models, actual factorial evaluations. |
| 60 | Atomic action | R RC | 768 interleavings, 512 naive duplicates; 768 atomic claims. Model cannot guarantee provider exactly-once. |
| 61 | Authorization | U | Actual grant/revoke implementation and side effects required. |
| 62 | Agent cost | U | Real cost, token, latency and accepted task logs required. |
| 63 | Sonar seam | U | Original survey/labels, tile overlaps and spatial matching needed. |
| 64 | Sensor telemetry | U | Actual stream outage and replay fixture needed. |
| 65 | SONOMETRI QA | U (historical own run) | Original Python auditor, synthetic input cases, raw Token Lab output and runtime repeat needed; no invented output. |
| 66 | Participation | C | Archive only. |

## Supplemental evidence briefs

| ID | Topic | Type, status |
|---|---|---|
| N1 | R9700 request batching | A SC, 32.22ms B4 vs26.99ms B8; first-four crossover1.3075ms, sample arrival intervals and second B4 step. [Source](https://devcommunity.amd.com/t/11293/10). |
| N2 | Vramkit reliability | A RC, approximately .009969 and .009994 upper limits respectively for 299/517 runs, under independence assumptions. |
| N3 | Qwen KV sizing | A SC, 96KiB/token, 18.6GB weights, 2GiB overhead; 16/24/48GiB budgets yield 0/51089/313233 estimated capacity. |
| N4 | Agent role attribution | R SC, illustrative 2x2 rates .60/.80/.65/.55, interaction -.30; not model evaluations. |
| N5 | Layout packing | A SC, 4096x4096x11008, 0.870077ms estimated saving, 180355072B traffic, 100/200/500/1000GB/s assumptions yield 3/2/1/1 uses. |
| N6 | Sonar calibration | R SC, 768 scalar controls; at .004 contrast 48/64 collisions for range4 vs0/64 for range1; field validation pending. |
| N7 | Stoker cache | A SC, external switch/throughput data imply 11.6002 switches per 1000 tokens if isolated; nine sensitivity cases. |
| N8 | Token accounting | R SC, 10/16 reversals when including all attempts; 1250 vs 1157.895 tokens/success example. |
| N9 | AITER crossover | A SC, four author TTFT/ITL arms over ten generation lengths, crossover113 tokens; analytical extrapolation only. |
| N10 | Continuation probe | R HC, 64/64 correct, 32 broad false accepts; also case28, not extra unique experiment. |

Additional new control N11 (not part of the ten archived briefs): SC fixed-denominator variation, 16/16 apparent reversals despite worse absolute error.

All ten supplemental briefs now have at least a representative runnable analysis/control, including N10 in HC. No native model, sonar or GPU performance repeat is implied. The supplemental script adds 16 named assertion rows spanning these follow-up fixtures.

## Audit outcome

Archive completeness and code reproducibility are different. All 110 contributions are indexed and available in full text, all 66 case families and 10 briefs are mapped. Runnable host evidence now covers 41 case families to at least a representative degree. Remaining cases and unported sub-experiments have explicit gaps; native hardware tests are not independently verified. Do not label this repository a fully reproduced native ROCm benchmark or use the number of assertions as the number of contributions.
