import { SmartArtLayoutType, SmartArtItem } from '../types/document';

export const DEFAULT_SMARTART_ITEMS: SmartArtItem[] = [
  { id: 'sa-item-1', text: 'Plan', level: 0 },
  { id: 'sa-item-2', text: 'Build', level: 0 },
  { id: 'sa-item-3', text: 'Test', level: 0 },
  { id: 'sa-item-4', text: 'Ship', level: 1 },
];

export interface SmartArtHierarchyGroup {
  parent: SmartArtItem;
  children: SmartArtItem[];
}

/**
 * Groups SmartArt items hierarchically:
 * Each level-0 item is a primary/parent shape, and subsequent level > 0 items
 * are nested hierarchical sub-items (rendered as bullet points under the parent).
 */
export function groupSmartArtHierarchy(items: SmartArtItem[]): SmartArtHierarchyGroup[] {
  if (!items || items.length === 0) return [];

  const groups: SmartArtHierarchyGroup[] = [];
  for (const item of items) {
    if (item.level === 0 || groups.length === 0) {
      groups.push({
        parent: item,
        children: [],
      });
    } else {
      groups[groups.length - 1].children.push(item);
    }
  }
  return groups;
}

/**
 * Calculates optimal text size in pixels to prevent text overflowing shape boundaries.
 * Decreases font size dynamically as text length increases or box dimensions decrease.
 */
export function computeAutoFontSize(
  text: string,
  boxWidth: number,
  boxHeight: number,
  baseSize = 13,
  minSize = 7.5
): string {
  const len = text ? text.trim().length : 0;
  if (!len) return `${baseSize}px`;

  // Estimate lines needed
  const avgCharWidth = baseSize * 0.52;
  const charsPerLine = Math.max(3, Math.floor((boxWidth * 0.85) / avgCharWidth));
  const estimatedLines = Math.ceil(len / charsPerLine);

  let size = baseSize;
  while (size > minSize) {
    const currentW = size * 0.52;
    const currentLineH = size * 1.25;
    const currentCharsPerLine = Math.max(3, Math.floor((boxWidth * 0.88) / currentW));
    const lines = Math.ceil(len / currentCharsPerLine);
    const totalHeight = lines * currentLineH;

    if (totalHeight <= boxHeight * 0.82) {
      return `${Math.round(size * 10) / 10}px`;
    }
    size -= 0.5;
  }
  return `${minSize}px`;
}

/**
 * Normalizes layout string to one of the 8 canonical layout keys:
 * basic_list, basic_process, basic_cycle, hierarchy, basic_pyramid, basic_radial, basic_matrix, basic_venn
 */
export function normalizeSmartArtLayout(layout: string): SmartArtLayoutType {
  switch (layout) {
    case 'process_list':
    case 'basic_list':
    case 'grid':
      return 'basic_list';
    case 'process_dots':
    case 'basic_process':
      return 'basic_process';
    case 'cycle':
    case 'basic_cycle':
      return 'basic_cycle';
    case 'hierarchy':
      return 'hierarchy';
    case 'pyramid':
    case 'basic_pyramid':
      return 'basic_pyramid';
    case 'basic_radial':
      return 'basic_radial';
    case 'matrix':
    case 'basic_matrix':
      return 'basic_matrix';
    case 'venn':
    case 'basic_venn':
      return 'basic_venn';
    default:
      return 'basic_list';
  }
}

