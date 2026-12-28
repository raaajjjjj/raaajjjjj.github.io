import { useState } from "react";
import { ArrowRight, CheckCircle2, Clock3, Compass, ExternalLink, GitBranch, Layers, Sparkles } from "lucide-react";

type MapTab = "mirage-roadmap" | "ecosystem-map";

interface RoadmapPhase {
  id: string;
  phase: string;
  title: string;
  status: "COMPLETED · GATE PASS" | "ONGOING NEXT" | "PLANNED";
  tone: "emerald" | "accent" | "sky";
  summary: string;
  bullets: string[];
  metrics: string[];
}

interface EcoNode {
  id: string;
  title: string;
  tag: string;
  status: string;
  tone: "emerald" | "accent" | "amber" | "sky" | "muted";
  summary: string;
  feedsInto: string;
  repoUrl?: string;
}

const MIRAGE_PHASES: RoadmapPhase[] = [
  {
    id: "phase-1",
    phase: "PHASE 01",
    title: "Frozen 2v2 Navmesh POMDP & Exact HMM Gate",
    status: "COMPLETED · GATE PASS",
    tone: "emerald",
    summary:
      "Exported the 162-cell de_mirage connected navmesh graph (vis_fov[162, 12, 162]), froze env-v0.1.0 with 4-way disjoint scenario pools, and passed all pre-registered GATE.md criteria across 5 seeds × 500 held-out eval episodes.",
    bullets: [
      "PPO-MLP (HMM): 60.32% [44.07, 75.36] vs Camper (+53.76% over Rush) & 78.64% [68.04, 87.48] vs Patrol.",
      "Dry-peek deaths/rd dropped 56.8% vs Shortest-Path Rush (0.702 vs 1.624).",
      "PPO-Oracle upper bound hit 76.44% Camper / 85.92% Patrol; documented GRU & unseen aggressive-rusher negative findings.",
    ],
    metrics: ["env-v0.1.0 frozen", "6,407 SPS (B=32)", "5 seeds × 500 eps"],
  },
  {
    id: "phase-2",
    phase: "PHASE 02",
    title: "env-v0.2.1 Defuse/Retake League & Interactive Radar",
    status: "ONGOING NEXT",
    tone: "accent",
    summary:
      "Froze env-v0.2.1 (fuse=16, defuse=5, halfway checkpoint), trained anchored Gen0-Gen3 self-play league, shipped a zero-dependency Mirage Radar web viewer, and reported honest Phase-2 PASS: False against Good Scripted.",
    bullets: [
      "PPO-Atk Gen2 hit 79.0% vs Camper, 92.5% vs Patrol, and 81.8% vs PPO-Def Gen3; PPO-Def Gen3 lifted def|pl from 0% to 63.0% vs Rush (25% vs Gen0, 10.6% vs Good).",
      "Phase-2 Gate stays False overall because PPO-Def Gen3 vs Camper/Patrol against Good Scripted spans zero (+9.08% [-8.24%, +25.72%]).",
      "Next: export real PPO-Atk/Def rollout JSONs for the Mirage Radar and benchmark in-sim ResidualGraphBelief vs ExactGraphHMM.",
    ],
    metrics: ["env-v0.2.1 frozen", "Live Radar Viewer", "Phase-2 PASS: False"],
  },
  {
    id: "phase-3",
    phase: "PHASE 03",
    title: "Multi-Map Navmesh Topology Generalization",
    status: "PLANNED",
    tone: "sky",
    summary:
      "Test whether graph-conditioned tactical policies and belief filters trained on de_mirage transfer zero-shot to held-out CS2 navmesh topologies generated via the same Rust awpy/BVH pipeline.",
    bullets: [
      "Run identical Rust navmesh clustering + 90 deg FOV visibility export on secondary competitive maps.",
      "Evaluate zero-shot and few-shot adaptation under unseen choke geometry and rotation timings.",
    ],
    metrics: ["Multi-Map Transfer", "Rust BVH Pipeline", "Graph Generalization"],
  },
];

