export type WorkCategory = "Research & Preprints" | "Game AI & RL" | "AI Systems & LLMs";

export interface WorkMetric {
  label: string;
  value: string;
  note?: string;
}

export interface WorkArtifact {
  title: string;
  caption: string;
  src: string;
}

export interface EngineeringNote {
  title: string;
  tag: string;
  steps: {
    heading: string;
    detail: string;
    delta?: string;
  }[];
  takeaway: string;
}

export interface ArchitectureNode {
  id: string;
  label: string;
  sublabel: string;
  tone?: "accent" | "emerald" | "amber" | "sky";
}

export interface PortfolioWork {
  id: string;
  title: string;
  subtitle: string;
  category: WorkCategory;
  period: string;
  statusTag: string;
  summary: string;
  stack: string[];
  metrics: WorkMetric[];
  highlights: string[];
  auditFinding?: string;
  engineeringNote?: EngineeringNote;
  architectureTitle?: string;
  architectureNodes?: ArchitectureNode[];
  artifacts?: WorkArtifact[];
  githubUrl?: string;
  demoUrl?: string;
  demoLabel?: string;
  doi?: string;
  doiUrl?: string;
  featured?: boolean;
}

export interface SkillGroup {
  title: string;
  items: string[];
}

export interface CvTrack {
  id: string;
  title: string;
  subtitle: string;
  pages: string;
  bestFor: string;
  href: string;
  filename: string;
}

export interface ValorantVod {
  id: string;
  videoId: string;
  label: string;
  title: string;
  matchNote: string;
  timestampLabel?: string;
  startSeconds?: number;
  watchUrl: string;
  embedUrl: string;
}

export interface PipelineStage {
  id: string;
  step: string;
  title: string;
  tagline: string;
  summary: string;
  specs: string[];
  metricLabel: string;
  metricValue: string;
}

export const PROFILE = {
  name: "Raj Verma",
  handle: "raaajjjjj",
  role: "AI & Data Science Undergraduate · Game AI, RL & ML Evaluation",
  location: "Jaipur, India",
  email: "raj00.mkv@gmail.com",
  github: "https://github.com/raaajjjjj",
  linkedin: "https://www.linkedin.com/in/raaajjjjj",
  degree: "B.Tech CSE (AI & Data Science)",
  university: "Poornima University, Jaipur",
  timeline: "Aug 2024 – Jul 2028 (Expected)",
  cgpa: "7.15 / 10.0",
  cgpaDetail: "Semesters I–IV cumulative average · 94 credits",
  bio: "Building zero-leakage evaluation protocols, belief models under partial observability, and reinforcement learning agents. Two preprints with code on Zenodo, Rust/PyTorch pipelines, and three years of competitive Valorant.",
  availability: "Open to 2027 Research Fellowships & Applied ML / Game AI Internships",
  coursework: [
    "Mathematics for Machine Learning",
    "Fundamentals of Machine Learning",
    "Data Structures & Algorithms",
    "Operating Systems",
    "Relational Database Management Systems",
    "Software Engineering",
    "Computer Networks",
    "Business Intelligence",
  ],
  honours: [
    {
      title: "Competitive Esports (Valorant · 2024–Present)",
      detail:
        "3-year competitive player; Lakshay Grand Fest (Poornima University) and semifinalist, Valorant Campus Cup (Jio Games).",
    },
    {
      title: "Smart India Hackathon (SIH 2026 & SIH 2025)",
      detail:
        "Selected at university internal rounds in back-to-back years: Team Leader of SYNTRA (Team ID: SIH 1074, Problem ID: SIH26001) in SIH 2026, and Co-Leader in SIH 2025.",
    },
    {
      title: "Kaggle × Google AI Intensive (Jan 2025)",
      detail: "Completed intensive on RAG, Vector Embeddings, Prompting, and Gemini Function Calling.",
    },
  ],
};

export const TELEMETRY_STATS = [
  { label: "Belief Calibration ECE", value: "0.0007", sub: "5-fold OOF CS2 Mirage" },
  { label: "Frames Audited (Rust ETL)", value: "789k", sub: "30 pro CS2 matches · 3.03M targets" },
  { label: "Simulator Vectorized SPS", value: "6,407", sub: "Frozen env-v0.1.0 · B=32" },
  { label: "Anti-Boost Swap ROC-AUC", value: "0.8587", sub: "95% CI [0.8201, 0.8924]" },
];

