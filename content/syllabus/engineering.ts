/**
 * ML engineering, Distributed systems and cloud, Data engineering, MLOps,
 * Hardware and HPC, and Security and reliability: each module sized from its
 * concepts.
 */
import { lesson, plan } from "./make";

export const ML_ENGINEERING = [
  plan(
    "ml-engineering-1",
    "Seven lessons: arrays, broadcasting, views and strides, einsum, tensors on devices, autograd, and modules with data loaders. Each is two concepts of writing numerical code that runs at the speed of the hardware.",
    [
      lesson(
        "mle-arrays",
        "NumPy arrays",
        ["mle.arrays", "Arrays: shapes, dtypes and axes"],
        ["mle.vectorisation", "Vectorisation: whole-array operations in place of loops"],
      ),
      lesson(
        "mle-broadcasting",
        "Broadcasting",
        ["mle.broadcasting", "The broadcasting rules"],
        ["mle.reductions", "Reductions along an axis, and keepdims"],
      ),
      lesson(
        "mle-strides",
        "Views, copies and strides",
        ["mle.indexing", "Basic and fancy indexing"],
        ["mle.strides", "Views, copies and strides"],
      ),
      lesson(
        "mle-einsum",
        "einsum",
        ["mle.einsum", "einsum: contractions written by their indices"],
        ["mle.shape-reasoning", "Reasoning about shapes in batched code"],
      ),
      lesson(
        "mle-tensors",
        "PyTorch tensors",
        ["mle.tensors", "Tensors, dtypes and devices"],
        ["mle.gpu-transfers", "Moving data to the GPU, and synchronisation"],
      ),
      lesson(
        "mle-autograd",
        "Autograd in PyTorch",
        ["mle.autograd", "requires_grad, backward and the graph PyTorch records"],
        ["mle.no-grad", "no_grad, detach, and gradients that accumulate"],
      ),
      lesson(
        "mle-modules",
        "Modules, optimisers and data",
        ["mle.nn-module", "nn.Module, parameters and state dicts"],
        ["mle.dataloader", "Datasets, DataLoaders and the training loop in PyTorch"],
      ),
    ],
  ),
  plan(
    "ml-engineering-2",
    "Six lessons: the memory budget, mixed precision, profiling, data loading, compilation, and checkpointing with accumulation. Each is two concepts of getting the most from one GPU.",
    [
      lesson(
        "mle-memory-budget",
        "Where GPU memory goes",
        ["mle.memory-budget", "Parameters, gradients, optimiser state and activations"],
        ["mle.activation-memory", "Activation memory and how it scales"],
      ),
      lesson(
        "mle-mixed-precision",
        "Mixed precision",
        ["mle.bf16", "bf16 and fp16 training"],
        ["mle.autocast", "autocast and grad scaling"],
      ),
      lesson(
        "mle-profiling",
        "Profiling a training step",
        ["mle.torch-profiler", "The PyTorch profiler and its traces"],
        ["mle.mfu", "Model FLOPs utilisation"],
      ),
      lesson(
        "mle-data-loading",
        "Data loading",
        ["mle.input-pipelines", "Input pipelines that keep the GPU fed"],
        ["mle.pinned-memory", "Workers, pinned memory and prefetching"],
      ),
      lesson(
        "mle-compile",
        "Compilation and fusion",
        ["mle.torch-compile", "torch.compile and graph capture"],
        ["mle.fusion", "Kernel fusion, and why memory-bound operations gain"],
      ),
      lesson(
        "mle-checkpointing",
        "Trading compute for memory",
        ["mle.activation-checkpointing", "Activation checkpointing"],
        ["mle.gradient-accumulation", "Gradient accumulation"],
      ),
    ],
  ),
  plan(
    "ml-engineering-3",
    "Six lessons: the tokeniser, the data, the model, training, sampling, and a longer run. Each is two concepts of building a GPT end to end.",
    [
      lesson(
        "mle-bpe",
        "A BPE tokeniser",
        ["mle.bpe-training", "Training byte-pair merges"],
        ["mle.bpe-encoding", "Encoding and decoding with them"],
      ),
      lesson(
        "mle-lm-data",
        "The dataset",
        ["mle.token-streams", "Token streams, and packing into sequences"],
        ["mle.lm-batches", "Batches of inputs and shifted targets"],
      ),
      lesson(
        "mle-gpt",
        "The model",
        ["mle.gpt-module", "A GPT as PyTorch modules"],
        ["mle.weight-tying", "Weight tying and initialisation"],
      ),
      lesson(
        "mle-lm-training",
        "Training it",
        ["mle.lm-training-loop", "The training loop with a schedule"],
        ["mle.lm-validation", "Validation loss and samples while training"],
      ),
      lesson(
        "mle-generation",
        "Generating text",
        ["mle.generate", "Sampling with a KV cache"],
        ["mle.generation-controls", "Stopping, temperature and top-p in code"],
      ),
      lesson(
        "mle-longer-run",
        "A longer run",
        ["mle.checkpoints", "Checkpoints and resuming"],
        ["mle.run-logging", "Logging and watching a run"],
      ),
    ],
  ),
  plan(
    "ml-engineering-4",
    "Five lessons: the cost of attention, FlashAttention, shared keys and values, paged attention, and sparse and linear attention. Each is two concepts of making attention fit in memory and time.",
    [
      lesson(
        "mle-attention-cost",
        "The cost of attention",
        ["mle.attention-flops", "Attention's FLOPs and memory against sequence length"],
        ["mle.io-awareness", "IO-awareness: reads and writes cost more than arithmetic"],
      ),
      lesson(
        "mle-flash-attention",
        "FlashAttention",
        ["mle.online-softmax", "The online softmax"],
        ["mle.tiled-attention", "Tiling attention so it never builds the full matrix"],
      ),
      lesson(
        "mle-gqa",
        "Sharing keys and values",
        ["mle.mqa-gqa", "Multi-query and grouped-query attention"],
        ["mle.kv-cache-size", "The size of the KV cache, worked out"],
      ),
      lesson(
        "mle-paged-attention",
        "Paged attention",
        ["mle.paged-kv", "Paging the KV cache"],
        ["mle.prefix-sharing", "Sharing prefixes between requests"],
      ),
      lesson(
        "mle-sparse-attention",
        "Sparse and linear attention",
        ["mle.sliding-window", "Sliding windows and sparse patterns"],
        ["mle.linear-attention", "Linear attention and state-space models"],
      ),
    ],
  ),
  plan(
    "ml-engineering-5",
    "Eight lessons: collectives, data parallelism, ZeRO and FSDP, tensor parallelism, pipeline parallelism, sequence parallelism, expert parallelism, and choosing a layout. Each is two concepts of spreading one training run across many GPUs.",
    [
      lesson(
        "mle-collectives",
        "Collective operations",
        ["mle.all-reduce", "All-reduce"],
        ["mle.gather-scatter", "All-gather and reduce-scatter"],
      ),
      lesson(
        "mle-ddp",
        "Data parallelism",
        ["mle.ddp", "Data parallelism: one gradient all-reduced"],
        ["mle.bucketing", "Gradient bucketing and overlap with the backward pass"],
      ),
      lesson(
        "mle-fsdp",
        "Sharding the model",
        ["mle.zero", "ZeRO stages 1, 2 and 3"],
        ["mle.fsdp", "FSDP: gathering each layer when it is needed"],
      ),
      lesson(
        "mle-tensor-parallel",
        "Tensor parallelism",
        ["mle.column-row-parallel", "Splitting matrix products by columns and by rows"],
        ["mle.tensor-parallel-mlp", "Tensor-parallel attention and MLP blocks"],
      ),
      lesson(
        "mle-pipeline-parallel",
        "Pipeline parallelism",
        ["mle.pipeline-stages", "Stages and micro-batches"],
        ["mle.pipeline-bubbles", "Bubbles and schedules: GPipe and 1F1B"],
      ),
      lesson(
        "mle-sequence-parallel",
        "Sequence and context parallelism",
        ["mle.sequence-parallel", "Sequence parallelism"],
        ["mle.ring-attention", "Context parallelism and ring attention"],
      ),
      lesson(
        "mle-expert-parallel",
        "Expert parallelism",
        ["mle.expert-parallel", "Expert parallelism and all-to-all"],
        ["mle.capacity-factor", "Capacity factors and dropped tokens"],
      ),
      lesson(
        "mle-3d-parallel",
        "Choosing a layout",
        ["mle.3d-parallel", "Combining data, tensor and pipeline parallelism"],
        ["mle.layout-maths", "Working out memory and communication for a layout"],
      ),
    ],
  ),
  plan(
    "ml-engineering-6",
    "Six lessons: prefill and decode, batching, quantisation, speculative decoding, serving systems, and cost. Each is two concepts of answering requests fast and cheaply.",
    [
      lesson(
        "mle-prefill-decode",
        "Prefill and decode",
        ["mle.prefill-decode", "Prefill is compute-bound, decode memory-bound"],
        ["mle.latency-throughput", "Latency against throughput: time to first token and tokens a second"],
      ),
      lesson(
        "mle-batching",
        "Batching requests",
        ["mle.static-batching", "Static batching and padding"],
        ["mle.continuous-batching", "Continuous batching"],
      ),
      lesson(
        "mle-quantisation",
        "Quantisation",
        ["mle.quantisation", "Integer quantisation: scales and zero points"],
        ["mle.weight-quantisation", "Weight-only quantisation: GPTQ and AWQ"],
      ),
      lesson(
        "mle-speculative",
        "Speculative decoding",
        ["mle.speculative-decoding", "Speculative decoding with a draft model"],
        ["mle.acceptance", "Why speculative sampling keeps the distribution exact"],
      ),
      lesson(
        "mle-serving",
        "Serving systems",
        ["mle.schedulers", "Request schedulers and preemption"],
        ["mle.disaggregation", "Separating prefill from decode"],
      ),
      lesson(
        "mle-serving-cost",
        "The cost of serving",
        ["mle.cost-per-token", "Cost per token, worked out from hardware and utilisation"],
        ["mle.capacity-planning", "Planning capacity for peak load"],
      ),
    ],
  ),
  plan(
    "ml-engineering-7",
    "Five lessons: loss spikes, low-precision training, keeping logits stable, clipping and epsilon, and hyperparameters that transfer. Each is two concepts of keeping a large run from diverging.",
    [
      lesson(
        "mle-loss-spikes",
        "Loss spikes",
        ["mle.loss-spikes", "Loss spikes and divergence"],
        ["mle.spike-diagnosis", "Diagnosing a spike from logs"],
      ),
      lesson(
        "mle-fp8",
        "Training in low precision",
        ["mle.fp8", "fp8 formats and scaling"],
        ["mle.precision-bugs", "Where low precision breaks a run"],
      ),
      lesson(
        "mle-logit-stability",
        "Keeping logits in range",
        ["mle.z-loss", "z-loss"],
        ["mle.qk-norm", "QK-norm and logit soft-capping"],
      ),
      lesson(
        "mle-clipping",
        "Clipping and epsilon",
        ["mle.gradient-clipping", "Gradient clipping"],
        ["mle.optimiser-epsilon", "Adam's epsilon at scale"],
      ),
      lesson(
        "mle-mup",
        "Hyperparameters that transfer",
        ["mle.mup", "μP: parameterisation for width transfer"],
        ["mle.hp-transfer", "Tuning small and transferring to large"],
      ),
    ],
  ),
  plan(
    "ml-engineering-8",
    "Five lessons: experiment design, ablations, small-scale proxies, reproducing papers, and writing up. Each is two concepts of research engineering that gives trustworthy answers.",
    [
      lesson(
        "mle-experiment-design",
        "Designing an experiment",
        ["mle.baselines", "Baselines and controls"],
        ["mle.one-change", "Changing one thing at a time"],
      ),
      lesson(
        "mle-ablations",
        "Ablations",
        ["mle.ablations", "Ablations"],
        ["mle.seed-variance", "Seeds, variance and how many runs to trust"],
      ),
      lesson(
        "mle-proxies",
        "Small-scale proxies",
        ["mle.proxies", "Small models as proxies for large ones"],
        ["mle.extrapolation", "Extrapolating trends, and when they break"],
      ),
      lesson(
        "mle-reproducing",
        "Reproducing papers",
        ["mle.reading-papers", "Reading a paper for what to build"],
        ["mle.reproduction", "Reproducing a result, and finding why it differs"],
      ),
      lesson(
        "mle-writing-up",
        "Writing up results",
        ["mle.result-plots", "Plots that answer one question"],
        ["mle.write-ups", "Write-ups that say what was found and how sure"],
      ),
    ],
  ),
];

