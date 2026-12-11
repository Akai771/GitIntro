import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { animate, useInView } from "framer-motion";

/* Dot-matrix and isometric illustrations, in the contribution graph's own
   language: a grid of cells, each lit or not. Every shape is computed from
   the grid, never drawn by hand. */

const EASE = [0.22, 1, 0.36, 1] as const;

/* ---------- glyphs: shapes rasterized onto a 15x15 grid ---------- */

type Shape = (x: number, y: number) => boolean;
const N = 15;
const or = (...fs: Shape[]): Shape => (x, y) => fs.some((f) => f(x, y));
const ring = (cx: number, cy: number, r: number, w = 0.62): Shape => (x, y) => Math.abs(Math.hypot(x - cx, y - cy) - r) < w;
const disc = (cx: number, cy: number, r: number): Shape => (x, y) => Math.hypot(x - cx, y - cy) <= r;
const box = (x0: number, y0: number, x1: number, y1: number): Shape => (x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1;
const frame = (x0: number, y0: number, x1: number, y1: number): Shape => (x, y) => box(x0, y0, x1, y1)(x, y) && !box(x0 + 1, y0 + 1, x1 - 1, y1 - 1)(x, y);
const oval = (cx: number, cy: number, rx: number, ry: number, w = 0.2): Shape => (x, y) => Math.abs(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 - 1) < w;
const seg = (x0: number, y0: number, x1: number, y1: number, w = 0.62): Shape => (x, y) => {
  const dx = x1 - x0, dy = y1 - y0;
  const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - (x0 + t * dx), y - (y0 + t * dy)) < w;
};

export const GLYPHS = {
  preview: or(oval(7, 7, 6.6, 3.8), disc(7, 7, 2.1)),
  drafts: or(frame(1, 1, 13, 13), box(4, 2, 9, 4), frame(3, 8, 11, 13)),
  stats: or(box(1, 8, 3, 12), box(6, 3, 8, 12), box(11, 6, 13, 12), box(0, 14, 14, 14)),
  socials: or(ring(7, 4.5, 3), (x, y) => ring(7, 15, 7)(x, y) && y <= 13),
  export: or(seg(7, 1, 7, 9), seg(3.5, 6, 7, 9.5), seg(10.5, 6, 7, 9.5), box(1, 13, 13, 13), box(1, 10, 1, 13), box(13, 10, 13, 13)),
  search: or(ring(6, 6, 4.6), seg(9.6, 9.6, 13.4, 13.4, 0.8)),
} satisfies Record<string, Shape>;

export type GlyphName = keyof typeof GLYPHS;

export function DotGlyph({ name, size = 7, gap = 3, className = "" }: { name: GlyphName; size?: number; gap?: number; className?: string }) {
  const cells = useMemo(() => {
    const out: { on: boolean; d: number }[] = [];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) out.push({ on: GLYPHS[name](x, y), d: Math.hypot(x - 7, y - 7) });
    return out;
  }, [name]);
  return (
    <div
      aria-hidden
      className={`dot-glyph grid w-max ${className}`}
      style={{ gridTemplateColumns: `repeat(${N}, ${size}px)`, gap } as CSSProperties}
    >
      {cells.map((c, i) => (
        <i key={i} data-on={c.on || undefined} style={{ "--d": `${Math.round(c.d * 28)}ms` } as CSSProperties} />
      ))}
    </div>
  );
}

/* ---------- dot columns: a bar chart made of cells ---------- */

