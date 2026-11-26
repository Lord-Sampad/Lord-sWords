/**
 * inkRecognition.ts
 * Geometric utilities for Partial/Segment Eraser, Lasso Polygon Selection,
 * Ink-to-Shape recognition, and Ink-to-Text recognition.
 */

import { DrawnStroke, DrawnStrokePoint } from '../types/document';

function dist(a: { x: number; y: number }, b: { x: number; y: number }): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

/** Minimum distance from point P to line segment AB */
function pointToSegmentDist(
  p: { x: number; y: number },
  a: { x: number; y: number },
  b: { x: number; y: number }
): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return dist(p, a);
  let t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

/**
 * Checks whether any part of a stroke comes within `radius` of a capsule swept from prevPos -> pos.
 */
export function doesStrokeIntersectEraser(
  stroke: DrawnStroke,
  pos: { x: number; y: number },
  radius: number,
  prevPos?: { x: number; y: number }
): boolean {
  const pts = stroke.points;
  if (pts.length === 0) return false;
  const effectiveRadius = radius + (stroke.width || 2) * 0.35;
  const pStart = prevPos || pos;

  for (let i = 0; i < pts.length; i++) {
    if (pointToSegmentDist(pts[i], pStart, pos) <= effectiveRadius) return true;
    if (i > 0) {
      if (pointToSegmentDist(pos, pts[i - 1], pts[i]) <= effectiveRadius) return true;
    }
  }
  return false;
}

/**
 * Partial / Point Eraser:
 * Splits a stroke cleanly by erasing only points along the eraser path (pStart -> pos)
 * within `radius`. Resamples long segments first so fast strokes or ruler lines
 * get cleanly perforated rather than disappearing completely.
 */