const ECO_NODES: EcoNode[] = [
  {
    id: "cs2-belief",
    title: "cs2-hidden-enemy-belief",
    tag: "Preprint · Zenodo DOI",
    status: "Published Preprint",
    tone: "emerald",
    summary:
      "Zero-leakage Rust BVH + 90 deg FOV ETL over 789,331 pro CS2 frames (BeliefGRU NLL 3.66 vs 4.14 baseline; ECE 0.0007; 20k cluster bootstrap).",
    feedsInto: "Supplies Mirage navmesh clustering & BVH visibility pipeline to Mirage POMDP.",
    repoUrl: "https://github.com/raaajjjjj/cs2-hidden-enemy-belief",
  },
  {
    id: "mirage-pomdp",
    title: "mirage-tactical-pomdp",
    tag: "Ongoing Flagship · RL",
    status: "Phase-1 PASS · v0.2.1 League",
    tone: "accent",
    summary:
      "2v2 offline tactical POMDP on 162 Mirage cells with exact HMM belief, CTDE PPO, Phase-2 v0.2.1 retake league, and live HTML5 Canvas radar viewer.",
    feedsInto: "Active frontier uniting CS2 spatial observability, scratch PPO-Clip RL, and live replay visualization.",
    repoUrl: "https://github.com/raaajjjjj/mirage-tactical-pomdp",
  },
  {
    id: "rl-foundations",
    title: "PPO-Clip / CNN-DQN & Unity 3DBall",
    tag: "RL Testbeds",
    status: "Verified Baselines",
    tone: "sky",
    summary:
      "Scratch PyTorch PPO-Clip (CartPole-v1 500.0), Nature-CNN DQN, and Unity ML-Agents 3DBall ONNX policy with SetReward() reward-cap root-cause audit.",
    feedsInto: "Validated PPO-Clip & advantage masking foundations reused inside Mirage POMDP.",
    repoUrl: "https://github.com/raaajjjjj/PPO---Proximal-Policy-Optimization",
  },
  {
    id: "boost-triage",
    title: "boost-triage-without-labels",
    tag: "Tech Report · Zenodo DOI",
    status: "Published Report",
    tone: "amber",
    summary:
      "Label-free account-boosting triage protocol (0.8587 unseen sim AUC, n_solo < 37 abstain state, 1:100 review-queue sizing, and honest Lichess 0.9619 leak retraction).",
    feedsInto: "Shares leakage-auditing and bootstrap CI discipline across all ML experiments.",
    repoUrl: "https://github.com/raaajjjjj/boost-triage-without-labels",
  },
  {
    id: "queue-sim",
    title: "queue-collusion-sim",
    tag: "Matchmaking Sim",
    status: "Completed + Audit Log",
    tone: "amber",
    summary:
      "Discrete-event high-ELO queue collusion simulation (80% power at 32.8% sync, 65% -> 27.4% volume-vs-synchrony reversal, 6 self-audited bugs).",
    feedsInto: "Motivated the zero-label evaluation rigor in Boost-Triage Without Labels.",
    repoUrl: "https://github.com/raaajjjjj/queue-collusion-sim",
  },
  {
    id: "systems-stack",
    title: "NexusLink (Shady) · Hansida · SYNTRA",
    tag: "Applied & Personal Systems",
    status: "Active / Live / Selected",
    tone: "muted",
    summary:
      "Local cross-device AI partner in Rust + Python + Kotlin (NexusLink / Shady), 24/7 FastAPI + ONNX RAG WhatsApp bot (Hansida), and SIH 2026 5-agent landslide warning backend (SYNTRA).",
    feedsInto: "Cross-device QUIC/WSS security boundaries, async webhooks, deterministic safety gates & full-stack execution.",
    repoUrl: "https://github.com/raaajjjjj/Hansida",
  },
];

