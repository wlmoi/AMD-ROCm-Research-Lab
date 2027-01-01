# Research notebook — supplemental analysis

These are AI-assisted preparation notes and analytical or host-side examples, not additional published AMD comments. The [community archive](COMMUNITY_ARCHIVE.md) is the index of published material; check each original link for later updates. Native measurements mentioned below belong to their source authors. No GPU benchmark was run by this notebook.

| Topic | Result or hypothesis | Evidence class | Source |
|---|---|---|---|
| R9700 request batching | 1.3075 ms crossover in a simplified single-step scheduling model; deployment workload must be measured. | Analytical | [Discussion](https://devcommunity.amd.com/t/11293) |
| Vramkit reliability | Zero failures in 299 independent runs gives an approximately 1% pointwise upper confidence bound; for nine simultaneous cells, 517 per cell using Bonferroni. | Analytical, binomial assumptions | [Discussion](https://devcommunity.amd.com/t/1215) |
| Qwen3-30B-A3B memory sizing | Estimated 96 KiB/token for KV cache with stated model layout and 18.6 GB Q4 weights; allocations depend on runtime overhead and quantization format. | Analytical | [Community profile](https://devcommunity.amd.com/u/william_anthony/activity) |
| Agent-role attribution | 2×2 role assignments with common tasks and budget; identical aggregate pass rates can disguise main effects and interactions. | Synthetic design | [Harness](https://devcommunity.amd.com/t/11453) |
| Layout packing | From author-reported 82.5→102.4 TFLOPS, equivalent time savings ~0.87 ms; with assumed 200 GB/s effective bandwidth and ~180 MB read/write traffic the copy amortizes after about two uses. | Analytical on external measurements; not measured copy bandwidth | [GEMM discussion](https://devcommunity.amd.com/t/10929/8) |
| Sonar INT8 calibration | Representative calibration matters for small contrasts; compare recall by size/contrast and held-out survey datasets. | Synthetic quantization control, not field performance | [Discussion](https://devcommunity.amd.com/t/11330/5) |
| Stoker cache locality | Single-session restoration time 108.26→5.62 ms and measured aggregate 112.2→129.5 t/s are Tim's native data; decomposition into switch overhead vs locality requires trace controls. | External GPU results + analytical hypotheses | [Tim's response](https://devcommunity.amd.com/t/11367/7) |
| Agent token accounting | More tokens per attempt can use fewer tokens per successful independently verified task; include failed attempts and retries. | Synthetic analytical sweep | [Austin's response](https://devcommunity.amd.com/t/11453/7) |
| AITER backend crossover | TTFT + (N−1)×ITL suggests a crossover near 113 output tokens under constant ITL, based on Sardor's MI300X observations; measure across lengths to validate. | Analytical extrapolation from external GPU data | [Benchmark](https://devcommunity.amd.com/t/11131/3) |
| Continuation probe | 64 constructed scheduling traces: a check for shared IDs at any step falsely accepts 32 cases; target-phase predicate passes all 64. This models a validator, not the vLLM scheduler. | Executed synthetic control | [Sardor's reply](https://devcommunity.amd.com/t/1656/11) |

## Verified representative fixture suite

Run from the repository root:

	node experiments/host_controls.js

Reference execution on a host JavaScript engine (January 1, 2027):

	test                     result
	merge variance           128/128 passed
	weighted gradient mean   256/256 passed
	target phase assertion   64/64 passed
	broad same-ID false pass 32/64 detected

The 448 fixture cases are new, deterministic representative reconstructions for this repository. They are not a claim that the original discussion used identical implementation or hardware. The variance checks include the intentionally wrong within-shard-only merge as a negative control. The gradient fixture checks unequal 32/32/7 partitions. The scheduler fixture intentionally distinguishes target continuation from irrelevant later decode or earlier prefill. These controls are expected to run without dependencies; a failed assertion exits with an exception. For native GPU work, record hardware, toolchain, precision, exact shapes and launch settings, attributable raw measurements, and test correctness before comparing performance.