export function generateSmartArtHtml(
  layout: SmartArtLayoutType = 'basic_list',
  colorTheme = 'colorful',
  rawItems: SmartArtItem[] = DEFAULT_SMARTART_ITEMS,
  width = 540,
  height = 240
): string {
  const themes: Record<string, string[]> = {
    colorful: ['#4472C4', '#ED7D31', '#A5A5A5', '#FFC000', '#5B9BD5', '#70AD47'],
    accent_blue: ['#185ABD', '#2B78E4', '#5599F5', '#80B5FA', '#ABCEFC', '#0F6CBD'],
    emerald: ['#107C41', '#1FA65A', '#38C172', '#6EE7B7', '#A7F3D0', '#047857'],
    sunset: ['#EA580C', '#F97316', '#FB923C', '#FBBF24', '#FCD34D', '#D97706'],
    purple: ['#7C3AED', '#8B5CF6', '#A78BFA', '#C4B5FD', '#DDD6FE', '#6D28D9'],
    slate: ['#334155', '#475569', '#64748B', '#94A3B8', '#CBD5E1', '#1E293B'],
    teal: ['#0D9488', '#14B8A6', '#2DD4BF', '#5EEAD4', '#99F6E4', '#0F766E'],
    rose: ['#E11D48', '#F43F5E', '#FB7185', '#FDA4AF', '#FECDD3', '#BE123C'],
  };

  const palette = themes[colorTheme] || themes.colorful;
  const canonicalLayout = normalizeSmartArtLayout(layout);

  // Ensure there is at least 1 item
  const items = rawItems && rawItems.length > 0 ? rawItems : DEFAULT_SMARTART_ITEMS;
  const encodedItems = encodeURIComponent(JSON.stringify(items));

  let innerHtml = '';

  // 1. BASIC LIST
  if (canonicalLayout === 'basic_list') {
    const groups = groupSmartArtHierarchy(items);
    const cardWidth = Math.max(120, Math.floor((width - 40) / Math.min(3, Math.max(2, groups.length))));
    const cardHeight = Math.max(65, Math.floor((height - 30) / (groups.length > 3 ? 2 : 1)));

    innerHtml = `
      <div class="flex flex-wrap items-stretch justify-center gap-1.5 w-full h-full p-0.5">
        ${groups
          .map((group, idx) => {
            const color = palette[idx % palette.length];
            const fs = computeAutoFontSize(group.parent.text, cardWidth, cardHeight - 16, 13);
            return `
          <div class="smartart-shape flex-1 min-w-[120px] p-2 rounded-md border shadow-xs transition-all flex flex-col justify-between bg-white border-slate-200" style="border-top: 3.5px solid ${color}; min-height: ${cardHeight}px;">
            <div class="flex items-center gap-1 mb-0.5">
              <span class="w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold text-white shadow-2xs shrink-0" style="background-color: ${color}">
                ${idx + 1}
              </span>
              <span class="text-[9.5px] font-semibold text-slate-400 uppercase tracking-wider">Item ${idx + 1}</span>
            </div>
            <div class="smartart-text flex-1 flex flex-col items-center justify-center text-center font-medium text-slate-800 break-words w-full" style="font-size: ${fs}; line-height: 1.25;">
              <span class="font-semibold">${escapeHtml(group.parent.text)}</span>
              ${group.children.length > 0 ? `
                <div class="mt-1 flex flex-col items-start w-full px-1 text-slate-600 text-left">
                  ${group.children.map(c => `<div class="text-[10.5px] leading-snug">• ${escapeHtml(c.text)}</div>`).join('')}
                </div>
              ` : ''}
            </div>
          </div>`;
          })
          .join('')}
      </div>
    `;
  }

  // 2. BASIC PROCESS
  else if (canonicalLayout === 'basic_process') {
    const groups = groupSmartArtHierarchy(items);
    const cardWidth = Math.max(90, Math.floor((width - 50) / Math.max(1, groups.length)));
    const cardHeight = Math.max(65, Math.floor(height * 0.75));

    innerHtml = `
      <div class="flex items-center justify-center gap-1.5 w-full h-full p-0.5 overflow-x-auto">
        ${groups
          .map((group, idx) => {
            const color = palette[idx % palette.length];
            const fs = computeAutoFontSize(group.parent.text, cardWidth, cardHeight, 13);
            return `
          <div class="flex items-center gap-1.5 shrink-0 flex-1 h-full">
            <div class="smartart-shape p-2.5 rounded-md text-white font-medium shadow-2xs flex flex-col items-center justify-center text-center transition-all flex-1 h-full" style="background-color: ${color}; min-width: ${cardWidth}px; min-height: ${cardHeight}px;">
              <span class="text-[9px] opacity-80 uppercase tracking-widest font-mono mb-0.5">0${idx + 1}</span>
              <div class="smartart-text w-full break-words text-center font-semibold" style="font-size: ${fs}; line-height: 1.2;">
                ${escapeHtml(group.parent.text)}
              </div>
              ${group.children.length > 0 ? `
                <div class="mt-1 flex flex-col items-center text-white/90 w-full">
                  ${group.children.map(c => `<div class="text-[10px] leading-tight">• ${escapeHtml(c.text)}</div>`).join('')}
                </div>
              ` : ''}
            </div>
            ${
              idx < groups.length - 1
                ? `<div class="text-slate-400 font-bold text-sm select-none shrink-0">➔</div>`
                : ''
            }
          </div>`;
          })
          .join('')}
      </div>
    `;
  }

  // 3. BASIC CYCLE (matching media_1793005211092_49b931b7: hierarchical bullet points under highest order circle text)
  else if (canonicalLayout === 'basic_cycle') {
    const groups = groupSmartArtHierarchy(items);
    const count = Math.max(1, groups.length);
    const cx = width / 2;
    const cy = height / 2;

    const maxDim = Math.min(width, height);
    const radius = Math.max(50, Math.min(110, Math.floor(maxDim * 0.32)));
    const nodeRadius = Math.max(28, Math.min(48, Math.floor(radius * (count <= 3 ? 0.52 : 0.42))));

    const nodeCenters = groups.map((_, idx) => {
      if (count === 1) {
        return { x: cx, y: cy };
      }
      const angle = (idx / count) * 2 * Math.PI - Math.PI / 2;
      return {
        x: cx + radius * Math.cos(angle),
        y: cy + radius * Math.sin(angle),
      };
    });

    const arrowColor = colorTheme === 'emerald' ? '#A7F3D0' : colorTheme === 'sunset' ? '#FCD34D' : '#8FAADC';

    // Connecting directional block arrows between consecutive circle nodes in clockwise order
    let arrowsSvg = '';
    if (count >= 2) {
      arrowsSvg = nodeCenters
        .map((curr, idx) => {
          const next = nodeCenters[(idx + 1) % count];
          const midX = (curr.x + next.x) / 2;
          const midY = (curr.y + next.y) / 2;
          const dx = next.x - curr.x;
          const dy = next.y - curr.y;
          const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;

          return `
            <g transform="translate(${midX},${midY}) rotate(${angleDeg})">
              <polygon points="-12,-5 2,-5 2,-10 13,0 2,10 2,5 -12,5" fill="${arrowColor}" />
            </g>
          `;
        })
        .join('');
    }

    // Circular nodes: highest order item text at top, hierarchical bullet points underneath
    const nodeSvgs = groups
      .map((group, idx) => {
        const { x, y } = nodeCenters[idx];
        const color = palette[0] || '#4472C4'; // Solid primary theme color matching screenshot
        const parent = group.parent;
        const children = group.children;

        const totalLines = 1 + children.length;
        const parentFsNum = Math.max(10, Math.min(16, Math.floor((nodeRadius * 1.5) / Math.max(2.2, totalLines + 0.8))));
        const childFsNum = Math.max(8.5, Math.min(12, Math.floor(parentFsNum * 0.82)));
        const lineH = Math.max(13, Math.min(18, Math.floor(parentFsNum * 1.35)));

        let textContent = '';
        if (children.length === 0) {
          textContent = `
            <text text-anchor="middle" dominant-baseline="central" fill="#FFFFFF" font-weight="600" font-size="${parentFsNum}px" font-family="Aptos, Calibri, sans-serif">
              ${escapeHtml(parent.text.slice(0, 18))}
            </text>
          `;
        } else {
          const startY = -((totalLines - 1) * lineH) / 2;
          const parentTspan = `<tspan x="0" y="${startY}" dominant-baseline="central" font-weight="600" font-size="${parentFsNum}px">${escapeHtml(parent.text.slice(0, 16))}</tspan>`;
          const childrenTspans = children
            .map((child, cIdx) => {
              const childY = startY + (cIdx + 1) * lineH;
              const bullet = child.level > 1 ? '  ◦ ' : '• ';
              return `<tspan x="0" y="${childY}" dominant-baseline="central" font-weight="400" font-size="${childFsNum}px">${bullet}${escapeHtml(child.text.slice(0, 16))}</tspan>`;
            })
            .join('');

          textContent = `
            <text text-anchor="middle" dominant-baseline="central" fill="#FFFFFF" font-family="Aptos, Calibri, sans-serif">
              ${parentTspan}
              ${childrenTspans}
            </text>
          `;
        }

        return `
          <g class="smartart-shape cursor-pointer" data-item-id="${parent.id}" transform="translate(${x},${y})">
            <circle r="${nodeRadius}" fill="${color}" />
            ${textContent}
          </g>
        `;
      })
      .join('');

    innerHtml = `
      <div class="w-full h-full flex items-center justify-center">
        <svg viewBox="0 0 ${width} ${height}" class="w-full h-full select-none" style="max-height: 100%;">
          ${arrowsSvg}
          ${nodeSvgs}
        </svg>
      </div>
    `;
  }

  // 4. HIERARCHY (image_cbc277e9: top root node branching to 3 children)
  else if (canonicalLayout === 'hierarchy') {
    const rootItem = items[0] || { text: 'Leadership', level: 0 };
    const childItems = items.slice(1).length > 0 ? items.slice(1) : [{ text: 'Operations', level: 0 }, { text: 'Engineering', level: 0 }, { text: 'Marketing', level: 0 }];
    const rootFs = computeAutoFontSize(rootItem.text, 180, 42, 13);

    innerHtml = `
      <div class="flex flex-col items-center justify-between w-full h-full p-1">
        <!-- Root node -->
        <div class="smartart-shape px-4 py-2 rounded-md text-white font-semibold shadow-xs text-center max-w-xs transition-all" style="background-color: ${palette[0]}; min-width: 140px;">
          <div class="smartart-text break-words" style="font-size: ${rootFs};">
            ${escapeHtml(rootItem.text)}
          </div>
        </div>
        <!-- Stem & horizontal tree connector -->
        <div class="w-0.5 h-2.5 bg-slate-300"></div>
        <div class="w-4/5 h-0.5 bg-slate-300"></div>
        <div class="flex justify-between w-full gap-1.5 pt-1 flex-1 items-stretch">
          ${childItems
            .map((item, idx) => {
              const color = palette[(idx + 1) % palette.length];
              const fs = computeAutoFontSize(item.text, 120, 42, 11);
              return `
            <div class="smartart-shape flex-1 px-2 py-1.5 rounded-md text-white font-medium shadow-2xs text-center flex flex-col justify-center transition-all" style="background-color: ${color}; min-height: 40px;">
              <div class="smartart-text break-words" style="font-size: ${fs}; line-height: 1.2;">
                ${escapeHtml(item.text)}
              </div>
            </div>`;
            })
            .join('')}
        </div>
      </div>
    `;
  }

  // 5. BASIC PYRAMID (image_cbc277e9: triangle divided into 3 horizontal slices)
  else if (canonicalLayout === 'basic_pyramid') {
    const tierCount = Math.max(3, Math.min(5, items.length));
    const tiers = items.slice(0, tierCount);
    const tierHeight = Math.max(30, Math.floor((height - 16) / tierCount));

    innerHtml = `
      <div class="flex flex-col items-center justify-center gap-1 w-full h-full p-0.5">
        ${tiers
          .map((item, idx) => {
            const widthPct = Math.round(36 + (idx / (tierCount - 1 || 1)) * 58);
            const color = palette[idx % palette.length];
            const fs = computeAutoFontSize(item.text, (width * widthPct) / 100, tierHeight, 12);
            return `
          <div class="smartart-shape rounded-md text-white font-medium text-center shadow-2xs flex items-center justify-center px-3 transition-all" style="background-color: ${color}; width: ${widthPct}%; min-height: ${tierHeight}px;">
            <div class="smartart-text break-words" style="font-size: ${fs}; line-height: 1.2;">
              ${escapeHtml(item.text)}
            </div>
          </div>`;
          })
          .join('')}
      </div>
    `;
  }

  // 6. BASIC RADIAL (image_cbc277e9: center circle with 4 surrounding connected circles)
  else if (canonicalLayout === 'basic_radial') {
    const centerItem = items[0] || { text: 'Hub', level: 0 };
    const radialItems = items.length > 1 ? items.slice(1) : [{ text: 'Node A', level: 0 }, { text: 'Node B', level: 0 }, { text: 'Node C', level: 0 }, { text: 'Node D', level: 0 }];

    const cx = width / 2;
    const cy = height / 2;
    const centerRadius = Math.max(30, Math.min(46, Math.floor(height * 0.22)));
    const satelliteRadius = Math.max(22, Math.min(36, Math.floor(centerRadius * 0.78)));
    const orbitRadius = Math.min(width, height) * 0.40;

    const centerFs = computeAutoFontSize(centerItem.text, centerRadius * 1.8, centerRadius * 1.8, 12);

    const satelliteSvgs = radialItems.map((item, idx) => {
      const angle = (idx / radialItems.length) * 2 * Math.PI - Math.PI / 2;
      const x = cx + orbitRadius * Math.cos(angle);
      const y = cy + orbitRadius * Math.sin(angle);
      const color = palette[(idx + 1) % palette.length];
      const fs = computeAutoFontSize(item.text, satelliteRadius * 1.8, satelliteRadius * 1.8, 10, 7.5);

      return `
        <!-- Connector line to hub -->
        <line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#CBD5E1" stroke-width="2" stroke-linecap="round" />
        <!-- Satellite node -->
        <g class="smartart-shape cursor-pointer" transform="translate(${x},${y})">
          <circle r="${satelliteRadius}" fill="${color}" stroke="#FFFFFF" stroke-width="2" filter="drop-shadow(0 2px 3px rgba(0,0,0,0.12))" />
          <text text-anchor="middle" dominant-baseline="central" fill="#FFFFFF" font-weight="600" font-size="${fs}" font-family="sans-serif">
            ${escapeHtml(item.text.slice(0, 16))}
          </text>
        </g>
      `;
    });

    innerHtml = `
      <div class="w-full h-full flex items-center justify-center">
        <svg viewBox="0 0 ${width} ${height}" class="w-full h-full select-none" style="max-height: 100%;">
          ${satelliteSvgs.join('')}
          <!-- Central Hub -->
          <g class="smartart-shape cursor-pointer" transform="translate(${cx},${cy})">
            <circle r="${centerRadius}" fill="${palette[0]}" stroke="#FFFFFF" stroke-width="3" filter="drop-shadow(0 3px 6px rgba(0,0,0,0.18))" />
            <text text-anchor="middle" dominant-baseline="central" fill="#FFFFFF" font-bold font-size="${centerFs}" font-family="sans-serif">
              ${escapeHtml(centerItem.text.slice(0, 18))}
            </text>
          </g>
        </svg>
      </div>
    `;
  }

  // 7. BASIC MATRIX (image_cbc277e9: 2x2 grid of 4 rounded squares)
  else if (canonicalLayout === 'basic_matrix') {
    const quadItems = items.slice(0, 4);
    while (quadItems.length < 4) {
      quadItems.push({ id: `sa-pad-${quadItems.length + 1}`, text: `Quadrant ${quadItems.length + 1}`, level: 0 });
    }
    const boxW = Math.max(100, Math.floor((width - 24) / 2));
    const boxH = Math.max(55, Math.floor((height - 24) / 2));

    innerHtml = `
      <div class="grid grid-cols-2 gap-2 w-full h-full p-1">
        ${quadItems
          .map((item, idx) => {
            const color = palette[idx % palette.length];
            const fs = computeAutoFontSize(item.text, boxW, boxH, 12);
            return `
          <div class="smartart-shape p-2.5 rounded-md text-white font-medium text-center shadow-2xs flex items-center justify-center transition-all" style="background-color: ${color}; min-height: ${boxH}px;">
            <div class="smartart-text break-words w-full" style="font-size: ${fs}; line-height: 1.25;">
              ${escapeHtml(item.text)}
            </div>
          </div>`;
          })
          .join('')}
      </div>
    `;
  }

  // 8. BASIC VENN (image_cbc277e9: 3 overlapping semi-transparent circles)
  else if (canonicalLayout === 'basic_venn') {
    const vennItems = items.slice(0, 3);
    while (vennItems.length < 3) {
      vennItems.push({ id: `sa-venn-${vennItems.length + 1}`, text: `Set ${String.fromCharCode(65 + vennItems.length)}`, level: 0 });
    }
    const circleRadius = Math.max(42, Math.min(75, Math.floor(Math.min(width, height) * 0.33)));
    const offset = circleRadius * 0.65;
    const cx = width / 2;
    const cy = height / 2;

    const positions = [
      { x: cx - offset, y: cy + offset * 0.35, color: palette[0] },
      { x: cx + offset, y: cy + offset * 0.35, color: palette[1] },
      { x: cx, y: cy - offset * 0.65, color: palette[2] || palette[0] },
    ];

    innerHtml = `
      <div class="w-full h-full flex items-center justify-center">
        <svg viewBox="0 0 ${width} ${height}" class="w-full h-full select-none" style="max-height: 100%;">
          ${positions
            .map((pos, idx) => {
              const item = vennItems[idx];
              const fs = computeAutoFontSize(item.text, circleRadius * 1.5, circleRadius * 1.5, 11, 7.5);
              return `
            <g class="smartart-shape cursor-pointer" transform="translate(${pos.x},${pos.y})">
              <circle r="${circleRadius}" fill="${pos.color}" opacity="0.75" stroke="#FFFFFF" stroke-width="2" />
              <text text-anchor="middle" dominant-baseline="central" fill="#FFFFFF" font-weight="700" font-size="${fs}" font-family="sans-serif">
                ${escapeHtml(item.text.slice(0, 16))}
              </text>
            </g>
          `;
            })
            .join('')}
        </svg>
      </div>
    `;
  }

  return `
<div class="docx-smartart-container my-2 p-1 bg-transparent select-none relative group transition-all" data-smartart="true" data-layout="${canonicalLayout}" data-theme="${colorTheme}" data-items="${encodedItems}" data-width="${width}" data-height="${height}" style="width: ${width}px; height: ${height}px; max-width: 100%; box-sizing: border-box; display: block;" contenteditable="false">
  ${innerHtml}
</div>`;
}

