import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Command, Copy, FileText, Moon, Search, Sun, Tv, X } from "lucide-react";
import { CV_TRACKS, PORTFOLIO_WORKS, PROFILE, VALORANT_VODS } from "../data/portfolioData";

interface PaletteItem {
  id: string;
  label: string;
  group: string;
  hint?: string;
  action: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  theme: "dark" | "light";
  onToggleTheme: () => void;
  onSelectWork: (id: string) => void;
  onCopyEmail: () => void;
}

export function CommandPalette({
  open,
  onClose,
  theme,
  onToggleTheme,
  onSelectWork,
  onCopyEmail,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const items = useMemo<PaletteItem[]>(() => {
    const jump = (hash: string) => {
      const el = document.querySelector(hash);
      el?.scrollIntoView({ behavior: "smooth" });
      onClose();
    };

    const navItems: PaletteItem[] = [
      { id: "nav-research", label: "Jump to Research & Preprints", group: "Navigation", action: () => jump("#research") },
      { id: "nav-lab", label: "Jump to Mirage 162-Cell HMM Lab", group: "Navigation", action: () => jump("#belief-lab") },
      { id: "nav-map", label: "Jump to Ongoing Project Map", group: "Navigation", action: () => jump("#project-map") },
      { id: "nav-valorant", label: "Jump to Competitive Valorant VODs", group: "Navigation", action: () => jump("#valorant") },
      { id: "nav-projects", label: "Jump to Engineering & RL Projects", group: "Navigation", action: () => jump("#projects") },
      { id: "nav-cv", label: "Jump to Resume / CV Tracks", group: "Navigation", action: () => jump("#resume") },
      { id: "nav-contact", label: "Jump to Contact", group: "Navigation", action: () => jump("#contact") },
      {
        id: "act-theme",
        label: theme === "dark" ? "Switch to Light Theme" : "Switch to Dark Theme",
        group: "Actions",
        action: () => {
          onToggleTheme();
          onClose();
        },
      },
      {
        id: "act-email",
        label: `Copy Email (${PROFILE.email})`,
        group: "Actions",
        action: () => {
          onCopyEmail();
          onClose();
        },
      },
    ];

    const workItems: PaletteItem[] = PORTFOLIO_WORKS.map((w) => ({
      id: `work-${w.id}`,
      label: w.title,
      group: w.category,
      hint: w.doi ?? w.period,
      action: () => {
        onSelectWork(w.id);
        onClose();
      },
    }));

    const cvItems: PaletteItem[] = CV_TRACKS.map((cv) => ({
      id: `cv-${cv.id}`,
      label: `Open ${cv.title}`,
      group: "CV Downloads",
      hint: cv.pages,
      action: () => {
        window.open(cv.href, "_blank", "noopener,noreferrer");
        onClose();
      },
    }));

    const vodItems: PaletteItem[] = VALORANT_VODS.map((v) => ({
      id: `vod-${v.id}`,
      label: `Watch ${v.title}`,
      group: "Valorant VODs",
      hint: v.timestampLabel ?? "YouTube",
      action: () => {
        window.open(v.watchUrl, "_blank", "noopener,noreferrer");
        onClose();
      },
    }));

    return [...navItems, ...workItems, ...vodItems, ...cvItems];
  }, [theme, onToggleTheme, onClose, onSelectWork, onCopyEmail]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) =>
        i.label.toLowerCase().includes(q) ||
        i.group.toLowerCase().includes(q) ||
        (i.hint && i.hint.toLowerCase().includes(q))
    );
  }, [items, query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    if (activeIndex >= filtered.length) setActiveIndex(0);
  }, [filtered.length, activeIndex]);

  if (!open) return null;

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0));
    } else if (e.key === "Enter" && filtered[activeIndex]) {
      e.preventDefault();
      filtered[activeIndex].action();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/65 px-4 pt-[12vh] backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      onClick={onClose}
      onKeyDown={onKeyDown}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search preprints, projects, CVs, or commands..."
            className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[56vh] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-sm text-[var(--text-muted)]">
              No matching commands or entries.
            </div>
          ) : (
            filtered.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={item.action}
                onMouseEnter={() => setActiveIndex(idx)}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm transition ${
                  idx === activeIndex
                    ? "bg-[var(--accent-soft)] text-[var(--text-primary)]"
                    : "text-[var(--text-muted)] hover:bg-[var(--bg-elevated)]"
                }`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  {item.id === "act-theme" ? (
                    theme === "dark" ? <Sun className="h-4 w-4 shrink-0 text-[var(--accent)]" /> : <Moon className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                  ) : item.id === "act-email" ? (
                    <Copy className="h-4 w-4 shrink-0 text-[var(--accent-secondary)]" />
                  ) : item.group === "CV Downloads" ? (
                    <FileText className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                  ) : item.group === "Valorant VODs" ? (
                    <Tv className="h-4 w-4 shrink-0 text-[var(--accent-secondary)]" />
                  ) : (
                    <Command className="h-3.5 w-3.5 shrink-0 opacity-70" />
                  )}
                  <span className="truncate font-medium text-[var(--text-primary)]">{item.label}</span>
                </div>
                <span className="font-mono-tech ml-3 flex shrink-0 items-center gap-1 text-[11px] text-[var(--text-muted)]">
                  {item.hint ?? item.group}
                  <ArrowUpRight className="h-3 w-3" />
                </span>
              </button>
            ))
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2 text-[11px] text-[var(--text-muted)]">
          <span>Use ↑ ↓ to navigate · Enter to run</span>
          <span className="font-mono-tech">Esc to close</span>
        </div>
      </div>
    </div>
  );
}
