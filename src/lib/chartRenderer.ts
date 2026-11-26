/**
 * chartRenderer.ts
 * High-performance vector SVG chart generator for all Microsoft Word chart types.
 * Generates lightweight, pixel-perfect, fully interactive SVG strings for 39 chart sub-types.
 */

import {
  ChartCategory,
  ChartDataPayload,
  ChartSeries,
  DEFAULT_CATEGORIES,
  DEFAULT_SERIES,
  STOCK_DATA,
  SCATTER_DATA,
  RADAR_DATA,
  COMBO_DATA,
  normalizeChartTypeId,
} from './chartTypes';

export const OFFICE_COLOR_PALETTES: Record<string, string[]> = {
  colorful: ['#4472C4', '#ED7D31', '#A5A5A5', '#FFC000', '#5B9BD5', '#70AD47'],
  blue: ['#185ABD', '#2B78E4', '#5599F5', '#80B5FA', '#ABCEFC', '#0F6CBD'],
  emerald: ['#107C41', '#1FA65A', '#38C172', '#6EE7B7', '#A7F3D0', '#047857'],
  sunset: ['#EA580C', '#F97316', '#FB923C', '#FBBF24', '#FCD34D', '#D97706'],
  purple: ['#7C3AED', '#8B5CF6', '#A78BFA', '#C4B5FD', '#DDD6FE', '#6D28D9'],
  slate: ['#334155', '#475569', '#64748B', '#94A3B8', '#CBD5E1', '#1E293B'],
};

// Shading utility for 3D facets
function adjustHexBrightness(hex: string, percent: number): string {
  let c = hex.replace('#', '');
  if (c.length === 3) c = c.split('').map((x) => x + x).join('');
  const num = parseInt(c, 16);
  if (isNaN(num)) return hex;
  let r = (num >> 16) + Math.round(255 * (percent / 100));
  let g = ((num >> 8) & 0x00ff) + Math.round(255 * (percent / 100));
  let b = (num & 0x0000ff) + Math.round(255 * (percent / 100));
  r = Math.min(255, Math.max(0, r));
  g = Math.min(255, Math.max(0, g));
  b = Math.min(255, Math.max(0, b));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

// Generate smooth cubic bezier path through points
function buildSmoothPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  if (points.length === 2) return `M ${points[0].x} ${points[0].y} L ${points[1].x} ${points[1].y}`;

  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i === 0 ? 0 : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2 < points.length ? i + 2 : i + 1];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

