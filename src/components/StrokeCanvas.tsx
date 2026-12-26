import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Eye, RotateCcw } from 'lucide-react';
import {
  getKanaRenderStrokes,
  getStrokeStartArrow,
  Point2D,
  sampleRenderStroke,
  validateDrawnStroke,
} from '../utils/strokeMath';
import { playSfx } from '../utils/audio';

interface StrokeCanvasProps {
  kana: string;
  mode: 'guided' | 'freehand'; // guided = Stage 8 (template + red arrow), freehand = Stage 9 (blank + peek)
  sfxEnabled?: boolean;
  onComplete?: (hadMistake: boolean) => void;
  onMistake?: (reason: string) => void;
  size?: number;
}

export const StrokeCanvas: React.FC<StrokeCanvasProps> = ({
  kana,
  mode,
  sfxEnabled = true,
  onComplete,
  onMistake,
  size = 248,
}) => {
  const strokes = useMemo(() => getKanaRenderStrokes(kana), [kana]);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const [completedCount, setCompletedCount] = useState(0);
  const [drawingPts, setDrawingPts] = useState<Point2D[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [errorPath, setErrorPath] = useState<Point2D[] | null>(null);
  const [feedbackHint, setFeedbackHint] = useState<string | null>(null);
  const [peeking, setPeeking] = useState(false);
  const [hadMistake, setHadMistake] = useState(false);
  const finishedRef = useRef(false);

  // Pre-sample target stroke points in 109x109 viewBox coordinates
  const sampledTargets = useMemo(() => {
    return strokes.map((st) => sampleRenderStroke(st, 28));
  }, [strokes]);

  // Reset when kana or mode changes
  useEffect(() => {
    setCompletedCount(0);
    setDrawingPts([]);
    setIsDrawing(false);
    setErrorPath(null);
    setFeedbackHint(null);
    setPeeking(false);
    setHadMistake(false);
    finishedRef.current = false;
  }, [kana, mode]);

  const activeTarget = sampledTargets[completedCount] ?? null;
  const arrow = useMemo(
    () => (activeTarget ? getStrokeStartArrow(activeTarget) : null),
    [activeTarget]
  );

  const clientToSvgPoint = (clientX: number, clientY: number): Point2D | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    return {
      x: ((clientX - rect.left) / rect.width) * 109,
      y: ((clientY - rect.top) / rect.height) * 109,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (finishedRef.current || completedCount >= strokes.length) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = clientToSvgPoint(e.clientX, e.clientY);
    if (!pt) return;
    setErrorPath(null);
    setFeedbackHint(null);
    setIsDrawing(true);
    setDrawingPts([pt]);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!isDrawing) return;
    const pt = clientToSvgPoint(e.clientX, e.clientY);
    if (!pt) return;
    setDrawingPts((prev) => {
      const last = prev[prev.length - 1];
      if (last && Math.hypot(pt.x - last.x, pt.y - last.y) < 1.2) return prev;
      return [...prev, pt];
    });
  };

  const handlePointerUp = () => {
    if (!isDrawing) return;
    setIsDrawing(false);

    if (!activeTarget || drawingPts.length < 2) {
      setDrawingPts([]);
      return;
    }

    const result = validateDrawnStroke(drawingPts, activeTarget, mode === 'freehand');
    if (result.valid) {
      const nextCount = completedCount + 1;
      setCompletedCount(nextCount);
      setDrawingPts([]);
      setPeeking(false);
      setFeedbackHint(null);
      playSfx('stroke', sfxEnabled);

      if (nextCount >= strokes.length && !finishedRef.current) {
        finishedRef.current = true;
        window.setTimeout(() => {
          onComplete?.(hadMistake);
        }, 320);
      }
    } else {
      setHadMistake(true);
      setErrorPath(drawingPts);
      setDrawingPts([]);
      playSfx('wrong', sfxEnabled);

      const msg =
        result.reason === 'wrong-direction'
          ? 'Arah goresan terbalik. Ikuti arah panah!'
          : result.reason === 'wrong-start'
          ? 'Mulai dari titik awal goresan.'
          : result.reason === 'too-short'
          ? 'Goresan terlalu pendek.'
          : 'Goresan melenceng, coba ikuti bentuknya.';
      setFeedbackHint(msg);
      onMistake?.(msg);

      window.setTimeout(() => {
        setErrorPath(null);
      }, 520);
    }
  };

  const polylineStr = (pts: Point2D[]) => pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  const handleReset = () => {
    setCompletedCount(0);
    setDrawingPts([]);
    setErrorPath(null);
    setFeedbackHint(null);
    setPeeking(false);
    finishedRef.current = false;
  };

  return (
    <div className="flex flex-col items-center gap-3 w-full">
      <div
        className="relative rounded-2xl border border-[var(--border-strong)] select-none overflow-hidden shadow-inner w-full aspect-square"
        style={{
          maxWidth: size,
          backgroundColor: 'var(--stroke-canvas-bg)',
        }}
      >
        <svg
          ref={svgRef}
          viewBox="0 0 109 109"
          className="w-full h-full touch-none cursor-crosshair"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          {/* Dashed center crosshairs */}
          <line x1="54.5" y1="2" x2="54.5" y2="107" stroke="rgba(148,163,184,0.22)" strokeWidth="0.9" strokeDasharray="2.2 2.2" />
          <line x1="2" y1="54.5" x2="107" y2="54.5" stroke="rgba(148,163,184,0.22)" strokeWidth="0.9" strokeDasharray="2.2 2.2" />

          {/* Guided template strokes (Stage 8) */}
          {mode === 'guided' &&
            strokes.map((st, idx) => (
              <path
                key={`g-${kana}-${idx}`}
                d={st.d}
                transform={st.transform}
                fill="none"
                stroke="var(--stroke-ghost)"
                strokeWidth={4.6 * st.strokeScale}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}

          {/* Freehand peek single stroke (Stage 9) */}
          {mode === 'freehand' && peeking && strokes[completedCount] && (
            <path
              d={strokes[completedCount].d}
              transform={strokes[completedCount].transform}
              fill="none"
              stroke="rgba(245, 158, 11, 0.55)"
              strokeWidth={4.6 * strokes[completedCount].strokeScale}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="3 3"
            />
          )}

          {/* Already completed strokes */}
          {strokes.slice(0, completedCount).map((st, idx) => (
            <path
              key={`done-${kana}-${idx}`}
              d={st.d}
              transform={st.transform}
              fill="none"
              stroke="var(--stroke-active)"
              strokeWidth={4.8 * st.strokeScale}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}

          {/* Red directional arrow on next stroke (Stage 8 or when peeking in Stage 9) */}
          {(mode === 'guided' || peeking) && arrow && completedCount < strokes.length && (
            <g transform={`translate(${arrow.x.toFixed(1)}, ${arrow.y.toFixed(1)}) rotate(${arrow.angleDeg.toFixed(1)})`}>
              <line x1="-1" y1="0" x2="9.5" y2="0" stroke="#ef4444" strokeWidth="2.4" strokeLinecap="round" />
              <polygon points="13,0 7.5,-3.6 7.5,3.6" fill="#ef4444" />
            </g>
          )}

          {/* Error flash stroke */}
          {errorPath && errorPath.length > 1 && (
            <polyline
              points={polylineStr(errorPath)}
              fill="none"
              stroke="#ef4444"
              strokeWidth="4.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.85"
            />
          )}

          {/* Live user drawing stroke */}
          {drawingPts.length > 1 && (
            <polyline
              points={polylineStr(drawingPts)}
              fill="none"
              stroke="#38bdf8"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
        </svg>
      </div>

      {/* Stroke progress segments matching kana.pro Stage 9 */}
      <div className="flex items-center gap-1.5 w-full max-w-[248px]">
        {strokes.map((_, idx) => (
          <div
            key={idx}
            className="h-1.5 flex-1 rounded-full transition-colors duration-200"
            style={{
              backgroundColor:
                idx < completedCount
                  ? 'var(--stroke-active)'
                  : idx === completedCount
                  ? 'var(--accent)'
                  : 'var(--border-strong)',
            }}
          />
        ))}
      </div>

      <div className="flex items-center justify-center gap-2 min-h-[30px]">
        {mode === 'freehand' && completedCount < strokes.length && (
          <button
            type="button"
            onClick={() => {
              setPeeking(true);
              setHadMistake(true);
              onMistake?.('Mengintip bantuan goresan');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            Intip goresan berikutnya
          </button>
        )}
        {completedCount > 0 && completedCount < strokes.length && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Ulangi
          </button>
        )}
      </div>

      {feedbackHint && (
        <p className="text-xs text-rose-700 dark:text-rose-400 font-medium text-center animate-pop-in">{feedbackHint}</p>
      )}
    </div>
  );
};