function escapeHtml(text: string): string {
  if (!text) return '';
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function generateChartHtml(
  type: 'column' | 'bar' | 'line' | 'pie' | 'doughnut' | 'area' = 'column',
  title = 'Sales Performance',
  showLegend = true,
  legendPos = 'right',
  showDataLabels = false,
  widthPt = 425.2,
  heightPt = 212.6,
  data?: { categories: string[]; series: { name: string; values: number[]; color: string }[] }
): string {
  const categories = data?.categories || ['Q1', 'Q2', 'Q3', 'Q4'];
  const series = data?.series || [
    { name: 'Series 1', values: [4.3, 2.5, 3.5, 4.5], color: '#4472C4' },
    { name: 'Series 2', values: [2.4, 4.4, 1.8, 2.8], color: '#ED7D31' },
    { name: 'Series 3', values: [2.0, 2.0, 3.0, 5.0], color: '#A5A5A5' },
  ];

  const maxVal = Math.max(...series.flatMap((s) => s.values), 6);

  // SVG dimensions
  const svgWidth = Math.round(widthPt * 1.33); // approx pt to px
  const svgHeight = Math.round(heightPt * 1.33);
  const padLeft = 40;
  const padBottom = 35;
  const padTop = title ? 35 : 15;
  const padRight = showLegend && legendPos === 'right' ? 95 : 20;

  const plotW = Math.max(100, svgWidth - padLeft - padRight);
  const plotH = Math.max(80, svgHeight - padTop - padBottom);

  let chartContent = '';

  if (type === 'column') {
    const groupW = plotW / categories.length;
    const barW = Math.max(6, (groupW * 0.7) / series.length);

    categories.forEach((cat, cIdx) => {
      const groupX = padLeft + cIdx * groupW + groupW * 0.15;
      series.forEach((s, sIdx) => {
        const val = s.values[cIdx] || 0;
        const barH = (val / maxVal) * plotH;
        const x = groupX + sIdx * barW;
        const y = padTop + plotH - barH;
        chartContent += `
          <rect x="${x}" y="${y}" width="${barW - 1}" height="${barH}" rx="1" fill="${s.color}" />
          ${showDataLabels ? `<text x="${x + barW / 2}" y="${y - 3}" text-anchor="middle" font-size="9" fill="#475569">${val}</text>` : ''}
        `;
      });
      // Category x-axis label
      chartContent += `<text x="${padLeft + cIdx * groupW + groupW / 2}" y="${padTop + plotH + 16}" text-anchor="middle" font-size="10" fill="#64748B">${cat}</text>`;
    });
  } else if (type === 'bar') {
    const groupH = plotH / categories.length;
    const barH = Math.max(6, (groupH * 0.7) / series.length);

    categories.forEach((cat, cIdx) => {
      const groupY = padTop + cIdx * groupH + groupH * 0.15;
      series.forEach((s, sIdx) => {
        const val = s.values[cIdx] || 0;
        const barW = (val / maxVal) * plotW;
        const y = groupY + sIdx * barH;
        chartContent += `
          <rect x="${padLeft}" y="${y}" width="${barW}" height="${barH - 1}" rx="1" fill="${s.color}" />
          ${showDataLabels ? `<text x="${padLeft + barW + 4}" y="${y + barH - 2}" font-size="9" fill="#475569">${val}</text>` : ''}
        `;
      });
      chartContent += `<text x="${padLeft - 6}" y="${groupY + groupH / 2}" text-anchor="end" font-size="10" fill="#64748B">${cat}</text>`;
    });
  } else if (type === 'line' || type === 'area') {
    const stepX = plotW / Math.max(1, categories.length - 1);
    series.forEach((s) => {
      const pts = categories.map((_, cIdx) => {
        const val = s.values[cIdx] || 0;
        const x = padLeft + cIdx * stepX;
        const y = padTop + plotH - (val / maxVal) * plotH;
        return `${x},${y}`;
      }).join(' ');

      if (type === 'area') {
        const areaPts = `${padLeft},${padTop + plotH} ${pts} ${padLeft + (categories.length - 1) * stepX},${padTop + plotH}`;
        chartContent += `<polygon points="${areaPts}" fill="${s.color}" opacity="0.25" />`;
      }

      chartContent += `<polyline points="${pts}" fill="none" stroke="${s.color}" stroke-width="2.5" />`;
      categories.forEach((_, cIdx) => {
        const val = s.values[cIdx] || 0;
        const x = padLeft + cIdx * stepX;
        const y = padTop + plotH - (val / maxVal) * plotH;
        chartContent += `<circle cx="${x}" cy="${y}" r="3.5" fill="#FFFFFF" stroke="${s.color}" stroke-width="2" />`;
      });
    });

    categories.forEach((cat, cIdx) => {
      chartContent += `<text x="${padLeft + cIdx * stepX}" y="${padTop + plotH + 16}" text-anchor="middle" font-size="10" fill="#64748B">${cat}</text>`;
    });
  } else if (type === 'pie' || type === 'doughnut') {
    const cx = padLeft + plotW / 2;
    const cy = padTop + plotH / 2;
    const radius = Math.min(plotW, plotH) / 2.2;
    const innerRadius = type === 'doughnut' ? radius * 0.55 : 0;

    const s = series[0] || { values: [30, 20, 25, 25] };
    const total = s.values.reduce((a, b) => a + b, 0) || 1;
    let startAngle = 0;

    categories.forEach((_, cIdx) => {
      const sliceVal = s.values[cIdx] || 1;
      const angle = (sliceVal / total) * 2 * Math.PI;
      const endAngle = startAngle + angle;

      const x1 = cx + radius * Math.cos(startAngle);
      const y1 = cy + radius * Math.sin(startAngle);
      const x2 = cx + radius * Math.cos(endAngle);
      const y2 = cy + radius * Math.sin(endAngle);

      const largeArc = angle > Math.PI ? 1 : 0;
      const color = series[cIdx % series.length]?.color || '#4472C4';

      if (type === 'doughnut') {
        const ix1 = cx + innerRadius * Math.cos(endAngle);
        const iy1 = cy + innerRadius * Math.sin(endAngle);
        const ix2 = cx + innerRadius * Math.cos(startAngle);
        const iy2 = cy + innerRadius * Math.sin(startAngle);
        chartContent += `<path d="M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} L ${ix1} ${iy1} A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${ix2} ${iy2} Z" fill="${color}" stroke="#FFFFFF" stroke-width="1.5" />`;
      } else {
        chartContent += `<path d="M ${cx} ${cy} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z" fill="${color}" stroke="#FFFFFF" stroke-width="1.5" />`;
      }
      startAngle = endAngle;
    });
  }

  // Legend HTML / SVG
  let legendSvg = '';
  if (showLegend) {
    if (legendPos === 'right') {
      const legX = svgWidth - padRight + 12;
      series.forEach((s, idx) => {
        const legY = padTop + 15 + idx * 18;
        legendSvg += `
          <rect x="${legX}" y="${legY}" width="10" height="10" rx="1.5" fill="${s.color}" />
          <text x="${legX + 15}" y="${legY + 9}" font-size="10" fill="#475569">${s.name}</text>
        `;
      });
    } else {
      // Top or Bottom
      const legY = legendPos === 'top' ? 18 : svgHeight - 8;
      const itemSpacing = plotW / series.length;
      series.forEach((s, idx) => {
        const legX = padLeft + idx * itemSpacing;
        legendSvg += `
          <rect x="${legX}" y="${legY - 9}" width="10" height="10" rx="1.5" fill="${s.color}" />
          <text x="${legX + 14}" y="${legY}" font-size="10" fill="#475569">${s.name}</text>
        `;
      });
    }
  }

  return `
<div class="docx-chart-container my-4 p-3 bg-white border border-slate-200 rounded-lg shadow-sm select-none inline-block" data-chart="true" data-type="${type}" contenteditable="false" style="width: ${widthPt}pt; height: ${heightPt}pt;">
  <svg width="100%" height="100%" viewBox="0 0 ${svgWidth} ${svgHeight}" preserveAspectRatio="xMidYMid meet" class="w-full h-full">
    ${title ? `<text x="${svgWidth / 2}" y="20" text-anchor="middle" font-size="13" font-weight="600" fill="#1E293B">${title}</text>` : ''}
    <!-- Gridlines -->
    <line x1="${padLeft}" y1="${padTop}" x2="${padLeft + plotW}" y2="${padTop}" stroke="#E2E8F0" stroke-dasharray="2 2" />
    <line x1="${padLeft}" y1="${padTop + plotH / 2}" x2="${padLeft + plotW}" y2="${padTop + plotH / 2}" stroke="#E2E8F0" stroke-dasharray="2 2" />
    <line x1="${padLeft}" y1="${padTop + plotH}" x2="${padLeft + plotW}" y2="${padTop + plotH}" stroke="#CBD5E1" stroke-width="1.2" />
    ${chartContent}
    ${legendSvg}
  </svg>
</div>`;
}
