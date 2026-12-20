import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, ShieldAlert, SlidersHorizontal } from "lucide-react";

interface OperatingPoint {
  fprLabel: string;
  fprTarget: number;
  recall: number;
  recallCi: [number, number];
  precisionAt1Pct: number;
  queuePer10k: number;
  caveat: string;
}

interface DetectorSpec {
  id: "utb" | "logreg" | "pillar2";
  name: string;
  subtitle: string;
  rocAuc: string;
  latency: string;
  note: string;
  points: OperatingPoint[];
}

const DETECTORS: DetectorSpec[] = [
  {
    id: "utb",
    name: "Pillar 1 · UTBVerifier (Solo Swap)",
    subtitle: "Multi-scale (6, 12) + sequential CUSUM · seed=20261214",
    rocAuc: "0.8587 [0.8201, 0.8924]",
    latency: "170.81 ms / acct (5.9 / s)",
    note: "Zero-ban-label self-supervised verifier trained only on solo-queue trajectories (n_solo >= 37).",
    points: [
      {
        fprLabel: "0.5%",
        fprTarget: 0.005,
        recall: 0.2833,
        recallCi: [0.1222, 0.4389],
        precisionAt1Pct: 0.3141,
        queuePer10k: 90.2,
        caveat: "Highest single-scan precision (~2.2 false flags per catch), misses ~72% of boosts.",
      },
      {
        fprLabel: "1.0%",
        fprTarget: 0.01,
        recall: 0.3444,
        recallCi: [0.15, 0.4778],
        precisionAt1Pct: 0.2177,
        queuePer10k: 158.2,
        caveat: "Practical human review-queue ceiling at 1:100 boosting base rate.",
      },
      {
        fprLabel: "2.0%",
        fprTarget: 0.02,
        recall: 0.3667,
        recallCi: [0.2721, 0.5222],
        precisionAt1Pct: 0.129,
        queuePer10k: 284.2,
        caveat: "Queue expands nearly 2x for only +2.2% recall gain.",
      },
      {
        fprLabel: "5.0%",
        fprTarget: 0.05,
        recall: 0.4944,
        recallCi: [0.3667, 0.6278],
        precisionAt1Pct: 0.0908,
        queuePer10k: 544.4,
        caveat: "Unusable for auto-bans (~10 innocent accounts flagged per true catch).",
      },
      {
        fprLabel: "10.0%",
        fprTarget: 0.1,
        recall: 0.6333,
        recallCi: [0.5, 0.7222],
        precisionAt1Pct: 0.0601,
        queuePer10k: 1053.3,
        caveat: "Over 1,050 accounts sent to review per 10k players; severe moderator overload.",
      },
    ],
  },
  {
    id: "logreg",
    name: "Pillar 1 · SelfSupervisedLogReg",
    subtitle: "Linear baseline · paired dROC vs UTB p = 0.583",
    rocAuc: "0.8496 [0.8065, 0.8875]",
    latency: "75.31 ms / acct (13.3 / s)",
    note: "Simple linear baseline ties UTB statistically on unseen seed 20261214 (reported transparently).",
    points: [
      {
        fprLabel: "0.5%",
        fprTarget: 0.005,
        recall: 0.4444,
        recallCi: [0.3222, 0.5611],
        precisionAt1Pct: 0.418,
        queuePer10k: 106.3,
        caveat: "Strong low-FPR linear separation on clean-vs-swap simulator marginals.",
      },
      {
        fprLabel: "1.0%",
        fprTarget: 0.01,
        recall: 0.4944,
        recallCi: [0.35, 0.5778],
        precisionAt1Pct: 0.2855,
        queuePer10k: 173.2,
        caveat: "Competitive human-triage point (~3.5x review load per confirmed case).",
      },
      {
        fprLabel: "2.0%",
        fprTarget: 0.02,
        recall: 0.5111,
        recallCi: [0.4222, 0.6],
        precisionAt1Pct: 0.1712,
        queuePer10k: 298.6,
        caveat: "Moderate queue inflation; precision drops below 18%.",
      },
      {
        fprLabel: "5.0%",
        fprTarget: 0.05,
        recall: 0.5611,
        recallCi: [0.4722, 0.6889],
        precisionAt1Pct: 0.1018,
        queuePer10k: 551.1,
        caveat: "~1 in 10 queued accounts is actually boosted at 1:100 prevalence.",
      },
      {
        fprLabel: "10.0%",
        fprTarget: 0.1,
        recall: 0.6722,
        recallCi: [0.5667, 0.75],
        precisionAt1Pct: 0.0636,
        queuePer10k: 1057.2,
        caveat: "93.6% of review queue consists of clean accounts.",
      },
    ],
  },
  {
    id: "pillar2",
    name: "Pillar 2 · partyId Carry Graph (Heuristic)",
    subtitle: "Expert-rule co-queue graph · worst-subgroup audit",
    rocAuc: "0.9432 [0.8985, 0.9802]",
    latency: "0.833 ms / acct (1,200.6 / s)",
    note: "Expert-rule heuristic scored on synthetic party generator (rule-to-generator agreement, not ML generalization).",
    points: [
      {
        fprLabel: "0.5%",
        fprTarget: 0.005,
        recall: 0.75,
        recallCi: [0.6042, 0.9167],
        precisionAt1Pct: 0.5615,
        queuePer10k: 133.6,
        caveat: "Pooled FPR 0.59%; worst benign subgroup (high_acs_50pct_duos) at 3.57% FPR.",
      },
      {
        fprLabel: "1.0%",
        fprTarget: 0.01,
        recall: 0.7917,
        recallCi: [0.6458, 0.9167],
        precisionAt1Pct: 0.4032,
        queuePer10k: 196.3,
        caveat: "Pooled FPR 1.18%; worst benign subgroup (hot_streak_friends) at 5.00% FPR.",
      },
      {
        fprLabel: "2.0%",
        fprTarget: 0.02,
        recall: 0.8333,
        recallCi: [0.6875, 0.9375],
        precisionAt1Pct: 0.2623,
        queuePer10k: 317.7,
        caveat: "Pooled FPR 2.37%; high_acs_50pct_duos hits 10.71% FPR.",
      },
      {
        fprLabel: "5.0%",
        fprTarget: 0.05,
        recall: 0.8542,
        recallCi: [0.7292, 0.9375],
        precisionAt1Pct: 0.1394,
        queuePer10k: 612.6,
        caveat: "Legal duo_only_clean (16.7%) & high_acs_50pct_duos (14.3%) trigger high false-positive stress.",
      },
      {
        fprLabel: "10.0%",
        fprTarget: 0.1,
        recall: 0.8542,
        recallCi: [0.75, 0.9583],
        precisionAt1Pct: 0.079,
        queuePer10k: 1081.3,
        caveat: "Legal duo_only_clean benign friends hit 33.33% false positive rate.",
      },
    ],
  },
];

