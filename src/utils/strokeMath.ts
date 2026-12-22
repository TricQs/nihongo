import { KANA_STROKES } from '../data/kanaStrokes';
import { KANJI_STROKES } from '../data/kanjiStrokes';

export interface RenderStroke {
  d: string;
  transform?: string;
  /** Scales applied to stroke width so small digraph glyphs look balanced */
  strokeScale: number;
}

export interface Point2D {
  x: number;
  y: number;
}

/**
 * Resolves single kana or 2-character digraphs (e.g. きゃ, ファ) into
 * ordered SVG stroke descriptors inside a unified 109x109 viewBox.
 */
export function getKanaRenderStrokes(kana: string): RenderStroke[] {
  const direct = KANA_STROKES[kana] ?? KANJI_STROKES[kana];
  if (direct && direct.length > 0) {
    return direct.map((d) => ({ d, strokeScale: 1 }));
  }

  // Handle 2-character combinations (e.g., きゃ, しゃ, ファ, ティ)
  const chars = Array.from(kana);
  if (chars.length === 2) {
    const first = KANA_STROKES[chars[0]] ?? [];
    const second = KANA_STROKES[chars[1]] ?? [];

    const firstStrokes: RenderStroke[] = first.map((d) => ({
      d,
      transform: 'translate(-2, 12) scale(0.66)',
      strokeScale: 1 / 0.66,
    }));

    const secondStrokes: RenderStroke[] = second.map((d) => ({
      d,
      transform: 'translate(54, 42) scale(0.48)',
      strokeScale: 1 / 0.48,
    }));

    return [...firstStrokes, ...secondStrokes];
  }

  return [];
}

/**
 * Sample N evenly spaced points along an SVG path in the 109x109 coordinate space,
 * applying an optional SVG transform (translate/scale) used for digraphs.
 */
export function sampleRenderStroke(stroke: RenderStroke, sampleCount = 24): Point2D[] {
  if (typeof document === 'undefined') return [];

  const ns = 'http://www.w3.org/2000/svg';
  const pathEl = document.createElementNS(ns, 'path');
  pathEl.setAttribute('d', stroke.d);

  let tx = 0;
  let ty = 0;
  let scale = 1;
  if (stroke.transform) {
    const tMatch = /translate\(\s*([-\d.]+)\s*,\s*([-\d.]+)\s*\)/.exec(stroke.transform);
    const sMatch = /scale\(\s*([-\d.]+)\s*\)/.exec(stroke.transform);
    if (tMatch) {
      tx = parseFloat(tMatch[1]);
      ty = parseFloat(tMatch[2]);
    }
    if (sMatch) {
      scale = parseFloat(sMatch[1]);
    }
  }

  const totalLen = pathEl.getTotalLength();
  if (!Number.isFinite(totalLen) || totalLen <= 0.01) return [];

  const pts: Point2D[] = [];
  for (let i = 0; i < sampleCount; i++) {
    const pt = pathEl.getPointAtLength((totalLen * i) / (sampleCount - 1));
    pts.push({
      x: pt.x * scale + tx,
      y: pt.y * scale + ty,
    });
  }
  return pts;
}

function dist(a: Point2D, b: Point2D): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function polylineLength(pts: Point2D[]): number {
  let len = 0;
  for (let i = 1; i < pts.length; i++) {
    len += dist(pts[i - 1], pts[i]);
  }
  return len;
}

function resamplePolyline(pts: Point2D[], count: number): Point2D[] {
  if (pts.length === 0) return [];
  if (pts.length === 1) return Array.from({ length: count }, () => pts[0]);

  const totalLen = polylineLength(pts);
  if (totalLen < 0.001) return Array.from({ length: count }, () => pts[0]);

  const out: Point2D[] = [pts[0]];
  const step = totalLen / (count - 1);
  let accum = 0;
  let segStart = pts[0];
  let idx = 1;

  while (out.length < count && idx < pts.length) {
    const d = dist(segStart, pts[idx]);
    if (accum + d >= step) {
      const t = (step - accum) / Math.max(d, 0.0001);
      const nx = segStart.x + t * (pts[idx].x - segStart.x);
      const ny = segStart.y + t * (pts[idx].y - segStart.y);
      const newPt = { x: nx, y: ny };
      out.push(newPt);
      segStart = newPt;
      accum = 0;
    } else {
      accum += d;
      segStart = pts[idx];
      idx++;
    }
  }

  while (out.length < count) {
    out.push(pts[pts.length - 1]);
  }

  return out;
}