export const DISTRIBUTED = [
  plan(
    "distributed-1",
    "Three lessons: failure models, calls that can fail, and clocks. A timeout is how a caller learns a call failed, so RPC and failure detection share a lesson of four concepts.",
    [
      lesson(
        "dist-failures",
        "Why distributed systems are hard",
        ["dist.failure-models", "Crash, omission and Byzantine failures"],
        ["dist.partial-failure", "Partial failure and the network you cannot trust"],
      ),
      lesson(
        "dist-rpc",
        "Calls that can fail",
        ["dist.rpc", "RPC: a call over the network"],
        ["dist.at-least-once", "At-most-once, at-least-once and idempotent handlers"],
        ["dist.timeouts", "Timeouts and retries"],
        ["dist.heartbeats", "Heartbeats and failure detectors"],
      ),
      lesson(
        "dist-clocks",
        "Time and clocks",
        ["dist.physical-clocks", "Physical clocks and their drift"],
        ["dist.logical-clocks", "Lamport clocks and vector clocks"],
      ),
    ],
  ),
  plan(
    "distributed-2",
    "Five lessons: replication, the consensus problem, Raft's elections, its log, and its safety. Each is two concepts of agreeing despite failure.",
    [
      lesson(
        "dist-replication",
        "Replication",
        ["dist.leader-follower", "Leader–follower replication"],
        ["dist.replication-lag", "Replication lag and what readers see"],
      ),
      lesson(
        "dist-consensus",
        "The consensus problem",
        ["dist.consensus", "Consensus: agreement, validity and termination"],
        ["dist.flp", "Why it is impossible in general, and how systems escape"],
      ),
      lesson(
        "dist-raft-election",
        "Raft: electing a leader",
        ["dist.raft-terms", "Terms and roles"],
        ["dist.raft-election", "Leader election and randomised timeouts"],
      ),
      lesson(
        "dist-raft-log",
        "Raft: replicating the log",
        ["dist.raft-append", "AppendEntries and the log-matching property"],
        ["dist.raft-commit", "When an entry is committed"],
      ),
      lesson(
        "dist-raft-safety",
        "Raft: safety and membership",
        ["dist.raft-safety", "Election safety and leader completeness"],
        ["dist.raft-membership", "Changing membership and snapshots"],
      ),
    ],
  ),
  plan(
    "distributed-3",
    "Four lessons: consistency models with CAP, transactions, two-phase commit, and CRDTs. CAP is a statement about the consistency models, so it shares their lesson.",
    [
      lesson(
        "dist-consistency",
        "Consistency models and CAP",
        ["dist.linearisability", "Linearisability"],
        ["dist.weaker-consistency", "Sequential, causal and eventual consistency"],
        ["dist.cap", "The CAP theorem"],
        ["dist.pacelc", "PACELC: latency against consistency"],
      ),
      lesson(
        "dist-transactions",
        "Distributed transactions",
        ["dist.isolation-anomalies", "Isolation anomalies across machines"],
        ["dist.snapshot-isolation", "Snapshot isolation and serialisability"],
      ),
      lesson(
        "dist-2pc",
        "Committing across machines",
        ["dist.two-phase-commit", "Two-phase commit"],
        ["dist.2pc-failures", "Where two-phase commit blocks"],
      ),
      lesson(
        "dist-crdts",
        "Conflict-free replicated data",
        ["dist.crdts", "CRDTs: data that merges without conflicts"],
        ["dist.crdt-examples", "Counters, sets and registers as CRDTs"],
      ),
    ],
  ),
  plan(
    "distributed-4",
    "Four lessons: partitioning, storage engines, caching, and distributed storage. Each is two concepts of where data lives and how it is found.",
    [
      lesson(
        "dist-partitioning",
        "Partitioning",
        ["dist.hash-range", "Partitioning by hash and by range"],
        ["dist.consistent-hashing", "Consistent hashing and rebalancing"],
      ),
      lesson(
        "dist-storage-engines",
        "Storage engines",
        ["dist.lsm", "LSM trees"],
        ["dist.btree-storage", "B-trees on disk, and the trade-offs between them"],
      ),
      lesson(
        "dist-caching",
        "Caching",
        ["dist.cache-strategies", "Cache-aside, write-through and write-back"],
        ["dist.cache-invalidation", "Invalidation and stampedes"],
      ),
      lesson(
        "dist-object-stores",
        "Distributed storage",
        ["dist.object-stores", "Object stores"],
        ["dist.distributed-fs", "Distributed file systems for training data"],
      ),
    ],
  ),
  plan(
    "distributed-5",
    "Four lessons: Kubernetes, scheduling resources, Slurm, and gang scheduling. Each is two concepts of placing work on a cluster.",
    [
      lesson(
        "dist-kubernetes",
        "Kubernetes",
        ["dist.k8s-objects", "Pods, deployments and services"],
        ["dist.k8s-control", "The control loop and desired state"],
      ),
      lesson(
        "dist-k8s-resources",
        "Scheduling resources",
        ["dist.requests-limits", "Requests, limits and node selection"],
        ["dist.gpu-scheduling", "Scheduling GPUs"],
      ),
      lesson(
        "dist-slurm",
        "Slurm",
        ["dist.slurm-jobs", "Slurm jobs, partitions and allocations"],
        ["dist.slurm-arrays", "Job arrays and dependencies"],
      ),
      lesson(
        "dist-gang-scheduling",
        "Scheduling training jobs",
        ["dist.gang-scheduling", "Gang scheduling"],
        ["dist.preemption", "Preemption and priorities"],
      ),
    ],
  ),
  plan(
    "distributed-6",
    "Four lessons: the cloud's building blocks, identity, cost, and infrastructure as code. Each is two concepts of running on someone else's computers.",
    [
      lesson(
        "dist-cloud-primitives",
        "The cloud's building blocks",
        ["dist.compute-storage", "Compute, block, object and file storage"],
        ["dist.cloud-networking", "Networks, regions and zones"],
      ),
      lesson(
        "dist-iam",
        "Identity and access",
        ["dist.iam", "Identities, roles and policies"],
        ["dist.least-privilege", "Least privilege in practice"],
      ),
      lesson(
        "dist-cloud-cost",
        "Cost",
        ["dist.cost-models", "On-demand, reserved and spot prices"],
        ["dist.egress", "Egress and the costs that surprise"],
      ),
      lesson(
        "dist-iac",
        "Infrastructure as code",
        ["dist.terraform", "Declaring infrastructure with Terraform"],
        ["dist.drift", "Plans, state and drift"],
      ),
    ],
  ),
  plan(
    "distributed-7",
    "Four lessons: collective algorithms, NCCL, network topologies, and overlapping communication. Each is two concepts of moving tensors between GPUs fast.",
    [
      lesson(
        "dist-collective-algorithms",
        "Collective algorithms",
        ["dist.ring-all-reduce", "Ring all-reduce"],
        ["dist.alpha-beta", "The α–β cost model, and trees against rings"],
      ),
      lesson(
        "dist-nccl",
        "NCCL",
        ["dist.nccl", "NCCL's collectives and communicators"],
        ["dist.nccl-debugging", "Debugging hangs and slow collectives"],
      ),
      lesson(
        "dist-topologies",
        "Network topologies",
        ["dist.nvlink", "NVLink and NVSwitch within a node"],
        ["dist.infiniband", "InfiniBand, RoCE and fat trees between nodes"],
      ),
      lesson(
        "dist-overlap",
        "Overlapping communication",
        ["dist.overlap", "Overlapping communication with computation"],
        ["dist.comm-profiling", "Profiling communication"],
      ),
    ],
  ),
  plan(
    "distributed-8",
    "Four lessons: failures at scale, checkpointing, elastic training, and silent errors. Each is two concepts of keeping a training run of thousands of GPUs alive.",
    [
      lesson(
        "dist-failures-at-scale",
        "Failures at scale",
        ["dist.failure-rates", "Failure rates at thousands of GPUs"],
        ["dist.goodput", "Goodput: useful work against time lost"],
      ),
      lesson(
        "dist-checkpointing",
        "Checkpointing",
        ["dist.sharded-checkpoints", "Sharded checkpoints"],
        ["dist.async-checkpoints", "Asynchronous checkpointing, and how often to save"],
      ),
      lesson(
        "dist-elastic",
        "Elastic training",
        ["dist.elastic-training", "Elastic training: carrying on with fewer machines"],
        ["dist.hot-spares", "Hot spares and fast restarts"],
      ),
      lesson(
        "dist-silent-errors",
        "Stragglers and silent errors",
        ["dist.stragglers", "Detecting stragglers"],
        ["dist.silent-corruption", "Silent data corruption"],
      ),
    ],
  ),
];

