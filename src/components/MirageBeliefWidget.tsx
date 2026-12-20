import { useEffect, useMemo, useRef, useState } from "react";
import { Compass, Eye, Pause, Play, Radio, RotateCcw, StepForward } from "lucide-react";
import miniGraph from "../data/mirageMiniGraph.json";

interface MirageGraphData {
  num_cells: number;
  radar_coords: number[][];
  neighbors: number[][];
  vis_fov_lists: number[][][];
  site_a: number[];
  site_b: number[];
  t_spawn: number[];
  ct_spawn: number[];
}

const graph = miniGraph as MirageGraphData;

function initialBeliefVector(): Float32Array {
  const b = new Float32Array(graph.num_cells);
  const ct = graph.ct_spawn;
  const w = ct.length > 0 ? 1 / ct.length : 1 / graph.num_cells;
  if (ct.length > 0) {
    for (const c of ct) b[c] = w;
  } else {
    b.fill(w);
  }
  return b;
}

function stepHmmFilter(prev: Float32Array, visCells: Set<number>, pStay = 0.55): Float32Array {
  const n = graph.num_cells;
  const pred = new Float32Array(n);
  for (let u = 0; u < n; u++) {
    const p = prev[u];
    if (p <= 1e-9) continue;
    const nbrs = graph.neighbors[u];
    if (nbrs.length === 0) {
      pred[u] += p;
    } else {
      pred[u] += p * pStay;
      const moveP = (p * (1 - pStay)) / nbrs.length;
      for (const v of nbrs) {
        pred[v] += moveP;
      }
    }
  }

  let sum = 0;
  for (let u = 0; u < n; u++) {
    if (visCells.has(u)) {
      pred[u] = 0;
    } else {
      sum += pred[u];
    }
  }

  if (sum <= 1e-8) {
    const allowedCount = Math.max(1, n - visCells.size);
    for (let u = 0; u < n; u++) {
      pred[u] = visCells.has(u) ? 0 : 1 / allowedCount;
    }
    return pred;
  }

  for (let u = 0; u < n; u++) pred[u] /= sum;
  return pred;
}

function computeEntropy(b: Float32Array): number {
  let h = 0;
  for (let i = 0; i < b.length; i++) {
    const p = b[i];
    if (p > 1e-7) h -= p * Math.log2(p);
  }
  return h;
}

function bfsShortestPath(start: number, goalSet: Set<number>): number[] {
  const q: number[] = [start];
  const parent = new Map<number, number>([[start, -1]]);
  let found = -1;
  while (q.length > 0) {
    const cur = q.shift()!;
    if (goalSet.has(cur)) {
      found = cur;
      break;
    }
    for (const nxt of graph.neighbors[cur] ?? []) {
      if (!parent.has(nxt)) {
        parent.set(nxt, cur);
        q.push(nxt);
      }
    }
  }
  if (found < 0) return [start];
  const path: number[] = [];
  let c = found;
  while (c !== -1) {
    path.push(c);
    c = parent.get(c) ?? -1;
  }
  path.reverse();
  return path;
}

interface MirageBeliefWidgetProps {
  theme: "dark" | "light";
}

