import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, ChevronRight } from "lucide-react";
import { PIPELINE_STAGES } from "../data/portfolioData";

export function PipelineExplorer() {
  const [activeId, setActiveId] = useState<string>(PIPELINE_STAGES[0].id);
  const current = PIPELINE_STAGES.find((s) => s.id === activeId) ?? PIPELINE_STAGES[0];

  return (
    <div className="spotlight-card hud-corners rounded-2xl p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="font-mono-tech text-xs uppercase tracking-widest text-[var(--accent)]">
            Architecture Narrative · End-to-End Methodology
          </div>
          <h3 className="mt-1 text-xl font-bold">
            From Competitive FPS Instinct to Leakage-Audited RL
          </h3>
        </div>
        <span className="font-mono-tech rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1 text-xs text-[var(--text-muted)]">
          Click a stage to inspect
        </span>
      </div>

      {/* 4-Stage Stepper */}
      <div role="tablist" aria-label="Research pipeline stages" className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {PIPELINE_STAGES.map((stage) => {
          const isActive = stage.id === activeId;
          return (
            <button
              key={stage.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveId(stage.id)}
              className={`relative flex min-h-[76px] flex-col justify-between rounded-xl border p-3.5 text-left transition ${
                isActive
                  ? "border-[var(--accent)] text-[var(--text-primary)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]/65 text-[var(--text-muted)] hover:border-[var(--border-strong)]"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="pipeline-active-bg"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  className="absolute inset-0 -z-10 rounded-xl bg-[var(--accent-soft)]"
                />
              )}
              <div className="flex w-full items-center justify-between font-mono-tech text-[11px]">
                <span className={isActive ? "font-bold text-[var(--accent)]" : ""}>
                  STAGE {stage.step}
                </span>
                <ChevronRight className={`h-3.5 w-3.5 transition ${isActive ? "translate-x-0.5 text-[var(--accent)]" : "opacity-50"}`} />
              </div>
              <div className="mt-1.5 text-sm font-bold leading-snug text-[var(--text-primary)]">
                {stage.title}
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Stage Detail Inspector */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22 }}
          className="mt-4 grid gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 lg:grid-cols-[1.4fr_0.6fr]"
        >
          <div>
            <div className="font-mono-tech text-xs text-[var(--accent-secondary)]">
              {current.tagline}
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-primary)]">
              {current.summary}
            </p>
            <ul className="mt-4 space-y-2 text-xs text-[var(--text-muted)] sm:text-sm">
              {current.specs.map((spec) => (
                <li key={spec} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-secondary)]" />
                  <span>{spec}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 text-center">
            <div className="font-mono-tech text-[11px] uppercase tracking-widest text-[var(--text-muted)]">
              {current.metricLabel}
            </div>
            <div className="font-mono-tech mt-2 text-3xl font-bold text-[var(--accent)] sm:text-4xl">
              {current.metricValue}
            </div>
            <div className="mt-2 font-mono-tech text-[11px] text-[var(--text-muted)]">
              STAGE {current.step} VERIFIED SIGNAL
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