export const DATA = [
  plan(
    "data-1",
    "Three lessons: dimensional modelling, analytical SQL, and columnar warehouses. Each is two concepts of shaping data for questions.",
    [
      lesson(
        "data-modelling",
        "Dimensional modelling",
        ["data.star-schemas", "Facts and dimensions in a star schema"],
        ["data.slowly-changing", "Dimensions that change over time"],
      ),
      lesson(
        "data-analytical-sql",
        "Analytical SQL",
        ["data.window-analytics", "Window functions for analysis: cohorts and funnels"],
        ["data.rollups", "Grouping sets and rollups"],
      ),
      lesson(
        "data-warehouses",
        "Columnar warehouses",
        ["data.columnar", "Columnar storage and why scans are fast"],
        ["data.query-cost", "What a warehouse query costs"],
      ),
    ],
  ),
  plan(
    "data-2",
    "Three lessons: rows against columns, Parquet, and Arrow. Each is two concepts of how data sits on disk and in memory.",
    [
      lesson(
        "data-layouts",
        "Rows and columns",
        ["data.row-column", "Row and column layouts"],
        ["data.encodings", "Dictionary, run-length and delta encodings"],
      ),
      lesson(
        "data-parquet",
        "Parquet",
        ["data.parquet", "Parquet's row groups, column chunks and pages"],
        ["data.predicate-pushdown", "Statistics and predicate pushdown"],
      ),
      lesson(
        "data-arrow",
        "Arrow",
        ["data.arrow", "Arrow's in-memory format"],
        ["data.zero-copy", "Zero-copy sharing between tools"],
      ),
    ],
  ),
  plan(
    "data-3",
    "Four lessons: MapReduce, data frames at scale, shuffles, and orchestration. Each is two concepts of processing more data than one machine holds.",
    [
      lesson(
        "data-mapreduce",
        "MapReduce",
        ["data.mapreduce", "The MapReduce model"],
        ["data.combiners", "Combiners and skew"],
      ),
      lesson(
        "data-dataframes",
        "Data frames at scale",
        ["data.spark", "Spark and lazy plans"],
        ["data.dataframe-engines", "Polars, DuckDB and Dask on one machine and many"],
      ),
      lesson(
        "data-shuffles",
        "Shuffles",
        ["data.shuffles", "Shuffles and partitioning"],
        ["data.joins-at-scale", "Joins at scale: broadcast and shuffle joins"],
      ),
      lesson(
        "data-orchestration",
        "Orchestration",
        ["data.dags", "Pipelines as DAGs"],
        ["data.backfills", "Retries, idempotent tasks and backfills"],
      ),
    ],
  ),
  plan(
    "data-4",
    "Three lessons: logs, windows, and exactly-once. Each is two concepts of data that never stops arriving.",
    [
      lesson(
        "data-logs",
        "Logs and Kafka",
        ["data.event-logs", "The log as the source of truth"],
        ["data.kafka", "Kafka: topics, partitions and consumer groups"],
      ),
      lesson(
        "data-windows",
        "Windows and watermarks",
        ["data.stream-windows", "Tumbling, sliding and session windows"],
        ["data.watermarks", "Event time, watermarks and late data"],
      ),
      lesson(
        "data-exactly-once",
        "Exactly once",
        ["data.delivery-semantics", "At-least-once and exactly-once delivery"],
        ["data.idempotent-sinks", "Idempotent sinks and transactional writes"],
      ),
    ],
  ),
  plan(
    "data-5",
    "Five lessons: extraction, quality filtering, deduplication, mixtures, and decontamination. Each is two concepts of turning the web into training data.",
    [
      lesson(
        "data-extraction",
        "Crawling and extraction",
        ["data.crawling", "Crawls and Common Crawl"],
        ["data.text-extraction", "Extracting text from HTML, and language identification"],
      ),
      lesson(
        "data-quality-filtering",
        "Quality filtering",
        ["data.heuristic-filters", "Heuristic filters"],
        ["data.quality-classifiers", "Classifiers that score quality"],
      ),
      lesson(
        "data-dedup",
        "Deduplication",
        ["data.exact-dedup", "Exact deduplication with hashes"],
        ["data.minhash", "Near-duplicates with MinHash and LSH"],
      ),
      lesson(
        "data-mixtures",
        "Mixtures and tokenising at scale",
        ["data.mixture-weights", "Choosing mixture weights"],
        ["data.tokenising-at-scale", "Tokenising and shuffling at scale"],
      ),
      lesson(
        "data-decontamination",
        "Decontamination",
        ["data.decontamination", "Removing benchmarks from training data"],
        ["data.pii-filtering", "Filtering personal information and harmful content"],
      ),
    ],
  ),
  plan(
    "data-6",
    "Two lessons: trusting data, through validation and lineage, and protecting the people in it. Lineage answers where a failed check came from, so the four share a lesson.",
    [
      lesson(
        "data-validation",
        "Trusting data",
        ["data.schemas", "Schemas and contracts"],
        ["data.data-tests", "Tests on data: ranges, nulls and drift"],
        ["data.lineage", "Lineage: where every row came from"],
        ["data.versioned-datasets", "Versioned datasets"],
      ),
      lesson(
        "data-privacy",
        "Privacy",
        ["data.pii", "Personal information and the law"],
        ["data.differential-privacy", "Differential privacy"],
      ),
    ],
  ),
];

