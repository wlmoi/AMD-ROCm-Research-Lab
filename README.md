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

The original archive is an index. The [full expanded contribution record](docs/FULL_CONTRIBUTIONS.md) preserves all 110 texts (plain-text rendering). The [technical casebook](docs/TECHNICAL_CASEBOOK.md) organizes these into 65 technical case families plus one non-experimental participation group with no missing or double-counted source entries. The [supplemental notebook](docs/RESEARCH_NOTEBOOK.md) contains ten separate preparation briefs; they are not counted as additional published contributions. The linked original conversation remains authoritative for canonical formatting, attachments, corrections and further discussion.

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

## Knowledge base coverage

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

## Reproduction status

These scripts were independently rerun in a host JavaScript engine on 1 January 2027; they are not native GPU benchmarks.

| Runnable fixture | Observed result |
|---|---|
| [host_controls.js](experiments/host_controls.js) | 128/128 merged variance; 256/256 weighted gradient; 64/64 target-phase assertion; 32 false passes from broad shared-ID check |
| [published_numerical_controls.js](experiments/published_numerical_controls.js) FMA | 4096/4096 one-round exact; 2/4096 separate-round exact; 1448 nonzero-to-zero; 4096/4096 tolerance and control checks |
| Same script, masked attention | 4 tile sizes × 1024 rows pass guarded FP64 comparison; max absolute error 3.286168e-7; 256 fully masked rows return exact zero at each tile size |

Run locally with Node.js: 

    node experiments/host_controls.js
    node experiments/published_numerical_controls.js

For the remaining case families, the original evidence is documented in the casebook/full archive. Source descriptions are not equivalent to an independently rerun repository experiment. Native ROCm performance and hardware correctness remain separate future validation gates.