export interface StrokeValidationResult {
  valid: boolean;
  reason?: 'too-short' | 'wrong-start' | 'wrong-direction' | 'off-path';
}

/**
 * Validates a user's hand-drawn stroke (in 109x109 viewBox coordinates) against
 * the expected KanjiVG stroke points. Tuned to feel natural with both mouse and touch
 * while still catching wrong stroke order or reversed direction!
 */
export function validateDrawnStroke(
  userRaw: Point2D[],
  targetSampled: Point2D[],
  lenient = false
): StrokeValidationResult {
  if (userRaw.length < 2 || targetSampled.length < 2) {
    return { valid: false, reason: 'too-short' };
  }

  const targetLen = polylineLength(targetSampled);
  const userLen = polylineLength(userRaw);

  // Short strokes (like dakuten dots) need a lower minimum threshold
  const minRequiredLen = Math.min(8, targetLen * 0.35);
  if (userLen < minRequiredLen) {
    return { valid: false, reason: 'too-short' };
  }

  const samples = 20;
  const userResampled = resamplePolyline(userRaw, samples);
  const targetResampled = resamplePolyline(targetSampled, samples);

  const startTolerance = lenient ? 36 : 28;
  const endTolerance = lenient ? 38 : 30;
  const avgTolerance = lenient ? 27 : 21;

  const startDist = dist(userResampled[0], targetResampled[0]);
  const endDist = dist(userResampled[samples - 1], targetResampled[samples - 1]);

  // Check if drawn backwards (closer to reversed target than forward target)
  const reversedStartDist = dist(userResampled[0], targetResampled[samples - 1]);
  const reversedEndDist = dist(userResampled[samples - 1], targetResampled[0]);

  if (targetLen > 16 && reversedStartDist + reversedEndDist + 14 < startDist + endDist) {
    return { valid: false, reason: 'wrong-direction' };
  }

  if (startDist > startTolerance) {
    return { valid: false, reason: 'wrong-start' };
  }

  // Average point-by-point error
  let sumDist = 0;
  for (let i = 0; i < samples; i++) {
    sumDist += dist(userResampled[i], targetResampled[i]);
  }
  const avgErr = sumDist / samples;

  // Direction vector check for non-loop strokes
  const tVecX = targetResampled[samples - 1].x - targetResampled[0].x;
  const tVecY = targetResampled[samples - 1].y - targetResampled[0].y;
  const tSpan = Math.hypot(tVecX, tVecY);

  const uVecX = userResampled[samples - 1].x - userResampled[0].x;
  const uVecY = userResampled[samples - 1].y - userResampled[0].y;
  const uSpan = Math.hypot(uVecX, uVecY);

  if (tSpan > 16 && uSpan > 8) {
    const cosSim = (tVecX * uVecX + tVecY * uVecY) / (tSpan * uSpan);
    if (cosSim < 0.25) {
      return { valid: false, reason: 'wrong-direction' };
    }
  }

  if (endDist > endTolerance || avgErr > avgTolerance) {
    return { valid: false, reason: 'off-path' };
  }

  // Reject wildly overdrawn scribbles
  if (userLen > Math.max(targetLen * 2.1, targetLen + 45)) {
    return { valid: false, reason: 'off-path' };
  }

  return { valid: true };
}

/** Compute start point + initial angle (degrees) for drawing the red directional guide arrow */
export function getStrokeStartArrow(pts: Point2D[]): { x: number; y: number; angleDeg: number } | null {
  if (pts.length < 2) return null;
  const p0 = pts[0];
  // Find first point at least 6 units away for stable direction angle
  let pNext = pts[Math.min(3, pts.length - 1)];
  for (let i = 1; i < pts.length; i++) {
    if (dist(p0, pts[i]) >= 6) {
      pNext = pts[i];
      break;
    }
  }
  const angleDeg = (Math.atan2(pNext.y - p0.y, pNext.x - p0.x) * 180) / Math.PI;
  return { x: p0.x, y: p0.y, angleDeg };
}