export const MLOPS = [
  plan(
    "mlops-1",
    "Two lessons: tracking and configuring runs, and determinism. A run is compared by its config, so tracking and configs share a lesson of four light concepts.",
    [
      lesson(
        "mlops-tracking",
        "Tracking and configuring runs",
        ["mlops.tracking", "Logging metrics, parameters and artefacts"],
        ["mlops.comparing-runs", "Comparing runs"],
        ["mlops.configs", "Configs as code"],
        ["mlops.sweeps", "Sweeps from configs"],
      ),
      lesson(
        "mlops-determinism",
        "Determinism",
        ["mlops.seeds", "Seeds and their reach"],
        ["mlops.nondeterminism", "Nondeterministic kernels, and what bitwise reproducibility costs"],
      ),
    ],
  ),
  plan(
    "mlops-2",
    "Two lessons: versioning data, and versioning models. Four concepts in all, which together say exactly what produced a model; Git and content hashes, taught earlier, carry the rest.",
    [
      lesson(
        "mlops-data-versioning",
        "Versioning data",
        ["mlops.data-versioning", "Versioning datasets by content hash"],
        ["mlops.data-snapshots", "Snapshots and their storage"],
      ),
      lesson(
        "mlops-registries",
        "Versioning models",
        ["mlops.model-registry", "Model registries and stages"],
        ["mlops.model-cards", "Model cards and provenance"],
      ),
    ],
  ),
  plan(
    "mlops-3",
    "Three lessons: testing ML code, eval gates, and canaries. Each is two concepts of shipping a model only when it is better.",
    [
      lesson(
        "mlops-testing-ml",
        "Testing ML code",
        ["mlops.ml-unit-tests", "Unit tests for models and data code"],
        ["mlops.shape-tests", "Shape, gradient and overfit tests"],
      ),
      lesson(
        "mlops-eval-gates",
        "Eval gates",
        ["mlops.eval-gates", "Evals that must pass before a model ships"],
        ["mlops.regression-evals", "Catching regressions"],
      ),
      lesson(
        "mlops-canaries",
        "Canaries and rollouts",
        ["mlops.canaries", "Canary releases"],
        ["mlops.rollbacks", "Rolling back fast"],
      ),
    ],
  ),
  plan("mlops-4", "Three lessons: deployment, monitoring, and drift. Each is two concepts of a model in production.", [
    lesson(
      "mlops-deployment",
      "Deployment patterns",
      ["mlops.batch-online", "Batch and online prediction"],
      ["mlops.shadow", "Shadow deployments and A/B tests"],
    ),
    lesson(
      "mlops-monitoring",
      "Monitoring",
      ["mlops.model-metrics", "What to watch: quality, latency and cost"],
      ["mlops.model-slos", "SLOs for models"],
    ),
    lesson(
      "mlops-drift",
      "Drift",
      ["mlops.drift-detection", "Detecting drift in inputs and outputs"],
      ["mlops.retraining", "When to retrain"],
    ),
  ]),
  plan(
    "mlops-5",
    "Two lessons: forecasting and using GPU capacity, and attributing and cutting its cost. Four concepts in all; the module is small because MLOps leans on what Distributed systems and cloud has taught.",
    [
      lesson(
        "mlops-capacity",
        "GPU capacity",
        ["mlops.capacity-forecasting", "Forecasting GPU needs"],
        ["mlops.utilisation", "Utilisation and fragmentation"],
      ),
      lesson(
        "mlops-cost",
        "Cost",
        ["mlops.cost-attribution", "Attributing cost to teams and runs"],
        ["mlops.cost-levers", "The levers that cut cost"],
      ),
    ],
  ),
];