export const PORTFOLIO_WORKS: PortfolioWork[] = [
  {
    id: "cs2-belief",
    title: "Calibrated Belief-State Estimation Under Partial Observability in CS2",
    subtitle: "Zero-leakage Rust ETL & calibrated spatiotemporal opponent belief models on de_mirage",
    category: "Research & Preprints",
    period: "Dec 2026",
    statusTag: "Preprint · Concept DOI",
    summary:
      "Built a zero-leakage Rust ETL pipeline (BVH line-of-sight raycasting, 90° FOV, smoke/flash occlusion, 155 navmesh cells) and trained GRU, Transformer, and MLP belief models across 789k frames from 30 pro matches.",
    stack: ["Rust", "PyTorch", "BVH Raycasting", "GRU / Transformer / MLP", "Cluster Bootstrap", "Calibration"],
    metrics: [
      { label: "BeliefGRU NLL", value: "3.66", note: "vs 4.14 tuned prior-diffusion" },
      { label: "Calibration ECE", value: "0.0007", note: "Per-fold temperature scaling" },
      { label: "Pro Frames", value: "789k", note: "30 matches · 5-fold match-grouped" },
      { label: "Bootstrap Resamples", value: "20,000", note: "Match-clustered CIs" },
    ],
    highlights: [
      "Engineered a strict server-truth vs. legal-observation boundary in Rust so hidden enemy health, coordinates, or post-death states cannot leak into inputs.",
      "Demonstrated a clean regime split: a memoryless MLP outperformed BeliefGRU within the 0–15 s window immediately following a sighting, while BeliefGRU dominated longer occlusion horizons.",
      "Verified generalization on a team-disjoint split across unseen pro rosters alongside match-grouped 5-fold cross-validation.",
    ],
    auditFinding:
      "Zero-leakage Rust audit verifies BVH visibility + smoke spheres + flash blindness strictly before Python tensor serialization.",
    artifacts: [
      {
        title: "5-Fold OOF Equal-Mass Calibration (BeliefGRU, 3 seeds/fold)",
        caption: "Measured Equal-Mass ECE = 0.00072 across 789,331 frames (3,031,910 targets).",
        src: "/artifacts/cs2_reliability_eqmass.png",
      },
      {
        title: "OOF BeliefGRU Trajectory Over de_mirage Radar",
        caption: "depo-vs-winners-m2-mirage · R1 (Ct) across t = 4.6s, 17.1s, 29.6s, 43.3s.",
        src: "/artifacts/cs2_heatmap_over_time.png",
      },
    ],
    githubUrl: "https://github.com/raaajjjjj/cs2-hidden-enemy-belief",
    doi: "10.5281/zenodo.25404679",
    doiUrl: "https://doi.org/10.5281/zenodo.25404679",
    featured: true,
  },
  {
    id: "boost-triage",
    title: "Boost-Triage Without Labels",
    subtitle: "Evaluating account-boosting detectors when publisher ban labels do not exist",
    category: "Research & Preprints",
    period: "Dec 2026",
    statusTag: "Technical Report · DOI",
    summary:
      "Designed a label-free evaluation protocol featuring a solo-isolated self-supervised account-swap verifier (UTB), stratified bootstrap CIs, paired-bootstrap significance tests, explicit abstain states, and 1:100 review-queue sizing.",
    stack: ["Python", "scikit-learn", "XGBoost", "SciPy", "NetworkX", "OpenDota & Lichess APIs"],
    metrics: [
      { label: "Simulator ROC-AUC", value: "0.8587", note: "95% CI [0.8201, 0.8924]" },
      { label: "LogReg Baseline", value: "0.8496", note: "Paired p = 0.583 (tie)" },
      { label: "OpenDota Splices", value: "0.8968", note: "n = 46, synthetic, wide CI" },
      { label: "Abstain Threshold", value: "n < 37", note: "1:100 queue prevalence" },
    ],
    highlights: [
      "Built solo-isolated self-supervised account-swap splices to benchmark boosting triage detectors without relying on noisy public ban proxies.",
      "Quantified precision-at-capacity and operational false-positive burden at realistic 1:100 account-boosting prevalence.",
    ],
    auditFinding:
      "Retracted an earlier Lichess result (0.9619 AUC, n = 7) after discovering server-analysis availability leakage (analysis.accuracy / acpl requested disproportionately on suspected games). Re-testing un-analyzed games (n = 95) revealed negative transfer (0.6806 ROC-AUC).",
    engineeringNote: {
      title: "Anatomy of a 0.9619 AUC Leakage Retraction",
      tag: "Self-Audit · Retracted Claim",
      steps: [
        {
          heading: "Initial False High on Lichess",
          detail:
            "Early small-sample validation on Lichess accounts (n = 7 tosViolation positives) initially scored 0.9619 ROC-AUC—looking far stronger than simulated boosting trajectories.",
          delta: "0.9619 AUC (flawed)",
        },
        {
          heading: "Schema & Presence Inspection",
          detail:
            "Inspecting raw API responses in lichess.py revealed that analysis.accuracy and analysis.acpl were only populated when server-side engine analysis had been explicitly requested on a game.",
        },
        {
          heading: "Label-Leakage Diagnosis",
          detail:
            "Players and fair-play reviewers disproportionately trigger Lichess server analysis on suspected cheaters—so missingness/presence of those fields leaked the moderator ban label without measuring gameplay shift.",
        },
        {
          heading: "Clean Re-Test & Honest Negative Transfer",
          detail:
            "Stripped optional analysis fields to map strictly universal telemetry (createdAt, ratings, opening.eco, clock/pace) across 70 clean vs. 25 tosViolation accounts: UTB fell to 0.6806 ROC-AUC [0.5480, 0.8069], trailing XGBoost (0.7286) and DiscontinuityBaseline (0.7674).",
          delta: "0.6806 AUC (cleaned)",
        },
      ],
      takeaway:
        "Published the retraction in the Zenodo technical report: stationary chess engine cheating differs structurally from mid-history human boosting handoffs.",
    },
    githubUrl: "https://github.com/raaajjjjj/boost-triage-without-labels",
    doi: "10.5281/zenodo.25168543",
    doiUrl: "https://doi.org/10.5281/zenodo.25168543",
    featured: true,
  },
  {
    id: "mirage-pomdp",
    title: "Mirage 2v2 Tactical POMDP & Exact Graph HMM",
    subtitle: "Pre-registered offline tactical RL benchmark on the 162-cell de_mirage navmesh",
    category: "Game AI & RL",
    period: "Dec 2026",
    statusTag: "Phase-1 PASS · Phase-2 v0.2.1 League",
    summary:
      "Built a vectorized 2v2 partial-observability environment (vis_fov[162, 12, 162], 6,407 SPS), exact 162-cell HMM belief filter, interactive HTML5 Canvas Mirage Radar, and Phase-2 env-v0.2.1 bomb/defuse anchored league.",
    stack: ["Python", "NumPy", "PyTorch", "Rust (awpy)", "CTDE PPO", "Exact HMM", "HTML5 Canvas"],
    metrics: [
      { label: "Phase-1 HMM (v0.1)", value: "60.32%", note: "vs Camper · +53.76% over Rush" },
      { label: "Atk Gen2 (v0.2.1)", value: "79.0%", note: "vs Camper · 92.5% vs Patrol" },
      { label: "Def Gen3 Def|Pl", value: "63.0%", note: "vs Rush (0% -> 63%) · 25% vs Gen0" },
      { label: "Phase-2 Gate", value: "False", note: "vs Good Scripted CIs span zero" },
    ],
    highlights: [
      "Passed GATE.md (env-v0.1.0) across 5 seeds × 20 disjoint eval configs: PPO-MLP (HMM) beats Rush cleanly (+53.76% [+37.04, +69.44] vs Camper; +33.60% [+11.24, +55.68] vs Patrol) and cuts dry-peek deaths/rd 56.8% (0.702 vs 1.624).",
      "Phase-2 league (env-v0.2.1, fuse=16, defuse=5, halfway checkpoint): PPO-Atk Gen2 reached 79.0% vs Camper, 92.5% vs Patrol, and 81.8% vs PPO-Def Gen3; PPO-Def Gen3 raised def|pl to 63.0% vs Rush (25% vs Gen0, 10.6% vs Good) and beat Camper/Patrol vs Gen0.",
      "Shipped a zero-dependency interactive Mirage Radar web app (Fog of War, ExactGraphHMM / ResidualGraphBelief heatmap toggle, Cheating Oracle toggle, 29-tick env-v0.2.1 replay, and local Play 1 Round sandbox).",
    ],
    auditFinding:
      "Honest negative findings reported across both phases: Phase-2 PASS stays False because PPO-Def Gen3 vs Good Scripted CIs span zero (+9.08% [-8.24%, +25.72%] vs Camper), PPO-GRU trailed MLP at 350k steps in v0.1.0, and cautious policies trail Rush vs unseen aggressive_rusher.",
    artifacts: [
      {
        title: "Phase-2 League Round-Robin Cross-Play Matrix (env-v0.2.1)",
        caption: "5 seeds × 500 held-out eval eps per matchup across Random, Rush, Good, PPO-Atk Gen0/Gen2, and PPO-Def Gen1/Gen3.",
        src: "/artifacts/mirage_phase2_league.png",
      },
      {
        title: "Phase-1 Gate Held-Out Win Rates & 5-Seed Learning Curves",
        caption: "5 seeds × 500 eval eps/seed on frozen env-v0.1.0 with two-axis seed × config 95% bootstrap CIs.",
        src: "/artifacts/mirage_phase1_gate.png",
      },
    ],
    githubUrl: "https://github.com/raaajjjjj/mirage-tactical-pomdp",
    demoUrl: "https://raaajjjjj.github.io/mirage-tactical-pomdp/",
    demoLabel: "Live Radar",
    featured: true,
  },
  {
    id: "queue-collusion",
    title: "High-ELO Matchmaking & Collusion Simulator",
    subtitle: "Discrete-event queue-sniping simulation with permutation nulls & self-audit log",
    category: "Research & Preprints",
    period: "Oct 2026",
    statusTag: "Simulator & Audit Log",
    summary:
      "Built a discrete-event matchmaking simulator (N = 30 players, 3 lobbies) with temporal shuffle nulls and controlled-marginal power analysis to separate coordinated queue-canceling from coincidental overlap.",
    stack: ["Python", "Discrete-Event Sim", "Permutation Nulls", "Power Analysis", "Wilson CIs"],
    metrics: [
      { label: "80% Power Point", value: "α ≈ 32.8%", note: "Coordinated cancels" },
      { label: "Sync Reversal", value: "65% → 27.4%", note: "Volume vs synchrony fix" },
      { label: "Disjoint Fallacy", value: "93.1% vs 67.2%", note: "3-round lobby check" },
    ],
    highlights: [
      "Used temporal permutation nulls and 95% Wilson CIs to bound detection power under sparse high-ELO match counts.",
    ],
    auditFinding:
      "Documented 6 statistical flaws in my own early analysis: the Samuelson ceiling (sqrt(n-1) ≈ 20.83σ), volume-vs-synchrony confounding reversing >=65% down to 27.4%, and the 3-round disjoint-lobbies fallacy.",
    engineeringNote: {
      title: "6 Audited Simulation Flaws & The 65% → 27.4% Reversal",
      tag: "Self-Audit · Statistical Corrections",
      steps: [
        {
          heading: "Samuelson Inequality Ceiling (Bug 1)",
          detail:
            "Computing np.std(off_diag) across all 435 player pairs (including the wintrader pair) capped every outlier below sqrt(434) ≈ 20.8326σ purely by array dimension—turning an algebraic identity into an apparent 20.64σ detection claim.",
          delta: "Z_max = sqrt(n - 1)",
        },
        {
          heading: "Volume vs. Synchrony Confounding (Bug 2)",
          detail:
            "Evaluating collusion fraction alpha against a fixed k >= 55 threshold caused alpha = 40% runs (~34 total cancels) to hit 0% power mechanically, falsely claiming colluders needed >= 65% coordination.",
          delta: "65% → 27.4% (50% power)",
        },
        {
          heading: "Controlled-Marginal Power Fix",
          detail:
            "Holding marginal cancel volume constant (C = 90 across 200 rounds) against the 99th percentile temporal shuffle null (k > 48) proved 50% power at alpha ≈ 27.4% and 80% power at alpha ≈ 32.8% (power_analysis_v2.py).",
          delta: "80% power @ 32.8%",
        },
        {
          heading: "Disjoint Lobbies & DES Wait Fix (Bugs 3–5)",
          detail:
            "Replaced a 1-anchor sort bug, an invented 1.5x delay constant, and the 3×9/29 = 93.1% no-repeat fallacy (true overlap expectation 1 - (20/29)^3 = 67.2%) with a discrete-event simulation showing emergent queue waits from 0.6 min to 14.8 min (>60 min max).",
          delta: "93.1% → 67.2%",
        },
      ],
      takeaway:
        "Auditing your own early numbers is where real research begins: never publish a dramatic threshold before verifying null marginals and array algebra.",
    },
    artifacts: [
      {
        title: "Detection Power vs. Coordinated Fraction (Controlled Marginals)",
        caption: "80% statistical power at alpha ≈ 32.8% coordinated cancels with 95% Wilson CIs.",
        src: "/artifacts/queue_detection_power_curve.png",
      },
      {
        title: "Wintrading Setups, Starvation Wait & Anomaly Z-Score",
        caption: "Mitigation comparison and Z-score separation across 200 simulated queue cycles.",
        src: "/artifacts/queue_simulation_results.png",
      },
    ],
    githubUrl: "https://github.com/raaajjjjj/queue-collusion-sim",
  },
  {
    id: "ppo-dqn-scratch",
    title: "Deep RL Agents: From-Scratch PPO-Clip & CNN-DQN",
    subtitle: "Clean PyTorch RL implementations verified against baselines and unit tests",
    category: "Game AI & RL",
    period: "Apr – Aug 2026",
    statusTag: "Verified Repo",
    summary:
      "Implemented PPO-Clip (actor-critic, GAE, clipped surrogate objective) and a Nature-CNN DQN (experience replay, fixed target-network sync) from scratch in PyTorch with unit tests.",
    stack: ["Python", "PyTorch", "Gymnasium", "Stable-Baselines3", "Unit Tests"],
    metrics: [
      { label: "CartPole-v1 Eval", value: "500.0 ± 0.0", note: "20 deterministic eps" },
      { label: "CNN-DQN", value: "Tested", note: "Replay + target sync" },
    ],
    highlights: [
      "Benchmarked custom PPO-Clip directly against Stable-Baselines3 on CartPole-v1.",
    ],
    auditFinding:
      "Diagnosed explained_variance degeneracy at reward-cap convergence (near-constant returns shrink target variance denominator).",
    githubUrl: "https://github.com/raaajjjjj/PPO---Proximal-Policy-Optimization",
  },
  {
    id: "unity-3dball",
    title: "Unity ML-Agents: PPO on 3DBall",
    subtitle: "Sim-to-engine PPO training, ONNX export debugging & reward-cap root-cause analysis",
    category: "Game AI & RL",
    period: "Oct 2026",
    statusTag: "Sim-to-Engine",
    summary:
      "Trained PPO across 12 parallel Unity platforms (1.2 -> 100.0 max reward in ~170k steps), resolved broken ONNX runtime export conflicts, and deployed the trained policy back inside Unity 6.",
    stack: ["Unity 6", "ML-Agents", "C#", "PyTorch", "PPO", "ONNX", "TensorBoard"],
    metrics: [
      { label: "Max Reward", value: "100.0", note: "Up from 1.2 in ~170k steps" },
      { label: "Parallel Envs", value: "12", note: "Decision period = 5" },
    ],
    highlights: [
      "Resolved a broken ONNX export caused by a numpy/protobuf dependency conflict via pip check and verified live Unity inference.",
    ],
    auditFinding:
      "Diagnosed why measured reward capped at 100.0 instead of a predicted 500 ceiling: SetReward() overwrote cumulative episode rewards inside the 5-step decision period.",
    githubUrl: "https://github.com/raaajjjjj/unity-mlagents-3dball",
  },
  {
    id: "nexuslink-shady",
    title: "NexusLink (Codename: Shady)",
    subtitle: "Personal 100%-local cross-device AI partner uniting Rust QUIC/WSS transport, voiceprint gating & Kotlin Android companion",
    category: "AI Systems & LLMs",
    period: "Dec 2026",
    statusTag: "Personal Project · Active Local Build",
    summary:
      "Built an encrypted local-first PC ↔ Android AI orchestrator pairing a Rust QUIC/WSS bridge, WeSpeaker ResNet34 neural voiceprint verification, Whisper STT, local Qwen3-30B-A3B reasoning, and a Jetpack Compose / OLED wave Android companion—zero cloud AI APIs required.",
    stack: [
      "Rust (QUIC / rustls)",
      "Python (Async IPC)",
      "Kotlin Android",
      "ONNX (ResNet34 / Kokoro)",
      "faster-whisper",
      "Qwen3-30B-A3B + VL",
      "SQLite + mDNS",
    ],
    metrics: [
      { label: "Voiceprint Gate", value: "ResNet34", note: "256-dim ONNX cosine gate" },
      { label: "Local LLM", value: "Qwen3 30B", note: "MoE (~3.3B active) + VL" },
      { label: "Audio Pipeline", value: "24 kHz", note: "Pocket TTS + Kokoro Hindi" },
      { label: "Security Tiers", value: "Tier 1 / 2", note: "Voice + BiometricPrompt" },
    ],
    highlights: [
      "Engineered a Rust transport daemon (QUIC :7443, TLS 1.3 cert-pinned WSS :7446, mDNS LAN + Tailscale discovery, and reverse-RPC Ctrl API) communicating over loopback JSON-Lines IPC with an async Python brain.",
      "Separated memory strictly at the boundary: only the orchestrator accesses personal SQLite context, while stateless OS/app/browser/dev workers execute explicit sanitized arguments.",
      "Built a custom Kotlin OLED liquid-wave companion featuring screen-off AOD wake, lockscreen voice-only unlock gating, non-blocking async task pulses, and an Accessibility Draw-to-Discover vision overlay.",
    ],
    auditFinding:
      "Strict security isolation: Tier-2 destructive/privileged actions require Android BiometricPrompt hardware approval, and filesystem/memory ingestors enforce blacklisted secret-path redaction.",
    architectureTitle: "NexusLink (Shady) · Cross-Device Local AI Architecture",
    architectureNodes: [
      {
        id: "android",
        label: "Kotlin Android Companion (OLED Wave + AOD)",
        sublabel: "Screen-off voice wake · Draw-to-Discover Accessibility overlay · Tier-2 BiometricPrompt",
        tone: "sky",
      },
      {
        id: "rust-bridge",
        label: "core-rust Daemon (QUIC · TLS 1.3 WSS · mDNS)",
        sublabel: "Cert-pinned encrypted transport, path-jailed file transfer & reverse-RPC proxy",
        tone: "emerald",
      },
      {
        id: "voice-gate",
        label: "VoicePrintGate + Local ASR",
        sublabel: "WeSpeaker voxceleb_resnet34.onnx speaker gating + faster-whisper multilingual STT",
        tone: "amber",
      },
      {
        id: "orchestrator",
        label: "ShadyOrchestrator & Stateless Workers",
        sublabel: "Context-holding Qwen3-30B-A3B + SQLite memory dispatching sandboxed PC/Phone workers",
        tone: "accent",
      },
      {
        id: "tts",
        label: "24 kHz Streaming Speech (Pocket TTS / Kokoro)",
        sublabel: "Low-latency sentence-streamed PCM16 synthesis + non-blocking long-task progress pulses",
        tone: "sky",
      },
    ],
    featured: true,
  },
  {
    id: "syntra",
    title: "SYNTRA: AI Landslide Early Warning System",
    subtitle: "Multi-agent XGBoost + FastAPI hazard triage with deterministic safety gate",
    category: "AI Systems & LLMs",
    period: "Sep 2026",
    statusTag: "SIH 2026 · Team SIH 1074",
    summary:
      "Led a 6-person team (Team ID: SIH 1074, Problem ID: SIH26001) building a 5-agent XGBoost and FastAPI landslide early-warning backend tailored for North East India.",
    stack: ["Python", "XGBoost", "FastAPI", "Multi-Agent Architecture"],
    metrics: [
      { label: "Team & Scope", value: "6-Person Lead", note: "Team ID: SIH 1074" },
      { label: "Official Entry", value: "SIH26001", note: "University round selected (#40)" },
    ],
    highlights: [
      "Engineered a deterministic policy gate requiring multi-signal corroboration before escalating alerts, paired with a zero-warning critical bypass.",
    ],
    architectureTitle: "SYNTRA · 5-Agent Hazard Triage Pipeline",
    architectureNodes: [
      {
        id: "ingest",
        label: "Multi-Signal Regional Telemetry",
        sublabel: "Rainfall, terrain & sensor signals scoped for North East India corridors",
        tone: "sky",
      },
      {
        id: "agents",
        label: "5-Agent XGBoost Scoring Layer",
        sublabel: "Specialized risk-scoring workers producing calibrated hazard signals",
        tone: "emerald",
      },
      {
        id: "fastapi",
        label: "FastAPI Triage & Aggregation Backend",
        sublabel: "Async orchestrator led across a 6-person Smart India Hackathon team",
        tone: "accent",
      },
      {
        id: "gate",
        label: "Deterministic Corroboration Policy Gate",
        sublabel: "Requires multi-signal agreement for alerts + zero-warning critical bypass",
        tone: "amber",
      },
    ],
  },
  {
    id: "hansida",
    title: "Hansida: WhatsApp AI Study & Research Assistant",
    subtitle: "Production 24/7 WhatsApp Cloud API bot with ONNX RAG & per-task LLM routing",
    category: "AI Systems & LLMs",
    period: "May – Dec 2026",
    statusTag: "Live Deployment · Render",
    summary:
      "Built and deployed a live Meta WhatsApp Cloud API assistant with modular multi-format RAG (PDF, DOCX, CSV), SQLite persistence, live /research queries (arXiv, OpenAlex, Wikipedia), and dual-LLM fallback.",
    stack: ["Python", "FastAPI", "ChromaDB (ONNX)", "Gemini / Groq", "Meta WhatsApp API", "SQLite"],
    metrics: [
      { label: "Test Suite", value: "38 / 38", note: "Pytest passing" },
      { label: "Deployment", value: "24/7 Cloud", note: "Render + Meta Cloud API" },
    ],
    highlights: [
      "Routed specialized commands (/research, /plan, /build, /calc, voice transcription) across Gemini, Groq Llama/OSS, and Whisper models with per-user rate limiting.",
    ],
    architectureTitle: "Hansida · Live WhatsApp Cloud & Dual-LLM Architecture",
    architectureNodes: [
      {
        id: "meta",
        label: "Meta WhatsApp Cloud Webhook (/webhook)",
        sublabel: "X-Hub-Signature-256 HMAC verification · immediate 200 OK · asyncio background tasks",
        tone: "sky",
      },
      {
        id: "guard",
        label: "Sliding-Window Rate Limiter & SQLite State",
        sublabel: "Per-phone rate cap · msg_id deduplication · persistent /plan & /tasks checklists",
        tone: "amber",
      },
      {
        id: "ingest",
        label: "Multi-Format & Voice Ingestion",
        sublabel: "PDF (Tesseract OCR fallback), DOCX/PPTX/CSV/XLSX + Groq Whisper voice transcription",
        tone: "emerald",
      },
      {
        id: "rag",
        label: "ONNX ChromaDB Vector Store & Live Search",
        sublabel: "all-MiniLM-L6-v2 citation-grounded RAG ([Excerpt #N]) + live arXiv / OpenAlex / Wikipedia",
        tone: "accent",
      },
      {
        id: "router",
        label: "Per-Task LLM Router (TASK_ROUTES)",
        sublabel: "Priority fallback chains across Groq openai/gpt-oss-120b, Gemini 3.6-flash & 3.5-flash-lite",
        tone: "sky",
      },
    ],
    githubUrl: "https://github.com/raaajjjjj/Hansida",
  },
  {
    id: "rag-chatbot",
    title: "Containerized Async RAG Pipeline",
    subtitle: "HyDE query expansion & cross-encoder re-ranking service over ChromaDB",
    category: "AI Systems & LLMs",
    period: "Aug 2026",
    statusTag: "Dockerized Service",
    summary:
      "Engineered an async FastAPI retrieval pipeline combining MiniLM-L6-v2 embeddings, recursive chunking, HyDE hypothetical document expansion, and cross-encoder re-ranking.",
    stack: ["Python", "FastAPI", "Docker", "ChromaDB", "LangChain", "MiniLM-L6-v2", "Groq API"],
    metrics: [
      { label: "Architecture", value: "HyDE + Re-Rank", note: "Async FastAPI + Docker" },
    ],
    highlights: [
      "Packaged FastAPI inference and persistent ChromaDB vector storage into reproducible Docker containers.",
    ],
    githubUrl: "https://github.com/raaajjjjj/RAG-chatbot",
  },
  {
    id: "mtrix-store",
    title: "MTRIX: 3D E-Commerce Storefront (mtrix.store)",
    subtitle: "Early founder full-stack build hosted for ~1 year before sunsetting",
    category: "AI Systems & LLMs",
    period: "Nov 2025 – Jul 2026",
    statusTag: "Retired · Hosted 1 yr",
    summary:
      "Built and hosted a gaming & lifestyle storefront on mtrix.store with a 3D hero showcase, Supabase auth/RLS PostgreSQL database, catalog filtering, and an admin suite for ~1 year before winding it down.",
    stack: ["React 18", "TypeScript", "Vite", "Tailwind CSS", "Three.js / R3F", "Supabase"],
    metrics: [
      { label: "Hosted Domain", value: "mtrix.store", note: "~1 year live tenure" },
      { label: "Backend", value: "Supabase RLS", note: "Auth, Orders & Admin CMS" },
    ],
    highlights: [
      "Designed product catalog, 3D poster showcase, cart/wishlist flows, and broadcast/inventory admin dashboards in private repo MTRIX-STORE.",
    ],
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    title: "Languages",
    items: ["Python", "Rust", "C# (Unity)", "SQL", "Java", "C", "TypeScript"],
  },
  {
    title: "Evaluation & Statistics",
    items: [
      "Calibration (NLL, ECE)",
      "Cluster Bootstrap",
      "Stratified Bootstrap CIs",
      "Paired-Bootstrap Tests",
      "Leakage Auditing",
      "Permutation Nulls",
      "Power Analysis",
      "1:100 Queue Sizing",
    ],
  },
  {
    title: "ML, RL & Simulation",
    items: [
      "PyTorch (GRU, Transformer, MLP)",
      "PPO & DQN",
      "Unity ML-Agents / Unity 6",
      "Gymnasium",
      "XGBoost & scikit-learn",
      "Discrete-Event Sim",
      "ONNX",
      "NetworkX",
    ],
  },
  {
    title: "AI Systems & Tooling",
    items: [
      "FastAPI",
      "Docker",
      "ChromaDB / FAISS",
      "LangChain",
      "Hugging Face",
      "Gemini & Groq LLMs",
      "TensorBoard",
      "Git / GitHub",
    ],
  },
];