export function MirageBeliefWidget({ theme }: MirageBeliefWidgetProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [selectedCell, setSelectedCell] = useState<number>(46);
  const [facingIdx, setFacingIdx] = useState<number>(0);
  const [belief, setBelief] = useState<Float32Array>(() => initialBeliefVector());
  const [tick, setTick] = useState<number>(0);
  const [autoDiffuse, setAutoDiffuse] = useState<boolean>(false);
  const [simActive, setSimActive] = useState<boolean>(true);

  const siteASet = useMemo(() => new Set(graph.site_a), []);
  const siteBSet = useMemo(() => new Set(graph.site_b), []);

  // Precompute an authentic attacker route from TSpawn to Site A on the real navmesh
  const simPath = useMemo(() => {
    const start = graph.t_spawn[0] ?? 49;
    return bfsShortestPath(start, siteASet);
  }, [siteASet]);

  const deg = graph.neighbors[selectedCell]?.length ?? 1;
  const safeFacing = facingIdx % Math.max(1, deg);
  const visibleCells = useMemo(() => {
    const arr = graph.vis_fov_lists[selectedCell]?.[safeFacing] ?? [selectedCell];
    return new Set<number>(arr);
  }, [selectedCell, safeFacing]);

  const entropy = useMemo(() => computeEntropy(belief), [belief]);
  const maxCellProb = useMemo(() => {
    let mx = 0;
    let id = 0;
    for (let i = 0; i < belief.length; i++) {
      if (belief[i] > mx) {
        mx = belief[i];
        id = i;
      }
    }
    return { id, val: mx };
  }, [belief]);

  const bounds = useMemo(() => {
    let minX = Infinity,
      maxX = -Infinity,
      minY = Infinity,
      maxY = -Infinity;
    for (const [x, y] of graph.radar_coords) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    return { minX, maxX, minY, maxY };
  }, []);

  const handleStep = () => {
    setBelief((prev) => stepHmmFilter(prev, visibleCells));
    setTick((t) => t + 1);
  };

  const handleReset = () => {
    setAutoDiffuse(false);
    setSimActive(false);
    setSelectedCell(46);
    setFacingIdx(0);
    setBelief(initialBeliefVector());
    setTick(0);
  };

  // Auto-patrol / 2v2 simulation tick: steps observer along T->SiteA route & rotates FOV
  useEffect(() => {
    if (!simActive) return;
    const id = window.setInterval(() => {
      setTick((t) => {
        const nextT = t + 1;
        const pathIdx = Math.min(simPath.length - 1, Math.floor(nextT / 2) % simPath.length);
        const curCell = simPath[pathIdx];
        const nextTarget = simPath[Math.min(simPath.length - 1, pathIdx + 1)];
        const nbrs = graph.neighbors[curCell] ?? [];
        let fk = nbrs.indexOf(nextTarget);
        if (fk < 0) fk = nextT % Math.max(1, nbrs.length);
        // Sweep left/right at junction every odd tick
        const sweepFk = nextT % 2 === 1 && nbrs.length > 1 ? (fk + 1) % nbrs.length : fk;
        const visArr = graph.vis_fov_lists[curCell]?.[sweepFk] ?? [curCell];
        const visSet = new Set<number>(visArr);

        setSelectedCell(curCell);
        setFacingIdx(sweepFk);
        setBelief((prev) => (pathIdx === 0 && nextT % 2 === 0 ? initialBeliefVector() : stepHmmFilter(prev, visSet)));
        return nextT;
      });
    }, 850);
    return () => window.clearInterval(id);
  }, [simActive, simPath]);

  useEffect(() => {
    if (!autoDiffuse || simActive) return;
    const id = window.setInterval(() => {
      setBelief((prev) => stepHmmFilter(prev, visibleCells));
      setTick((t) => t + 1);
    }, 650);
    return () => window.clearInterval(id);
  }, [autoDiffuse, simActive, visibleCells]);

  // Animated 60fps canvas renderer with pulse rings & radar sweep
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let active = true;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const io = new IntersectionObserver(([entry]) => {
      active = entry.isIntersecting;
    });
    io.observe(canvas);

    const draw = (ms: number) => {
      if (active && document.visibilityState === "visible") {
        const t = reduced ? 0 : ms * 0.001;
        const rect = canvas.getBoundingClientRect();
        const w = Math.max(1, rect.width);
        const h = Math.max(1, rect.height);

        const pad = 28;
        const spanX = Math.max(1, bounds.maxX - bounds.minX);
        const spanY = Math.max(1, bounds.maxY - bounds.minY);
        const scale = Math.min((w - pad * 2) / spanX, (h - pad * 2) / spanY);
        const offX = (w - spanX * scale) * 0.5;
        const offY = (h - spanY * scale) * 0.5;
        const toPx = (idx: number): [number, number] => {
          const [rx, ry] = graph.radar_coords[idx];
          return [offX + (rx - bounds.minX) * scale, offY + (ry - bounds.minY) * scale];
        };

        ctx.fillStyle = theme === "dark" ? "#070a10" : "#f0ede4";
        ctx.fillRect(0, 0, w, h);

        // Radar grid
        ctx.strokeStyle = theme === "dark" ? "rgba(255,255,255,0.035)" : "rgba(17,22,31,0.055)";
        ctx.lineWidth = 1;
        for (let gx = 0; gx < w; gx += 34) {
          ctx.beginPath();
          ctx.moveTo(gx, 0);
          ctx.lineTo(gx, h);
          ctx.stroke();
        }
        for (let gy = 0; gy < h; gy += 34) {
          ctx.beginPath();
          ctx.moveTo(0, gy);
          ctx.lineTo(w, gy);
          ctx.stroke();
        }

        // Navmesh edges
        ctx.strokeStyle = theme === "dark" ? "rgba(148,163,184,0.16)" : "rgba(17,22,31,0.14)";
        ctx.lineWidth = 1;
        for (let u = 0; u < graph.num_cells; u++) {
          const [x1, y1] = toPx(u);
          for (const v of graph.neighbors[u]) {
            if (v > u) {
              const [x2, y2] = toPx(v);
              ctx.beginPath();
              ctx.moveTo(x1, y1);
              ctx.lineTo(x2, y2);
              ctx.stroke();
            }
          }
        }

        // Dashed T->SiteA shortest path trace when simActive
        if (simActive && simPath.length > 1) {
          ctx.save();
          ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
          ctx.lineWidth = 1.6;
          ctx.setLineDash([4, 4]);
          ctx.lineDashOffset = -t * 14;
          ctx.beginPath();
          simPath.forEach((cellId, idx) => {
            const [px, py] = toPx(cellId);
            if (idx === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          });
          ctx.stroke();
          ctx.restore();
        }

        // Glowing 90° FOV rays
        const [ox, oy] = toPx(selectedCell);
        visibleCells.forEach((v) => {
          if (v === selectedCell) return;
          const [vx, vy] = toPx(v);
          const grad = ctx.createLinearGradient(ox, oy, vx, vy);
          grad.addColorStop(0, "rgba(16, 185, 129, 0.55)");
          grad.addColorStop(1, "rgba(16, 185, 129, 0.14)");
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(ox, oy);
          ctx.lineTo(vx, vy);
          ctx.stroke();
        });

        // Animated radar pulse rings around Observer and MAP cell
        const pulse = (t * 0.9) % 1;
        ctx.strokeStyle = `rgba(245, 158, 11, ${(1 - pulse) * 0.6})`;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(ox, oy, 8 + pulse * 20, 0, Math.PI * 2);
        ctx.stroke();

        const [mx, my] = toPx(maxCellProb.id);
        const pulse2 = (t * 0.7 + 0.5) % 1;
        ctx.strokeStyle = `rgba(245, 158, 11, ${(1 - pulse2) * 0.55})`;
        ctx.beginPath();
        ctx.arc(mx, my, 6 + pulse2 * 18, 0, Math.PI * 2);
        ctx.stroke();

        // Graph nodes
        for (let u = 0; u < graph.num_cells; u++) {
          const [px, py] = toPx(u);
          const p = belief[u];
          const isVis = visibleCells.has(u);
          const isSel = u === selectedCell;
          const isSite = siteASet.has(u) || siteBSet.has(u);

          const normP = Math.min(1, p * 18);
          let radius = 3.2 + normP * 5.6;
          if (isSel) radius = 7.4;

          ctx.beginPath();
          ctx.arc(px, py, radius, 0, Math.PI * 2);
          if (isSel) {
            ctx.fillStyle = "#f59e0b";
          } else if (isVis) {
            ctx.fillStyle = "#10b981";
          } else if (normP > 0.04) {
            ctx.fillStyle = `rgba(245, 158, 11, ${0.24 + normP * 0.76})`;
          } else if (isSite) {
            ctx.fillStyle = theme === "dark" ? "rgba(56,189,248,0.34)" : "rgba(2,132,199,0.34)";
          } else {
            ctx.fillStyle = theme === "dark" ? "rgba(148,163,184,0.24)" : "rgba(71,85,105,0.26)";
          }
          ctx.fill();

          if (isSel || isVis) {
            ctx.strokeStyle = isSel ? "#ffffff" : "rgba(16,185,129,0.9)";
            ctx.lineWidth = isSel ? 2.2 : 1.1;
            ctx.stroke();
          }
        }

        // Facing arrow
        const nbrs = graph.neighbors[selectedCell];
        if (nbrs && nbrs.length > 0) {
          const target = nbrs[safeFacing];
          const [tx, ty] = toPx(target);
          const dx = tx - ox;
          const dy = ty - oy;
          const len = Math.max(1, Math.hypot(dx, dy));
          const ax = ox + (dx / len) * 22;
          const ay = oy + (dy / len) * 22;
          ctx.strokeStyle = "#f59e0b";
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(ox, oy);
          ctx.lineTo(ax, ay);
          ctx.stroke();
        }
      }
      if (!reduced) raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [selectedCell, safeFacing, visibleCells, belief, theme, bounds, siteASet, siteBSet, maxCellProb.id, simActive, simPath]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const cx = e.clientX - rect.left;
    const cy = e.clientY - rect.top;

    const pad = 28;
    const spanX = Math.max(1, bounds.maxX - bounds.minX);
    const spanY = Math.max(1, bounds.maxY - bounds.minY);
    const scale = Math.min((rect.width - pad * 2) / spanX, (rect.height - pad * 2) / spanY);
    const offX = (rect.width - spanX * scale) * 0.5;
    const offY = (rect.height - spanY * scale) * 0.5;

    let bestId = selectedCell;
    let bestD2 = Infinity;
    for (let u = 0; u < graph.num_cells; u++) {
      const px = offX + (graph.radar_coords[u][0] - bounds.minX) * scale;
      const py = offY + (graph.radar_coords[u][1] - bounds.minY) * scale;
      const d2 = (px - cx) ** 2 + (py - cy) ** 2;
      if (d2 < bestD2) {
        bestD2 = d2;
        bestId = u;
      }
    }
    if (bestD2 <= 24 * 24) {
      setSimActive(false);
      setSelectedCell(bestId);
      setFacingIdx(0);
    }
  };

  return (
    <div className="spotlight-card rounded-2xl p-4 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="font-mono-tech flex items-center gap-2 text-xs uppercase tracking-widest text-[var(--accent-secondary)]">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--accent-secondary)]" />
            Interactive Navmesh Lab · Real de_mirage Data
          </div>
          <h3 className="mt-1 text-lg font-semibold sm:text-xl">
            162-Cell BVH+FOV Cone &amp; Exact Graph HMM Filter
          </h3>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Watch live attacker sweep choreography along the T-Spawn → A-Site navmesh or pause &amp; click any node to test 90° BVH occlusion cones manually.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setSimActive((s) => !s);
              setAutoDiffuse(false);
            }}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              simActive
                ? "bg-[var(--accent-secondary)] text-black"
                : "border border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--accent-secondary)]"
            }`}
          >
            <Radio className="h-4 w-4" />
            {simActive ? "Live Sweep: ON" : "Simulate Sweep"}
          </button>

          <button
            type="button"
            onClick={() => {
              setSimActive(false);
              setFacingIdx((f) => (f + 1) % Math.max(1, deg));
            }}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-medium transition hover:border-[var(--accent)]"
          >
            <Compass className="h-4 w-4 text-[var(--accent)]" />
            Rotate FOV ({safeFacing + 1}/{deg})
          </button>

          <button
            type="button"
            onClick={() => {
              setSimActive(false);
              handleStep();
            }}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-contrast)] transition hover:opacity-90"
          >
            <StepForward className="h-4 w-4" />
            Step HMM
          </button>

          <button
            type="button"
            onClick={() => {
              setSimActive(false);
              setAutoDiffuse((v) => !v);
            }}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-medium transition hover:border-[var(--accent-secondary)]"
          >
            {autoDiffuse ? <Pause className="h-4 w-4 text-[var(--accent)]" /> : <Play className="h-4 w-4 text-[var(--accent-secondary)]" />}
            {autoDiffuse ? "Pause" : "Auto"}
          </button>

          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset HMM belief prior"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-medium transition hover:border-[var(--border-strong)]"
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_275px]">
        <div className="relative overflow-hidden rounded-xl border border-[var(--border-subtle)]">
          <div className="scan-beam pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-transparent via-[var(--accent-secondary)]/10 to-transparent" />
          <canvas
            ref={canvasRef}
            onClick={handleCanvasClick}
            className="block h-[340px] w-full cursor-crosshair sm:h-[395px]"
            aria-label="Interactive 162-cell de_mirage navmesh graph showing live FOV cones and HMM enemy probability heatmap"
          />
          <div className="pointer-events-none absolute bottom-2.5 left-2.5 flex flex-wrap gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--glass-bg)] px-2.5 py-1.5 text-[11px] backdrop-blur">
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-[#f59e0b]" /> Observer / HMM Peak
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-[#10b981]" /> Cleared in 90° FOV
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-sky-400/75" /> A/B Bombsites
            </span>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
              <span className="font-mono-tech text-xs text-[var(--text-muted)]">TELEMETRY STATE</span>
              <span className="font-mono-tech rounded bg-[var(--accent-soft)] px-2 py-0.5 text-xs font-semibold text-[var(--accent)]">
                t = {tick}
              </span>
            </div>
            <div>
              <div className="text-xs text-[var(--text-muted)]">Observer Cell / Degree</div>
              <div className="font-mono-tech mt-0.5 text-base font-semibold">
                Cell #{selectedCell} <span className="text-xs font-normal text-[var(--text-muted)]">(deg {deg})</span>
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--text-muted)]">Visible Cells in 90° BVH Cone</div>
              <div className="font-mono-tech mt-0.5 flex items-center gap-1.5 text-base font-semibold text-[var(--accent-secondary)]">
                <Eye className="h-4 w-4" />
                {visibleCells.size} / {graph.num_cells} cells
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--text-muted)]">Posterior Entropy H(b)</div>
              <div className="font-mono-tech mt-0.5 text-base font-semibold">
                {entropy.toFixed(2)} bits
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--text-muted)]">MAP Enemy Belief Cell</div>
              <div className="font-mono-tech mt-0.5 text-sm font-medium">
                Cell #{maxCellProb.id} ({(maxCellProb.val * 100).toFixed(1)}%)
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs text-[var(--text-muted)]">
            <strong className="text-[var(--text-primary)]">Gate PASS (5 Seeds):</strong>{" "}
            <span className="font-mono-tech text-[var(--accent-secondary)]">PPO-MLP HMM 60.3% / 78.6%</span>{" "}
            (vs Rush <span className="font-mono-tech">6.6% / 45.0%</span>; Oracle{" "}
            <span className="font-mono-tech">76.4% / 85.9%</span>), matching pro-demo belief NLL <span className="font-mono-tech">3.66</span> / ECE <span className="font-mono-tech">0.0007</span>.
          </div>
        </div>
      </div>
    </div>
  );
}
