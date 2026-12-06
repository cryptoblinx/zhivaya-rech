import { motion } from "motion/react";
import { imageFor, type Item } from "../data/content";
import { speak } from "../lib/speech";
import { Icon } from "./Icon";

export function SpeakButton({ text, rate = 1, label = "Listen" }: { text: string; rate?: number; label?: string }) {
  return (
    <button type="button" className="icon-btn" aria-label={`${label}: ${text}`} onClick={() => speak(text, rate)} style={{ color: "var(--md-sys-color-primary)" }}>
      <Icon name="volume" />
    </button>
  );
}

const BURST = Array.from({ length: 12 }, (_, i) => (i / 12) * Math.PI * 2);
const BURST_COLORS = ["var(--md-sys-color-primary)", "var(--md-sys-color-tertiary)", "var(--success)"];

export function Celebration({ size = 120 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden>
      {BURST.map((a, i) => (
        <motion.circle
          key={i}
          r={i % 2 ? 3 : 4.5}
          fill={BURST_COLORS[i % 3]}
          initial={{ cx: 60, cy: 60, opacity: 0 }}
          animate={{ cx: 60 + Math.cos(a) * 52, cy: 60 + Math.sin(a) * 52, opacity: [0, 1, 0] }}
          transition={{ duration: 0.9, delay: 0.25, ease: "easeOut" }}
        />
      ))}
      <motion.circle cx="60" cy="60" r="34" fill="var(--md-sys-color-primary-container)" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 16 }} style={{ originX: "60px", originY: "60px" }} />
      <motion.path
        d="M45 61l10 10 21-22"
        fill="none"
        stroke="var(--md-sys-color-on-primary-container)"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.4, delay: 0.2 }}
      />
    </svg>
  );
}

const hue = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);

export function WordVisual({ item, size = 160 }: { item: Item; size?: number }) {
  const img = imageFor(item);
  if (img) {
    return (
      <figure style={{ margin: 0, display: "grid", justifyItems: "center", gap: 4, flexShrink: 0 }}>
        <img
          src={img.src}
          alt={item.en}
          title={img.credit || undefined}
          width={size}
          height={size}
          style={{ objectFit: "cover", borderRadius: 16, background: img.credit ? "var(--md-sys-color-surface-variant)" : undefined }}
        />
        {size >= 120 && img.credit && <figcaption className="muted" style={{ fontSize: 11 }}>{img.credit}</figcaption>}
      </figure>
    );
  }
  return (
    <div
      aria-hidden
      style={{
        flexShrink: 0,
        width: size,
        height: size,
        borderRadius: 16,
        display: "grid",
        placeItems: "center",
        fontSize: size * 0.45,
        fontWeight: 500,
        background: `hsl(${hue(item.ru)} 45% 30%)`,
        color: `hsl(${hue(item.ru)} 80% 88%)`,
      }}
    >
      {item.ru[0]?.toUpperCase()}
    </div>
  );
}

export function ProgressBar({ value }: { value: number }) {
  return (
    <div className="progress" role="progressbar" aria-valuenow={Math.round(value * 100)} aria-valuemin={0} aria-valuemax={100}>
      <motion.div initial={false} animate={{ width: `${Math.min(100, value * 100)}%` }} transition={{ type: "spring", stiffness: 120, damping: 20 }} />
    </div>
  );
}

export function Ring({ value, size = 64, stroke = 6, color = "var(--md-sys-color-primary)", children }: { value: number; size?: number; stroke?: number; color?: string; children?: React.ReactNode }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--md-sys-color-outline-variant)" strokeWidth={stroke} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - Math.min(1, Math.max(0, value))) }}
          transition={{ type: "spring", stiffness: 60, damping: 18 }}
        />
      </svg>
      <div className="ring-label">{children}</div>
    </div>
  );
}

export function PageLink({ page }: { page: number }) {
  return <span className="muted" style={{ fontSize: 12 }}>p. {page}</span>;
}