export const CV_TRACKS: CvTrack[] = [
  {
    id: "game-ai",
    title: "Game AI & RL Resume",
    subtitle: "1-Page ATS · Single-Column",
    pages: "1 page",
    bestFor: "Game AI studios, RL internships, simulation teams",
    href: "/cv/Raj_Verma_GameAI_RL_CV.pdf",
    filename: "Raj_Verma_GameAI_RL_CV.pdf",
  },
  {
    id: "ml-eng",
    title: "ML Engineering Resume",
    subtitle: "1-Page ATS · Systems & Pipelines",
    pages: "1 page",
    bestFor: "ML systems, Rust/Python ETL, FastAPI/RAG roles",
    href: "/cv/Raj_Verma_MLEng_CV.pdf",
    filename: "Raj_Verma_MLEng_CV.pdf",
  },
  {
    id: "europass",
    title: "Academic / Research CV (Europass)",
    subtitle: "2-Page Detailed Research & Audits",
    pages: "2 pages",
    bestFor: "Research fellowships (ETH SSRF, EU labs, academic advisors)",
    href: "/cv/Raj_Verma_Europass_CV.pdf",
    filename: "Raj_Verma_Europass_CV.pdf",
  },
];

export const VALORANT_VODS: ValorantVod[] = [
  {
    id: "vod-1",
    videoId: "jjyvT37D7vE",
    label: "Broadcast 01 · Multi-Match",
    title: "Streamed Team Matches (~3 Games)",
    matchNote: "Broadcast segment featuring roughly three matches with my competitive roster.",
    timestampLabel: "Starts at 43:08 (2588s)",
    startSeconds: 2588,
    watchUrl: "https://www.youtube.com/watch?v=jjyvT37D7vE&t=2588s",
    embedUrl: "https://www.youtube-nocookie.com/embed/jjyvT37D7vE?start=2588&rel=0",
  },
  {
    id: "vod-2",
    videoId: "wjlNq314rpo",
    label: "Broadcast 02 · Team VOD",
    title: "Streamed Competitive Match II",
    matchNote: "Full streamed team match from competitive tournament play.",
    watchUrl: "https://www.youtube.com/watch?v=wjlNq314rpo",
    embedUrl: "https://www.youtube-nocookie.com/embed/wjlNq314rpo?rel=0",
  },
  {
    id: "vod-3",
    videoId: "uGKFMSQzGUc",
    label: "Broadcast 03 · Timestamped",
    title: "Streamed Competitive Match III",
    matchNote: "Cued directly to the match segment in the broadcast stream.",
    timestampLabel: "Starts at 14:35 (875s)",
    startSeconds: 875,
    watchUrl: "https://www.youtube.com/watch?v=uGKFMSQzGUc&t=875s",
    embedUrl: "https://www.youtube-nocookie.com/embed/uGKFMSQzGUc?start=875&rel=0",
  },
  {
    id: "vod-4",
    videoId: "TDZcKcXUchI",
    label: "Broadcast 04 · Team VOD",
    title: "Streamed Competitive Match IV",
    matchNote: "Streamed competitive match with my team alongside off-stream games.",
    watchUrl: "https://www.youtube.com/watch?v=TDZcKcXUchI",
    embedUrl: "https://www.youtube-nocookie.com/embed/TDZcKcXUchI?rel=0",
  },
];

