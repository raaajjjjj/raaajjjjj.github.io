import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { AnimatePresence, MotionConfig, motion, useScroll, useSpring } from "motion/react";
import {
  ArrowUp,
  ArrowUpRight,
  Award,
  BookOpen,
  Check,
  Command,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Github,
  GraduationCap,
  Linkedin,
  Menu,
  Moon,
  Search,
  ShieldAlert,
  Sparkles,
  Sun,
  Terminal,
  X,
} from "lucide-react";
import { CommandPalette } from "./components/CommandPalette";
import { ContactForm } from "./components/ContactForm";
import { DetailDialog } from "./components/DetailDialog";
import { HeroShaderCanvas } from "./components/HeroShaderCanvas";
import { MagneticButton } from "./components/MagneticButton";
import { MirageBeliefWidget } from "./components/MirageBeliefWidget";
import { PipelineExplorer } from "./components/PipelineExplorer";
import { BoostTriageWidget } from "./components/BoostTriageWidget";
import { OngoingProjectMap } from "./components/OngoingProjectMap";
import { ResearchVisual } from "./components/ResearchVisuals";
import { TelemetryCounter } from "./components/TelemetryCounter";
import { ValorantStreamsSection } from "./components/ValorantStreamsSection";

const Hero3DScene = lazy(() =>
  import("./components/Hero3DScene").then((m) => ({ default: m.Hero3DScene }))
);

gsap.registerPlugin(ScrollTrigger);
import {
  CV_TRACKS,
  PORTFOLIO_WORKS,
  PROFILE,
  SKILL_GROUPS,
  TELEMETRY_STATS,
  type PortfolioWork,
  type WorkCategory,
} from "./data/portfolioData";

const NAV_LINKS = [
  { id: "research", label: "Research" },
  { id: "belief-lab", label: "Belief Lab" },
  { id: "project-map", label: "Project Map" },
  { id: "valorant", label: "Esports VODs" },
  { id: "projects", label: "Archive" },
  { id: "skills", label: "Skills & Edu" },
  { id: "resume", label: "CVs" },
  { id: "contact", label: "Contact" },
];

const CATEGORIES: ("All" | WorkCategory)[] = [
  "All",
  "Research & Preprints",
  "Game AI & RL",
  "AI Systems & LLMs",
];

const FOCUS_PILLS = [
  "CS2 Spatiotemporal Belief",
  "Leakage-Free ML Auditing",
  "162-Cell Tactical POMDPs",
  "CTDE PPO & Sim-to-Engine",
];

const MARQUEE_ITEMS = [
  "RUST BVH RAYCASTING",
  "789K PRO CS2 FRAMES",
  "CALIBRATION ECE 0.0007",
  "ZERO-LEAKAGE SELF-AUDITS",
  "EXACT 162-CELL GRAPH HMM",
  "CTDE PPO-CLIP · 6,407 SPS",
  "ANTI-BOOST SWAP AUC 0.8587",
  "UNITY 6 + ONNX EXPORT",
  "3 YRS COMPETITIVE VALORANT",
];

function handleSpotlightMove(e: React.PointerEvent<HTMLElement>) {
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
  el.style.setProperty("--my", `${e.clientY - rect.top}px`);
}

function handleTiltMove(e: React.PointerEvent<HTMLElement>) {
  handleSpotlightMove(e);
  if (e.pointerType !== "mouse") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  const px = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
  const py = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
  el.style.setProperty("--rx", `${(-py * 7).toFixed(2)}deg`);
  el.style.setProperty("--ry", `${(px * 9).toFixed(2)}deg`);
}

function handleTiltReset(e: React.PointerEvent<HTMLElement>) {
  e.currentTarget.style.setProperty("--rx", "0deg");
  e.currentTarget.style.setProperty("--ry", "0deg");
}

