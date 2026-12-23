import { useEffect, useRef, useState } from "react";
import { AlertTriangle, ArrowDown, ArrowRight, ExternalLink, FileCheck2, GitBranch, Layers, X } from "lucide-react";
import type { PortfolioWork } from "../data/portfolioData";

interface DetailDialogProps {
  work: PortfolioWork | null;
  onClose: () => void;
}

export function DetailDialog({ work, onClose }: DetailDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const [activeTab, setActiveTab] = useState<"overview" | "notes">("overview");

  useEffect(() => {
    setActiveTab("overview");
  }, [work?.id]);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (work) {
      if (!dlg.open) dlg.showModal();
      window.setTimeout(() => closeBtnRef.current?.focus(), 10);
    } else if (dlg.open) {
      dlg.close();
    }
  }, [work]);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        const dlg = dialogRef.current;
        if (!dlg) return;
        const rect = dlg.getBoundingClientRect();
        const inside =
          e.clientX >= rect.left &&
          e.clientX <= rect.right &&
          e.clientY >= rect.top &&
          e.clientY <= rect.bottom;
        if (!inside) onClose();
      }}
      aria-labelledby="detail-dialog-title"
      className="m-auto w-[min(94vw,760px)] rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-0 text-[var(--text-primary)] shadow-2xl"
    >
      {work && (
        <div className="max-h-[86vh] overflow-y-auto p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
            <div>
              <div className="font-mono-tech flex flex-wrap items-center gap-2 text-xs text-[var(--accent)]">
                <span>{work.category}</span>
                <span>·</span>
                <span>{work.period}</span>
                <span>·</span>
                <span className="rounded bg-[var(--accent-soft)] px-2 py-0.5">{work.statusTag}</span>
              </div>
              <h3 id="detail-dialog-title" className="mt-2 text-2xl font-bold leading-snug">
                {work.title}
              </h3>
              <p className="mt-1 text-sm text-[var(--text-muted)]">{work.subtitle}</p>
            </div>
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Close case study"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--border-strong)]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {(work.engineeringNote || work.architectureNodes) && (
            <div className="mt-4 flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-3">
              <button
                type="button"
                onClick={() => setActiveTab("overview")}
                className={`font-mono-tech inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  activeTab === "overview"
                    ? "bg-[var(--accent)] text-[var(--accent-contrast)]"
                    : "border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                <FileCheck2 className="h-3.5 w-3.5" />
                Case Study Overview
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("notes")}
                className={`font-mono-tech inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  activeTab === "notes"
                    ? "bg-[var(--accent-secondary)] text-slate-950"
                    : "border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {work.engineeringNote ? <GitBranch className="h-3.5 w-3.5" /> : <Layers className="h-3.5 w-3.5" />}
                {work.engineeringNote ? "Engineering Post-Mortem" : "System Architecture"}
              </button>
            </div>
          )}

          {activeTab === "notes" && (work.engineeringNote || work.architectureNodes) ? (
            <div className="mt-5 space-y-5">
              {work.engineeringNote && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-lg font-bold">{work.engineeringNote.title}</h4>
                    <span className="font-mono-tech rounded-full border border-rose-400/40 bg-rose-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-rose-400">
                      {work.engineeringNote.tag}
                    </span>
                  </div>
                  <div className="space-y-2.5">
                    {work.engineeringNote.steps.map((step, idx) => (
                      <div
                        key={step.heading}
                        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono-tech text-xs font-bold text-[var(--accent)]">
                            0{idx + 1} · {step.heading}
                          </span>
                          {step.delta && (
                            <span className="font-mono-tech rounded bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-semibold text-amber-400">
                              {step.delta}
                            </span>
                          )}
                        </div>
                        <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-muted)]">
                          {step.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="rounded-xl border border-[var(--accent-secondary)]/35 bg-[var(--accent-secondary)]/10 p-3.5 text-sm">
                    <span className="font-mono-tech text-xs font-bold uppercase tracking-wider text-[var(--accent-secondary)]">
                      Key Lesson ·{" "}
                    </span>
                    {work.engineeringNote.takeaway}
                  </div>
                </div>
              )}

              {work.architectureNodes && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-lg font-bold">
                      {work.architectureTitle ?? "System Architecture Flow"}
                    </h4>
                    <span className="font-mono-tech text-[11px] text-[var(--text-muted)]">
                      VERIFIED PIPELINE TOPOLOGY
                    </span>
                  </div>
                  <div className="flex flex-col gap-2.5">
                    {work.architectureNodes.map((node, idx) => {
                      const toneMap: Record<string, string> = {
                        accent: "border-[var(--accent)]/45 bg-[var(--accent-soft)]",
                        emerald: "border-emerald-400/40 bg-emerald-500/10",
                        amber: "border-amber-400/40 bg-amber-500/10",
                        sky: "border-sky-400/40 bg-sky-500/10",
                      };
                      const boxStyle = toneMap[node.tone ?? "accent"];
                      return (
                        <div key={node.id} className="flex flex-col items-stretch gap-2">
                          <div className={`rounded-xl border p-3.5 ${boxStyle}`}>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-sm font-bold text-[var(--text-primary)]">
                                {idx + 1}. {node.label}
                              </span>
                              <ArrowRight className="hidden h-3.5 w-3.5 text-[var(--text-muted)] sm:block" />
                            </div>
                            <div className="font-mono-tech mt-1 text-xs text-[var(--text-muted)]">
                              {node.sublabel}
                            </div>
                          </div>
                          {idx < (work.architectureNodes?.length ?? 0) - 1 && (
                            <div className="flex justify-center text-[var(--text-muted)]">
                              <ArrowDown className="h-4 w-4" />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <p className="mt-5 text-sm leading-relaxed text-[var(--text-primary)] sm:text-base">
                {work.summary}
              </p>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {work.metrics.map((m) => (
              <div
                key={m.label}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3"
              >
                <div className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  {m.label}
                </div>
                <div className="font-mono-tech mt-1 text-lg font-bold text-[var(--accent)]">
                  {m.value}
                </div>
                {m.note && <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">{m.note}</div>}
              </div>
            ))}
          </div>

          <div className="mt-6">
            <h4 className="font-mono-tech text-xs uppercase tracking-widest text-[var(--text-muted)]">
              Key Technical Contributions
            </h4>
            <ul className="mt-3 space-y-2.5 text-sm">
              {work.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2.5">
                  <FileCheck2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-secondary)]" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>

          {work.artifacts && work.artifacts.length > 0 && (
            <div className="mt-6">
              <h4 className="font-mono-tech text-xs uppercase tracking-widest text-[var(--text-muted)]">
                Empirical Figures &amp; Experiment Artifacts
              </h4>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {work.artifacts.map((art) => (
                  <a
                    key={art.src}
                    href={art.src}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 transition hover:border-[var(--accent)]"
                  >
                    <div className="overflow-hidden rounded-lg bg-white p-1">
                      <img
                        src={art.src}
                        alt={art.title}
                        loading="lazy"
                        className="h-40 w-full object-contain transition duration-300 group-hover:scale-[1.02]"
                      />
                    </div>
                    <div className="mt-2 text-xs font-semibold text-[var(--text-primary)]">{art.title}</div>
                    <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">{art.caption}</div>
                  </a>
                ))}
              </div>
            </div>
          )}

          {work.auditFinding && (
            <div className="mt-6 rounded-xl border border-[var(--accent)]/35 bg-[var(--accent-soft)] p-4">
              <div className="font-mono-tech flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                <AlertTriangle className="h-4 w-4" />
                Methodological Audit &amp; Verification Note
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-primary)]">
                {work.auditFinding}
              </p>
            </div>
          )}
            </>
          )}

          <div className="mt-6 flex flex-wrap gap-2">
            {work.stack.map((tech) => (
              <span
                key={tech}
                className="font-mono-tech rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs text-[var(--text-muted)]"
              >
                {tech}
              </span>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-3 border-t border-[var(--border-subtle)] pt-5">
            {work.demoUrl && (
              <a
                href={work.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--accent-secondary)] px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:opacity-90"
              >
                {work.demoLabel ?? "Live Demo"}
                <ExternalLink className="h-4 w-4" />
              </a>
            )}
            {work.doiUrl && (
              <a
                href={work.doiUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-[var(--accent-contrast)] transition hover:opacity-90"
              >
                Zenodo DOI ({work.doi})
                <ExternalLink className="h-4 w-4" />
              </a>
            )}
            {work.githubUrl && (
              <a
                href={work.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2.5 text-sm font-semibold transition hover:border-[var(--accent)]"
              >
                View Repository
                <ExternalLink className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