export function DotColumns({ data, rows = 12 }: { data: { label: string; value: number }[]; rows?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(...data.map((d) => d.value));
  return (
    <div ref={ref} className="relative">
      <div className="flex justify-between gap-1.5">
        {data.map((d, c) => {
          const lit = Math.max(1, Math.round((d.value / max) * rows));
          return (
            <div
              key={d.label}
              className="flex flex-1 flex-col items-center gap-2"
              onMouseEnter={() => setHover(c)}
              onMouseLeave={() => setHover(null)}
            >
              <div className="flex flex-col-reverse gap-[3px]">
                {Array.from({ length: rows }, (_, r) => (
                  <span key={r} className="dot-cell" data-on={(inView && r < lit) || undefined} data-dim={(hover !== null && hover !== c) || undefined} style={{ transitionDelay: `${c * 50 + r * 35}ms` }} />
                ))}
              </div>
              <span className={`font-mono text-[11px] tabular-nums transition-colors ${hover === c ? "text-foreground" : "text-muted-foreground"}`}>{d.value}</span>
            </div>
          );
        })}
      </div>
      <p className="mt-3 h-4 text-center font-mono text-[11px] text-muted-foreground">{hover === null ? "Hover a column" : data[hover].label}</p>
    </div>
  );
}

/* ---------- isometric contribution skyline ---------- */

const COLS = 18;
const ROWS = 7;
// Deterministic, denser toward recent weeks, like a real year warming up
const BASE = Array.from({ length: COLS * ROWS }, (_, i) => {
  const col = Math.floor(i / ROWS);
  const r = Math.abs(Math.sin(i * 12.9898 + 4.1) * 43758.5453) % 1;
  const v = r * (0.55 + (col / COLS) * 0.9);
  return v < 0.28 ? 0 : v < 0.5 ? 1 : v < 0.72 ? 2 : v < 0.95 ? 3 : 4;
});

export function IsoSkyline({ cell = 13 }: { cell?: number }) {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { margin: "-60px" });
  const [rise, setRise] = useState(0);
  const [t, setT] = useState(0);
  const risen = useRef(false);

  useEffect(() => {
    if (!inView || risen.current) return;
    risen.current = true;
    const c = animate(0, 1, { duration: 1.6, ease: EASE, onUpdate: setRise });
    return () => c.stop();
  }, [inView]);

  // A slow swell while in view; nothing runs offscreen
  useEffect(() => {
    if (!inView || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let last = 0;
    const loop = (now: number) => {
      if (now - last > 33) {
        setT(now / 1000);
        last = now;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [inView]);

  const a = cell * 0.866;
  const b = cell * 0.5;
  const maxH = cell * 4.2;
  const W = (COLS + ROWS) * a;
  const H = (COLS + ROWS) * b + maxH + 4;

  const bars = [];
  for (let s = 0; s < COLS + ROWS - 1; s++) {
    for (let col = 0; col < COLS; col++) {
      const row = s - col;
      if (row < 0 || row >= ROWS) continue;
      const i = col * ROWS + row;
      const lvl = BASE[i];
      // Each column rises when the diagonal wave reaches it, then breathes
      const local = Math.max(0, Math.min(1, rise * 1.8 - (col + row) / (COLS + ROWS)));
      const swell = lvl ? 1 + 0.12 * Math.sin(t * 1.6 - (col + row) * 0.45) : 1;
      const h = lvl ? (lvl / 4) * maxH * local * swell + 2 : 2;
      const gx = (col - row) * a + ROWS * a;
      const gy = (col + row) * b + maxH;
      const top = `${gx},${gy - h} ${gx + a},${gy + b - h} ${gx},${gy + 2 * b - h} ${gx - a},${gy + b - h}`;
      const left = `${gx - a},${gy + b - h} ${gx},${gy + 2 * b - h} ${gx},${gy + 2 * b} ${gx - a},${gy + b}`;
      const right = `${gx},${gy + 2 * b - h} ${gx + a},${gy + b - h} ${gx + a},${gy + b} ${gx},${gy + 2 * b}`;
      bars.push(
        <g key={i} className="iso-bar" data-l={lvl}>
          <polygon points={left} className="iso-l" />
          <polygon points={right} className="iso-r" />
          <polygon points={top} className="iso-t" />
        </g>,
      );
    }
  }

  return (
    <svg ref={ref} viewBox={`0 0 ${W} ${H}`} className="iso-skyline h-auto w-full" role="img" aria-label="An isometric contribution graph rising week by week">
      {bars}
    </svg>
  );
}

/* ---------- dotted ring gauge ---------- */

export function DotRing({ value, label, chip }: { value: number; label: string; chip: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const [p, setP] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, value / 100, { duration: 1.8, ease: EASE, onUpdate: setP });
    return () => c.stop();
  }, [inView, value]);

  const rings = [
    { r: 84, n: 52 },
    { r: 72, n: 44 },
    { r: 60, n: 36 },
  ];
  return (
    <div ref={ref} className="relative mx-auto aspect-square w-full max-w-[220px]">
      <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full" aria-hidden>
        {rings.map(({ r, n }, ri) =>
          Array.from({ length: n }, (_, k) => {
            const ang = (k / n) * Math.PI * 2 - Math.PI / 2;
            // Inner rings trail the outer one, then all three close at the end
            const on = k / n < (p - ri * 0.04) / (1 - ri * 0.04);
            return <circle key={`${ri}-${k}`} cx={100 + r * Math.cos(ang)} cy={100 + r * Math.sin(ang)} r={2.6} className={on ? "ring-on" : "ring-off"} />;
          }),
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
        <span className="text-4xl font-semibold tracking-tight tabular-nums">
          {Math.round(p * 100)}
          <span className="text-xl text-muted-foreground">{label}</span>
        </span>
        <span className="rounded-full bg-primary/20 px-2.5 py-0.5 text-xs font-medium text-primary-ink ring-1 ring-primary/40">{chip}</span>
      </div>
    </div>
  );
}