export const PIPELINE_STAGES: PipelineStage[] = [
  {
    id: "domain",
    step: "01",
    title: "Competitive Tactical Intuition",
    tagline: "3 yrs competitive Valorant (2024–Present) · Lakshay Grand Fest & Jio Games Campus Cup",
    summary:
      "Playing tactical FPS competitively exposed the real failures of matchmaking integrity and partial-information decision making—sparking concrete engineering questions instead of guesses.",
    specs: [
      "4 streamed team broadcast VODs + off-stream matches",
      "Real-time round clock, choke control & info trades",
      "Direct problem framing for anti-boost & belief modeling",
    ],
    metricLabel: "Competitive Tenure",
    metricValue: "3 Years",
  },
  {
    id: "audit",
    step: "02",
    title: "Leakage Auditing & Integrity",
    tagline: "Boost-Triage Without Labels & Matchmaking Collusion Sim",
    summary:
      "Before trusting any ML metric, I audit the pipeline for hidden label leakage, confounding, and finite-sample illusions—and publish negative results or retractions when a flaw surfaces.",
    specs: [
      "Retracted 0.9619 Lichess AUC after server-analysis field leak",
      "Reversed >=65% collusion claim to 27.4% after volume check",
      "1:100 review-queue sizing + paired-bootstrap significance",
    ],
    metricLabel: "Sim Swap ROC-AUC",
    metricValue: "0.8587",
  },
  {
    id: "belief",
    step: "03",
    title: "Zero-Leakage Belief Estimation",
    tagline: "Rust BVH+FOV ETL (789k CS2 Frames) & Exact 162-Cell HMM",
    summary:
      "Strict Rust/awpy observation filtering strips omniscient server truth before PyTorch sees a tensor, producing properly calibrated spatial distributions over unseen enemy positions.",
    specs: [
      "90 deg horizontal FOV + BVH raycast + smoke/flash filtering",
      "20,000-resample match-clustered bootstrap evaluation",
      "Exact adjacency HMM baseline for domain-shift-free RL",
    ],
    metricLabel: "Calibrated ECE",
    metricValue: "0.0007",
  },
  {
    id: "policy",
    step: "04",
    title: "Pre-Registered RL Policies",
    tagline: "CTDE PPO-Clip · Phase-1 Gate PASS on env-v0.1.0",
    summary:
      "Trained CTDE PPO policies on 24 train configs and passed GATE.md across 5 seeds × 500 held-out eval episodes (PPO-MLP HMM 60.32% vs Camper, 78.64% vs Patrol, -56.8% dry-peek deaths vs Rush; PPO-Oracle 76.44% / 85.92%).",
    specs: [
      "PPO-MLP (HMM): +53.76% [37.0, 69.4] over Rush vs Camper",
      "PPO-Oracle upper bound: 76.44% Camper / 85.92% Patrol",
      "Honest negative report: GRU tied MLP & Rush beat PPO vs aggressive rusher",
    ],
    metricLabel: "Phase-1 Gate Camper WR",
    metricValue: "60.32%",
  },
];