export const HPC = [
  plan(
    "hpc-1",
    "Five lessons: pipelines, the memory hierarchy, caches, locality, and branches with SIMD. Each is two concepts of how a processor really runs code.",
    [
      lesson(
        "hpc-pipelines",
        "Pipelines and parallelism in a core",
        ["hpc.pipelining", "Instruction pipelines"],
        ["hpc.ilp", "Instruction-level parallelism and out-of-order execution"],
      ),
      lesson(
        "hpc-memory-hierarchy",
        "The memory hierarchy",
        ["hpc.memory-hierarchy", "Registers, caches, DRAM and their latencies"],
        ["hpc.bandwidth-latency", "Bandwidth against latency"],
      ),
      lesson(
        "hpc-caches",
        "Caches",
        ["hpc.cache-lines", "Cache lines, sets and associativity"],
        ["hpc.cache-misses", "The three kinds of miss"],
      ),
      lesson(
        "hpc-locality",
        "Locality",
        ["hpc.locality", "Spatial and temporal locality"],
        ["hpc.cache-blocking", "Loop order and blocking for the cache"],
      ),
      lesson(
        "hpc-branches-simd",
        "Branches and SIMD",
        ["hpc.branch-prediction", "Branch prediction and its cost"],
        ["hpc.simd", "SIMD instructions"],
      ),
    ],
  ),
  plan(
    "hpc-2",
    "Four lessons: measurement, the roofline, arithmetic intensity, and optimising a matrix product. Each is two concepts of knowing how fast code could be.",
    [
      lesson(
        "hpc-measuring",
        "Measuring performance",
        ["hpc.timers-counters", "Timers and hardware counters"],
        ["hpc.perf", "perf and what it reports"],
      ),
      lesson(
        "hpc-roofline",
        "The roofline model",
        ["hpc.roofline", "The roofline: compute-bound or memory-bound"],
        ["hpc.peak-numbers", "Peak FLOPs and bandwidth of real hardware"],
      ),
      lesson(
        "hpc-intensity",
        "Arithmetic intensity",
        ["hpc.arithmetic-intensity", "Arithmetic intensity of common kernels"],
        ["hpc.ml-intensity", "The intensity of matmuls, attention and elementwise operations"],
      ),
      lesson(
        "hpc-matmul",
        "A fast matrix product",
        ["hpc.matmul-blocking", "Blocking a matrix product for the cache"],
        ["hpc.matmul-microkernel", "Register tiling and the micro-kernel"],
      ),
    ],
  ),
  plan(
    "hpc-3",
    "Four lessons: OpenMP, MPI messages, MPI collectives, and scaling. Each is two concepts of programs on many cores and machines.",
    [
      lesson(
        "hpc-openmp",
        "Threads with OpenMP",
        ["hpc.openmp", "Parallel loops with OpenMP"],
        ["hpc.false-sharing", "False sharing and reductions"],
      ),
      lesson(
        "hpc-mpi",
        "MPI messages",
        ["hpc.mpi-ranks", "Ranks and communicators"],
        ["hpc.mpi-p2p", "Point-to-point messages and deadlock"],
      ),
      lesson(
        "hpc-mpi-collectives",
        "MPI collectives",
        ["hpc.mpi-collectives", "Broadcast, reduce and all-reduce in MPI"],
        ["hpc.domain-decomposition", "Domain decomposition"],
      ),
      lesson(
        "hpc-scaling",
        "Scaling",
        ["hpc.strong-weak-scaling", "Strong and weak scaling studies"],
        ["hpc.load-balance", "Load imbalance"],
      ),
    ],
  ),
  plan(
    "hpc-4",
    "Four lessons: SIMT, GPU memory, occupancy, and tensor cores. Each is two concepts of how a GPU executes thousands of threads.",
    [
      lesson("hpc-simt", "SIMT", ["hpc.simt", "Warps, threads and SIMT execution"], ["hpc.divergence", "Divergence"]),
      lesson(
        "hpc-gpu-memory",
        "GPU memory",
        ["hpc.gpu-memory-hierarchy", "HBM, L2, shared memory and registers"],
        ["hpc.gpu-bandwidth", "Bandwidth and its limits"],
      ),
      lesson(
        "hpc-occupancy",
        "Occupancy",
        ["hpc.occupancy", "Occupancy and latency hiding"],
        ["hpc.resource-limits", "Registers and shared memory as limits"],
      ),
      lesson(
        "hpc-tensor-cores",
        "Tensor cores",
        ["hpc.tensor-cores", "Tensor cores and matrix fragments"],
        ["hpc.precision-throughput", "Throughput by precision"],
      ),
    ],
  ),
  plan(
    "hpc-5",
    "Seven lessons: compute shaders, CUDA kernels, coalescing, shared memory, reductions, streams, and Triton. Each is two concepts of writing code a GPU runs well.",
    [
      lesson(
        "hpc-wgsl",
        "Compute shaders in the browser",
        ["hpc.wgsl", "WGSL compute shaders and workgroups"],
        ["hpc.webgpu-buffers", "Buffers and dispatches in WebGPU"],
      ),
      lesson(
        "hpc-cuda",
        "CUDA kernels",
        ["hpc.cuda-kernels", "Kernels, grids, blocks and threads"],
        ["hpc.cuda-memory", "Allocating and copying device memory"],
      ),
      lesson(
        "hpc-coalescing",
        "Coalesced memory access",
        ["hpc.coalescing", "Coalesced and strided access"],
        ["hpc.transpose-kernel", "A transpose kernel, slow then fast"],
      ),
      lesson(
        "hpc-shared-memory",
        "Shared memory and tiling",
        ["hpc.shared-memory", "Shared memory and synchronisation"],
        ["hpc.tiled-matmul", "A tiled matrix product"],
      ),
      lesson(
        "hpc-reductions",
        "Reductions and scans",
        ["hpc.reductions", "Parallel reductions"],
        ["hpc.warp-shuffles", "Warp shuffles and prefix scans"],
      ),
      lesson(
        "hpc-streams",
        "Streams and overlap",
        ["hpc.streams", "Streams and asynchronous copies"],
        ["hpc.overlap-copy", "Overlapping transfers with kernels"],
      ),
      lesson(
        "hpc-triton",
        "Triton",
        ["hpc.triton", "Triton: kernels written by blocks"],
        ["hpc.triton-autotune", "Autotuning block sizes"],
      ),
    ],
  ),
  plan(
    "hpc-6",
    "Five lessons: matrix-product kernels, fused normalisation, attention kernels, quantised kernels, and profiling kernels. Each is two concepts of the kernels that dominate ML time.",
    [
      lesson(
        "hpc-gemm",
        "Matrix-product kernels",
        ["hpc.gemm-tiling", "Tiling a matrix product for tensor cores"],
        ["hpc.gemm-pipelining", "Pipelining loads with computation"],
      ),
      lesson(
        "hpc-fused-norms",
        "Fused softmax and normalisation",
        ["hpc.fused-softmax", "A fused softmax kernel"],
        ["hpc.fused-layernorm", "A fused layer norm, forward and backward"],
      ),
      lesson(
        "hpc-attention-kernels",
        "Attention kernels",
        ["hpc.flash-kernel", "A FlashAttention kernel"],
        ["hpc.decode-attention", "Attention kernels for decoding"],
      ),
      lesson(
        "hpc-quantised-kernels",
        "Quantised kernels",
        ["hpc.int8-matmul", "int8 and fp8 matrix products"],
        ["hpc.dequant-fusion", "Fusing dequantisation into the product"],
      ),
      lesson(
        "hpc-kernel-profiling",
        "Profiling kernels",
        ["hpc.nsight", "Nsight Compute and the roofline of a kernel"],
        ["hpc.kernel-bottlenecks", "Reading a kernel's bottleneck"],
      ),
    ],
  ),
  plan(
    "hpc-7",
    "Three lessons: accelerators, interconnects, and ML compilers from graph capture to kernels. Capture, fusion, intermediate representations and lowering are one pipeline and one lesson.",
    [
      lesson(
        "hpc-tpus",
        "Accelerators",
        ["hpc.systolic-arrays", "Systolic arrays"],
        ["hpc.tpu", "TPUs and other accelerators"],
      ),
      lesson(
        "hpc-interconnects",
        "Interconnects",
        ["hpc.interconnect-bandwidth", "Bandwidth within and between chips"],
        ["hpc.topology-collectives", "How topology shapes collectives"],
      ),
      lesson(
        "hpc-ml-compilers",
        "ML compilers",
        ["hpc.graph-capture", "Graph capture"],
        ["hpc.xla", "XLA and fusion decisions"],
        ["hpc.ir", "Intermediate representations and MLIR"],
        ["hpc.lowering", "Lowering to kernels"],
      ),
    ],
  ),
];

