import React, { useEffect, useMemo, useRef, useState } from 'react';
import { getKanaRenderStrokes, RenderStroke } from '../utils/strokeMath';

interface StrokeAnimatorProps {
  kana: string;
  playKey: number;
  speed?: number; // 1 = normal, 0.6 = slow
  showStrokeNumbers?: boolean;
  onPlayingChange?: (isPlaying: boolean) => void;
  size?: number;
}

interface StrokeMetrics {
  length: number;
  durationMs: number;
  startX: number;
  startY: number;
}

function easeInOutQuad(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

export const StrokeAnimator: React.FC<StrokeAnimatorProps> = ({
  kana,
  playKey,
  speed = 1,
  showStrokeNumbers = false,
  onPlayingChange,
  size = 216,
}) => {
  const strokes: RenderStroke[] = useMemo(() => getKanaRenderStrokes(kana), [kana]);
  const pathRefs = useRef<(SVGPathElement | null)[]>([]);
  const dotRef = useRef<SVGCircleElement | null>(null);
  const [metrics, setMetrics] = useState<StrokeMetrics[]>([]);
  const [activeStrokeIdx, setActiveStrokeIdx] = useState<number>(0);

  // Measure path lengths whenever kana changes
  useEffect(() => {
    const measured: StrokeMetrics[] = strokes.map((_, idx) => {
      const el = pathRefs.current[idx];
      if (!el) return { length: 60, durationMs: 420, startX: 54, startY: 54 };
      const len = Math.max(1, el.getTotalLength());
      const pt = el.getPointAtLength(0);
      // Natural calligraphy timing proportional to stroke length
      const durationMs = Math.min(900, Math.max(240, len * 6.4));
      return { length: len, durationMs, startX: pt.x, startY: pt.y };
    });
    setMetrics(measured);
  }, [strokes]);

  // Smooth 60fps requestAnimationFrame stroke-by-stroke animation
  useEffect(() => {
    if (strokes.length === 0 || metrics.length !== strokes.length) return;

    let rafId = 0;
    let cancelled = false;
    const pauseBetweenMs = 155 / speed;

    // Initialize all strokes hidden
    pathRefs.current.forEach((el, idx) => {
      if (!el || !metrics[idx]) return;
      const len = metrics[idx].length;
      el.style.strokeDasharray = `${len} ${len + 2}`;
      el.style.strokeDashoffset = `${len}`;
      el.style.opacity = '0';
    });

    if (dotRef.current) {
      dotRef.current.style.opacity = '0';
    }

    onPlayingChange?.(true);

    // Pre-compute timeline windows for each stroke
    const windows: { start: number; end: number }[] = [];
    let cursor = 140; // brief initial lead-in
    for (let i = 0; i < metrics.length; i++) {
      const dur = metrics[i].durationMs / speed;
      windows.push({ start: cursor, end: cursor + dur });
      cursor += dur + pauseBetweenMs;
    }
    const totalTimelineMs = cursor;
    const t0 = performance.now();

    const frame = (now: number) => {
      if (cancelled) return;
      const elapsed = now - t0;

      let currentActive = -1;

      for (let i = 0; i < metrics.length; i++) {
        const el = pathRefs.current[i];
        if (!el) continue;
        const win = windows[i];
        const len = metrics[i].length;

        if (elapsed < win.start) {
          el.style.strokeDashoffset = `${len}`;
          el.style.opacity = '0';
        } else if (elapsed >= win.end) {
          el.style.strokeDashoffset = '0';
          el.style.opacity = '1';
        } else {
          currentActive = i;
          const rawT = (elapsed - win.start) / (win.end - win.start);
          const eased = easeInOutQuad(Math.min(1, Math.max(0, rawT)));
          const drawnLen = len * eased;
          el.style.strokeDashoffset = `${Math.max(0, len - drawnLen)}`;
          el.style.opacity = '1';

          // Move live pen tip dot along the curve (respecting digraph transform via CTM/transform attribute)
          if (dotRef.current) {
            const pt = el.getPointAtLength(drawnLen);
            const transformAttr = strokes[i].transform;
            if (transformAttr) {
              dotRef.current.setAttribute('transform', transformAttr);
            } else {
              dotRef.current.removeAttribute('transform');
            }
            dotRef.current.setAttribute('cx', String(pt.x));
            dotRef.current.setAttribute('cy', String(pt.y));
            dotRef.current.setAttribute('r', String(4.5 * strokes[i].strokeScale));
            dotRef.current.style.opacity = '0.95';
          }
        }
      }

      if (currentActive !== -1) {
        setActiveStrokeIdx(currentActive + 1);
      } else if (dotRef.current) {
        dotRef.current.style.opacity = '0';
      }

      if (elapsed < totalTimelineMs) {
        rafId = requestAnimationFrame(frame);
      } else {
        setActiveStrokeIdx(strokes.length);
        if (dotRef.current) dotRef.current.style.opacity = '0';
        onPlayingChange?.(false);
      }
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [kana, playKey, speed, metrics, strokes, onPlayingChange]);

  return (
    <div className="flex flex-col items-center">
      <div
        className="relative flex items-center justify-center rounded-2xl border border-[var(--border-subtle)] select-none overflow-hidden"
        style={{
          width: size,
          height: size,
          backgroundColor: 'var(--stroke-canvas-bg)',
        }}
      >
        <svg
          viewBox="0 0 109 109"
          className="w-full h-full"
          aria-label={`Animasi urutan goresan ${kana}`}
        >
          {/* Dashed center crosshairs matching kana.pro */}
          <line
            x1="54.5"
            y1="2"
            x2="54.5"
            y2="107"
            stroke="rgba(148,163,184,0.22)"
            strokeWidth="0.9"
            strokeDasharray="2.2 2.2"
          />
          <line
            x1="2"
            y1="54.5"
            x2="107"
            y2="54.5"
            stroke="rgba(148,163,184,0.22)"
            strokeWidth="0.9"
            strokeDasharray="2.2 2.2"
          />

          {/* Ghost reference template strokes underneath */}
          {strokes.map((st, idx) => (
            <path
              key={`ghost-${kana}-${idx}`}
              d={st.d}
              transform={st.transform}
              fill="none"
              stroke="var(--stroke-ghost)"
              strokeWidth={4.6 * st.strokeScale}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}

          {/* Animated active strokes */}
          {strokes.map((st, idx) => (
            <path
              key={`active-${kana}-${idx}`}
              ref={(el) => {
                pathRefs.current[idx] = el;
              }}
              d={st.d}
              transform={st.transform}
              fill="none"
              stroke="var(--stroke-active)"
              strokeWidth={4.8 * st.strokeScale}
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ opacity: 0 }}
            />
          ))}

          {/* Optional subtle stroke start numbers */}
          {showStrokeNumbers &&
            metrics.map((m, idx) => (
              <g key={`num-${kana}-${idx}`} transform={strokes[idx]?.transform}>
                <circle cx={m.startX} cy={m.startY} r={4.6 * (strokes[idx]?.strokeScale ?? 1)} fill="rgba(15,23,42,0.85)" />
                <text
                  x={m.startX}
                  y={m.startY + 1.8 * (strokes[idx]?.strokeScale ?? 1)}
                  textAnchor="middle"
                  fontSize={5.5 * (strokes[idx]?.strokeScale ?? 1)}
                  fill="#e2e8f0"
                  fontWeight="700"
                >
                  {idx + 1}
                </text>
              </g>
            ))}

          {/* Live pen tip dot */}
          <circle
            ref={dotRef}
            cx="54.5"
            cy="54.5"
            r="4.5"
            fill="#cbd5e1"
            stroke="var(--stroke-active)"
            strokeWidth="1.2"
            style={{ opacity: 0 }}
          />
        </svg>

        {strokes.length > 0 && (
          <div className="absolute bottom-2 right-2.5 text-[11px] font-medium px-2 py-0.5 rounded-full bg-black/45 text-zinc-300 backdrop-blur-xs">
            {activeStrokeIdx}/{strokes.length} goresan
          </div>
        )}
      </div>
    </div>
  );
};