export function App() {
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    if (typeof document !== "undefined") {
      return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
    }
    return "dark";
  });
  const [activeNav, setActiveNav] = useState<string>("research");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [selectedWork, setSelectedWork] = useState<PortfolioWork | null>(null);
  const [activeCategory, setActiveCategory] = useState<"All" | WorkCategory>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [focusIdx, setFocusIdx] = useState(0);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [showTopBtn, setShowTopBtn] = useState(false);
  const drawerCloseRef = useRef<HTMLButtonElement | null>(null);
  const menuBtnRef = useRef<HTMLButtonElement | null>(null);
  const auraRef = useRef<HTMLDivElement | null>(null);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 260, damping: 32, restDelta: 0.001 });

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const id = window.setTimeout(() => setToastMsg(null), 2600);
    return () => window.clearTimeout(id);
  }, [toastMsg]);

  // Sync theme attribute & localStorage
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("rv-theme", theme);
    } catch {
      // ignore storage failure
    }
  }, [theme]);

  // Rotating focus badge in hero
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      setFocusIdx((i) => (i + 1) % FOCUS_PILLS.length);
    }, 2800);
    return () => window.clearInterval(id);
  }, []);

  // Desktop subtle ambient pointer aura (GPU-composited transform)
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const aura = auraRef.current;
    if (!aura) return;
    let tx = -500;
    let ty = -500;
    let cx = -500;
    let cy = -500;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX - 210;
      ty = e.clientY - 210;
      aura.style.opacity = "0.55";
    };
    const onLeave = () => {
      aura.style.opacity = "0";
    };
    const loop = () => {
      cx += (tx - cx) * 0.1;
      cy += (ty - cy) * 0.1;
      aura.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerleave", onLeave);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  // Lenis + GSAP ScrollTrigger choreography with clean unmount
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const lenis = new Lenis({ duration: 1.05, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-gsap-reveal]").forEach((el) => {
        gsap.from(el, {
          y: 22,
          opacity: 0,
          duration: 0.65,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });
    });

    return () => {
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  // Scroll-spy & back-to-top visibility
  useEffect(() => {
    const sections = NAV_LINKS.map((l) => document.getElementById(l.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        }
      },
      { rootMargin: "-30% 0px -55% 0px" }
    );
    sections.forEach((s) => io.observe(s));

    const onScroll = () => setShowTopBtn(window.scrollY > 560);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // Cmd+K / Ctrl+K shortcut & mobile drawer Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      } else if (e.key === "Escape" && mobileOpen) {
        setMobileOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
      window.setTimeout(() => drawerCloseRef.current?.focus(), 20);
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const researchItems = useMemo(
    () => PORTFOLIO_WORKS.filter((w) => w.category === "Research & Preprints" || w.id === "mirage-pomdp"),
    []
  );

  const filteredArchive = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PORTFOLIO_WORKS.filter((w) => {
      const catOk = activeCategory === "All" || w.category === activeCategory;
      if (!catOk) return false;
      if (!q) return true;
      return (
        w.title.toLowerCase().includes(q) ||
        w.subtitle.toLowerCase().includes(q) ||
        w.summary.toLowerCase().includes(q) ||
        w.stack.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [activeCategory, searchQuery]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      showToast(`Copied ${PROFILE.email}`);
    } catch {
      showToast(PROFILE.email);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen">
        <div className="noise-overlay" aria-hidden="true" />
        <div ref={auraRef} className="pointer-aura hidden lg:block" aria-hidden="true" />

        {/* Reading progress hairline */}
        <motion.div
          style={{ scaleX: smoothProgress, transformOrigin: "0%" }}
          className="fixed top-0 right-0 left-0 z-50 h-[2px] bg-gradient-to-r from-[var(--accent)] to-[var(--accent-secondary)]"
          aria-hidden="true"
        />

        {/* Sticky Glass Header */}
        <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--glass-bg)] backdrop-blur-md">
          <div className="container-lab flex h-16 items-center justify-between gap-3">
            <a href="#top" className="flex items-center gap-2.5 font-display text-base font-bold tracking-tight">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--accent)]/40 bg-[var(--accent-soft)] font-mono-tech text-xs text-[var(--accent)]">
                RV
              </span>
              <span>Raj Verma</span>
              <span className="hidden rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-1.5 py-0.5 font-mono-tech text-[10px] text-[var(--text-muted)] sm:inline-block">
                @raaajjjjj
              </span>
            </a>

            <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
              {NAV_LINKS.map((item) => {
                const isActive = activeNav === item.id;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    className={`relative rounded-full px-3.5 py-2 text-xs font-medium transition ${
                      isActive ? "text-[var(--text-primary)]" : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-pill"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                        className="absolute inset-0 -z-10 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
                      />
                    )}
                    {item.label}
                  </a>
                );
              })}
            </nav>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPaletteOpen(true)}
                aria-label="Open command palette"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-muted)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
              >
                <Command className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Search</span>
                <kbd className="font-mono-tech hidden rounded bg-[var(--bg-elevated)] px-1.5 py-0.5 text-[10px] lg:inline">
                  Ctrl K
                </kbd>
              </button>

              <button
                type="button"
                onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
                aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition hover:border-[var(--accent)]"
              >
                {theme === "dark" ? <Sun className="h-4 w-4 text-[var(--accent)]" /> : <Moon className="h-4 w-4" />}
              </button>

              <button
                ref={menuBtnRef}
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                aria-expanded={mobileOpen}
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] md:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
            </div>
          </div>
        </header>

        {/* Mobile Focus-Managed Drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Mobile menu">
            <div className="fixed inset-0 bg-black/65 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
            <div className="fixed top-0 right-0 bottom-0 flex w-72 flex-col justify-between border-l border-[var(--border-strong)] bg-[var(--bg-surface)] p-6">
              <div>
                <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
                  <span className="font-display font-bold">Navigation</span>
                  <button
                    ref={drawerCloseRef}
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      menuBtnRef.current?.focus();
                    }}
                    aria-label="Close navigation menu"
                    className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)]"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <div className="mt-4 flex flex-col gap-1">
                  {NAV_LINKS.map((item) => (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      onClick={() => setMobileOpen(false)}
                      className="flex min-h-[44px] items-center rounded-xl px-3 text-sm font-medium hover:bg-[var(--bg-elevated)]"
                    >
                      {item.label}
                    </a>
                  ))}
                </div>
              </div>
              <div className="border-t border-[var(--border-subtle)] pt-4 text-xs text-[var(--text-muted)]">
                <div>{PROFILE.email}</div>
                <div className="mt-1">{PROFILE.location}</div>
              </div>
            </div>
          </div>
        )}

        <main id="top">
          {/* HERO SECTION */}
          <section className="relative flex min-h-[88vh] items-center overflow-hidden border-b border-[var(--border-subtle)] py-14 sm:py-20">
            <HeroShaderCanvas theme={theme} />
            <Suspense fallback={null}>
              <Hero3DScene theme={theme} />
            </Suspense>

            <div className="container-lab relative z-10 grid items-center gap-10 lg:grid-cols-[1.22fr_0.78fr]">
              <div>
                <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)]/85 px-3.5 py-1.5 text-xs backdrop-blur-md">
                  <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-[var(--accent-secondary)]" />
                  <span className="font-mono-tech text-[var(--text-muted)]">LAB FOCUS:</span>
                  <div className="relative h-4 min-w-[195px] overflow-hidden font-mono-tech font-semibold text-[var(--accent-secondary)]">
                    <AnimatePresence mode="wait">
                      <motion.span
                        key={FOCUS_PILLS[focusIdx]}
                        initial={{ y: 12, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -12, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="block whitespace-nowrap"
                      >
                        {FOCUS_PILLS[focusIdx]}
                      </motion.span>
                    </AnimatePresence>
                  </div>
                </div>

                <h1
                  className="mt-5 font-bold leading-[1.02]"
                  style={{ fontSize: "var(--text-display)" }}
                >
                  <span className="reveal-mask">
                    <span style={{ animationDelay: "0.04s" }}>Game AI, Partial</span>
                  </span>{" "}
                  <span className="reveal-mask">
                    <span style={{ animationDelay: "0.12s" }}>
                      Observability <span className="text-[var(--accent)]">&amp;</span>
                    </span>
                  </span>{" "}
                  <span className="reveal-mask">
                    <span style={{ animationDelay: "0.20s" }}>Leakage-Free ML.</span>
                  </span>
                </h1>

                <motion.p
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.16 }}
                  className="mt-5 max-w-2xl text-base text-[var(--text-muted)] sm:text-lg"
                >
                  I’m <strong className="text-[var(--text-primary)]">Raj Verma</strong>, an AI &amp; Data Science undergraduate at Poornima University building calibrated CS2 belief models, label-free anti-boost evaluation protocols, and reinforcement learning agents—audited rigorously enough to retract inflated results when I find leakage.
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.22 }}
                  className="mt-8 flex flex-wrap items-center gap-3"
                >
                  <MagneticButton
                    href="#research"
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-contrast)] shadow-lg shadow-[var(--accent)]/20 hover:opacity-90"
                  >
                    <BookOpen className="h-4 w-4" />
                    Read Preprints &amp; Audits
                  </MagneticButton>
                  <MagneticButton
                    href="#belief-lab"
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)]/85 px-5 py-2.5 text-sm font-semibold backdrop-blur hover:border-[var(--accent-secondary)]"
                  >
                    <Terminal className="h-4 w-4 text-[var(--accent-secondary)]" />
                    Try 162-Cell Mirage Lab
                  </MagneticButton>
                  <MagneticButton
                    href="#resume"
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/85 px-4 py-2.5 text-sm font-medium backdrop-blur hover:border-[var(--border-strong)]"
                  >
                    <FileText className="h-4 w-4" />
                    3-Track CVs
                  </MagneticButton>
                </motion.div>

                <div className="mt-7 flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)]">
                  <a
                    href={PROFILE.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 px-3 py-1.5 backdrop-blur hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                  >
                    <Github className="h-4 w-4" />
                    github.com/raaajjjjj
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                  <a
                    href={PROFILE.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 px-3 py-1.5 backdrop-blur hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                  >
                    <Linkedin className="h-4 w-4" />
                    linkedin.com/in/raaajjjjj
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 px-3 py-1.5 backdrop-blur hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    {PROFILE.email}
                  </button>
                </div>
              </div>

              {/* Hero Research Dossier Card (Photo-Free · 3D Tilt + Calibration Gauge) */}
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.45, delay: 0.14 }}
                className="mx-auto w-full max-w-[400px]"
              >
                <div
                  onPointerMove={handleTiltMove}
                  onPointerLeave={handleTiltReset}
                  className="spotlight-card tilt-card hud-corners rounded-3xl p-5 shadow-2xl backdrop-blur-md"
                >
                  <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
                    <div className="flex items-center gap-3">
                      {/* Animated Calibration Ring Monogram */}
                      <div className="relative flex h-12 w-12 shrink-0 items-center justify-center">
                        <svg viewBox="0 0 48 48" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
                          <circle cx="24" cy="24" r="20" fill="none" stroke="currentColor" strokeOpacity="0.12" strokeWidth="3" />
                          <circle
                            cx="24"
                            cy="24"
                            r="20"
                            fill="none"
                            stroke="var(--accent)"
                            strokeWidth="3"
                            strokeDasharray="125.6"
                            strokeDashoffset="14"
                            strokeLinecap="round"
                          />
                        </svg>
                        <span className="font-mono-tech text-xs font-bold text-[var(--accent)]">RV</span>
                      </div>
                      <div className="min-w-0">
                        <div className="font-display text-base font-bold">{PROFILE.name}</div>
                        <div className="text-xs text-[var(--text-muted)]">
                          {PROFILE.university} · <span className="whitespace-nowrap">CGPA {PROFILE.cgpa}</span>
                        </div>
                      </div>
                    </div>
                    <span className="font-mono-tech shrink-0 whitespace-nowrap rounded-full border border-[var(--accent-secondary)]/35 bg-[var(--accent-secondary-soft)] px-2.5 py-1 text-[11px] font-medium text-[var(--accent-secondary)]">
                      2028 Grad
                    </span>
                  </div>

                  <div className="mt-4 space-y-2.5">
                    <div className="font-mono-tech flex items-center justify-between text-[11px] uppercase tracking-widest text-[var(--text-muted)]">
                      <span>Verified Research Artifacts</span>
                      <span className="text-[var(--accent-secondary)]">LIVE</span>
                    </div>

                    <a
                      href="https://doi.org/10.5281/zenodo.25404679"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/90 p-3 transition hover:border-[var(--accent)]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-tech text-[11px] font-semibold text-[var(--accent)]">
                          PREPRINT · ZENODO DOI
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                      </div>
                      <div className="mt-1 text-xs font-semibold text-[var(--text-primary)]">
                        CS2 Calibrated Belief-State Estimation
                      </div>
                      <div className="font-mono-tech mt-1 text-[11px] text-[var(--text-muted)]">
                        NLL 3.66 vs 4.14 · ECE 0.0007 · 789k frames
                      </div>
                    </a>

                    <a
                      href="https://doi.org/10.5281/zenodo.25168543"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/90 p-3 transition hover:border-[var(--accent)]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-tech text-[11px] font-semibold text-[var(--accent)]">
                          TECH REPORT · ZENODO DOI
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                      </div>
                      <div className="mt-1 text-xs font-semibold text-[var(--text-primary)]">
                        Boost-Triage Without Labels
                      </div>
                      <div className="font-mono-tech mt-1 text-[11px] text-[var(--text-muted)]">
                        ROC-AUC 0.8587 · Lichess leakage retracted
                      </div>
                    </a>

                    <a
                      href="#belief-lab"
                      className="block rounded-xl border border-[var(--accent-secondary)]/30 bg-[var(--accent-secondary-soft)]/50 p-3 transition hover:border-[var(--accent-secondary)]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-tech text-[11px] font-semibold text-[var(--accent-secondary)]">
                          PHASE-1 GATE PASS · ENV-V0.1.0
                        </span>
                        <Terminal className="h-3.5 w-3.5 text-[var(--accent-secondary)]" />
                      </div>
                      <div className="mt-1 text-xs font-semibold text-[var(--text-primary)]">
                        Mirage 2v2 Tactical POMDP + Exact HMM
                      </div>
                      <div className="font-mono-tech mt-1 text-[11px] text-[var(--text-muted)]">
                        60.3% Camper / 78.6% Patrol · 6,407 SPS
                      </div>
                    </a>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-[11px] text-[var(--text-muted)]">
                    <span>{PROFILE.location}</span>
                    <span className="font-mono-tech text-[var(--text-primary)]">Rust · PyTorch · Python</span>
                  </div>
                </div>
              </motion.div>
            </div>
          </section>

          {/* KINETIC RESEARCH MARQUEE */}
          <div
            className="marquee-wrap overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-3"
            aria-label="Research and systems highlights ticker"
          >
            <div className="marquee-track font-mono-tech text-xs font-medium tracking-wider text-[var(--text-muted)]">
              {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
                <span key={`${item}-${i}`} className="inline-flex items-center gap-3 whitespace-nowrap">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                  <span>{item}</span>
                </span>
              ))}
            </div>
          </div>

          {/* TELEMETRY METRICS STRIP */}
          <section aria-label="Verified telemetry highlights" className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] py-8">
            <div className="container-lab grid grid-cols-2 gap-4 lg:grid-cols-4">
              {TELEMETRY_STATS.map((stat, idx) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.35, delay: idx * 0.05 }}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4"
                >
                  <div className="text-xs text-[var(--text-muted)]">{stat.label}</div>
                  <div className="font-mono-tech mt-1 text-2xl font-bold text-[var(--accent)] sm:text-3xl">
                    <TelemetryCounter value={stat.value} />
                  </div>
                  <div className="mt-1 font-mono-tech text-[11px] text-[var(--text-muted)]">
                    {stat.sub}
                  </div>
                </motion.div>
              ))}
            </div>
          </section>

          {/* RESEARCH & PREPRINTS SECTION */}
          <section id="research" className="section-pad border-b border-[var(--border-subtle)]">
            <div className="container-lab">
              <div data-gsap-reveal className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <div className="font-mono-tech text-xs uppercase tracking-widest text-[var(--accent)]">
                    01 / Research, Preprints &amp; Self-Audits
                  </div>
                  <h2 className="mt-2 font-bold" style={{ fontSize: "var(--text-h2)" }}>
                    Honest Evaluation Under Partial Observability &amp; Label Scarcity
                  </h2>
                </div>
                <p className="max-w-md text-sm text-[var(--text-muted)]">
                  Click any work to inspect the full methodology, cluster-bootstrap CIs, and self-audit findings—including retracted leakage artifacts.
                </p>
              </div>

              <div className="mt-10 grid gap-5 lg:grid-cols-2">
                {researchItems.map((item, idx) => (
                  <motion.article
                    key={item.id}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.08 }}
                    transition={{ duration: 0.28, delay: idx * 0.04 }}
                    onPointerMove={handleTiltMove}
                    onPointerLeave={handleTiltReset}
                    className="spotlight-card tilt-card flex flex-col justify-between rounded-2xl p-6"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono-tech rounded-full bg-[var(--accent-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent)]">
                          {item.statusTag}
                        </span>
                        <span className="font-mono-tech text-xs text-[var(--text-muted)]">
                          {item.period}
                        </span>
                      </div>

                      <h3 className="mt-3 text-xl font-bold leading-snug">{item.title}</h3>
                      <p className="mt-1.5 text-sm text-[var(--text-muted)]">{item.summary}</p>

                      <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                        {item.metrics.map((m) => (
                          <div
                            key={m.label}
                            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5"
                          >
                            <div className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                              {m.label}
                            </div>
                            <div className="font-mono-tech mt-0.5 text-sm font-bold text-[var(--text-primary)]">
                              {m.value}
                            </div>
                          </div>
                        ))}
                      </div>

                      <ResearchVisual workId={item.id} />

                      {item.auditFinding && (
                        <div className="mt-4 flex items-start gap-2 rounded-xl border border-[var(--accent)]/25 bg-[var(--accent-soft)] px-3.5 py-2.5 text-xs leading-relaxed">
                          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
                          <span>{item.auditFinding}</span>
                        </div>
                      )}
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-4">
                      <div className="flex flex-wrap gap-2">
                        {item.demoUrl && (
                          <a
                            href={item.demoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[var(--accent-secondary-soft)] px-3 py-1.5 font-mono-tech text-xs font-semibold text-[var(--accent-secondary)] hover:underline"
                          >
                            {item.demoLabel ?? "Live Demo"}
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                        {item.doiUrl && (
                          <a
                            href={item.doiUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[var(--bg-elevated)] px-3 py-1.5 font-mono-tech text-xs font-medium text-[var(--accent)] hover:underline"
                          >
                            DOI {item.doi}
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                        {item.githubUrl && (
                          <a
                            href={item.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[var(--bg-elevated)] px-3 py-1.5 font-mono-tech text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                          >
                            <Github className="h-3.5 w-3.5" />
                            Code
                          </a>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedWork(item)}
                        className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-[var(--border-strong)] px-3 py-1.5 text-xs font-semibold transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                      >
                        Case Study
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </motion.article>
                ))}
              </div>
            </div>
          </section>

          {/* INTERACTIVE BELIEF LAB */}
          <section id="belief-lab" className="section-pad border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/45">
            <div className="container-lab">
              <div data-gsap-reveal className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <div className="font-mono-tech text-xs uppercase tracking-widest text-[var(--accent-secondary)]">
                    02 / Live Research Artifact
                  </div>
                  <h2 className="mt-2 font-bold" style={{ fontSize: "var(--text-h2)" }}>
                    Explore the Mirage Navmesh Visibility &amp; HMM Filter
                  </h2>
                </div>
                <span className="font-mono-tech rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1 text-xs text-[var(--text-muted)]">
                  No server round-trip · Runs directly in HTML5 Canvas
                </span>
              </div>

              <MirageBeliefWidget theme={theme} />

              <div className="mt-8">
                <BoostTriageWidget />
              </div>

              <div className="mt-8">
                <OngoingProjectMap />
              </div>

              <div className="mt-8">
                <PipelineExplorer />
              </div>
            </div>
          </section>

          {/* COMPETITIVE VALORANT & BROADCAST VODS */}
          <section id="valorant" className="section-pad border-b border-[var(--border-subtle)]">
            <div className="container-lab">
              <div data-gsap-reveal className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <div className="font-mono-tech text-xs uppercase tracking-widest text-[var(--accent)]">
                    03 / Competitive Valorant &amp; Team VODs
                  </div>
                  <h2 className="mt-2 font-bold" style={{ fontSize: "var(--text-h2)" }}>
                    Streamed Tournament Matches &amp; Tactical Roots
                  </h2>
                </div>
                <p className="max-w-md text-sm text-[var(--text-muted)]">
                  Four streamed YouTube broadcasts featuring ~6+ matches with my competitive rosters—alongside un-streamed scrims &amp; collegiate LANs.
                </p>
              </div>

              <ValorantStreamsSection />
            </div>
          </section>

          {/* FILTERABLE ENGINEERING & RESEARCH ARCHIVE */}
          <section id="projects" className="section-pad border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/45">
            <div className="container-lab">
              <div data-gsap-reveal className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <div className="font-mono-tech text-xs uppercase tracking-widest text-[var(--accent)]">
                    04 / Complete Project &amp; Systems Archive
                  </div>
                  <h2 className="mt-2 font-bold" style={{ fontSize: "var(--text-h2)" }}>
                    RL Agents, Sim-to-Engine &amp; Production AI Systems
                  </h2>
                </div>

                <div className="relative w-full sm:w-72">
                  <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter by Rust, PPO, RAG, ONNX..."
                    aria-label="Filter projects by keyword"
                    className="min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] pr-3.5 pl-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                  />
                </div>
              </div>

              {/* Shared-layout animated filter pills */}
              <div role="tablist" aria-label="Filter works by track" className="mt-6 flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => {
                  const selected = activeCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActiveCategory(cat)}
                      className={`relative min-h-[44px] rounded-full px-4 py-2 text-xs font-semibold transition ${
                        selected ? "text-[var(--accent-contrast)]" : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      {selected && (
                        <motion.span
                          layoutId="archive-filter-pill"
                          transition={{ type: "spring", stiffness: 420, damping: 32 }}
                          className="absolute inset-0 -z-10 rounded-full bg-[var(--accent)]"
                        />
                      )}
                      {cat}
                    </button>
                  );
                })}
              </div>

              {filteredArchive.length === 0 ? (
                <div className="mt-10 rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] p-10 text-center">
                  <p className="text-sm text-[var(--text-muted)]">
                    No projects matched “{searchQuery}” in {activeCategory}.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCategory("All");
                      setSearchQuery("");
                    }}
                    className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-contrast)]"
                  >
                    Clear filters
                  </button>
                </div>
              ) : (
                <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {filteredArchive.map((w) => (
                    <motion.article
                      layout
                      key={w.id}
                      onPointerMove={handleTiltMove}
                      onPointerLeave={handleTiltReset}
                      transition={{ duration: 0.28 }}
                      className="spotlight-card tilt-card flex flex-col justify-between rounded-2xl p-5"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="font-mono-tech font-semibold text-[var(--accent-secondary)]">
                            {w.category}
                          </span>
                          <span className="font-mono-tech text-[var(--text-muted)]">{w.period}</span>
                        </div>
                        <h3 className="mt-2.5 text-lg font-bold leading-snug">{w.title}</h3>
                        <p className="mt-2 text-sm text-[var(--text-muted)] line-clamp-3">{w.summary}</p>
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {w.stack.slice(0, 5).map((s) => (
                            <span
                              key={s}
                              className="font-mono-tech rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5 text-[11px] text-[var(--text-muted)]"
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3.5">
                        {w.githubUrl ? (
                          <a
                            href={w.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[40px] items-center gap-1.5 font-mono-tech text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                          >
                            <Github className="h-3.5 w-3.5" />
                            GitHub
                          </a>
                        ) : (
                          <span className="font-mono-tech text-xs text-[var(--text-muted)]">
                            {w.statusTag}
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={() => setSelectedWork(w)}
                          className="inline-flex min-h-[40px] items-center gap-1 rounded-lg bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-semibold hover:text-[var(--accent)]"
                        >
                          Inspect
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </motion.article>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* SKILLS, EDUCATION & HONOURS BENTO */}
          <section id="skills" className="section-pad border-b border-[var(--border-subtle)]">
            <div className="container-lab">
              <div data-gsap-reveal>
                <div className="font-mono-tech text-xs uppercase tracking-widest text-[var(--accent)]">
                  05 / Technical Stack, Academic Background &amp; Domain Context
                </div>
                <h2 className="mt-2 font-bold" style={{ fontSize: "var(--text-h2)" }}>
                  Skills &amp; Credentials
                </h2>
              </div>

              <div className="mt-8 grid gap-5 lg:grid-cols-12">
                {/* Skills Bento */}
                <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
                  {SKILL_GROUPS.map((grp) => (
                    <div
                      key={grp.title}
                      onPointerMove={handleSpotlightMove}
                      className="spotlight-card rounded-2xl p-5"
                    >
                      <h3 className="font-mono-tech text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                        {grp.title}
                      </h3>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {grp.items.map((item) => (
                          <span
                            key={item}
                            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-medium"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Education & Honours */}
                <div className="flex flex-col gap-4 lg:col-span-5">
                  <div onPointerMove={handleSpotlightMove} className="spotlight-card rounded-2xl p-6">
                    <div className="flex items-center gap-2 text-xs font-mono-tech uppercase tracking-wider text-[var(--accent-secondary)]">
                      <GraduationCap className="h-4 w-4" />
                      Education
                    </div>
                    <h3 className="mt-2 text-xl font-bold">{PROFILE.degree}</h3>
                    <p className="text-sm text-[var(--text-muted)]">
                      {PROFILE.university} · {PROFILE.timeline}
                    </p>
                    <div className="mt-3 inline-flex items-center gap-2 rounded-lg bg-[var(--accent-soft)] px-3 py-1.5 font-mono-tech text-xs font-semibold text-[var(--accent)]">
                      CGPA: {PROFILE.cgpa} ({PROFILE.cgpaDetail})
                    </div>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {PROFILE.coursework.map((cw) => (
                        <span
                          key={cw}
                          className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5 text-[11px] text-[var(--text-muted)]"
                        >
                          {cw}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div onPointerMove={handleSpotlightMove} className="spotlight-card rounded-2xl p-6">
                    <div className="flex items-center gap-2 text-xs font-mono-tech uppercase tracking-wider text-[var(--accent)]">
                      <Award className="h-4 w-4" />
                      Honours &amp; Competitive Esports
                    </div>
                    <ul className="mt-3 space-y-3">
                      {PROFILE.honours.map((h) => (
                        <li key={h.title} className="text-sm">
                          <div className="font-semibold text-[var(--text-primary)]">{h.title}</div>
                          <div className="text-xs text-[var(--text-muted)]">{h.detail}</div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 3-TRACK RESUME / CV CENTER */}
          <section id="resume" className="section-pad border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/45">
            <div className="container-lab">
              <div data-gsap-reveal className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <div className="font-mono-tech text-xs uppercase tracking-widest text-[var(--accent-secondary)]">
                    06 / Tailored Curriculum Vitae
                  </div>
                  <h2 className="mt-2 font-bold" style={{ fontSize: "var(--text-h2)" }}>
                    Download Verified CVs by Track
                  </h2>
                </div>
                <p className="max-w-md text-sm text-[var(--text-muted)]">
                  Plain, selectable-text PDFs tailored for game-AI/RL teams, ML engineering roles, and European research fellowships.
                </p>
              </div>

              <div className="mt-8 grid gap-5 md:grid-cols-3">
                {CV_TRACKS.map((cv) => (
                  <div
                    key={cv.id}
                    onPointerMove={handleSpotlightMove}
                    className="spotlight-card flex flex-col justify-between rounded-2xl p-6"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <Sparkles className="h-5 w-5 text-[var(--accent)]" />
                        <span className="font-mono-tech rounded bg-[var(--bg-elevated)] px-2 py-0.5 text-[11px] text-[var(--text-muted)]">
                          {cv.pages}
                        </span>
                      </div>
                      <h3 className="mt-4 text-lg font-bold">{cv.title}</h3>
                      <div className="font-mono-tech mt-0.5 text-xs text-[var(--accent-secondary)]">
                        {cv.subtitle}
                      </div>
                      <p className="mt-3 text-sm text-[var(--text-muted)]">{cv.bestFor}</p>
                    </div>

                    <div className="mt-6 flex gap-2">
                      <a
                        href={cv.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-semibold transition hover:border-[var(--accent)]"
                      >
                        Preview PDF
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                      <a
                        href={cv.href}
                        download={cv.filename}
                        className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] px-3 py-2 text-xs font-semibold text-[var(--accent-contrast)] transition hover:opacity-90"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Download
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* CONTACT */}
          <section id="contact" className="section-pad">
            <div className="container-lab">
              <div data-gsap-reveal className="mb-8">
                <div className="font-mono-tech text-xs uppercase tracking-widest text-[var(--accent)]">
                  07 / Get in Touch
                </div>
                <h2 className="mt-2 font-bold" style={{ fontSize: "var(--text-h2)" }}>
                  Let’s Connect
                </h2>
              </div>

              <ContactForm onToast={showToast} />
            </div>
          </section>
        </main>

        <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] py-8">
          <div className="container-lab flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--text-muted)]">
            <div>
              © {new Date().getFullYear()} {PROFILE.name} · Built with React, TypeScript, WebGL2 GLSL, HTML5 Canvas &amp; Motion.
            </div>
            <div className="flex items-center gap-4">
              <a href={PROFILE.github} target="_blank" rel="noopener noreferrer" className="hover:text-[var(--text-primary)]">
                GitHub
              </a>
              <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-[var(--text-primary)]">
                LinkedIn
              </a>
              <a href={`mailto:${PROFILE.email}`} className="hover:text-[var(--text-primary)]">
                Email
              </a>
            </div>
          </div>
        </footer>

        {/* Back to Top Button */}
        {showTopBtn && (
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Back to top"
            className="fixed right-5 bottom-5 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-lg backdrop-blur transition hover:border-[var(--accent)]"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
        )}

        {/* Accessible Toast Notification */}
        <div aria-live="polite" className="pointer-events-none fixed bottom-5 left-1/2 z-50 -translate-x-1/2">
          {toastMsg && (
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--accent-secondary)]/40 bg-[var(--bg-surface)] px-4 py-2 text-xs font-medium shadow-xl backdrop-blur">
              <Check className="h-3.5 w-3.5 text-[var(--accent-secondary)]" />
              <span>{toastMsg}</span>
            </div>
          )}
        </div>

        <DetailDialog work={selectedWork} onClose={() => setSelectedWork(null)} />
        <CommandPalette
          open={paletteOpen}
          onClose={() => setPaletteOpen(false)}
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
          onSelectWork={(id) => {
            const found = PORTFOLIO_WORKS.find((w) => w.id === id);
            if (found) setSelectedWork(found);
          }}
          onCopyEmail={handleCopyEmail}
        />
      </div>
    </MotionConfig>
  );
}

export default App;