export function eraseStrokeSegment(
  stroke: DrawnStroke,
  pos: { x: number; y: number },
  radius: number,
  prevPos?: { x: number; y: number }
): DrawnStroke[] {
  const pts = stroke.points;
  if (pts.length < 2) return [];

  const pStart = prevPos || pos;
  const effectiveRadius = radius + (stroke.width || 2) * 0.25;

  // Quick reject if stroke doesn't touch the eraser at all
  let touches = false;
  for (let i = 0; i < pts.length; i++) {
    if (pointToSegmentDist(pts[i], pStart, pos) <= effectiveRadius) {
      touches = true;
      break;
    }
    if (i > 0 && pointToSegmentDist(pos, pts[i - 1], pts[i]) <= effectiveRadius) {
      touches = true;
      break;
    }
  }
  if (!touches) return [stroke];

  // Subdivide any long segments near the eraser into <= 4px steps so cuts are smooth
  const stepMax = Math.max(3, Math.min(5, radius * 0.35));
  const dense: DrawnStrokePoint[] = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const d = dist(a, b);
    if (d > stepMax) {
      const steps = Math.ceil(d / stepMax);
      for (let s = 1; s < steps; s++) {
        const t = s / steps;
        dense.push({
          x: a.x + (b.x - a.x) * t,
          y: a.y + (b.y - a.y) * t,
          pressure: a.pressure,
        });
      }
    }
    dense.push(b);
  }

  // Filter out erased points and group surviving contiguous runs into separate sub-strokes
  const chunks: DrawnStrokePoint[][] = [];
  let current: DrawnStrokePoint[] = [];

  for (const pt of dense) {
    const erased = pointToSegmentDist(pt, pStart, pos) <= effectiveRadius;
    if (erased) {
      if (current.length >= 2) {
        chunks.push(current);
      }
      current = [];
    } else {
      current.push(pt);
    }
  }
  if (current.length >= 2) {
    chunks.push(current);
  }

  if (chunks.length === 0) return [];
  if (chunks.length === 1 && chunks[0].length === dense.length) return [stroke];

  return chunks.map((chunkPts, idx) => ({
    ...stroke,
    id: idx === 0 && chunks.length === 1
      ? stroke.id
      : `${stroke.id}-seg-${Date.now().toString(36)}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
    points: chunkPts,
  }));
}

/**
 * Ray-casting point-in-polygon check for Lasso Select.
 */
export function isPointInPolygon(
  pt: { x: number; y: number },
  polygon: { x: number; y: number }[]
): boolean {
  if (polygon.length < 3) return false;
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].x;
    const yi = polygon[i].y;
    const xj = polygon[j].x;
    const yj = polygon[j].y;

    const intersect =
      yi > pt.y !== yj > pt.y &&
      pt.x < ((xj - xi) * (pt.y - yi)) / (yj - yi || 1e-6) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function getStrokesBounds(strokes: DrawnStroke[]): {
  x: number;
  y: number;
  width: number;
  height: number;
} | null {
  if (!strokes || strokes.length === 0) return null;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let count = 0;

  for (const s of strokes) {
    for (const p of s.points) {
      if (p.x < minX) minX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.x > maxX) maxX = p.x;
      if (p.y > maxY) maxY = p.y;
      count++;
    }
  }
  if (count === 0) return null;
  return {
    x: minX,
    y: minY,
    width: Math.max(16, maxX - minX),
    height: Math.max(16, maxY - minY),
  };
}

/**
 * Geometric Ink-to-Shape recognizer supporting OpenXML shapes & connectors
 * with exact bounding coordinates.
 */
export function recognizeGeometricShape(pts: DrawnStrokePoint[]): {
  shapeId: string;
  bounds: { x: number; y: number; width: number; height: number };
} | null {
  if (pts.length < 4) return null;

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let totalPathLen = 0;

  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
    if (i > 0) totalPathLen += dist(pts[i - 1], p);
  }

  const w = maxX - minX;
  const h = maxY - minY;
  if (Math.max(w, h) < 20) return null;

  const bounds = {
    x: Math.round(minX),
    y: Math.round(minY),
    width: Math.max(40, Math.round(w)),
    height: Math.max(24, Math.round(h)),
  };

  const start = pts[0];
  const end = pts[pts.length - 1];
  const closureDist = dist(start, end);
  const directLen = dist(start, end);
  const isClosed = closureDist < Math.max(36, (w + h) * 0.45) && w >= 18 && h >= 18;

  if (isClosed) {
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    const rx = Math.max(1, w / 2);
    const ry = Math.max(1, h / 2);

    // Normalized elliptical distance variance
    let ellipseErr = 0;
    let diamondErr = 0;
    let rectErr = 0;
    for (const p of pts) {
      const nx = Math.abs(p.x - cx) / rx;
      const ny = Math.abs(p.y - cy) / ry;
      ellipseErr += Math.abs(nx * nx + ny * ny - 1);
      diamondErr += Math.abs(nx + ny - 1);
      rectErr += Math.min(Math.abs(1 - nx), Math.abs(1 - ny));
    }
    ellipseErr /= pts.length;
    diamondErr /= pts.length;
    rectErr /= pts.length;

    // Triangle check: points near top-center / wide base (or bottom vertex)
    let upperCount = 0;
    let lowerWidth = 0;
    let upperWidth = 0;
    let uMinX = Infinity, uMaxX = -Infinity, lMinX = Infinity, lMaxX = -Infinity;
    for (const p of pts) {
      if (p.y < cy) {
        upperCount++;
        if (p.x < uMinX) uMinX = p.x;
        if (p.x > uMaxX) uMaxX = p.x;
      } else {
        if (p.x < lMinX) lMinX = p.x;
        if (p.x > lMaxX) lMaxX = p.x;
      }
    }
    upperWidth = upperCount > 0 ? Math.max(0, uMaxX - uMinX) : w;
    lowerWidth = lMaxX > lMinX ? lMaxX - lMinX : w;
    const looksLikeTriangle = upperWidth < lowerWidth * 0.55 && upperWidth < w * 0.6;

    if (looksLikeTriangle && diamondErr > 0.14) {
      return { shapeId: 'triangle', bounds };
    }
    if (diamondErr < ellipseErr * 0.85 && diamondErr < rectErr * 1.15 && diamondErr < 0.22) {
      return { shapeId: 'diamond', bounds };
    }
    if (ellipseErr < rectErr * 1.35 && ellipseErr < 0.32) {
      return { shapeId: 'ellipse', bounds };
    }
    return { shapeId: 'rect', bounds };
  }

  // Open stroke: Straight Line vs Directional Arrow
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const straightness = directLen / Math.max(1, totalPathLen);

  if (directLen >= 30 && straightness > 0.82) {
    return { shapeId: 'line_straight', bounds };
  }
  if (directLen >= 30) {
    if (Math.abs(dx) >= Math.abs(dy)) {
      return { shapeId: dx >= 0 ? 'arrow_right' : 'arrow_left', bounds };
    } else {
      return { shapeId: dy >= 0 ? 'arrow_down' : 'arrow_up', bounds };
    }
  }
  return null;
}

/**
 * Heuristic multi-stroke Ink-to-Text recognizer:
 * Groups handwritten strokes into lines & glyph clusters and recognizes
 * common characters/marks cleanly, returning an editable result string.
 */
export function recognizeInkToText(strokes: DrawnStroke[]): string {
  if (!strokes || strokes.length === 0) return '';

  // Compute bounding box per stroke
  const boxed = strokes
    .map((s) => {
      const b = getStrokesBounds([s]);
      return b ? { stroke: s, ...b, cx: b.x + b.width / 2, cy: b.y + b.height / 2 } : null;
    })
    .filter((v): v is NonNullable<typeof v> => Boolean(v));

  if (boxed.length === 0) return '';

  // Group into horizontal lines by Y overlap / proximity
  boxed.sort((a, b) => a.cy - b.cy);
  const avgH = boxed.reduce((acc, b) => acc + b.height, 0) / boxed.length;
  const lines: typeof boxed[] = [];
  for (const item of boxed) {
    const lastLine = lines[lines.length - 1];
    if (!lastLine) {
      lines.push([item]);
    } else {
      const lineMidY = lastLine.reduce((acc, b) => acc + b.cy, 0) / lastLine.length;
      if (Math.abs(item.cy - lineMidY) <= Math.max(28, avgH * 0.85)) {
        lastLine.push(item);
      } else {
        lines.push([item]);
      }
    }
  }

  const classifySingleStroke = (s: DrawnStroke, w: number, h: number): string => {
    const pts = s.points;
    if (pts.length < 2) return '';
    const start = pts[0];
    const end = pts[pts.length - 1];
    const closed = dist(start, end) < Math.max(18, (w + h) * 0.25);

    if (w > h * 2.5 && h < 20) return '-';
    if (h > w * 2.5 && w < 22) return 'I';

    if (closed) {
      const aspect = w / Math.max(1, h);
      return aspect > 0.55 && aspect < 1.5 ? 'O' : '0';
    }

    // Check checkmark (down-right then up-right)
    let lowestIdx = 0;
    for (let i = 1; i < pts.length; i++) {
      if (pts[i].y > pts[lowestIdx].y) lowestIdx = i;
    }
    if (lowestIdx > 0 && lowestIdx < pts.length - 1 && pts[lowestIdx].y - end.y > h * 0.45 && end.x > start.x) {
      return '✓';
    }

    // Rough U / C / S / L / V checks
    if (start.y < end.y && end.x > start.x && pts[lowestIdx].y >= end.y - 4 && h > 16) {
      return 'L';
    }
    return '';
  };

  const lineOutputs = lines.map((line) => {
    line.sort((a, b) => a.x - b.x);
    // Group overlapping X-strokes into single glyph clusters
    const clusters: (typeof boxed)[] = [];
    for (const st of line) {
      const prev = clusters[clusters.length - 1];
      if (!prev) {
        clusters.push([st]);
      } else {
        const prevMaxX = Math.max(...prev.map((p) => p.x + p.width));
        if (st.x <= prevMaxX + 6) {
          prev.push(st);
        } else {
          clusters.push([st]);
        }
      }
    }

    const tokens = clusters.map((cluster) => {
      if (cluster.length === 1) {
        const c = cluster[0];
        return classifySingleStroke(c.stroke, c.width, c.height);
      }
      if (cluster.length === 2) {
        // Two crossing strokes (+ / X / T)
        const a = cluster[0];
        const b = cluster[1];
        const aHoriz = a.width > a.height * 1.8;
        const bHoriz = b.width > b.height * 1.8;
        if (aHoriz !== bHoriz) {
          const horiz = aHoriz ? a : b;
          const vert = aHoriz ? b : a;
          return horiz.cy < vert.y + vert.height * 0.35 ? 'T' : '+';
        }
        return 'X';
      }
      if (cluster.length === 3) {
        return 'A';
      }
      return '';
    });

    const joined = tokens.filter(Boolean).join('');
    return joined;
  });

  const result = lineOutputs.filter(Boolean).join(' ').trim();
  return result || `Handwritten Note (${strokes.length} stroke${strokes.length === 1 ? '' : 's'})`;
}
