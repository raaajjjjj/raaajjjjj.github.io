import { useState } from "react";
import { Check, CheckCircle2, Copy, Loader2, Mail, Send } from "lucide-react";
import { PROFILE } from "../data/portfolioData";

interface ContactFormProps {
  onToast: (msg: string) => void;
}

const FORMSUBMIT_AJAX_URL = `https://formsubmit.co/ajax/${PROFILE.email}`;

export function ContactForm({ onToast }: ContactFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("Research / Fellowship");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [serverMsg, setServerMsg] = useState<string>("");
  const [errors, setErrors] = useState<{ name?: string; email?: string; message?: string }>({});
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const copyText = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(label);
      onToast(`${label} copied to clipboard`);
      window.setTimeout(() => setCopiedField(null), 1800);
    } catch {
      onToast(`${label}: ${value}`);
    }
  };

  const validate = () => {
    const next: { name?: string; email?: string; message?: string } = {};
    if (name.trim().length < 2) next.name = "Please enter your name (at least 2 characters).";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = "Please enter a valid email address.";
    if (message.trim().length < 15) next.message = "Please add a brief note (at least 15 characters).";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (honeypot) return;
    if (!validate()) {
      setStatus("error");
      return;
    }

    setStatus("submitting");
    setServerMsg("");

    try {
      const res = await fetch(FORMSUBMIT_AJAX_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          topic,
          message: message.trim(),
          _subject: `[Portfolio · ${topic}] Message from ${name.trim()}`,
          _template: "table",
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok && (data.success === "true" || data.success === true || res.status === 200)) {
        setStatus("success");
        setServerMsg(
          typeof data.message === "string" && data.message.toLowerCase().includes("activate")
            ? "First-time FormSubmit activation sent to Raj's email—or email directly below."
            : "Message delivered directly to Raj's inbox."
        );
        onToast("Message sent!");
        setName("");
        setEmail("");
        setMessage("");
      } else {
        setStatus("error");
        setServerMsg(
          (typeof data.message === "string" && data.message) ||
            "Form delivery unavailable—use the mail app fallback below."
        );
      }
    } catch {
      setStatus("error");
      setServerMsg("Network error reaching FormSubmit—use direct email or mail app fallback.");
    }
  };

  const mailtoHref = `mailto:${PROFILE.email}?subject=${encodeURIComponent(
    `[Portfolio · ${topic}] From ${name.trim() || "Visitor"}`
  )}&body=${encodeURIComponent(message.trim())}`;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.15fr]">
      <div className="spotlight-card flex flex-col justify-between rounded-2xl p-6 sm:p-8">
        <div>
          <span className="font-mono-tech inline-flex items-center gap-2 rounded-full bg-[var(--accent-secondary-soft)] px-3 py-1 text-xs font-medium text-[var(--accent-secondary)]">
            <span className="h-2 w-2 rounded-full bg-[var(--accent-secondary)]" />
            {PROFILE.availability}
          </span>
          <h3 className="mt-4 text-2xl font-bold">Direct Channels</h3>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            Happy to discuss ML evaluation under label scarcity, partial-observation game AI, Rust/PyTorch systems, or 2027 research fellowships and internships.
          </p>

          <div className="mt-6 space-y-3">
            <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3">
              <div className="min-w-0">
                <div className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Email</div>
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="font-mono-tech block truncate text-sm font-medium hover:text-[var(--accent)]"
                >
                  {PROFILE.email}
                </a>
              </div>
              <button
                type="button"
                onClick={() => copyText("Email", PROFILE.email)}
                aria-label="Copy email address"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent)]"
              >
                {copiedField === "Email" ? <Check className="h-4 w-4 text-[var(--accent-secondary)]" /> : <Copy className="h-4 w-4" />}
              </button>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3">
              <div className="min-w-0">
                <div className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">GitHub &amp; Profiles</div>
                <div className="font-mono-tech flex flex-wrap items-center gap-2 text-sm font-medium">
                  <a href={PROFILE.github} target="_blank" rel="noopener noreferrer" className="hover:text-[var(--accent)]">
                    github.com/raaajjjjj
                  </a>
                  <span className="text-[var(--text-muted)]">·</span>
                  <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-[var(--accent)]">
                    LinkedIn
                  </a>
                </div>
              </div>
              <button
                type="button"
                onClick={() => copyText("GitHub", PROFILE.github)}
                aria-label="Copy GitHub URL"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent)]"
              >
                {copiedField === "GitHub" ? <Check className="h-4 w-4 text-[var(--accent-secondary)]" /> : <Copy className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3 pt-4 text-xs text-[var(--text-muted)]">
          <span>{PROFILE.location}</span>
          <span>·</span>
          <span>Hindi (Native), English (Fluent)</span>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="spotlight-card rounded-2xl p-6 sm:p-8"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-lg font-bold">
            <Mail className="h-5 w-5 text-[var(--accent)]" />
            Send a Note
          </div>
          <span className="font-mono-tech text-[11px] text-[var(--accent-secondary)]">
            Direct HTTPS Dispatch
          </span>
        </div>

        {/* Honeypot */}
        <input
          type="text"
          name="_honey"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
        />

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="contact-name" className="block text-xs font-medium text-[var(--text-muted)]">
              Name
            </label>
            <input
              id="contact-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((er) => ({ ...er, name: undefined }));
              }}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "err-name" : undefined}
              placeholder="Dr. / Recruiter / Engineer"
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/60"
            />
            {errors.name && (
              <p id="err-name" className="mt-1 text-xs text-rose-400">
                {errors.name}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="contact-email" className="block text-xs font-medium text-[var(--text-muted)]">
              Email
            </label>
            <input
              id="contact-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors((er) => ({ ...er, email: undefined }));
              }}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "err-email" : undefined}
              placeholder="you@domain.com"
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/60"
            />
            {errors.email && (
              <p id="err-email" className="mt-1 text-xs text-rose-400">
                {errors.email}
              </p>
            )}
          </div>
        </div>

        <div className="mt-4">
          <label htmlFor="contact-topic" className="block text-xs font-medium text-[var(--text-muted)]">
            Topic
          </label>
          <select
            id="contact-topic"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-sm text-[var(--text-primary)]"
          >
            <option>Research / Fellowship</option>
            <option>Game AI &amp; RL Internship</option>
            <option>ML Engineering / Systems Role</option>
            <option>Preprint / Code Inquiry</option>
          </select>
        </div>

        <div className="mt-4">
          <label htmlFor="contact-message" className="block text-xs font-medium text-[var(--text-muted)]">
            Message
          </label>
          <textarea
            id="contact-message"
            rows={4}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              if (errors.message) setErrors((er) => ({ ...er, message: undefined }));
            }}
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? "err-msg" : undefined}
            placeholder="Share a quick note about the role, lab, or project..."
            className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/60"
          />
          {errors.message && (
            <p id="err-msg" className="mt-1 text-xs text-rose-400">
              {errors.message}
            </p>
          )}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="submit"
            disabled={status === "submitting"}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-contrast)] transition hover:opacity-90 disabled:opacity-60"
          >
            {status === "submitting" ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Sending...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                Send Message
              </>
            )}
          </button>

          <a
            href={mailtoHref}
            className="font-mono-tech text-xs text-[var(--text-muted)] underline-offset-4 hover:text-[var(--text-primary)] hover:underline"
          >
            or open mail app
          </a>
        </div>

        {status === "success" && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-[var(--accent-secondary)]/35 bg-[var(--accent-secondary-soft)] p-3 text-xs text-[var(--text-primary)]">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-secondary)]" />
            <span>{serverMsg}</span>
          </div>
        )}

        {status === "error" && serverMsg && (
          <div className="mt-4 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs text-rose-300">
            {serverMsg}
          </div>
        )}
      </form>
    </div>
  );
}
