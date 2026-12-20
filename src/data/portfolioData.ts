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
  artifacts?: WorkArtifact[];
  githubUrl?: string;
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
  phone: "(+91) 6205633069",
  github: "https://github.com/raaajjjjj",
  linkedin: "https://www.linkedin.com/in/raaajjjjj",
  degree: "B.Tech CSE (AI & Data Science)",
  university: "Poornima University, Jaipur",
  timeline: "Aug 2024 – Jul 2028 (Expected)",
  cgpa: "7.15 / 10.0",
  cgpaDetail: "Semesters I–IV cumulative average · 94 credits",
  bio: "Building zero-leakage evaluation protocols, belief models under partial observability, and reinforcement learning agents. Two preprints with code on Zenodo, Rust/PyTorch pipelines, and two years of competitive Valorant.",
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
      title: "Competitive Esports (Valorant)",
      detail:
        "2-year competitive player; Lakshay Grand Fest (Poornima University) and semifinalist, Valorant Campus Cup (Jio Games).",
    },
    {
      title: "Smart India Hackathon (SIH 2026)",
      detail:
        "Selected at the university internal round as technical lead of a 6-person team building SYNTRA.",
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
    statusTag: "Frozen env-v0.1.0 · Active",
    summary:
      "Built a vectorized 2v2 partial-observability environment using BVH+FOV masks (vis_fov[162, 12, 162]) and an exact 162-cell adjacency HMM belief filter, governed by a pre-committed GATE.md and disjoint train/tune/calib/eval configuration pools.",
    stack: ["Python", "NumPy", "PyTorch", "Rust (awpy)", "CTDE PPO", "Exact HMM"],
    metrics: [
      { label: "Vectorized Env SPS", value: "6,407", note: "B = 32 · auto-reset" },
      { label: "Rush vs Camper", value: "21.09%", note: "Calibrated 15–35% window" },
      { label: "Good Scripted WR", value: "85.75%", note: "0.000 dry-peek deaths/rd" },
      { label: "Sensitivity Sweep", value: "24 / 24", note: "+/- 20% ordering intact" },
    ],
    highlights: [
      "Explicitly avoided reusing pretrained pro-demo BeliefGRU weights inside the toy sim to prevent domain-shift confounding; implemented an exact graph HMM baseline instead.",
      "Enforced 4-way disjoint configuration pools (train/tune/calib/eval) with interpolation vs. extrapolation defender reaction-delay splits and an unseen aggressive-rusher test archetype.",
    ],
    auditFinding:
      "Initial calibration caught blind outer-edge site cells allowing free plants; tightened plant zones to 4 exposed core cells per site and ran a full +/- 20% sensitivity + zero-sightline exploit scan before tagging env-v0.1.0.",
    githubUrl: "https://github.com/raaajjjjj/mirage-tactical-pomdp",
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
    id: "syntra",
    title: "SYNTRA: AI Landslide Early Warning System",
    subtitle: "Multi-agent XGBoost + FastAPI hazard triage with deterministic safety gate",
    category: "AI Systems & LLMs",
    period: "Sep 2026",
    statusTag: "SIH 2026 Selected",
    summary:
      "Led a 6-person team building a 5-agent XGBoost and FastAPI landslide early-warning backend tailored for North East India.",
    stack: ["Python", "XGBoost", "FastAPI", "Multi-Agent Architecture"],
    metrics: [
      { label: "Team & Scope", value: "6-Person Lead", note: "5-agent pipeline" },
      { label: "Milestone", value: "SIH 2026", note: "University round selected" },
    ],
    highlights: [
      "Engineered a deterministic policy gate requiring multi-signal corroboration before escalating alerts, paired with a zero-warning critical bypass.",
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
    tagline: "2 yrs competitive Valorant · Lakshay Grand Fest & Jio Games Campus Cup",
    summary:
      "Playing tactical FPS competitively exposed the real failures of matchmaking integrity and partial-information decision making—sparking concrete engineering questions instead of guesses.",
    specs: [
      "4 streamed team broadcast VODs + off-stream matches",
      "Real-time round clock, choke control & info trades",
      "Direct problem framing for anti-boost & belief modeling",
    ],
    metricLabel: "Competitive Tenure",
    metricValue: "2 Years",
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
    tagline: "CTDE PPO-Clip · Frozen env-v0.1.0 & Unity ML-Agents",
    summary:
      "Policies train against disjoint scenario pools locked by GATE.md and ENV_SPEC.md, with masked discrete movement/hold/peek actions and sensitivity-tested duel mechanics.",
    specs: [
      "6,407 SPS vectorized 2v2 simulation (B = 32)",
      "4-way disjoint train/tune/calib/eval configuration pools",
      "24/24 (+/- 20%) sensitivity ordering & exploit scans",
    ],
    metricLabel: "Vectorized Env SPS",
    metricValue: "6,407",
  },
];