export function generateChartHtml(
  rawType: string = 'column',
  title: string = 'Sales Performance',
  showLegend: boolean = true,
  legendPos: string = 'right',
  showDataLabels: boolean = false,
  widthPt: number = 425.2,
  heightPt: number = 212.6,
  data?: ChartDataPayload
): string {
  const type = normalizeChartTypeId(rawType);
  const svgWidth = Math.max(280, Math.round(widthPt * 1.33));
  const svgHeight = Math.max(160, Math.round(heightPt * 1.33));

  // Determine categories & series
  let categories = data?.categories && data.categories.length > 0 ? data.categories : DEFAULT_CATEGORIES;
  let series: ChartSeries[] = data?.series && data.series.length > 0 ? data.series : DEFAULT_SERIES;

  // Provide sensible fallbacks if data is missing or empty
  if (type.startsWith('stock') && (!data?.series || data.series.length === 0)) {
    categories = STOCK_DATA.categories;
    series = STOCK_DATA.series;
  } else if (type.startsWith('scatter') && (!data?.series || data.series.length === 0)) {
    categories = SCATTER_DATA.categories;
    series = SCATTER_DATA.series;
  } else if (type.startsWith('radar') && (!data?.series || data.series.length === 0)) {
    categories = RADAR_DATA.categories;
    series = RADAR_DATA.series;
  } else if (type.startsWith('combo') && (!data?.series || data.series.length === 0)) {
    categories = COMBO_DATA.categories;
    series = COMBO_DATA.series;
  }

  // Ensure colors on series
  const palette = OFFICE_COLOR_PALETTES.colorful;
  series = series.map((s, idx) => ({
    ...s,
    color: s.color || palette[idx % palette.length],
  }));

  // Layout padding & boundaries
  let padTop = title ? 40 : 20;
  let padBottom = 34;
  let padLeft = 46;
  let padRight = 20;

  if (showLegend && legendPos !== 'none') {
    if (legendPos === 'right') padRight = 100;
    else if (legendPos === 'left') padLeft = 90;
    else if (legendPos === 'top') padTop += 24;
    else if (legendPos === 'bottom') padBottom += 24;
  }

  // Secondary axis needs right padding
  const hasSecondaryAxis = type === 'combo_column_secondary_line' || series.some((s) => s.secondaryAxis);
  if (hasSecondaryAxis && padRight < 50) {
    padRight = 50;
  }

  const plotW = Math.max(80, svgWidth - padLeft - padRight);
  const plotH = Math.max(60, svgHeight - padTop - padBottom);

  let chartContent = '';
  let gridLinesSvg = '';

  // Calculate scales
  let maxVal = 1;
  let maxSecondaryVal = 1;

  if (type === '100_stacked_column' || type === '3d_100_stacked_column' || type === '100_stacked_bar' || type === '3d_100_stacked_bar' || type === '100_stacked_line' || type === '100_stacked_line_markers' || type === '100_stacked_area') {
    maxVal = 100;
  } else if (type.includes('stacked')) {
    // Cumulative sum per category
    categories.forEach((_, cIdx) => {
      const sum = series.reduce((acc, s) => acc + (s.values[cIdx] || 0), 0);
      if (sum > maxVal) maxVal = sum;
    });
    maxVal = Math.ceil(maxVal * 1.15) || 10;
  } else {
    // Normal max
    const primarySeries = hasSecondaryAxis ? series.filter((s) => !s.secondaryAxis) : series;
    const secondarySeries = hasSecondaryAxis ? series.filter((s) => s.secondaryAxis) : [];

    primarySeries.forEach((s) => {
      s.values.forEach((v) => {
        if (v > maxVal) maxVal = v;
      });
    });
    maxVal = Math.ceil(maxVal * 1.2) || 10;

    if (secondarySeries.length > 0) {
      secondarySeries.forEach((s) => {
        s.values.forEach((v) => {
          if (v > maxSecondaryVal) maxSecondaryVal = v;
        });
      });
      maxSecondaryVal = Math.ceil(maxSecondaryVal * 1.2) || 100;
    }
  }

  // Generate standard horizontal background gridlines
  if (!type.startsWith('pie') && type !== 'doughnut' && !type.startsWith('radar')) {
    const ticks = [0, 0.25, 0.5, 0.75, 1];
    gridLinesSvg = ticks
      .map((t) => {
        const y = padTop + plotH - t * plotH;
        const valLabel = Math.round(t * maxVal);
        return `
          <line x1="${padLeft}" y1="${y}" x2="${padLeft + plotW}" y2="${y}" stroke="${t === 0 ? '#94A3B8' : '#E2E8F0'}" stroke-width="${t === 0 ? '1.2' : '1'}" stroke-dasharray="${t === 0 ? 'none' : '2 2'}" />
          <text x="${padLeft - 6}" y="${y + 3.5}" text-anchor="end" font-size="9.5" fill="#64748B" font-family="Segoe UI, sans-serif">${type.includes('100') ? `${valLabel}%` : valLabel}</text>
        `;
      })
      .join('');

    // Secondary Y-axis labels on right
    if (hasSecondaryAxis) {
      gridLinesSvg += ticks
        .map((t) => {
          const y = padTop + plotH - t * plotH;
          const valLabel = Math.round(t * maxSecondaryVal);
          return `<text x="${padLeft + plotW + 6}" y="${y + 3.5}" text-anchor="start" font-size="9.5" fill="#64748B" font-family="Segoe UI, sans-serif">${valLabel}%</text>`;
        })
        .join('');
    }
  }

  // ========================================================
  // 1. COLUMN CHARTS (7 variants)
  // ========================================================
  if (type.includes('column') && !type.startsWith('combo')) {
    const is3D = type.includes('3d');
    const groupW = plotW / categories.length;
    const depthX = is3D ? 8 : 0;
    const depthY = is3D ? 6 : 0;

    if (type === 'column' || type === 'clustered_column' || type === '3d_clustered_column' || type === '3d_column') {
      const barW = Math.max(6, (groupW * 0.72) / series.length);
      categories.forEach((cat, cIdx) => {
        const groupX = padLeft + cIdx * groupW + groupW * 0.14;
        series.forEach((s, sIdx) => {
          const val = s.values[cIdx] || 0;
          const barH = Math.max(1, (val / maxVal) * plotH);
          const x = groupX + sIdx * barW;
          const y = padTop + plotH - barH;
          const color = s.color || palette[sIdx % palette.length];

          if (is3D) {
            const topColor = adjustHexBrightness(color, 25);
            const sideColor = adjustHexBrightness(color, -25);
            chartContent += `
              <!-- 3D Column -->
              <polygon points="${x},${y} ${x + barW - 1.5},${y} ${x + barW - 1.5},${y + barH} ${x},${y + barH}" fill="${color}" />
              <polygon points="${x},${y} ${x + depthX},${y - depthY} ${x + barW - 1.5 + depthX},${y - depthY} ${x + barW - 1.5},${y}" fill="${topColor}" />
              <polygon points="${x + barW - 1.5},${y} ${x + barW - 1.5 + depthX},${y - depthY} ${x + barW - 1.5 + depthX},${y + barH - depthY} ${x + barW - 1.5},${y + barH}" fill="${sideColor}" />
            `;
          } else {
            chartContent += `<rect x="${x}" y="${y}" width="${barW - 1.5}" height="${barH}" rx="1" fill="${color}" />`;
          }

          if (showDataLabels && val > 0) {
            chartContent += `<text x="${x + (barW - 1.5) / 2}" y="${y - (is3D ? depthY + 3 : 3)}" text-anchor="middle" font-size="9" font-family="Segoe UI, sans-serif" fill="#475569">${val}</text>`;
          }
        });
        chartContent += `<text x="${padLeft + cIdx * groupW + groupW / 2}" y="${padTop + plotH + 16}" text-anchor="middle" font-size="10" font-family="Segoe UI, sans-serif" fill="#475569">${cat}</text>`;
      });
    } else if (type.includes('stacked')) {
      const is100 = type.includes('100');
      const barW = Math.max(12, groupW * 0.52);

      categories.forEach((cat, cIdx) => {
        const x = padLeft + cIdx * groupW + (groupW - barW) / 2;
        const total = is100 ? series.reduce((acc, s) => acc + (s.values[cIdx] || 0), 0) || 1 : maxVal;
        let runningY = padTop + plotH;

        series.forEach((s, sIdx) => {
          const val = s.values[cIdx] || 0;
          const ratio = is100 ? (val / total) * 100 : val;
          const barH = (ratio / (is100 ? 100 : maxVal)) * plotH;
          const y = runningY - barH;
          const color = s.color || palette[sIdx % palette.length];

          if (is3D) {
            const sideColor = adjustHexBrightness(color, -25);
            chartContent += `
              <polygon points="${x},${y} ${x + barW},${y} ${x + barW},${runningY} ${x},${runningY}" fill="${color}" stroke="#FFFFFF" stroke-width="0.5" />
              <polygon points="${x + barW},${y} ${x + barW + depthX},${y - depthY} ${x + barW + depthX},${runningY - depthY} ${x + barW},${runningY}" fill="${sideColor}" />
            `;
            // Top facet for top-most segment
            if (sIdx === series.length - 1) {
              const topColor = adjustHexBrightness(color, 25);
              chartContent += `<polygon points="${x},${y} ${x + depthX},${y - depthY} ${x + barW + depthX},${y - depthY} ${x + barW},${y}" fill="${topColor}" />`;
            }
          } else {
            chartContent += `<rect x="${x}" y="${y}" width="${barW}" height="${barH}" fill="${color}" stroke="#FFFFFF" stroke-width="0.8" />`;
          }

          if (showDataLabels && barH > 12) {
            chartContent += `<text x="${x + barW / 2}" y="${y + barH / 2 + 3.5}" text-anchor="middle" font-size="8.5" font-weight="600" fill="#FFFFFF">${is100 ? `${Math.round(ratio)}%` : val}</text>`;
          }
          runningY = y;
        });

        chartContent += `<text x="${padLeft + cIdx * groupW + groupW / 2}" y="${padTop + plotH + 16}" text-anchor="middle" font-size="10" font-family="Segoe UI, sans-serif" fill="#475569">${cat}</text>`;
      });
    }
  }

  // ========================================================
  // 2. LINE CHARTS (7 variants)
  // ========================================================
  else if (type.includes('line') && !type.startsWith('combo')) {
    const is3D = type.includes('3d');
    const isStacked = type.includes('stacked');
    const is100 = type.includes('100');
    const hasMarkers = type.includes('marker') || type === 'line_markers';
    const stepX = plotW / Math.max(1, categories.length - 1);

    // Compute Y positions per series
    const seriesPoints: { x: number; y: number; val: number }[][] = [];

    if (isStacked) {
      const runningTotals = new Array(categories.length).fill(0);
      series.forEach((s) => {
        const pts: { x: number; y: number; val: number }[] = [];
        categories.forEach((_, cIdx) => {
          const val = s.values[cIdx] || 0;
          runningTotals[cIdx] += val;
          const totalCategory = is100 ? series.reduce((acc, ser) => acc + (ser.values[cIdx] || 0), 0) || 1 : maxVal;
          const scaledVal = is100 ? (runningTotals[cIdx] / totalCategory) * 100 : runningTotals[cIdx];
          const x = padLeft + cIdx * stepX;
          const y = padTop + plotH - (scaledVal / (is100 ? 100 : maxVal)) * plotH;
          pts.push({ x, y, val });
        });
        seriesPoints.push(pts);
      });
    } else {
      series.forEach((s) => {
        const pts: { x: number; y: number; val: number }[] = [];
        categories.forEach((_, cIdx) => {
          const val = s.values[cIdx] || 0;
          const x = padLeft + cIdx * stepX;
          const y = padTop + plotH - (val / maxVal) * plotH;
          pts.push({ x, y, val });
        });
        seriesPoints.push(pts);
      });
    }

    // Render lines / 3D ribbons
    seriesPoints.forEach((pts, sIdx) => {
      const s = series[sIdx];
      const color = s.color || palette[sIdx % palette.length];
      const polyPts = pts.map((p) => `${p.x},${p.y}`).join(' ');

      if (is3D) {
        // 3D ribbon effect
        const ribbonDepth = 7;
        const topPts = pts.map((p) => `${p.x + ribbonDepth},${p.y - ribbonDepth}`).join(' ');
        const revBottomPts = [...pts].reverse().map((p) => `${p.x},${p.y}`).join(' ');
        chartContent += `
          <polygon points="${polyPts} ${pts[pts.length - 1].x + ribbonDepth},${pts[pts.length - 1].y - ribbonDepth} ${[...pts].reverse().map((p) => `${p.x + ribbonDepth},${p.y - ribbonDepth}`).join(' ')}" fill="${adjustHexBrightness(color, -20)}" opacity="0.65" />
          <polyline points="${polyPts}" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
        `;
      } else {
        chartContent += `<polyline points="${polyPts}" fill="none" stroke="${color}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />`;
      }

      if (hasMarkers) {
        pts.forEach((p) => {
          chartContent += `<circle cx="${p.x}" cy="${p.y}" r="3.6" fill="#FFFFFF" stroke="${color}" stroke-width="2.2" />`;
          if (showDataLabels) {
            chartContent += `<text x="${p.x}" y="${p.y - 7}" text-anchor="middle" font-size="9" font-family="Segoe UI, sans-serif" fill="#475569">${p.val}</text>`;
          }
        });
      }
    });

    categories.forEach((cat, cIdx) => {
      chartContent += `<text x="${padLeft + cIdx * stepX}" y="${padTop + plotH + 16}" text-anchor="middle" font-size="10" font-family="Segoe UI, sans-serif" fill="#475569">${cat}</text>`;
    });
  }

  // ========================================================
  // 3. PIE & DOUGHNUT CHARTS (3 variants)
  // ========================================================
  else if (type.startsWith('pie') || type === 'doughnut') {
    const is3D = type.includes('3d');
    const isDoughnut = type === 'doughnut';
    const cx = padLeft + plotW / 2;
    const cy = padTop + plotH / 2 + (is3D ? -8 : 0);
    const radius = Math.min(plotW, plotH) / 2.25;
    const innerRadius = isDoughnut ? radius * 0.54 : 0;
    const s = series[0] || DEFAULT_SERIES[0];
    const total = s.values.reduce((a, b) => a + b, 0) || 1;

    let startAngle = -Math.PI / 2;

    if (is3D) {
      // 3D base depth rim
      const depthY = 16;
      let angle = -Math.PI / 2;
      s.values.forEach((val, idx) => {
        const sliceAngle = (val / total) * 2 * Math.PI;
        const endAngle = angle + sliceAngle;
        const color = palette[idx % palette.length];
        const darkColor = adjustHexBrightness(color, -30);

        // Render cylinder side for lower half of pie
        if (Math.sin(angle) >= 0 || Math.sin(endAngle) >= 0) {
          const x1 = cx + radius * Math.cos(angle);
          const y1 = cy + (radius * 0.6) * Math.sin(angle);
          const x2 = cx + radius * Math.cos(endAngle);
          const y2 = cy + (radius * 0.6) * Math.sin(endAngle);
          chartContent += `<path d="M ${x1} ${y1} L ${x1} ${y1 + depthY} A ${radius} ${radius * 0.6} 0 0 1 ${x2} ${y2 + depthY} L ${x2} ${y2} Z" fill="${darkColor}" />`;
        }
        angle = endAngle;
      });
    }

    // Pie Slices
    s.values.forEach((val, idx) => {
      const sliceAngle = (val / total) * 2 * Math.PI;
      const endAngle = startAngle + sliceAngle;
      const largeArc = sliceAngle > Math.PI ? 1 : 0;
      const color = palette[idx % palette.length];
      const ySquash = is3D ? 0.6 : 1.0;

      const x1 = cx + radius * Math.cos(startAngle);
      const y1 = cy + radius * ySquash * Math.sin(startAngle);
      const x2 = cx + radius * Math.cos(endAngle);
      const y2 = cy + radius * ySquash * Math.sin(endAngle);

      if (isDoughnut) {
        const ix1 = cx + innerRadius * Math.cos(endAngle);
        const iy1 = cy + innerRadius * Math.sin(endAngle);
        const ix2 = cx + innerRadius * Math.cos(startAngle);
        const iy2 = cy + innerRadius * Math.sin(startAngle);
        chartContent += `<path d="M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} L ${ix1} ${iy1} A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${ix2} ${iy2} Z" fill="${color}" stroke="#FFFFFF" stroke-width="1.8" />`;
      } else {
        chartContent += `<path d="M ${cx} ${cy} L ${x1} ${y1} A ${radius} ${radius * ySquash} 0 ${largeArc} 1 ${x2} ${y2} Z" fill="${color}" stroke="#FFFFFF" stroke-width="1.5" />`;
      }

      // Slice label / percentage
      if (showDataLabels) {
        const midAngle = startAngle + sliceAngle / 2;
        const labelR = isDoughnut ? (radius + innerRadius) / 2 : radius * 0.65;
        const lx = cx + labelR * Math.cos(midAngle);
        const ly = cy + labelR * ySquash * Math.sin(midAngle);
        const pct = Math.round((val / total) * 100);
        chartContent += `<text x="${lx}" y="${ly + 3.5}" text-anchor="middle" font-size="9" font-weight="600" fill="#FFFFFF">${pct}%</text>`;
      }

      startAngle = endAngle;
    });
  }

  // ========================================================
  // 4. BAR CHARTS (6 variants)
  // ========================================================
  else if (type.includes('bar') && !type.startsWith('combo')) {
    const is3D = type.includes('3d');
    const isStacked = type.includes('stacked');
    const is100 = type.includes('100');
    const groupH = plotH / categories.length;
    const depthX = is3D ? 8 : 0;
    const depthY = is3D ? 5 : 0;

    if (!isStacked) {
      const barH = Math.max(6, (groupH * 0.72) / series.length);
      categories.forEach((cat, cIdx) => {
        const groupY = padTop + cIdx * groupH + groupH * 0.14;
        series.forEach((s, sIdx) => {
          const val = s.values[cIdx] || 0;
          const barW = Math.max(1, (val / maxVal) * plotW);
          const y = groupY + sIdx * barH;
          const color = s.color || palette[sIdx % palette.length];

          if (is3D) {
            const topColor = adjustHexBrightness(color, 25);
            const sideColor = adjustHexBrightness(color, -25);
            chartContent += `
              <polygon points="${padLeft},${y} ${padLeft + barW},${y} ${padLeft + barW},${y + barH - 1.5} ${padLeft},${y + barH - 1.5}" fill="${color}" />
              <polygon points="${padLeft},${y} ${padLeft + depthX},${y - depthY} ${padLeft + barW + depthX},${y - depthY} ${padLeft + barW},${y}" fill="${topColor}" />
              <polygon points="${padLeft + barW},${y} ${padLeft + barW + depthX},${y - depthY} ${padLeft + barW + depthX},${y + barH - 1.5 - depthY} ${padLeft + barW},${y + barH - 1.5}" fill="${sideColor}" />
            `;
          } else {
            chartContent += `<rect x="${padLeft}" y="${y}" width="${barW}" height="${barH - 1.5}" rx="1" fill="${color}" />`;
          }

          if (showDataLabels) {
            chartContent += `<text x="${padLeft + barW + (is3D ? depthX + 4 : 4)}" y="${y + barH / 2}" font-size="9" fill="#475569" font-family="Segoe UI, sans-serif">${val}</text>`;
          }
        });
        chartContent += `<text x="${padLeft - 6}" y="${groupY + groupH / 2 + 3.5}" text-anchor="end" font-size="10" font-family="Segoe UI, sans-serif" fill="#475569">${cat}</text>`;
      });
    } else {
      const barH = Math.max(12, groupH * 0.52);
      categories.forEach((cat, cIdx) => {
        const y = padTop + cIdx * groupH + (groupH - barH) / 2;
        const total = is100 ? series.reduce((acc, s) => acc + (s.values[cIdx] || 0), 0) || 1 : maxVal;
        let runningX = padLeft;

        series.forEach((s, sIdx) => {
          const val = s.values[cIdx] || 0;
          const ratio = is100 ? (val / total) * 100 : val;
          const barW = (ratio / (is100 ? 100 : maxVal)) * plotW;
          const color = s.color || palette[sIdx % palette.length];

          if (is3D) {
            const topColor = adjustHexBrightness(color, 25);
            chartContent += `
              <polygon points="${runningX},${y} ${runningX + barW},${y} ${runningX + barW},${y + barH} ${runningX},${y + barH}" fill="${color}" stroke="#FFFFFF" stroke-width="0.5" />
              <polygon points="${runningX},${y} ${runningX + depthX},${y - depthY} ${runningX + barW + depthX},${y - depthY} ${runningX + barW},${y}" fill="${topColor}" />
            `;
            if (sIdx === series.length - 1) {
              const sideColor = adjustHexBrightness(color, -25);
              chartContent += `<polygon points="${runningX + barW},${y} ${runningX + barW + depthX},${y - depthY} ${runningX + barW + depthX},${y + barH - depthY} ${runningX + barW},${y + barH}" fill="${sideColor}" />`;
            }
          } else {
            chartContent += `<rect x="${runningX}" y="${y}" width="${barW}" height="${barH}" fill="${color}" stroke="#FFFFFF" stroke-width="0.8" />`;
          }

          if (showDataLabels && barW > 16) {
            chartContent += `<text x="${runningX + barW / 2}" y="${y + barH / 2 + 3.5}" text-anchor="middle" font-size="8.5" font-weight="600" fill="#FFFFFF">${is100 ? `${Math.round(ratio)}%` : val}</text>`;
          }
          runningX += barW;
        });

        chartContent += `<text x="${padLeft - 6}" y="${y + barH / 2 + 3.5}" text-anchor="end" font-size="10" font-family="Segoe UI, sans-serif" fill="#475569">${cat}</text>`;
      });
    }
  }

  // ========================================================
  // 5. AREA CHARTS (3 variants)
  // ========================================================
  else if (type.includes('area') && !type.startsWith('combo')) {
    const isStacked = type.includes('stacked');
    const is100 = type.includes('100');
    const stepX = plotW / Math.max(1, categories.length - 1);

    if (isStacked) {
      const runningTotals = new Array(categories.length).fill(0);
      const stackedLayers: { x: number; y: number }[][] = [];

      series.forEach((s) => {
        const pts = categories.map((_, cIdx) => {
          runningTotals[cIdx] += s.values[cIdx] || 0;
          const totalCategory = is100 ? series.reduce((acc, ser) => acc + (ser.values[cIdx] || 0), 0) || 1 : maxVal;
          const scaledVal = is100 ? (runningTotals[cIdx] / totalCategory) * 100 : runningTotals[cIdx];
          const x = padLeft + cIdx * stepX;
          const y = padTop + plotH - (scaledVal / (is100 ? 100 : maxVal)) * plotH;
          return { x, y };
        });
        stackedLayers.push(pts);
      });

      // Render from top layer down to bottom
      for (let sIdx = stackedLayers.length - 1; sIdx >= 0; sIdx--) {
        const currentPts = stackedLayers[sIdx];
        const color = series[sIdx].color || palette[sIdx % palette.length];
        const baseline = sIdx === 0
          ? `${padLeft + plotW},${padTop + plotH} ${padLeft},${padTop + plotH}`
          : [...stackedLayers[sIdx - 1]].reverse().map((p) => `${p.x},${p.y}`).join(' ');

        const polygonStr = `${currentPts.map((p) => `${p.x},${p.y}`).join(' ')} ${baseline}`;
        chartContent += `<polygon points="${polygonStr}" fill="${color}" opacity="0.85" stroke="#FFFFFF" stroke-width="0.6" />`;
      }
    } else {
      series.forEach((s, sIdx) => {
        const color = s.color || palette[sIdx % palette.length];
        const pts = categories.map((_, cIdx) => {
          const val = s.values[cIdx] || 0;
          const x = padLeft + cIdx * stepX;
          const y = padTop + plotH - (val / maxVal) * plotH;
          return `${x},${y}`;
        }).join(' ');

        const areaPts = `${padLeft},${padTop + plotH} ${pts} ${padLeft + (categories.length - 1) * stepX},${padTop + plotH}`;
        chartContent += `
          <polygon points="${areaPts}" fill="${color}" opacity="0.4" />
          <polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2.5" />
        `;
      });
    }

    categories.forEach((cat, cIdx) => {
      chartContent += `<text x="${padLeft + cIdx * stepX}" y="${padTop + plotH + 16}" text-anchor="middle" font-size="10" font-family="Segoe UI, sans-serif" fill="#475569">${cat}</text>`;
    });
  }

  // ========================================================
  // 6. STOCK CHARTS (High-Low-Close / Candlestick)
  // ========================================================
  else if (type.startsWith('stock')) {
    const stepX = plotW / Math.max(1, categories.length);
    const highSeries = series.find((s) => s.name.toLowerCase().includes('high')) || series[0] || { values: [30, 32, 31, 33, 32] };
    const lowSeries = series.find((s) => s.name.toLowerCase().includes('low')) || series[1] || { values: [24, 25, 26, 27, 26] };
    const closeSeries = series.find((s) => s.name.toLowerCase().includes('close')) || series[2] || { values: [28, 27, 29, 31, 29] };

    categories.forEach((cat, cIdx) => {
      const cx = padLeft + cIdx * stepX + stepX / 2;
      const highVal = highSeries.values[cIdx] || 30;
      const lowVal = lowSeries.values[cIdx] || 20;
      const closeVal = closeSeries.values[cIdx] || 25;

      const yHigh = padTop + plotH - (highVal / maxVal) * plotH;
      const yLow = padTop + plotH - (lowVal / maxVal) * plotH;
      const yClose = padTop + plotH - (closeVal / maxVal) * plotH;

      // High-Low vertical spine line
      chartContent += `<line x1="${cx}" y1="${yHigh}" x2="${cx}" y2="${yLow}" stroke="#1E293B" stroke-width="1.8" />`;
      // Close price horizontal right tick mark
      chartContent += `<line x1="${cx}" y1="${yClose}" x2="${cx + 8}" y2="${yClose}" stroke="#2563EB" stroke-width="2.5" stroke-linecap="round" />`;

      if (showDataLabels) {
        chartContent += `<text x="${cx + 10}" y="${yClose + 3}" font-size="8.5" fill="#2563EB">${closeVal}</text>`;
      }

      chartContent += `<text x="${cx}" y="${padTop + plotH + 16}" text-anchor="middle" font-size="10" font-family="Segoe UI, sans-serif" fill="#475569">${cat}</text>`;
    });
  }

  // ========================================================
  // 7. XY SCATTER CHARTS (5 variants)
  // ========================================================
  else if (type.startsWith('scatter')) {
    const isSmooth = type.includes('smooth');
    const isStraight = type.includes('straight');
    const hasMarkers = type.includes('marker') || type === 'scatter_markers';

    // Compute max X & Y
    let maxX = 1;
    series.forEach((s) => {
      if (s.xValues) {
        s.xValues.forEach((x) => {
          if (x > maxX) maxX = x;
        });
      } else {
        maxX = Math.max(maxX, categories.length);
      }
    });

    series.forEach((s, sIdx) => {
      const color = s.color || palette[sIdx % palette.length];
      const pts: { x: number; y: number; val: number }[] = [];

      s.values.forEach((val, idx) => {
        const xVal = s.xValues ? s.xValues[idx] || (idx + 1) : idx + 1;
        const x = padLeft + (xVal / maxX) * plotW;
        const y = padTop + plotH - (val / maxVal) * plotH;
        pts.push({ x, y, val });
      });

      // Line connecting points
      if (isSmooth) {
        const pathD = buildSmoothPath(pts);
        chartContent += `<path d="${pathD}" fill="none" stroke="${color}" stroke-width="2.4" />`;
      } else if (isStraight) {
        const polyPts = pts.map((p) => `${p.x},${p.y}`).join(' ');
        chartContent += `<polyline points="${polyPts}" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round" />`;
      }

      // Markers
      if (hasMarkers) {
        pts.forEach((p) => {
          chartContent += `<circle cx="${p.x}" cy="${p.y}" r="3.8" fill="#FFFFFF" stroke="${color}" stroke-width="2" />`;
          if (showDataLabels) {
            chartContent += `<text x="${p.x}" y="${p.y - 7}" text-anchor="middle" font-size="8.5" fill="#475569">(${p.val})</text>`;
          }
        });
      }
    });

    // X-axis numerical scale ticks
    [0, 0.25, 0.5, 0.75, 1].forEach((t) => {
      const x = padLeft + t * plotW;
      const xLabel = Math.round(t * maxX);
      chartContent += `<text x="${x}" y="${padTop + plotH + 16}" text-anchor="middle" font-size="10" font-family="Segoe UI, sans-serif" fill="#64748B">${xLabel}</text>`;
    });
  }

  // ========================================================
  // 8. RADAR CHARTS (3 variants)
  // ========================================================
  else if (type.startsWith('radar')) {
    const isFilled = type.includes('filled');
    const hasMarkers = type.includes('marker');
    const cx = padLeft + plotW / 2;
    const cy = padTop + plotH / 2;
    const maxRadius = Math.min(plotW, plotH) / 2.3;
    const numAxes = categories.length;
    const angleStep = (2 * Math.PI) / numAxes;

    // Draw concentric radar webs
    [0.25, 0.5, 0.75, 1.0].forEach((level) => {
      const webPts = categories.map((_, i) => {
        const angle = -Math.PI / 2 + i * angleStep;
        const r = maxRadius * level;
        return `${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`;
      }).join(' ');
      gridLinesSvg += `<polygon points="${webPts}" fill="none" stroke="#E2E8F0" stroke-width="1" />`;
    });

    // Draw spoke radial axes & category labels
    categories.forEach((cat, i) => {
      const angle = -Math.PI / 2 + i * angleStep;
      const x = cx + maxRadius * Math.cos(angle);
      const y = cy + maxRadius * Math.sin(angle);
      const labelX = cx + (maxRadius + 15) * Math.cos(angle);
      const labelY = cy + (maxRadius + 15) * Math.sin(angle);

      gridLinesSvg += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#CBD5E1" stroke-width="1" />`;
      chartContent += `<text x="${labelX}" y="${labelY + 3.5}" text-anchor="middle" font-size="9.5" font-weight="500" font-family="Segoe UI, sans-serif" fill="#475569">${cat}</text>`;
    });

    // Draw radar series polygons
    series.forEach((s, sIdx) => {
      const color = s.color || palette[sIdx % palette.length];
      const pts: { x: number; y: number; val: number }[] = [];

      categories.forEach((_, cIdx) => {
        const val = s.values[cIdx] || 0;
        const ratio = Math.min(1, Math.max(0, val / maxVal));
        const r = maxRadius * ratio;
        const angle = -Math.PI / 2 + cIdx * angleStep;
        pts.push({
          x: cx + r * Math.cos(angle),
          y: cy + r * Math.sin(angle),
          val,
        });
      });

      const polyString = pts.map((p) => `${p.x},${p.y}`).join(' ');

      if (isFilled) {
        chartContent += `<polygon points="${polyString}" fill="${color}" fill-opacity="0.3" stroke="${color}" stroke-width="2" />`;
      } else {
        chartContent += `<polygon points="${polyString}" fill="none" stroke="${color}" stroke-width="2.2" />`;
      }

      if (hasMarkers) {
        pts.forEach((p) => {
          chartContent += `<circle cx="${p.x}" cy="${p.y}" r="3.5" fill="#FFFFFF" stroke="${color}" stroke-width="2" />`;
        });
      }
    });
  }

  // ========================================================
  // 9. COMBO CHARTS (4 variants)
  // ========================================================
  else if (type.startsWith('combo')) {
    const groupW = plotW / categories.length;
    const isSecondary = type === 'combo_column_secondary_line';
    const isAreaCombo = type === 'combo_area_column';

    // Separate column series vs line/area series
    const columnSeries = series.filter((s, idx) => (s.type ? s.type === 'column' : idx < (series.length > 2 ? 2 : 1)));
    const overlaySeries = series.filter((s, idx) => (s.type ? s.type !== 'column' : idx >= (series.length > 2 ? 2 : 1)));

    // Area overlay background if requested
    if (isAreaCombo && overlaySeries.length > 0) {
      const stepX = plotW / Math.max(1, categories.length - 1);
      overlaySeries.forEach((s) => {
        const color = s.color || '#94A3B8';
        const pts = categories.map((_, cIdx) => {
          const val = s.values[cIdx] || 0;
          const x = padLeft + cIdx * stepX;
          const y = padTop + plotH - (val / maxVal) * plotH;
          return `${x},${y}`;
        }).join(' ');

        const areaPts = `${padLeft},${padTop + plotH} ${pts} ${padLeft + (categories.length - 1) * stepX},${padTop + plotH}`;
        chartContent += `<polygon points="${areaPts}" fill="${color}" opacity="0.35" />`;
      });
    }

    // Render Clustered Columns
    const barW = Math.max(6, (groupW * 0.65) / Math.max(1, columnSeries.length));
    categories.forEach((cat, cIdx) => {
      const groupX = padLeft + cIdx * groupW + groupW * 0.17;
      columnSeries.forEach((s, sIdx) => {
        const val = s.values[cIdx] || 0;
        const barH = (val / maxVal) * plotH;
        const x = groupX + sIdx * barW;
        const y = padTop + plotH - barH;
        const color = s.color || palette[sIdx % palette.length];

        chartContent += `<rect x="${x}" y="${y}" width="${barW - 1.5}" height="${barH}" rx="1" fill="${color}" />`;

        if (showDataLabels) {
          chartContent += `<text x="${x + (barW - 1.5) / 2}" y="${y - 3}" text-anchor="middle" font-size="8.5" fill="#475569">${val}</text>`;
        }
      });
      chartContent += `<text x="${padLeft + cIdx * groupW + groupW / 2}" y="${padTop + plotH + 16}" text-anchor="middle" font-size="10" font-family="Segoe UI, sans-serif" fill="#475569">${cat}</text>`;
    });

    // Render Line overlay on top
    const stepX = plotW / Math.max(1, categories.length - 1);
    overlaySeries.forEach((s, sIdx) => {
      const color = s.color || palette[(columnSeries.length + sIdx) % palette.length];
      const targetScale = isSecondary && s.secondaryAxis ? maxSecondaryVal : maxVal;

      const pts = categories.map((_, cIdx) => {
        const val = s.values[cIdx] || 0;
        const x = padLeft + cIdx * stepX;
        const y = padTop + plotH - (val / targetScale) * plotH;
        return { x, y, val };
      });

      const polyPts = pts.map((p) => `${p.x},${p.y}`).join(' ');
      chartContent += `<polyline points="${polyPts}" fill="none" stroke="${color}" stroke-width="2.6" stroke-linecap="round" />`;

      pts.forEach((p) => {
        chartContent += `<circle cx="${p.x}" cy="${p.y}" r="3.5" fill="#FFFFFF" stroke="${color}" stroke-width="2" />`;
        if (showDataLabels) {
          chartContent += `<text x="${p.x}" y="${p.y - 7}" text-anchor="middle" font-size="8.5" fill="${color}">${p.val}${isSecondary ? '%' : ''}</text>`;
        }
      });
    });
  }

  // ========================================================
  // LEGEND SVG GENERATOR
  // ========================================================
  let legendSvg = '';
  if (showLegend && legendPos !== 'none') {
    if (legendPos === 'right') {
      const legX = svgWidth - padRight + 12;
      const legY = padTop + 10;
      legendSvg = series
        .map((s, idx) => {
          const color = s.color || palette[idx % palette.length];
          const y = legY + idx * 20;
          return `
            <g transform="translate(${legX}, ${y})">
              <rect x="0" y="0" width="10" height="10" rx="1.5" fill="${color}" />
              <text x="16" y="8.5" font-size="10" font-family="Segoe UI, sans-serif" fill="#475569">${s.name}</text>
            </g>
          `;
        })
        .join('');
    } else if (legendPos === 'left') {
      const legX = 10;
      const legY = padTop + 10;
      legendSvg = series
        .map((s, idx) => {
          const color = s.color || palette[idx % palette.length];
          const y = legY + idx * 20;
          return `
            <g transform="translate(${legX}, ${y})">
              <rect x="0" y="0" width="10" height="10" rx="1.5" fill="${color}" />
              <text x="16" y="8.5" font-size="10" font-family="Segoe UI, sans-serif" fill="#475569">${s.name}</text>
            </g>
          `;
        })
        .join('');
    } else if (legendPos === 'top' || legendPos === 'bottom') {
      const y = legendPos === 'top' ? (title ? 34 : 14) : svgHeight - 14;
      const totalWidth = series.length * 80;
      const startX = Math.max(padLeft, (svgWidth - totalWidth) / 2);
      legendSvg = series
        .map((s, idx) => {
          const color = s.color || palette[idx % palette.length];
          const x = startX + idx * 80;
          return `
            <g transform="translate(${x}, ${y})">
              <rect x="0" y="-4" width="9" height="9" rx="1.5" fill="${color}" />
              <text x="14" y="3.5" font-size="9.5" font-family="Segoe UI, sans-serif" fill="#475569">${s.name}</text>
            </g>
          `;
        })
        .join('');
    }
  }

  // Final HTML wrapper with docx-chart-container and standard data attributes
  return `
<div class="docx-chart-container my-4 p-3 bg-white border border-slate-200 rounded-lg shadow-xs select-none inline-block" data-chart="true" data-type="${type}" contenteditable="false" style="width: ${widthPt}pt; height: ${heightPt}pt;">
  <svg width="100%" height="100%" viewBox="0 0 ${svgWidth} ${svgHeight}" preserveAspectRatio="xMidYMid meet" class="w-full h-full">
    ${title ? `<text x="${svgWidth / 2}" y="20" text-anchor="middle" font-size="13" font-weight="600" font-family="Segoe UI, sans-serif" fill="#1E293B">${title}</text>` : ''}
    ${gridLinesSvg}
    ${chartContent}
    ${legendSvg}
  </svg>
</div>`;
}
