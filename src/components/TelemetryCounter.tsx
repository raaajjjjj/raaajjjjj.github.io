import { useEffect, useRef, useState } from "react";

interface TelemetryCounterProps {
  value: string;
}

export function TelemetryCounter({ value }: TelemetryCounterProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [display, setDisplay] = useState(value);
  const triggered = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplay(value);
      return;
    }

    // Parse prefix/number/suffix cleanly (supports "0.0007", "789k", "6,407", "0.8587")
    const match = value.match(/^([^0-9]*)([0-9][0-9,.]*)(.*)$/);
    if (!match) return;
    const [, prefix, numStr, suffix] = match;
    const hasCommas = numStr.includes(",");
    const decimals = numStr.includes(".") ? numStr.split(".")[1].length : 0;
    const targetNum = parseFloat(numStr.replace(/,/g, ""));
    if (!Number.isFinite(targetNum)) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || triggered.current) return;
        triggered.current = true;
        const start = performance.now();
        const dur = 950;

        const tick = (now: number) => {
          const p = Math.min(1, (now - start) / dur);
          const eased = 1 - Math.pow(1 - p, 3);
          const cur = targetNum * eased;
          let formatted = cur.toFixed(decimals);
          if (hasCommas) {
            const parts = formatted.split(".");
            parts[0] = Number(parts[0]).toLocaleString("en-US");
            formatted = parts.join(".");
          }
          setDisplay(`${prefix}${formatted}${suffix}`);
          if (p < 1) {
            requestAnimationFrame(tick);
          } else {
            setDisplay(value);
          }
        };
        requestAnimationFrame(tick);
        io.disconnect();
      },
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [value]);

  return <span ref={ref}>{display}</span>;
}
