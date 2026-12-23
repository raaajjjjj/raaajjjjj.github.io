import { useEffect, useRef, useState } from "react";

interface ResearchVisualProps {
  workId: string;
}

export function ResearchVisual({ workId }: ResearchVisualProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);
  const [cs2Tab, setCs2Tab] = useState<"calibration" | "heatmap">("calibration");
  const [mirageTab, setMirageTab] = useState<"phase2" | "phase1">("phase2");
  const [queueTab, setQueueTab] = useState<"power" | "sim">("power");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (workId === "cs2-belief") {
    const bars = [
      { label: "Navmesh Diff.", nll: 4.62, max: 4.8, color: "#64748b" },
      { label: "Empirical Prior", nll: 4.321, max: 4.8, color: "#94a3b8" },
      { label: "MixRegimeLogLin", nll: 4.135, max: 4.8, color: "#38bdf8" },
      { label: "BeliefMLP (3s)", nll: 3.6773, max: 4.8, color: "#f59e0b" },
      { label: "BeliefGRU (3s)", nll: 3.6616, max: 4.8, color: "#10b981" },
    ];
    return (
      <div
        ref={ref}
        className="mt-4 space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[10px] text-[var(--text-muted)]">
          <span>EMPIRICAL OOF ARTIFACT (30 MATCHES · 789,331 FRAMES)</span>
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => setCs2Tab("calibration")}
              className={`rounded px-2 py-0.5 transition ${
                cs2Tab === "calibration"
                  ? "bg-[var(--accent)] font-semibold text-[var(--accent-contrast)]"
                  : "bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
              }`}
            >
              Reliability ECE
            </button>
            <button
              type="button"
              onClick={() => setCs2Tab("heatmap")}
              className={`rounded px-2 py-0.5 transition ${
                cs2Tab === "heatmap"
                  ? "bg-[var(--accent)] font-semibold text-[var(--accent-contrast)]"
                  : "bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
              }`}
            >
              Mirage Rollout
            </button>
          </div>
        </div>

        <div className="overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-white p-1.5">
          <img
            src={
              cs2Tab === "calibration"
                ? "/artifacts/cs2_reliability_eqmass.png"
                : "/artifacts/cs2_heatmap_over_time.png"
            }
            alt={
              cs2Tab === "calibration"
                ? "5-Fold OOF BeliefGRU Equal-Mass Reliability Diagram showing ECE 0.0007"
                : "3-Seed OOF BeliefGRU heatmap rollout over Mirage radar"
            }
            loading="lazy"
            className="h-44 w-full object-contain"
          />
        </div>

        <div className="space-y-1">
          {bars.map((b) => (
            <div
              key={b.label}
              className="grid grid-cols-[105px_1fr_46px] items-center gap-2 font-mono-tech text-[10px]"
            >
              <span className="truncate text-[var(--text-muted)]">{b.label}</span>
              <div className="h-1.5 overflow-hidden rounded-full bg-[var(--bg-surface)]">
                <div
                  className="h-full rounded-full transition-all duration-1000 ease-out"
                  style={{
                    width: visible ? `${(b.nll / b.max) * 100}%` : "0%",
                    backgroundColor: b.color,
                  }}
                />
              </div>
              <span className="text-right font-semibold">{b.nll.toFixed(2)}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (workId === "boost-triage") {
    const benchmarks = [
      { label: "Unseen Sim (UTB)", auc: 0.8587, note: "[0.8201, 0.8924]", color: "#f59e0b" },
      { label: "LogReg Baseline", auc: 0.8496, note: "p = 0.583 tie", color: "#38bdf8" },
      { label: "OpenDota (n=46)", auc: 0.8968, note: "Synthetic splices", color: "#10b981" },
      { label: "Lichess Un-analyzed", auc: 0.6806, note: "Neg. transfer (n=95)", color: "#fb7185" },
    ];
    return (
      <div
        ref={ref}
        className="mt-4 space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[10px] text-[var(--text-muted)]">
          <span>MEASURED BENCHMARK ROC-AUC (95% STRATIFIED CI)</span>
          <span className="line-through text-rose-400">Lichess Leak 0.9619</span>
        </div>

        <div className="space-y-2">
          {benchmarks.map((b) => (
            <div key={b.label} className="space-y-0.5 font-mono-tech text-[10px]">
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-primary)]">{b.label}</span>
                <span className="text-[var(--text-muted)]">
                  <strong className="text-[var(--text-primary)]">{b.auc.toFixed(4)}</strong> · {b.note}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-[var(--bg-surface)]">
                <div
                  className="h-full rounded-full transition-all duration-1000 ease-out"
                  style={{
                    width: visible ? `${b.auc * 100}%` : "0%",
                    backgroundColor: b.color,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (workId === "mirage-pomdp") {
    // Exact values from outputs/phase2_league_report.json (env-v0.2.1) & phase1_gate_report.json (env-v0.1.0)
    const phase1Rows = [
      { label: "Random-Valid", a: 0.36, b: 0.96, color: "#64748b" },
      { label: "Shortest Rush", a: 6.56, b: 45.04, color: "#f59e0b" },
      { label: "MLP (No HMM)", a: 56.64, b: 79.12, color: "#d97706" },
      { label: "GRU (HMM)", a: 59.24, b: 76.84, color: "#8b5cf6" },
      { label: "MLP (HMM)", a: 60.32, b: 78.64, color: "#10b981" },
      { label: "PPO-Oracle", a: 76.44, b: 85.92, color: "#38bdf8" },
    ];
    const phase2Rows = [
      { label: "Random-Valid", a: 0.1, b: 0.4, color: "#64748b" },
      { label: "Shortest Rush", a: 3.5, b: 44.0, color: "#f59e0b" },
      { label: "PPO-Atk Gen0", a: 51.0, b: 72.7, color: "#8b5cf6" },
      { label: "Good Scripted", a: 62.8, b: 65.2, color: "#38bdf8" },
      { label: "PPO-Atk Gen2", a: 79.0, b: 92.5, color: "#10b981" },
      { label: "Gen2 vs Def3", a: 81.8, b: 92.5, color: "#fb7185" },
    ];
    const rows = mirageTab === "phase2" ? phase2Rows : phase1Rows;
    return (
      <div
        ref={ref}
        className="mt-4 space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[10px] text-[var(--text-muted)]">
          <span>
            {mirageTab === "phase2"
              ? "PHASE-2 LEAGUE · v0.2.1 (5 SEEDS × 500 EPS)"
              : "PHASE-1 GATE PASS · v0.1.0 (5 SEEDS × 500 EPS)"}
          </span>
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => setMirageTab("phase2")}
              className={`rounded px-2 py-0.5 transition ${
                mirageTab === "phase2"
                  ? "bg-[var(--accent)] font-semibold text-[var(--accent-contrast)]"
                  : "bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
              }`}
            >
              Phase-2 v0.2.1
            </button>
            <button
              type="button"
              onClick={() => setMirageTab("phase1")}
              className={`rounded px-2 py-0.5 transition ${
                mirageTab === "phase1"
                  ? "bg-[var(--accent)] font-semibold text-[var(--accent-contrast)]"
                  : "bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
              }`}
            >
              Phase-1 v0.1.0
            </button>
          </div>
        </div>
        <div className="overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-white p-1.5">
          <img
            src={
              mirageTab === "phase2"
                ? "/artifacts/mirage_phase2_league.png"
                : "/artifacts/mirage_phase1_gate.png"
            }
            alt={
              mirageTab === "phase2"
                ? "Mirage 2v2 POMDP Phase-2 v0.2.1 round-robin league win matrix"
                : "Mirage 2v2 POMDP Phase-1 Gate held-out win rates and 5-seed learning curves"
            }
            loading="lazy"
            className="h-44 w-full object-contain"
          />
        </div>
        <div className="space-y-1.5">
          {rows.map((r) => (
            <div key={r.label} className="grid grid-cols-[95px_1fr_82px] items-center gap-2 font-mono-tech text-[10px]">
              <span className="truncate text-[var(--text-muted)]">{r.label}</span>
              <div className="h-1.5 overflow-hidden rounded-full bg-[var(--bg-surface)]">
                <div
                  className="h-full rounded-full transition-all duration-1000 ease-out"
                  style={{
                    width: visible ? `${r.a}%` : "0%",
                    backgroundColor: r.color,
                  }}
                />
              </div>
              <span className="text-right font-semibold">
                {mirageTab === "phase2" && r.label === "Gen2 vs Def3"
                  ? `81.8% vs Def3`
                  : `${r.a.toFixed(1)}% / ${r.b.toFixed(1)}%`}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (workId === "queue-collusion") {
    return (
      <div
        ref={ref}
        className="mt-4 space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[10px] text-[var(--text-muted)]">
          <span>SIMULATOR OUTPUT PLOTS (N=30, 3 LOBBIES)</span>
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => setQueueTab("power")}
              className={`rounded px-2 py-0.5 transition ${
                queueTab === "power"
                  ? "bg-[var(--accent)] font-semibold text-[var(--accent-contrast)]"
                  : "bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
              }`}
            >
              Power Curve
            </button>
            <button
              type="button"
              onClick={() => setQueueTab("sim")}
              className={`rounded px-2 py-0.5 transition ${
                queueTab === "sim"
                  ? "bg-[var(--accent)] font-semibold text-[var(--accent-contrast)]"
                  : "bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
              }`}
            >
              Mitigations
            </button>
          </div>
        </div>
        <div className="overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-white p-1.5">
          <img
            src={
              queueTab === "power"
                ? "/artifacts/queue_detection_power_curve.png"
                : "/artifacts/queue_simulation_results.png"
            }
            alt={
              queueTab === "power"
                ? "Detection Power vs Coordinated Fraction alpha showing 80% power at 32.8%"
                : "Queue collusion simulation wintrading setups, wait times, and Z-score curves"
            }
            loading="lazy"
            className="h-44 w-full object-contain"
          />
        </div>
      </div>
    );
  }

  return null;
}