export function OngoingProjectMap() {
  const [activeTab, setActiveTab] = useState<MapTab>("mirage-roadmap");
  const [selectedPhaseId, setSelectedPhaseId] = useState<string>("phase-2");
  const [selectedNodeId, setSelectedNodeId] = useState<string>("mirage-pomdp");

  const activePhase =
    MIRAGE_PHASES.find((p) => p.id === selectedPhaseId) ?? MIRAGE_PHASES[1];
  const activeNode =
    ECO_NODES.find((n) => n.id === selectedNodeId) ?? ECO_NODES[1];

  const toneBadge = (tone: string) => {
    switch (tone) {
      case "emerald":
        return "border-emerald-400/40 bg-emerald-500/10 text-emerald-400";
      case "accent":
        return "border-[var(--accent)]/45 bg-[var(--accent-soft)] text-[var(--accent)]";
      case "amber":
        return "border-amber-400/40 bg-amber-500/10 text-amber-400";
      case "sky":
        return "border-sky-400/40 bg-sky-500/10 text-sky-400";
      default:
        return "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-muted)]";
    }
  };

  return (
    <div id="project-map" className="glass-card rounded-2xl p-6">
      <div className="flex flex-col gap-4 border-b border-[var(--border-subtle)] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="font-mono-tech flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[var(--accent-secondary)]">
            <Compass className="h-4 w-4" />
            Ongoing Project Map &amp; Research Graph
          </div>
          <h3 className="mt-1 text-xl font-bold">
            Current Trajectory: From Partial-Obs Benchmarks to Self-Play &amp; Transfer
          </h3>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Switch between the phase-by-phase roadmap of my current flagship project (
            <span className="font-mono-tech text-[var(--text-primary)]">mirage-tactical-pomdp</span>) and the full dependency map connecting my research and deployed systems.
          </p>
        </div>

        {/* Switchable Map Tabs */}
        <div
          role="tablist"
          aria-label="Ongoing Project Map Views"
          className="inline-flex shrink-0 flex-wrap gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-1.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "mirage-roadmap"}
            onClick={() => setActiveTab("mirage-roadmap")}
            className={`font-mono-tech inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
              activeTab === "mirage-roadmap"
                ? "bg-[var(--accent)] text-[var(--accent-contrast)]"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            }`}
          >
            <GitBranch className="h-3.5 w-3.5" />
            Mirage POMDP Roadmap
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "ecosystem-map"}
            onClick={() => setActiveTab("ecosystem-map")}
            className={`font-mono-tech inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
              activeTab === "ecosystem-map"
                ? "bg-[var(--accent-secondary)] text-slate-950"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            Connected Project Graph
          </button>
        </div>
      </div>

      {activeTab === "mirage-roadmap" ? (
        <div className="mt-5 space-y-5">
          {/* Interactive 3-Phase Track */}
          <div className="grid gap-3 md:grid-cols-3">
            {MIRAGE_PHASES.map((p, idx) => {
              const selected = p.id === activePhase.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedPhaseId(p.id)}
                  className={`relative flex flex-col justify-between rounded-xl border p-4 text-left transition ${
                    selected
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] shadow-md"
                      : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-tech text-[11px] font-bold text-[var(--text-muted)]">
                        {p.phase}
                      </span>
                      <span
                        className={`font-mono-tech rounded-full border px-2 py-0.5 text-[10px] font-semibold ${toneBadge(
                          p.tone
                        )}`}
                      >
                        {p.status}
                      </span>
                    </div>
                    <h4 className="mt-2 text-sm font-bold leading-snug text-[var(--text-primary)]">
                      {p.title}
                    </h4>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    {p.metrics.map((m) => (
                      <span
                        key={m}
                        className="font-mono-tech rounded bg-[var(--bg-surface)] px-2 py-0.5 text-[10px] text-[var(--text-muted)]"
                      >
                        {m}
                      </span>
                    ))}
                  </div>
                  {idx < MIRAGE_PHASES.length - 1 && (
                    <ArrowRight className="pointer-events-none absolute -right-2.5 top-1/2 hidden h-4 w-4 -translate-y-1/2 text-[var(--text-muted)] md:block" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Active Phase Inspector */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {activePhase.tone === "emerald" ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                ) : activePhase.tone === "accent" ? (
                  <Sparkles className="h-4 w-4 text-[var(--accent)]" />
                ) : (
                  <Clock3 className="h-4 w-4 text-sky-400" />
                )}
                <span className="font-mono-tech text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  {activePhase.phase} · {activePhase.title}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <a
                  href="https://raaajjjjj.github.io/mirage-tactical-pomdp/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono-tech inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-secondary)] hover:underline"
                >
                  Open Live Radar
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <a
                  href="https://github.com/raaajjjjj/mirage-tactical-pomdp"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono-tech inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline"
                >
                  Open mirage-tactical-pomdp
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-muted)]">
              {activePhase.summary}
            </p>
            <ul className="mt-3 space-y-1.5 text-sm">
              {activePhase.bullets.map((b) => (
                <li key={b} className="flex items-start gap-2">
                  <span className="font-mono-tech mt-0.5 text-xs text-[var(--accent-secondary)]">→</span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : (
        <div className="mt-5 grid gap-5 lg:grid-cols-[1.25fr_0.95fr]">
          {/* Clickable Dependency Map */}
          <div className="grid gap-3 sm:grid-cols-2">
            {ECO_NODES.map((node) => {
              const selected = node.id === activeNode.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setSelectedNodeId(node.id)}
                  className={`rounded-xl border p-3.5 text-left transition ${
                    selected
                      ? "border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)]/50"
                      : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-tech text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      {node.tag}
                    </span>
                    <span
                      className={`font-mono-tech rounded-full border px-2 py-0.5 text-[10px] font-semibold ${toneBadge(
                        node.tone
                      )}`}
                    >
                      {node.status}
                    </span>
                  </div>
                  <div className="mt-1.5 text-sm font-bold text-[var(--text-primary)]">
                    {node.title}
                  </div>
                  <div className="mt-1 text-xs text-[var(--text-muted)]">{node.feedsInto}</div>
                </button>
              );
            })}
          </div>

          {/* Node Inspector */}
          <div className="flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-tech text-xs font-semibold uppercase tracking-wider text-[var(--accent-secondary)]">
                  NODE INSPECTOR · {activeNode.tag}
                </span>
                <span
                  className={`font-mono-tech rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${toneBadge(
                    activeNode.tone
                  )}`}
                >
                  {activeNode.status}
                </span>
              </div>
              <h4 className="mt-2 text-lg font-bold">{activeNode.title}</h4>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                {activeNode.summary}
              </p>
              <div className="mt-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs">
                <span className="font-mono-tech font-semibold text-[var(--accent)]">
                  Dependency Edge:{" "}
                </span>
                <span className="text-[var(--text-muted)]">{activeNode.feedsInto}</span>
              </div>
            </div>
            {activeNode.repoUrl && (
              <a
                href={activeNode.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold transition hover:border-[var(--accent-secondary)]"
              >
                Inspect Repository on GitHub
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