export function BoostTriageWidget() {
  const [detectorId, setDetectorId] = useState<DetectorSpec["id"]>("utb");
  const [pointIdx, setPointIdx] = useState(1); // 1.0% FPR default
  const [soloMatches, setSoloMatches] = useState(44);
  const [prevalencePct, setPrevalencePct] = useState(1.0); // 1:100 default

  const detector = useMemo(
    () => DETECTORS.find((d) => d.id === detectorId) ?? DETECTORS[0],
    [detectorId]
  );
  const point = detector.points[pointIdx] ?? detector.points[1];
  const abstained = detector.id !== "pillar2" && soloMatches < 37;

  const stats = useMemo(() => {
    const baseTp10k = 100 * point.recall;
    const baseFp10k = Math.max(0, point.queuePer10k - baseTp10k);
    const effFpr = baseFp10k / 9900;
    const prev = prevalencePct / 100;
    const truePos10k = 10000 * prev * point.recall;
    const falsePos10k = 10000 * (1 - prev) * effFpr;
    const totalQueue10k = truePos10k + falsePos10k;
    const precision = totalQueue10k > 0 ? truePos10k / totalQueue10k : 0;
    const falseFlagsPerCatch = truePos10k > 0 ? falsePos10k / truePos10k : 0;
    return {
      effFpr,
      truePos10k,
      falsePos10k,
      totalQueue10k,
      precision,
      falseFlagsPerCatch,
    };
  }, [point, prevalencePct]);

  return (
    <div className="glass-card rounded-2xl p-6">
      <div className="flex flex-col gap-3 border-b border-[var(--border-subtle)] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="font-mono-tech flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
            <SlidersHorizontal className="h-4 w-4" />
            Interactive Queue Explorer · boost-triage-without-labels
          </div>
          <h3 className="mt-1 text-xl font-bold">
            1:100 Prevalence Review-Queue &amp; Abstain Simulator
          </h3>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Why an &ldquo;0.8587 ROC-AUC&rdquo; detector still cannot auto-ban at 1% boosting prevalence:
            inspect measured human-review load per 10,000 accounts and Pillar 1&apos;s{" "}
            <code className="font-mono-tech text-[var(--accent)]">n_solo &lt; 37</code> abstain gate.
          </p>
        </div>
        <div className="font-mono-tech shrink-0 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-right text-xs">
          <div className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">Unseen Seed 20261214</div>
          <div className="font-semibold text-[var(--accent)]">ROC {detector.rocAuc}</div>
          <div className="text-[11px] text-[var(--text-muted)]">{detector.latency}</div>
        </div>
      </div>

      {/* Detector selector */}
      <div className="mt-5 grid gap-2 sm:grid-cols-3">
        {DETECTORS.map((d) => {
          const active = d.id === detector.id;
          return (
            <button
              key={d.id}
              type="button"
              onClick={() => setDetectorId(d.id)}
              className={`rounded-xl border p-3 text-left transition ${
                active
                  ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)]"
              }`}
            >
              <div className="text-xs font-bold text-[var(--text-primary)]">{d.name}</div>
              <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">{d.subtitle}</div>
            </button>
          );
        })}
      </div>

      {/* Operating Controls */}
      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        {/* FPR Operating Point */}
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
          <div className="font-mono-tech text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Target FPR Threshold
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {detector.points.map((pt, i) => (
              <button
                key={pt.fprLabel}
                type="button"
                onClick={() => setPointIdx(i)}
                className={`font-mono-tech rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  i === pointIdx
                    ? "bg-[var(--accent)] text-[var(--accent-contrast)]"
                    : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {pt.fprLabel}
              </button>
            ))}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-[var(--text-muted)]">{point.caveat}</p>
        </div>

        {/* Solo History & Abstain State */}
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
          <div className="flex items-center justify-between">
            <label
              htmlFor="solo-matches-range"
              className="font-mono-tech text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]"
            >
              Account Solo Matches
            </label>
            <span className="font-mono-tech text-sm font-bold text-[var(--accent)]">
              n_solo = {soloMatches}
            </span>
          </div>
          <input
            id="solo-matches-range"
            type="range"
            min={5}
            max={80}
            step={1}
            value={soloMatches}
            onChange={(e) => setSoloMatches(Number(e.target.value))}
            className="mt-3 w-full accent-[var(--accent)]"
          />
          <div className="mt-3 flex items-start gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 text-xs">
            {abstained ? (
              <>
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <div>
                  <span className="font-semibold text-amber-400">abstained = True:</span>{" "}
                  Requires <code>25 + 12 = 37</code> solo matches. Risk &amp; confidence forced to{" "}
                  <code>0.0</code>; defers account to Pillar 2 co-queue graph.
                </div>
              </>
            ) : (
              <>
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <div>
                  <span className="font-semibold text-emerald-400">Active Scan:</span>{" "}
                  {detector.id === "pillar2"
                    ? "Pillar 2 scores co-queue carry topology directly regardless of solo volume."
                    : "Sufficient pure-solo history (partyId is None) to run Pillar 1 swap verifier without party leakage."}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Base-Rate Prevalence Explorer */}
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono-tech text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              True Boosting Base Rate
            </span>
            <span className="font-mono-tech text-sm font-bold text-[var(--accent)]">
              {prevalencePct.toFixed(1)}% ({Math.round(100 * prevalencePct)} / 10k)
            </span>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {[
              { label: "0.5% (1:200)", val: 0.5 },
              { label: "1.0% (1:100 Ref)", val: 1.0 },
              { label: "2.0% (1:50)", val: 2.0 },
              { label: "5.0% (1:20)", val: 5.0 },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setPrevalencePct(p.val)}
                className={`font-mono-tech rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  prevalencePct === p.val
                    ? "bg-[var(--accent-secondary)] text-slate-950"
                    : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <p className="mt-3 text-xs text-[var(--text-muted)]">
            {detector.note}
          </p>
        </div>
      </div>

      {/* Output Readout Bar + KPIs */}
      <div className="mt-5 grid gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5">
          <div className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            Recall (95% CI)
          </div>
          <div className="font-mono-tech mt-1 text-xl font-bold text-[var(--accent)]">
            {abstained ? "Abstained" : `${(point.recall * 100).toFixed(2)}%`}
          </div>
          <div className="font-mono-tech text-[11px] text-[var(--text-muted)]">
            [{`${(point.recallCi[0] * 100).toFixed(1)}%, ${(point.recallCi[1] * 100).toFixed(1)}%`}]
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5">
          <div className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            Precision @ {prevalencePct.toFixed(1)}%
          </div>
          <div className="font-mono-tech mt-1 text-xl font-bold text-emerald-400">
            {abstained ? "0.0%" : `${(stats.precision * 100).toFixed(2)}%`}
          </div>
          <div className="font-mono-tech text-[11px] text-[var(--text-muted)]">
            1:100 ref: {(point.precisionAt1Pct * 100).toFixed(2)}%
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5">
          <div className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            Review Queue / 10k
          </div>
          <div className="font-mono-tech mt-1 text-xl font-bold text-amber-400">
            {abstained ? "Deferred" : `${stats.totalQueue10k.toFixed(1)}`}
          </div>
          <div className="font-mono-tech text-[11px] text-[var(--text-muted)]">
            {abstained
              ? "Routed to Pillar 2"
              : `${stats.truePos10k.toFixed(1)} TP · ${stats.falsePos10k.toFixed(1)} FP`}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5">
          <div className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            False Flags / Catch
          </div>
          <div className="font-mono-tech mt-1 text-xl font-bold text-rose-400">
            {abstained ? "N/A" : `${stats.falseFlagsPerCatch.toFixed(1)}x`}
          </div>
          <div className="font-mono-tech text-[11px] text-[var(--text-muted)]">
            Policy: Human Triage Only
          </div>
        </div>
      </div>

      {!abstained && (
        <div className="mt-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5">
          <div className="mb-2 flex items-center justify-between font-mono-tech text-[11px]">
            <span className="text-[var(--text-muted)]">
              QUEUE COMPOSITION PER 10,000 ACCOUNTS ({stats.totalQueue10k.toFixed(1)} TOTAL REVIEW TICKETS)
            </span>
            <span className="flex items-center gap-3">
              <span className="text-emerald-400">■ {stats.truePos10k.toFixed(1)} True Positives</span>
              <span className="text-rose-400">■ {stats.falsePos10k.toFixed(1)} False Positives</span>
            </span>
          </div>
          <div className="flex h-3 w-full overflow-hidden rounded-full bg-[var(--bg-surface)]">
            <div
              className="h-full bg-emerald-400 transition-all duration-300"
              style={{ width: `${Math.min(100, stats.precision * 100)}%` }}
            />
            <div
              className="h-full bg-rose-400/80 transition-all duration-300"
              style={{ width: `${Math.max(0, 100 - stats.precision * 100)}%` }}
            />
          </div>
          <div className="mt-2 flex items-center gap-2 text-[11px] text-[var(--text-muted)]">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-400" />
            <span>
              Simulator &amp; synthetic heuristic calibration figures (not production accuracy). Even at 0.5% FPR, false positives outnumber true positives unless prevalence rises or human review filters candidates.
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
