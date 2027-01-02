# AMD ROCm Research Lab

**William Anthony, independent research and community engineering notes**

> Make performance claims falsifiable. Preserve correctness before optimizing execution.

This repository consolidates AMD Developer Community research on numerical correctness, GPU performance, AI inference, hardware verification, embedded systems and developer tooling. It is an independent personal portfolio, not an AMD-endorsed benchmark suite.

## Start here

| Resource | What it contains |
|---|---|
| [Community archive](docs/COMMUNITY_ARCHIVE.md) | Index of 110 published activity entries, exact source links and excerpts |
| [Full contributions](docs/FULL_CONTRIBUTIONS.md) | Complete expanded text of 110 entries, plain-text rendering; original links retain attachments and formatting |
| [Technical casebook](docs/TECHNICAL_CASEBOOK.md) | 65 technical case families plus one participation group, with method, evidence, limitations and next steps |
| [Research notebook](docs/RESEARCH_NOTEBOOK.md) | 10 supplementary preparation briefs; not extra published contributions |
| [Experiment audit](docs/EXPERIMENT_AUDIT.md) | All 66 case families and 10 briefs mapped to runnable tests, analytical calculations, external benchmarks or open reproduction gaps |

Snapshot: 11 December 2026 to 1 January 2027. 72 distinct topics, 20 forum categories. [Original community profile](https://devcommunity.amd.com/u/william_anthony/activity).

## Run the experiments

Node.js 18 or later. No external packages, API key, downloads or GPU required for these host controls.

    git clone https://github.com/wlmoi/AMD-ROCm-Research-Lab.git
    cd AMD-ROCm-Research-Lab
    node experiments/host_controls.js
    node experiments/published_numerical_controls.js
    node experiments/reconstructed_controls.js
    node experiments/supplemental_controls.js

All four scripts were retrieved from GitHub and independently executed in a JavaScript host on 1 January 2027. Assertion failures throw errors. The reconstructed suite covers 39 numbered case families with 41 passing named assertions, including two additional confidence calculations from supplemental N2. Together with baseline cases 9 and 42, this gives 41 of 65 technical case families at least representative host or analytical coverage. Some cases contain additional historical sub-experiments that are not yet reconstructed; the audit identifies these gaps. Native AMD GPU tests are separate and are not claimed to have been rerun.

| Verified fixture | Observed result |
|---|---|
| [Host controls](experiments/host_controls.js) | 128 merged-variance passes; 256 weighted-gradient passes; 256 naive-averaging failures detected; 64 target phase cases; 32 broad-predicate false accepts detected |
| [Published numerical controls](experiments/published_numerical_controls.js) | FMA: 4096 one-round exact, 2 separate exact, 1448 nonzero-to-zero; masked attention: four tile sizes, 1024/1024 each, max error 3.286168e-7, fully masked rows zero |
| [Reconstructed controls](experiments/reconstructed_controls.js) | 41 named assertion rows, including 65,536 exhaustive signed saturation inputs, 2,401 signed-dot combinations, 2,000 noisy tuner searches, 768 scheduler interleavings and 448 Split-K fixtures |
| [Supplemental controls](experiments/supplemental_controls.js) | 16 named assertion rows: 300,000 sampled moment faults, 10,081 modular products, 10,000 hash seeds, exact FP8 rows, PCM16 sweep, all supplemental briefs represented |

All 10 supplemental briefs have a runnable control or calculation, including illustrative models. The [GitHub Actions workflow](https://github.com/wlmoi/AMD-ROCm-Research-Lab/actions/workflows/host-reproducibility.yml) reruns all four suites on every push and pull request.

## Research themes and coverage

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

## Examples of community feedback

- [Stoker discussion](https://devcommunity.amd.com/t/11367/7): a host-side toy cache isolation test motivated an independent regression in [Stoker's multi-agent benchmark](https://github.com/TimGasch/stoker/blob/main/bench/multi_agent.py#L16-L31). The project author's GPU measurements are separate.
- [vLLM discussion](https://devcommunity.amd.com/t/1656/10): a follow-up corrected an overbroad predicate. The maintainer [stated an intention](https://devcommunity.amd.com/t/1656/11) to add equality and target-step cases, with credit. A merge is not claimed unless independently verified.
- [Parallel statistics](https://devcommunity.amd.com/t/11399/5): unequal shards require a between-shard correction, not simply summing within-shard M2.
- [Fused kernels](https://devcommunity.amd.com/t/11427/7): independent golden references must preserve view aliasing inside each run and check mutated inputs.
- [FP32 reduction](https://devcommunity.amd.com/t/fp32-reduction-verification-400-cpu-control-trials-before-benchmarking-hip/11310): exact controls isolate indexing and synchronization errors before attributing discrepancies to rounding.

## Evidence policy

1. Native measurements require device, environment, versions, workload, repetitions and raw outputs. Attribute third-party measurements to their source authors.
2. Host controls use deterministic fixtures, independent references where feasible, explicit negative controls and assertion gates. They are not HIP or ROCm performance benchmarks.
3. Analytical estimates retain units, formulas, assumptions and limitations. External timings are not converted into claimed own measurements.
4. Unrun proposals remain hypotheses. The full audit accounts for missing tools, unpublished inputs or native runs.
5. Preserve corrections and failed controls. New reproductions may intentionally use different fixtures, so note the differences rather than claiming identical historical results.

Only public contributions from the William Anthony account are archived. Other participants are credited through source links. Private messages, personal information, credentials and confidential project work are excluded. The archive is a snapshot, not a live mirror. Community activity should follow the [community rules](https://devcommunity.amd.com/t/amd-developer-forum-community-rules/140).

Portfolio: [wlmoi.vercel.app](https://wlmoi.vercel.app/). GitHub: [@wlmoi](https://github.com/wlmoi).

## Follow-up experiments (January 2027)

[Attention boundary and partial-merge controls](experiments/attention_boundary_controls.js), inspired by [Junwei Luo's feedback](https://devcommunity.amd.com/t/11426/2), extends the original scalar attention reproducer. Run `node experiments/attention_boundary_controls.js`.

On Node.js 22, 696 tiled cases and 2,784 two-part merges passed the guarded FP32 model against the direct FP64 reference. The unguarded model produced NaN in 480 nonempty rows and 24 entirely masked rows. Unguarded partial-state merges failed in all 96 both-empty cases; one-empty merges remained valid. Maximum absolute output error was 2.24e-7, and maximum LSE error was 3.03e-5. All-masked output zero with LSE negative infinity is a lab contract, not a universal API claim. These are scalar host checks only, not ROCm kernel, backward-pass, or performance measurements.