export const SECURITY = [
  plan(
    "security-1",
    "Five lessons: threat models, symmetric cryptography, public keys, TLS, and access control. Each is two concepts of deciding what to protect and how.",
    [
      lesson(
        "sec-threat-modelling",
        "Threat modelling",
        ["sec.threat-models", "Assets, attackers and trust boundaries"],
        ["sec.stride", "STRIDE and ranking threats"],
      ),
      lesson(
        "sec-symmetric",
        "Symmetric cryptography",
        ["sec.hashes", "Hash functions and MACs"],
        ["sec.authenticated-encryption", "Authenticated encryption"],
      ),
      lesson(
        "sec-public-key",
        "Public-key cryptography",
        ["sec.rsa", "RSA from number theory"],
        ["sec.signatures", "Key exchange and signatures"],
      ),
      lesson("sec-tls", "TLS and certificates", ["sec.tls", "The TLS handshake"], ["sec.pki", "Certificates and PKI"]),
      lesson(
        "sec-access-control",
        "Access control",
        ["sec.authentication", "Authentication and multiple factors"],
        ["sec.authorisation", "Authorisation and least privilege"],
      ),
    ],
  ),
  plan(
    "security-2",
    "Four lessons: web vulnerabilities, memory-safety bugs, secrets, and the supply chain. Each is two concepts of how real systems are broken into.",
    [
      lesson(
        "sec-web",
        "Web vulnerabilities",
        ["sec.injection", "Injection: SQL and commands"],
        ["sec.xss-csrf", "Cross-site scripting and request forgery"],
      ),
      lesson(
        "sec-memory-safety",
        "Memory-safety bugs",
        ["sec.buffer-overflows", "Buffer overflows"],
        ["sec.mitigations", "Mitigations: ASLR, stack canaries and safe languages"],
      ),
      lesson(
        "sec-secrets",
        "Secrets",
        ["sec.secrets", "Keeping secrets out of code and logs"],
        ["sec.key-rotation", "Key rotation and vaults"],
      ),
      lesson(
        "sec-supply-chain",
        "The supply chain",
        ["sec.dependencies", "Dependencies as attack surface"],
        ["sec.signing", "Signing, SBOMs and provenance"],
      ),
    ],
  ),
  plan(
    "security-3",
    "Five lessons: prompt injection, poisoning, weight security, adversarial examples, and misuse. Each is two concepts of attacks on and through models.",
    [
      lesson(
        "sec-prompt-injection",
        "Prompt injection",
        ["sec.prompt-injection", "Prompt injection, direct and indirect"],
        ["sec.agent-defences", "Defences for agents that use tools"],
      ),
      lesson(
        "sec-poisoning",
        "Poisoning and backdoors",
        ["sec.data-poisoning", "Data poisoning"],
        ["sec.backdoors", "Backdoors and sleeper behaviour"],
      ),
      lesson(
        "sec-weights",
        "Protecting weights",
        ["sec.weight-security", "Threats to model weights"],
        ["sec.weight-controls", "Controls on who can read weights"],
      ),
      lesson(
        "sec-adversarial",
        "Adversarial examples",
        ["sec.adversarial-examples", "Adversarial examples and gradient attacks"],
        ["sec.robustness", "Adversarial training and certified robustness"],
      ),
      lesson(
        "sec-misuse",
        "Jailbreaks and misuse",
        ["sec.jailbreaks", "Jailbreaks"],
        ["sec.misuse-safeguards", "Classifiers and safeguards against misuse"],
      ),
    ],
  ),
  plan(
    "security-4",
    "Three lessons: SLOs, telemetry, and alerts with incident response. An alert starts an incident, so the four concepts from page to postmortem share a lesson.",
    [
      lesson("sec-slos", "SLOs", ["sec.slis-slos", "SLIs and SLOs"], ["sec.error-budgets", "Error budgets"]),
      lesson(
        "sec-telemetry",
        "Metrics, logs and traces",
        ["sec.metrics-logs", "Metrics and logs"],
        ["sec.tracing", "Distributed tracing"],
      ),
      lesson(
        "sec-incidents",
        "Alerts and incidents",
        ["sec.alerting", "Alerts on symptoms, not causes"],
        ["sec.on-call", "On-call that people can sustain"],
        ["sec.incident-response", "Responding to an incident"],
        ["sec.postmortems", "Blameless postmortems"],
      ),
    ],
  ),
  plan(
    "security-5",
    "Two lessons: chaos engineering, and load with capacity. A capacity model is read off a load test, so they share a lesson of four concepts.",
    [
      lesson(
        "sec-chaos",
        "Chaos engineering",
        ["sec.chaos", "Injecting failure on purpose"],
        ["sec.game-days", "Game days"],
      ),
      lesson(
        "sec-capacity",
        "Load and capacity",
        ["sec.load-tests", "Load tests and their shapes"],
        ["sec.queueing", "Queueing: why latency climbs near capacity"],
        ["sec.capacity-models", "Capacity models from load tests"],
        ["sec.headroom", "Headroom and graceful degradation"],
      ),
    ],
  ),
];
