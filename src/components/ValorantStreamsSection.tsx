import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Clock, Crosshair, ExternalLink, Play, Radio, Tv, Users } from "lucide-react";
import { VALORANT_VODS, type ValorantVod } from "../data/portfolioData";

export function ValorantStreamsSection() {
  const [selected, setSelected] = useState<ValorantVod>(VALORANT_VODS[0]);
  const [embedActive, setEmbedActive] = useState<boolean>(false);

  const handleSelectVod = (vod: ValorantVod) => {
    setSelected(vod);
    setEmbedActive(false);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1.35fr_0.95fr]">
      {/* Left: 16:9 Tactical Broadcast Theatre */}
      <div className="spotlight-card hud-corners flex flex-col justify-between rounded-2xl p-4 sm:p-5">
        <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[#070a10]">
          {embedActive ? (
            <iframe
              key={selected.embedUrl}
              src={`${selected.embedUrl}&autoplay=1`}
              title={`Raj Verma Competitive Valorant — ${selected.title}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              className="h-full w-full border-0"
            />
          ) : (
            <div className="relative flex h-full w-full flex-col justify-between p-5 text-[#f4f1ea] sm:p-7">
              {/* Custom SVG Tactical Broadcast Stage Backdrop (zero external image failures) */}
              <svg
                viewBox="0 0 800 450"
                preserveAspectRatio="xMidYMid slice"
                className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
                aria-hidden="true"
              >
                <defs>
                  <radialGradient id="vodGlow" cx="50%" cy="50%" r="55%">
                    <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.22" />
                    <stop offset="65%" stopColor="#10b981" stopOpacity="0.08" />
                    <stop offset="100%" stopColor="#070a10" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <rect width="800" height="450" fill="url(#vodGlow)" />
                <g stroke="rgba(244,241,234,0.08)" strokeWidth="1">
                  <line x1="0" y1="150" x2="800" y2="150" />
                  <line x1="0" y1="300" x2="800" y2="300" />
                  <line x1="200" y1="0" x2="200" y2="450" />
                  <line x1="400" y1="0" x2="400" y2="450" />
                  <line x1="600" y1="0" x2="600" y2="450" />
                </g>
                <circle cx="400" cy="225" r="120" fill="none" stroke="#10b981" strokeOpacity="0.22" strokeDasharray="6 6" />
                <circle cx="400" cy="225" r="68" fill="none" stroke="#f59e0b" strokeOpacity="0.3" />
                <line x1="382" y1="225" x2="418" y2="225" stroke="#f59e0b" strokeWidth="1.5" />
                <line x1="400" y1="207" x2="400" y2="243" stroke="#f59e0b" strokeWidth="1.5" />
              </svg>

              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono-tech inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3 py-1 text-[11px] font-semibold text-emerald-300">
                  <Radio className="h-3.5 w-3.5 animate-pulse" />
                  {selected.label}
                </span>
                {selected.timestampLabel && (
                  <span className="font-mono-tech inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-1 text-[11px] font-semibold text-amber-300">
                    <Clock className="h-3 w-3" />
                    {selected.timestampLabel}
                  </span>
                )}
              </div>

              <div className="relative z-10 my-auto flex flex-col items-center text-center">
                <button
                  type="button"
                  onClick={() => setEmbedActive(true)}
                  aria-label={`Play ${selected.title} inline`}
                  className="group flex h-16 w-16 items-center justify-center rounded-full border border-amber-400/60 bg-amber-500 text-black shadow-xl shadow-amber-500/25 transition hover:scale-105"
                >
                  <Play className="ml-0.5 h-7 w-7 fill-current" />
                </button>
                <div className="mt-4 font-display text-lg font-bold sm:text-2xl">
                  {selected.title}
                </div>
                <p className="mt-1 max-w-md text-xs text-slate-300 sm:text-sm">
                  {selected.matchNote}
                </p>
              </div>

              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 font-mono-tech text-[11px] text-slate-400">
                <span>YT ID: {selected.videoId}</span>
                <span>Click play to load embedded VOD · Or open externally</span>
              </div>
            </div>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
            <Users className="h-4 w-4 text-[var(--accent-secondary)]" />
            <span>Team rosters · Additional non-streamed tournament &amp; scrim matches played off-VOD</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {!embedActive ? (
              <button
                type="button"
                onClick={() => setEmbedActive(true)}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-contrast)] transition hover:opacity-90"
              >
                <Tv className="h-3.5 w-3.5" />
                Play Inline
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setEmbedActive(false)}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-semibold"
              >
                Reset Stage
              </button>
            )}
            <a
              href={selected.watchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-semibold transition hover:border-[var(--accent)]"
            >
              Watch on YouTube
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* Right: Interactive Broadcast Switcher Queue */}
      <div className="flex flex-col justify-between gap-3">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="font-mono-tech flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
              <Crosshair className="h-4 w-4" />
              Streamed Match Archive (4 VODs)
            </span>
            <span className="font-mono-tech text-[11px] text-[var(--text-muted)]">
              6+ matches on stream
            </span>
          </div>

          <div className="space-y-2.5">
            {VALORANT_VODS.map((vod, idx) => {
              const active = vod.id === selected.id;
              return (
                <div
                  key={vod.id}
                  className={`relative rounded-xl border p-3.5 transition ${
                    active
                      ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleSelectVod(vod)}
                    className="w-full text-left"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-tech text-[11px] font-semibold text-[var(--accent)]">
                        0{idx + 1} · {vod.label}
                      </span>
                      {vod.timestampLabel && (
                        <span className="font-mono-tech rounded bg-[var(--bg-surface)] px-2 py-0.5 text-[10px] text-[var(--accent-secondary)]">
                          {vod.timestampLabel}
                        </span>
                      )}
                    </div>
                    <div className="mt-1 text-sm font-bold text-[var(--text-primary)]">
                      {vod.title}
                    </div>
                    <div className="mt-1 text-xs text-[var(--text-muted)]">{vod.matchNote}</div>
                  </button>

                  <div className="mt-2.5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-2 font-mono-tech text-[11px]">
                    <span className="text-[var(--text-muted)]">youtube.com/watch?v={vod.videoId}</span>
                    <a
                      href={vod.watchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[var(--accent)] hover:underline"
                    >
                      Open
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={selected.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="rounded-2xl border border-[var(--accent-secondary)]/30 bg-[var(--accent-secondary-soft)] p-4 text-xs leading-relaxed"
          >
            <strong className="font-mono-tech text-[var(--accent-secondary)]">WHY THIS MATTERS TO MY ML WORK:</strong>{" "}
            Competing with coordinated rosters in Valorant—plus noticing high-ELO queue sniping and boosted accounts firsthand—directly motivated my self-audited anti-boost evaluation, collusion simulator, and partial-observation game-AI research.
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
