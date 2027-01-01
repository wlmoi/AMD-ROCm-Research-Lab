# AMD ROCm Research Lab

**William Anthony · Independent research and community engineering notes**

> Make performance claims falsifiable. Preserve correctness before optimizing execution.

This repository consolidates my AMD Developer Community research on GPU computing, AI inference, numerical correctness, hardware verification and developer tooling. It is an independent personal portfolio, not an AMD-endorsed benchmark suite.

## Archive snapshot

| Coverage | Recorded value |
|---|---:|
| Activity entries | 110 |
| Distinct topics | 72 |
| Forum categories | 20 |
| Date range | 11 Dec 2026 – 1 Jan 2027 |

[Explore the complete contribution index](docs/COMMUNITY_ARCHIVE.md) · [Original community profile](https://devcommunity.amd.com/u/william_anthony/activity)

The archive contains links and visible excerpts of entries, including questions and brief social replies. It does not equate 110 posts with 110 completed research experiments. The linked original conversation is authoritative for full text, corrections, and subsequent responses.

## Research themes

| Theme | Focus |
|---|---|
| Numerical verification | FP32 reduction and FMA, mixed precision, rounding, saturation, nonzero thresholds, FP16/BF16 behavior |
| AI inference | Cache ownership, KV-cache correctness, model lifecycle, batching, token accounting, latency metrics |
| GPU performance | HIP migration, GEMM split-K, shape and alignment boundaries, memory traffic, benchmarking |
| RTL and FPGA | CDC, saturation arithmetic, state advancement, reset generations, independent golden references |
| Edge AI and embedded | Audio data QA, fixed-point accumulation, classification, buffering |
| Agent tooling | Deterministic replay, deduplication, reference-based testing, role allocation |

## Selected evidence and follow-up

- **LRU isolation:** [Stoker discussion](https://devcommunity.amd.com/t/11367/7). A host-side toy test motivated an independent regression now available in [Stoker's multi-agent benchmark](https://github.com/TimGasch/stoker/blob/main/bench/multi_agent.py#L16-L31). This is distinct from the project author's GPU measurements.
- **KV cache correctness:** [vLLM discussion](https://devcommunity.amd.com/t/1656/10). A follow-up corrected an earlier overly broad predicate, distinguishing exact equality from the longer-neighbor case. The maintainer [stated his intention](https://devcommunity.amd.com/t/1656/11) to add an equality case and same-step assertion, with credit. Implementation and credit are not claimed as merged until independently verified.
- **Parallel statistics:** [Data science discussion](https://devcommunity.amd.com/t/11399/5). Unequal shards require a between-shard correction, not simply summing within-shard M2 values.
- **Fused kernels:** [Kernel evaluation discussion](https://devcommunity.amd.com/t/11427/7). Independent golden references must preserve view aliasing inside each run and compare mutated input tensors.
- **Engine benchmarking:** [FP32 verification](https://devcommunity.amd.com/t/fp32-reduction-verification-400-cpu-control-trials-before-benchmarking-hip/11310). Exact controls help isolate indexing and synchronization defects before attributing discrepancies to floating-point rounding.

## Evidence policy

1. Native measurements: state device, environment, versions, exact workload, repetitions, and raw outputs. Attribute third-party measurements to the original author.
2. Host-side controls: deterministic synthetic inputs and golden reference, explicit error injection and expected outputs. Do not describe them as HIP, ROCm or GPU performance data.
3. Analytical estimates: identify assumptions, use units and formulas, report limits and sensitivity.
4. Unrun proposals: mark as open hypotheses; never claim results that are not demonstrated.
5. Record corrections alongside earlier claims; do not delete unfavorable outcomes.

## Reproducing research

Read the original linked discussion for each fixture, then reproduce the exact inputs, reference, and observed result. Independent host controls should run before native GPU experiments. Workload-specific benchmarking requires appropriate AMD hardware and an explicitly recorded ROCm toolchain. No native hardware results from third parties are presented as my own.

## Scope and attribution

Only public contributions under William Anthony's account are indexed. Other participants' work is credited by linking its source. Private messages, personal details, credentials and confidential project material are excluded. The archive is a snapshot, not a live mirror. New contributions should be recorded only after personal publication and checked against the community's [rules](https://devcommunity.amd.com/t/amd-developer-forum-community-rules/140).

Portfolio: [wlmoi.vercel.app](https://wlmoi.vercel.app/) · [GitHub @wlmoi](https://github.com/wlmoi)
