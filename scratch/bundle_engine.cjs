var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/services/nativeDocxEngine.ts
var nativeDocxEngine_exports = {};
__export(nativeDocxEngine_exports, {
  NativeDocxEngine: () => NativeDocxEngine,
  PX_PER_INCH: () => PX_PER_INCH,
  TWIPS_PER_INCH: () => TWIPS_PER_INCH,
  cleanFontFamily: () => cleanFontFamily,
  createCleanDocument: () => createCleanDocument,
  createDefaultParagraph: () => createDefaultParagraph,
  createDefaultRun: () => createDefaultRun,
  docxToHtml: () => docxToHtml,
  getCaretRectFromPos: () => getCaretRectFromPos,
  getPageDimensionsPx: () => getPageDimensionsPx,
  hitTestLayout: () => hitTestLayout,
  htmlToDocx: () => htmlToDocx,
  layoutDocxDocument: () => layoutDocxDocument,
  measureText: () => measureText,
  ptToPx: () => ptToPx,
  pxToPt: () => pxToPt,
  pxToTwips: () => pxToTwips,
  twipsToPx: () => twipsToPx
});
module.exports = __toCommonJS(nativeDocxEngine_exports);

// src/lib/graphicsGenerators.ts
var DEFAULT_SMARTART_ITEMS = [
  { id: "sa-item-1", text: "Plan", level: 0 },
  { id: "sa-item-2", text: "Build", level: 0 },
  { id: "sa-item-3", text: "Test", level: 0 },
  { id: "sa-item-4", text: "Ship", level: 1 }
];
function groupSmartArtHierarchy(items) {
  if (!items || items.length === 0) return [];
  const groups = [];
  for (const item of items) {
    if (item.level === 0 || groups.length === 0) {
      groups.push({
        parent: item,
        children: []
      });
    } else {
      groups[groups.length - 1].children.push(item);
    }
  }
  return groups;
}
function computeAutoFontSize(text, boxWidth, boxHeight, baseSize = 13, minSize = 7.5) {
  const len = text ? text.trim().length : 0;
  if (!len) return `${baseSize}px`;
  const avgCharWidth = baseSize * 0.52;
  const charsPerLine = Math.max(3, Math.floor(boxWidth * 0.85 / avgCharWidth));
  const estimatedLines = Math.ceil(len / charsPerLine);
  let size = baseSize;
  while (size > minSize) {
    const currentW = size * 0.52;
    const currentLineH = size * 1.25;
    const currentCharsPerLine = Math.max(3, Math.floor(boxWidth * 0.88 / currentW));
    const lines = Math.ceil(len / currentCharsPerLine);
    const totalHeight = lines * currentLineH;
    if (totalHeight <= boxHeight * 0.82) {
      return `${Math.round(size * 10) / 10}px`;
    }
    size -= 0.5;
  }
  return `${minSize}px`;
}
function normalizeSmartArtLayout(layout) {
  switch (layout) {
    case "process_list":
    case "basic_list":
    case "grid":
      return "basic_list";
    case "process_dots":
    case "basic_process":
      return "basic_process";
    case "cycle":
    case "basic_cycle":
      return "basic_cycle";
    case "hierarchy":
      return "hierarchy";
    case "pyramid":
    case "basic_pyramid":
      return "basic_pyramid";
    case "basic_radial":
      return "basic_radial";
    case "matrix":
    case "basic_matrix":
      return "basic_matrix";
    case "venn":
    case "basic_venn":
      return "basic_venn";
    default:
      return "basic_list";
  }
}
function generateSmartArtHtml(layout = "basic_list", colorTheme = "colorful", rawItems = DEFAULT_SMARTART_ITEMS, width = 540, height = 240) {
  const themes = {
    colorful: ["#4472C4", "#ED7D31", "#A5A5A5", "#FFC000", "#5B9BD5", "#70AD47"],
    accent_blue: ["#185ABD", "#2B78E4", "#5599F5", "#80B5FA", "#ABCEFC", "#0F6CBD"],
    emerald: ["#107C41", "#1FA65A", "#38C172", "#6EE7B7", "#A7F3D0", "#047857"],
    sunset: ["#EA580C", "#F97316", "#FB923C", "#FBBF24", "#FCD34D", "#D97706"],
    purple: ["#7C3AED", "#8B5CF6", "#A78BFA", "#C4B5FD", "#DDD6FE", "#6D28D9"],
    slate: ["#334155", "#475569", "#64748B", "#94A3B8", "#CBD5E1", "#1E293B"],
    teal: ["#0D9488", "#14B8A6", "#2DD4BF", "#5EEAD4", "#99F6E4", "#0F766E"],
    rose: ["#E11D48", "#F43F5E", "#FB7185", "#FDA4AF", "#FECDD3", "#BE123C"]
  };
  const palette = themes[colorTheme] || themes.colorful;
  const canonicalLayout = normalizeSmartArtLayout(layout);
  const items = rawItems && rawItems.length > 0 ? rawItems : DEFAULT_SMARTART_ITEMS;
  const encodedItems = encodeURIComponent(JSON.stringify(items));
  let innerHtml = "";
  if (canonicalLayout === "basic_list") {
    const groups = groupSmartArtHierarchy(items);
    const cardWidth = Math.max(120, Math.floor((width - 40) / Math.min(3, Math.max(2, groups.length))));
    const cardHeight = Math.max(65, Math.floor((height - 30) / (groups.length > 3 ? 2 : 1)));
    innerHtml = `
      <div class="flex flex-wrap items-stretch justify-center gap-1.5 w-full h-full p-0.5">
        ${groups.map((group, idx) => {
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
                  ${group.children.map((c) => `<div class="text-[10.5px] leading-snug">\u2022 ${escapeHtml(c.text)}</div>`).join("")}
                </div>
              ` : ""}
            </div>
          </div>`;
    }).join("")}
      </div>
    `;
  } else if (canonicalLayout === "basic_process") {
    const groups = groupSmartArtHierarchy(items);
    const cardWidth = Math.max(90, Math.floor((width - 50) / Math.max(1, groups.length)));
    const cardHeight = Math.max(65, Math.floor(height * 0.75));
    innerHtml = `
      <div class="flex items-center justify-center gap-1.5 w-full h-full p-0.5 overflow-x-auto">
        ${groups.map((group, idx) => {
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
                  ${group.children.map((c) => `<div class="text-[10px] leading-tight">\u2022 ${escapeHtml(c.text)}</div>`).join("")}
                </div>
              ` : ""}
            </div>
            ${idx < groups.length - 1 ? `<div class="text-slate-400 font-bold text-sm select-none shrink-0">\u2794</div>` : ""}
          </div>`;
    }).join("")}
      </div>
    `;
  } else if (canonicalLayout === "basic_cycle") {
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
      const angle = idx / count * 2 * Math.PI - Math.PI / 2;
      return {
        x: cx + radius * Math.cos(angle),
        y: cy + radius * Math.sin(angle)
      };
    });
    const arrowColor = colorTheme === "emerald" ? "#A7F3D0" : colorTheme === "sunset" ? "#FCD34D" : "#8FAADC";
    let arrowsSvg = "";
    if (count >= 2) {
      arrowsSvg = nodeCenters.map((curr, idx) => {
        const next = nodeCenters[(idx + 1) % count];
        const midX = (curr.x + next.x) / 2;
        const midY = (curr.y + next.y) / 2;
        const dx = next.x - curr.x;
        const dy = next.y - curr.y;
        const angleDeg = Math.atan2(dy, dx) * 180 / Math.PI;
        return `
            <g transform="translate(${midX},${midY}) rotate(${angleDeg})">
              <polygon points="-12,-5 2,-5 2,-10 13,0 2,10 2,5 -12,5" fill="${arrowColor}" />
            </g>
          `;
      }).join("");
    }
    const nodeSvgs = groups.map((group, idx) => {
      const { x, y } = nodeCenters[idx];
      const color = palette[0] || "#4472C4";
      const parent = group.parent;
      const children = group.children;
      const totalLines = 1 + children.length;
      const parentFsNum = Math.max(10, Math.min(16, Math.floor(nodeRadius * 1.5 / Math.max(2.2, totalLines + 0.8))));
      const childFsNum = Math.max(8.5, Math.min(12, Math.floor(parentFsNum * 0.82)));
      const lineH = Math.max(13, Math.min(18, Math.floor(parentFsNum * 1.35)));
      let textContent = "";
      if (children.length === 0) {
        textContent = `
            <text text-anchor="middle" dominant-baseline="central" fill="#FFFFFF" font-weight="600" font-size="${parentFsNum}px" font-family="Aptos, Calibri, sans-serif">
              ${escapeHtml(parent.text.slice(0, 18))}
            </text>
          `;
      } else {
        const startY = -((totalLines - 1) * lineH) / 2;
        const parentTspan = `<tspan x="0" y="${startY}" dominant-baseline="central" font-weight="600" font-size="${parentFsNum}px">${escapeHtml(parent.text.slice(0, 16))}</tspan>`;
        const childrenTspans = children.map((child, cIdx) => {
          const childY = startY + (cIdx + 1) * lineH;
          const bullet = child.level > 1 ? "  \u25E6 " : "\u2022 ";
          return `<tspan x="0" y="${childY}" dominant-baseline="central" font-weight="400" font-size="${childFsNum}px">${bullet}${escapeHtml(child.text.slice(0, 16))}</tspan>`;
        }).join("");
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
    }).join("");
    innerHtml = `
      <div class="w-full h-full flex items-center justify-center">
        <svg viewBox="0 0 ${width} ${height}" class="w-full h-full select-none" style="max-height: 100%;">
          ${arrowsSvg}
          ${nodeSvgs}
        </svg>
      </div>
    `;
  } else if (canonicalLayout === "hierarchy") {
    const rootItem = items[0] || { text: "Leadership", level: 0 };
    const childItems = items.slice(1).length > 0 ? items.slice(1) : [{ text: "Operations", level: 0 }, { text: "Engineering", level: 0 }, { text: "Marketing", level: 0 }];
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
          ${childItems.map((item, idx) => {
      const color = palette[(idx + 1) % palette.length];
      const fs = computeAutoFontSize(item.text, 120, 42, 11);
      return `
            <div class="smartart-shape flex-1 px-2 py-1.5 rounded-md text-white font-medium shadow-2xs text-center flex flex-col justify-center transition-all" style="background-color: ${color}; min-height: 40px;">
              <div class="smartart-text break-words" style="font-size: ${fs}; line-height: 1.2;">
                ${escapeHtml(item.text)}
              </div>
            </div>`;
    }).join("")}
        </div>
      </div>
    `;
  } else if (canonicalLayout === "basic_pyramid") {
    const tierCount = Math.max(3, Math.min(5, items.length));
    const tiers = items.slice(0, tierCount);
    const tierHeight = Math.max(30, Math.floor((height - 16) / tierCount));
    innerHtml = `
      <div class="flex flex-col items-center justify-center gap-1 w-full h-full p-0.5">
        ${tiers.map((item, idx) => {
      const widthPct = Math.round(36 + idx / (tierCount - 1 || 1) * 58);
      const color = palette[idx % palette.length];
      const fs = computeAutoFontSize(item.text, width * widthPct / 100, tierHeight, 12);
      return `
          <div class="smartart-shape rounded-md text-white font-medium text-center shadow-2xs flex items-center justify-center px-3 transition-all" style="background-color: ${color}; width: ${widthPct}%; min-height: ${tierHeight}px;">
            <div class="smartart-text break-words" style="font-size: ${fs}; line-height: 1.2;">
              ${escapeHtml(item.text)}
            </div>
          </div>`;
    }).join("")}
      </div>
    `;
  } else if (canonicalLayout === "basic_radial") {
    const centerItem = items[0] || { text: "Hub", level: 0 };
    const radialItems = items.length > 1 ? items.slice(1) : [{ text: "Node A", level: 0 }, { text: "Node B", level: 0 }, { text: "Node C", level: 0 }, { text: "Node D", level: 0 }];
    const cx = width / 2;
    const cy = height / 2;
    const centerRadius = Math.max(30, Math.min(46, Math.floor(height * 0.22)));
    const satelliteRadius = Math.max(22, Math.min(36, Math.floor(centerRadius * 0.78)));
    const orbitRadius = Math.min(width, height) * 0.4;
    const centerFs = computeAutoFontSize(centerItem.text, centerRadius * 1.8, centerRadius * 1.8, 12);
    const satelliteSvgs = radialItems.map((item, idx) => {
      const angle = idx / radialItems.length * 2 * Math.PI - Math.PI / 2;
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
          ${satelliteSvgs.join("")}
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
  } else if (canonicalLayout === "basic_matrix") {
    const quadItems = items.slice(0, 4);
    while (quadItems.length < 4) {
      quadItems.push({ id: `sa-pad-${quadItems.length + 1}`, text: `Quadrant ${quadItems.length + 1}`, level: 0 });
    }
    const boxW = Math.max(100, Math.floor((width - 24) / 2));
    const boxH = Math.max(55, Math.floor((height - 24) / 2));
    innerHtml = `
      <div class="grid grid-cols-2 gap-2 w-full h-full p-1">
        ${quadItems.map((item, idx) => {
      const color = palette[idx % palette.length];
      const fs = computeAutoFontSize(item.text, boxW, boxH, 12);
      return `
          <div class="smartart-shape p-2.5 rounded-md text-white font-medium text-center shadow-2xs flex items-center justify-center transition-all" style="background-color: ${color}; min-height: ${boxH}px;">
            <div class="smartart-text break-words w-full" style="font-size: ${fs}; line-height: 1.25;">
              ${escapeHtml(item.text)}
            </div>
          </div>`;
    }).join("")}
      </div>
    `;
  } else if (canonicalLayout === "basic_venn") {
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
      { x: cx, y: cy - offset * 0.65, color: palette[2] || palette[0] }
    ];
    innerHtml = `
      <div class="w-full h-full flex items-center justify-center">
        <svg viewBox="0 0 ${width} ${height}" class="w-full h-full select-none" style="max-height: 100%;">
          ${positions.map((pos, idx) => {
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
    }).join("")}
        </svg>
      </div>
    `;
  }
  return `
<div class="docx-smartart-container my-2 p-1 bg-transparent select-none relative group transition-all" data-smartart="true" data-layout="${canonicalLayout}" data-theme="${colorTheme}" data-items="${encodedItems}" data-width="${width}" data-height="${height}" style="width: ${width}px; height: ${height}px; max-width: 100%; box-sizing: border-box; display: block;" contenteditable="false">
  ${innerHtml}
</div>`;
}
function escapeHtml(text) {
  if (!text) return "";
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}
function generateChartHtml(type = "column", title = "Sales Performance", showLegend = true, legendPos = "right", showDataLabels = false, widthPt = 425.2, heightPt = 212.6, data) {
  const categories = data?.categories || ["Q1", "Q2", "Q3", "Q4"];
  const series = data?.series || [
    { name: "Series 1", values: [4.3, 2.5, 3.5, 4.5], color: "#4472C4" },
    { name: "Series 2", values: [2.4, 4.4, 1.8, 2.8], color: "#ED7D31" },
    { name: "Series 3", values: [2, 2, 3, 5], color: "#A5A5A5" }
  ];
  const maxVal = Math.max(...series.flatMap((s) => s.values), 6);
  const svgWidth = Math.round(widthPt * 1.33);
  const svgHeight = Math.round(heightPt * 1.33);
  const padLeft = 40;
  const padBottom = 35;
  const padTop = title ? 35 : 15;
  const padRight = showLegend && legendPos === "right" ? 95 : 20;
  const plotW = Math.max(100, svgWidth - padLeft - padRight);
  const plotH = Math.max(80, svgHeight - padTop - padBottom);
  let chartContent = "";
  if (type === "column") {
    const groupW = plotW / categories.length;
    const barW = Math.max(6, groupW * 0.7 / series.length);
    categories.forEach((cat, cIdx) => {
      const groupX = padLeft + cIdx * groupW + groupW * 0.15;
      series.forEach((s, sIdx) => {
        const val = s.values[cIdx] || 0;
        const barH = val / maxVal * plotH;
        const x = groupX + sIdx * barW;
        const y = padTop + plotH - barH;
        chartContent += `
          <rect x="${x}" y="${y}" width="${barW - 1}" height="${barH}" rx="1" fill="${s.color}" />
          ${showDataLabels ? `<text x="${x + barW / 2}" y="${y - 3}" text-anchor="middle" font-size="9" fill="#475569">${val}</text>` : ""}
        `;
      });
      chartContent += `<text x="${padLeft + cIdx * groupW + groupW / 2}" y="${padTop + plotH + 16}" text-anchor="middle" font-size="10" fill="#64748B">${cat}</text>`;
    });
  } else if (type === "bar") {
    const groupH = plotH / categories.length;
    const barH = Math.max(6, groupH * 0.7 / series.length);
    categories.forEach((cat, cIdx) => {
      const groupY = padTop + cIdx * groupH + groupH * 0.15;
      series.forEach((s, sIdx) => {
        const val = s.values[cIdx] || 0;
        const barW = val / maxVal * plotW;
        const y = groupY + sIdx * barH;
        chartContent += `
          <rect x="${padLeft}" y="${y}" width="${barW}" height="${barH - 1}" rx="1" fill="${s.color}" />
          ${showDataLabels ? `<text x="${padLeft + barW + 4}" y="${y + barH - 2}" font-size="9" fill="#475569">${val}</text>` : ""}
        `;
      });
      chartContent += `<text x="${padLeft - 6}" y="${groupY + groupH / 2}" text-anchor="end" font-size="10" fill="#64748B">${cat}</text>`;
    });
  } else if (type === "line" || type === "area") {
    const stepX = plotW / Math.max(1, categories.length - 1);
    series.forEach((s) => {
      const pts = categories.map((_, cIdx) => {
        const val = s.values[cIdx] || 0;
        const x = padLeft + cIdx * stepX;
        const y = padTop + plotH - val / maxVal * plotH;
        return `${x},${y}`;
      }).join(" ");
      if (type === "area") {
        const areaPts = `${padLeft},${padTop + plotH} ${pts} ${padLeft + (categories.length - 1) * stepX},${padTop + plotH}`;
        chartContent += `<polygon points="${areaPts}" fill="${s.color}" opacity="0.25" />`;
      }
      chartContent += `<polyline points="${pts}" fill="none" stroke="${s.color}" stroke-width="2.5" />`;
      categories.forEach((_, cIdx) => {
        const val = s.values[cIdx] || 0;
        const x = padLeft + cIdx * stepX;
        const y = padTop + plotH - val / maxVal * plotH;
        chartContent += `<circle cx="${x}" cy="${y}" r="3.5" fill="#FFFFFF" stroke="${s.color}" stroke-width="2" />`;
      });
    });
    categories.forEach((cat, cIdx) => {
      chartContent += `<text x="${padLeft + cIdx * stepX}" y="${padTop + plotH + 16}" text-anchor="middle" font-size="10" fill="#64748B">${cat}</text>`;
    });
  } else if (type === "pie" || type === "doughnut") {
    const cx = padLeft + plotW / 2;
    const cy = padTop + plotH / 2;
    const radius = Math.min(plotW, plotH) / 2.2;
    const innerRadius = type === "doughnut" ? radius * 0.55 : 0;
    const s = series[0] || { values: [30, 20, 25, 25] };
    const total = s.values.reduce((a, b) => a + b, 0) || 1;
    let startAngle = 0;
    categories.forEach((_, cIdx) => {
      const sliceVal = s.values[cIdx] || 1;
      const angle = sliceVal / total * 2 * Math.PI;
      const endAngle = startAngle + angle;
      const x1 = cx + radius * Math.cos(startAngle);
      const y1 = cy + radius * Math.sin(startAngle);
      const x2 = cx + radius * Math.cos(endAngle);
      const y2 = cy + radius * Math.sin(endAngle);
      const largeArc = angle > Math.PI ? 1 : 0;
      const color = series[cIdx % series.length]?.color || "#4472C4";
      if (type === "doughnut") {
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
  let legendSvg = "";
  if (showLegend) {
    if (legendPos === "right") {
      const legX = svgWidth - padRight + 12;
      series.forEach((s, idx) => {
        const legY = padTop + 15 + idx * 18;
        legendSvg += `
          <rect x="${legX}" y="${legY}" width="10" height="10" rx="1.5" fill="${s.color}" />
          <text x="${legX + 15}" y="${legY + 9}" font-size="10" fill="#475569">${s.name}</text>
        `;
      });
    } else {
      const legY = legendPos === "top" ? 18 : svgHeight - 8;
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
    ${title ? `<text x="${svgWidth / 2}" y="20" text-anchor="middle" font-size="13" font-weight="600" fill="#1E293B">${title}</text>` : ""}
    <!-- Gridlines -->
    <line x1="${padLeft}" y1="${padTop}" x2="${padLeft + plotW}" y2="${padTop}" stroke="#E2E8F0" stroke-dasharray="2 2" />
    <line x1="${padLeft}" y1="${padTop + plotH / 2}" x2="${padLeft + plotW}" y2="${padTop + plotH / 2}" stroke="#E2E8F0" stroke-dasharray="2 2" />
    <line x1="${padLeft}" y1="${padTop + plotH}" x2="${padLeft + plotW}" y2="${padTop + plotH}" stroke="#CBD5E1" stroke-width="1.2" />
    ${chartContent}
    ${legendSvg}
  </svg>
</div>`;
}

// src/lib/designThemes.ts
var OFFICE_THEMES = [
  {
    id: "office",
    name: "Office",
    primaryColor: "#185ABD",
    colors: ["#4472C4", "#ED7D31", "#A5A5A5", "#FFC000", "#5B9BD5", "#70AD47"],
    headingFont: "Aptos Display, Calibri, sans-serif",
    bodyFont: "Aptos, Calibri, sans-serif",
    cardBannerColor: "#2B579A"
  },
  {
    id: "facet",
    name: "Facet",
    primaryColor: "#97C434",
    colors: ["#97C434", "#8FAADC", "#61A375", "#E5AC44", "#4480A3", "#B87654"],
    headingFont: "Century Gothic, sans-serif",
    bodyFont: "Century Gothic, sans-serif",
    cardBannerColor: "#7AA326"
  },
  {
    id: "integral",
    name: "Integral",
    primaryColor: "#005A70",
    colors: ["#005A70", "#1F777D", "#67B0A8", "#E2B007", "#E4701E", "#92443E"],
    headingFont: "Aptos Display, sans-serif",
    bodyFont: "Aptos, sans-serif",
    cardBannerColor: "#005A70"
  },
  {
    id: "ion",
    name: "Ion",
    primaryColor: "#E84C3D",
    colors: ["#E84C3D", "#F17A37", "#FDB813", "#E85E64", "#9453A7", "#5C62AC"],
    headingFont: "Century Gothic, sans-serif",
    bodyFont: "Century Gothic, sans-serif",
    cardBannerColor: "#C0392B"
  },
  {
    id: "ion_boardroom",
    name: "Ion Boardroom",
    primaryColor: "#800080",
    colors: ["#800080", "#9333EA", "#A855F7", "#C084FC", "#E879F9", "#F472B6"],
    headingFont: "Century Gothic, sans-serif",
    bodyFont: "Century Gothic, sans-serif",
    cardBannerColor: "#6B21A8"
  },
  {
    id: "organic",
    name: "Organic",
    primaryColor: "#604A0E",
    colors: ["#604A0E", "#7E6514", "#B49B37", "#8B5E3C", "#4B6E40", "#5C755E"],
    headingFont: "Garamond, serif",
    bodyFont: "Garamond, serif",
    cardBannerColor: "#785A12"
  },
  {
    id: "retrospect",
    name: "Retrospect",
    primaryColor: "#C0804D",
    colors: ["#5E5B52", "#928B81", "#C0804D", "#4E8088", "#C75841", "#DE9E43"],
    headingFont: "Georgia, serif",
    bodyFont: "Georgia, serif",
    cardBannerColor: "#A0683A"
  },
  {
    id: "slice",
    name: "Slice",
    primaryColor: "#006699",
    colors: ["#006699", "#3399CC", "#66B2FF", "#004C80", "#336699", "#003366"],
    headingFont: "Century Gothic, sans-serif",
    bodyFont: "Century Gothic, sans-serif",
    cardBannerColor: "#0083B0"
  },
  {
    id: "wisp",
    name: "Wisp",
    primaryColor: "#7C9885",
    colors: ["#4A5B4E", "#7C9885", "#A2B9A6", "#80735E", "#BFA78A", "#D6C4B2"],
    headingFont: "Century Gothic, sans-serif",
    bodyFont: "Century Gothic, sans-serif",
    cardBannerColor: "#5C7464"
  },
  {
    id: "banded",
    name: "Banded",
    primaryColor: "#1B365D",
    colors: ["#1B365D", "#3B6E8C", "#6D98BA", "#C57B57", "#E2847A", "#3A506B"],
    headingFont: "Aptos Display, sans-serif",
    bodyFont: "Aptos, sans-serif",
    cardBannerColor: "#1A365D"
  },
  {
    id: "basis",
    name: "Basis",
    primaryColor: "#2E4057",
    colors: ["#2E4057", "#048A81", "#545E56", "#877666", "#A6808C", "#EAE0D5"],
    headingFont: "Georgia, serif",
    bodyFont: "Georgia, serif",
    cardBannerColor: "#2E4057"
  },
  {
    id: "berlin",
    name: "Berlin",
    primaryColor: "#C0392B",
    colors: ["#C0392B", "#E67E22", "#D35400", "#8E44AD", "#2980B9", "#27AE60"],
    headingFont: "Trebuchet MS, sans-serif",
    bodyFont: "Trebuchet MS, sans-serif",
    cardBannerColor: "#B03A2E"
  },
  {
    id: "celestial",
    name: "Celestial",
    primaryColor: "#6B2D5C",
    colors: ["#4A154B", "#6B2D5C", "#8C489F", "#F08CAE", "#4392F1", "#E8C547"],
    headingFont: "Aptos Display, sans-serif",
    bodyFont: "Aptos, sans-serif",
    cardBannerColor: "#5B224E"
  },
  {
    id: "circuit",
    name: "Circuit",
    primaryColor: "#008080",
    colors: ["#008080", "#00A896", "#028090", "#05668D", "#02C39A", "#2EC4B6"],
    headingFont: "Century Gothic, sans-serif",
    bodyFont: "Century Gothic, sans-serif",
    cardBannerColor: "#007070"
  },
  {
    id: "damask",
    name: "Damask",
    primaryColor: "#800020",
    colors: ["#800020", "#A83244", "#C75B6C", "#DDA7A5", "#8B7355", "#CDBA96"],
    headingFont: "Georgia, serif",
    bodyFont: "Georgia, serif",
    cardBannerColor: "#6E001B"
  },
  {
    id: "depth",
    name: "Depth",
    primaryColor: "#325D6B",
    colors: ["#1A3644", "#325D6B", "#4B8594", "#6BB0BE", "#9BD6E2", "#7AA095"],
    headingFont: "Aptos Display, sans-serif",
    bodyFont: "Aptos, sans-serif",
    cardBannerColor: "#2B515E"
  },
  {
    id: "dividend",
    name: "Dividend",
    primaryColor: "#0E4749",
    colors: ["#0E4749", "#002626", "#95C623", "#E55812", "#EFE7DA", "#D1495B"],
    headingFont: "Times New Roman, serif",
    bodyFont: "Times New Roman, serif",
    cardBannerColor: "#0C3D3E"
  },
  {
    id: "droplet",
    name: "Droplet",
    primaryColor: "#2E5984",
    colors: ["#1E3F66", "#2E5984", "#528AAE", "#73A5C6", "#BCD5E6", "#007791"],
    headingFont: "Aptos Display, sans-serif",
    bodyFont: "Aptos, sans-serif",
    cardBannerColor: "#264B70"
  },
  {
    id: "frame",
    name: "Frame",
    primaryColor: "#A0522D",
    colors: ["#8B4513", "#A0522D", "#CD853F", "#D2691E", "#F4A460", "#DEB887"],
    headingFont: "Georgia, serif",
    bodyFont: "Georgia, serif",
    cardBannerColor: "#8E4826"
  },
  {
    id: "main_event",
    name: "Main Event",
    primaryColor: "#B22222",
    colors: ["#1C1C1C", "#B22222", "#DC143C", "#4F4F4F", "#808080", "#A9A9A9"],
    headingFont: "Arial Black, Arial, sans-serif",
    bodyFont: "Arial, sans-serif",
    cardBannerColor: "#1A1A1A"
  },
  {
    id: "mesh",
    name: "Mesh",
    primaryColor: "#7A8E4C",
    colors: ["#5B6B38", "#7A8E4C", "#9BB562", "#B9CD83", "#D7E4AB", "#827717"],
    headingFont: "Trebuchet MS, sans-serif",
    bodyFont: "Trebuchet MS, sans-serif",
    cardBannerColor: "#687A40"
  },
  {
    id: "metropolitan",
    name: "Metropolitan",
    primaryColor: "#607D8B",
    colors: ["#465866", "#607D8B", "#90A4AE", "#CFD8DC", "#37474F", "#546E7A"],
    headingFont: "Aptos Display, sans-serif",
    bodyFont: "Aptos, sans-serif",
    cardBannerColor: "#546E7A"
  },
  {
    id: "parallax",
    name: "Parallax",
    primaryColor: "#C94A29",
    colors: ["#8D230F", "#C94A29", "#D97D54", "#E9B29C", "#F4DCD0", "#A04000"],
    headingFont: "Aptos Display, sans-serif",
    bodyFont: "Aptos, sans-serif",
    cardBannerColor: "#B03E20"
  },
  {
    id: "quotable",
    name: "Quotable",
    primaryColor: "#008080",
    colors: ["#2F4F4F", "#008080", "#20B2AA", "#5F9EA0", "#4682B4", "#708090"],
    headingFont: "Georgia, serif",
    bodyFont: "Georgia, serif",
    cardBannerColor: "#006E6E"
  },
  {
    id: "savon",
    name: "Savon",
    primaryColor: "#40916C",
    colors: ["#2D6A4F", "#40916C", "#52B788", "#74C69D", "#95D5B2", "#B7E4C7"],
    headingFont: "Aptos Display, sans-serif",
    bodyFont: "Aptos, sans-serif",
    cardBannerColor: "#347C5C"
  },
  {
    id: "slate",
    name: "Slate",
    primaryColor: "#34495E",
    colors: ["#34495E", "#2C3E50", "#7F8C8D", "#95A5A6", "#BDC3C7", "#1ABC9C"],
    headingFont: "Aptos Display, sans-serif",
    bodyFont: "Aptos, sans-serif",
    cardBannerColor: "#2C3E50"
  },
  {
    id: "vapor_trail",
    name: "Vapor Trail",
    primaryColor: "#007ACC",
    colors: ["#007ACC", "#0098FF", "#40B4FF", "#80D0FF", "#BFE6FF", "#005999"],
    headingFont: "Century Gothic, sans-serif",
    bodyFont: "Century Gothic, sans-serif",
    cardBannerColor: "#006BB3"
  },
  {
    id: "view",
    name: "View",
    primaryColor: "#6D5B4F",
    colors: ["#4A3B32", "#6D5B4F", "#958172", "#BCAC9B", "#DFD7C9", "#8C6D58"],
    headingFont: "Aptos Display, sans-serif",
    bodyFont: "Aptos, sans-serif",
    cardBannerColor: "#5C4D43"
  },
  {
    id: "wood_type",
    name: "Wood Type",
    primaryColor: "#8B0000",
    colors: ["#8B0000", "#A52A2A", "#B22222", "#800000", "#C04000", "#D2691E"],
    headingFont: "Georgia, serif",
    bodyFont: "Georgia, serif",
    cardBannerColor: "#780000"
  }
];
var DOCUMENT_STYLE_SETS = [
  {
    id: "default",
    name: "Default",
    description: "Clean modern layout with bold accent title and crisp headings",
    titleFont: "Aptos Display, Calibri, sans-serif",
    titleCase: "normal",
    titleWeight: "font-semibold",
    titleColorType: "dark",
    heading1Font: "Aptos, Calibri, sans-serif",
    heading1Weight: "font-semibold",
    heading1ColorType: "primary"
  },
  {
    id: "casual",
    name: "Casual",
    description: "Relaxed, friendly typography with warm serif accents",
    titleFont: "Georgia, serif",
    titleCase: "normal",
    titleWeight: "font-normal",
    titleColorType: "dark",
    heading1Font: "Georgia, serif",
    heading1Weight: "font-semibold",
    heading1ColorType: "primary"
  },
  {
    id: "centered",
    name: "Centered",
    description: "Centered uppercase title with accent underline bar",
    titleFont: "Aptos Display, sans-serif",
    titleCase: "uppercase",
    titleWeight: "font-bold",
    titleColorType: "dark",
    heading1Font: "Aptos, sans-serif",
    heading1Weight: "font-semibold",
    heading1ColorType: "primary",
    isCentered: true,
    hasHeadingUnderline: true
  },
  {
    id: "chic",
    name: "Chic",
    description: "High elegance, light serif title with spacious letter tracking",
    titleFont: "Georgia, Garamond, serif",
    titleCase: "normal",
    titleWeight: "font-light",
    titleColorType: "dark",
    heading1Font: "Georgia, serif",
    heading1Weight: "font-normal",
    heading1ColorType: "primary",
    isItalicHeading: true
  },
  {
    id: "distinctive",
    name: "Distinctive",
    description: "Bold colored left border accent on titles and section headers",
    titleFont: "Aptos Display, sans-serif",
    titleCase: "normal",
    titleWeight: "font-bold",
    titleColorType: "dark",
    heading1Font: "Aptos, sans-serif",
    heading1Weight: "font-semibold",
    heading1ColorType: "primary",
    hasHeadingLeftBar: true
  },
  {
    id: "elegant",
    name: "Elegant",
    description: "Classic Garamond styling with delicate rule dividers",
    titleFont: "Garamond, Georgia, serif",
    titleCase: "normal",
    titleWeight: "font-normal",
    titleColorType: "dark",
    heading1Font: "Garamond, Georgia, serif",
    heading1Weight: "font-semibold",
    heading1ColorType: "dark",
    hasRulesAboveBelow: true
  },
  {
    id: "formal",
    name: "Formal",
    description: "Traditional corporate typography with structured hierarchy",
    titleFont: "Times New Roman, serif",
    titleCase: "uppercase",
    titleWeight: "font-bold",
    titleColorType: "dark",
    heading1Font: "Times New Roman, serif",
    heading1Weight: "font-bold",
    heading1ColorType: "dark"
  },
  {
    id: "lines_distinctive",
    name: "Lines (Distinctive)",
    description: "Framed with colored accent lines spanning above and below",
    titleFont: "Aptos Display, sans-serif",
    titleCase: "normal",
    titleWeight: "font-bold",
    titleColorType: "dark",
    heading1Font: "Aptos, sans-serif",
    heading1Weight: "font-semibold",
    heading1ColorType: "primary",
    hasRulesAboveBelow: true
  },
  {
    id: "lines_simple",
    name: "Lines (Simple)",
    description: "Section headings accented with a clean horizontal underline",
    titleFont: "Aptos Display, sans-serif",
    titleCase: "normal",
    titleWeight: "font-semibold",
    titleColorType: "dark",
    heading1Font: "Aptos, sans-serif",
    heading1Weight: "font-semibold",
    heading1ColorType: "primary",
    hasHeadingUnderline: true
  },
  {
    id: "minimal",
    name: "Minimal",
    description: "Understated Swiss typography with clean sans-serif spacing",
    titleFont: "Arial, sans-serif",
    titleCase: "normal",
    titleWeight: "font-normal",
    titleColorType: "dark",
    heading1Font: "Arial, sans-serif",
    heading1Weight: "font-semibold",
    heading1ColorType: "dark"
  },
  {
    id: "modern",
    name: "Modern",
    description: "Vibrant geometric typography with colored heading text",
    titleFont: "Century Gothic, sans-serif",
    titleCase: "normal",
    titleWeight: "font-bold",
    titleColorType: "primary",
    heading1Font: "Century Gothic, sans-serif",
    heading1Weight: "font-semibold",
    heading1ColorType: "primary"
  },
  {
    id: "shaded",
    name: "Shaded",
    description: "Soft tinted background block for major titles and headings",
    titleFont: "Aptos Display, sans-serif",
    titleCase: "normal",
    titleWeight: "font-bold",
    titleColorType: "dark",
    heading1Font: "Aptos, sans-serif",
    heading1Weight: "font-semibold",
    heading1ColorType: "primary",
    hasTitleBanner: true,
    titleBannerBg: "rgba(24, 90, 189, 0.08)"
  },
  {
    id: "streamlined",
    name: "Streamlined",
    description: "Contemporary tech documentation look with compact headers",
    titleFont: "Trebuchet MS, sans-serif",
    titleCase: "normal",
    titleWeight: "font-bold",
    titleColorType: "dark",
    heading1Font: "Trebuchet MS, sans-serif",
    heading1Weight: "font-semibold",
    heading1ColorType: "primary"
  },
  {
    id: "block_orange",
    name: "Block (Banner)",
    description: "Bold solid color block banner for the title (as shown in Word gallery)",
    titleFont: "Aptos Display, Arial, sans-serif",
    titleCase: "normal",
    titleWeight: "font-bold",
    titleColorType: "white",
    heading1Font: "Aptos, sans-serif",
    heading1Weight: "font-semibold",
    heading1ColorType: "accent",
    hasTitleBanner: true,
    titleBannerBg: "#ED7D31"
  },
  {
    id: "black_white",
    name: "Black & White",
    description: "Timeless monochrome high-contrast document styling",
    titleFont: "Georgia, serif",
    titleCase: "normal",
    titleWeight: "font-bold",
    titleColorType: "dark",
    heading1Font: "Georgia, serif",
    heading1Weight: "font-bold",
    heading1ColorType: "dark",
    hasHeadingUnderline: true
  }
];
var COLOR_PALETTES = [
  { id: "office", name: "Office", colors: ["#4472C4", "#ED7D31", "#A5A5A5", "#FFC000", "#5B9BD5", "#70AD47"] },
  { id: "office_2007_2010", name: "Office 2007 - 2010", colors: ["#4F81BD", "#F79646", "#9CBB58", "#8064A2", "#4BACC6", "#C0504D"] },
  { id: "grayscale", name: "Grayscale", colors: ["#000000", "#404040", "#737373", "#A6A6A6", "#D9D9D9", "#F2F2F2"] },
  { id: "warm_grayscale", name: "Warm Grayscale", colors: ["#282624", "#55514E", "#847D78", "#B3ABA4", "#D4CDC7", "#ECE7E3"] },
  { id: "apex", name: "Apex", colors: ["#CE6B5D", "#697B89", "#C2AC8A", "#A3685C", "#586A7A", "#9B8563"] },
  { id: "aspect", name: "Aspect", colors: ["#F07C38", "#5D85A6", "#D68846", "#8FA8C2", "#C7753A", "#4A6F8F"] },
  { id: "blue", name: "Blue", colors: ["#2E75B6", "#5B9BD5", "#41719C", "#1F4E79", "#9DC3E6", "#BDD7EE"] },
  { id: "blue_green", name: "Blue Green", colors: ["#009999", "#2E75B6", "#41B5B5", "#5B9BD5", "#006666", "#1F4E79"] },
  { id: "blue_warm", name: "Blue Warm", colors: ["#0070C0", "#002060", "#41719C", "#1F4E79", "#2E75B6", "#5B9BD5"] },
  { id: "green", name: "Green", colors: ["#548235", "#70AD47", "#385723", "#A9D18E", "#223616", "#C5E0B4"] },
  { id: "green_yellow", name: "Green Yellow", colors: ["#70AD47", "#B5D333", "#548235", "#C5E0B4", "#92B527", "#E2F0D9"] },
  { id: "orange", name: "Orange", colors: ["#C65911", "#ED7D31", "#833C0C", "#F4B183", "#542607", "#F8CBAD"] },
  { id: "orange_red", name: "Orange Red", colors: ["#C00000", "#ED7D31", "#800000", "#F4B183", "#500000", "#F8CBAD"] },
  { id: "red", name: "Red", colors: ["#C00000", "#FF0000", "#800000", "#FF6666", "#500000", "#FFB3B3"] },
  { id: "red_violet", name: "Red Violet", colors: ["#7030A0", "#C00000", "#4A1D6B", "#FF0000", "#2E1143", "#800000"] },
  { id: "violet", name: "Violet", colors: ["#7030A0", "#9933FF", "#4A1D6B", "#BF80FF", "#2E1143", "#DFBFEE"] },
  { id: "violet_ii", name: "Violet II", colors: ["#4B0082", "#7030A0", "#310055", "#9933FF", "#1E0033", "#BF80FF"] },
  { id: "yellow", name: "Yellow", colors: ["#FFC000", "#FFD966", "#BF9000", "#FFE699", "#7F6000", "#FFF2CC"] }
];
var FONT_PAIRINGS = [
  { id: "office", name: "Office", headingFont: "Aptos Display", bodyFont: "Aptos", category: "Modern Office" },
  { id: "calibri", name: "Calibri", headingFont: "Calibri Light", bodyFont: "Calibri", category: "Classic Office" },
  { id: "arial", name: "Arial", headingFont: "Arial Black", bodyFont: "Arial", category: "Clean Sans" },
  { id: "century_gothic", name: "Century Gothic", headingFont: "Century Gothic", bodyFont: "Century Gothic", category: "Geometric Sans" },
  { id: "garamond", name: "Garamond", headingFont: "Garamond", bodyFont: "Garamond", category: "Traditional Serif" },
  { id: "georgia", name: "Georgia", headingFont: "Georgia", bodyFont: "Georgia", category: "Editorial Serif" },
  { id: "trebuchet", name: "Trebuchet MS", headingFont: "Trebuchet MS", bodyFont: "Trebuchet MS", category: "Humanist Sans" },
  { id: "times", name: "Times New Roman", headingFont: "Times New Roman", bodyFont: "Times New Roman", category: "Formal Serif" },
  { id: "franklin", name: "Franklin Gothic", headingFont: "Franklin Gothic Medium", bodyFont: "Franklin Gothic Book", category: "Bold Editorial" },
  { id: "candara", name: "Candara", headingFont: "Candara", bodyFont: "Candara", category: "Casual Sans" },
  { id: "corbel", name: "Corbel", headingFont: "Corbel", bodyFont: "Corbel", category: "Compact Sans" }
];
var PARAGRAPH_SPACING_PRESETS = [
  {
    id: "none",
    name: "No Paragraph Space",
    beforePt: 0,
    afterPt: 0,
    lineHeight: 1,
    description: "Before: 0 pt, After: 0 pt, Line Spacing: 1.0"
  },
  {
    id: "compact",
    name: "Compact",
    beforePt: 0,
    afterPt: 4,
    lineHeight: 1,
    description: "Before: 0 pt, After: 4 pt, Line Spacing: 1.0"
  },
  {
    id: "tight",
    name: "Tight",
    beforePt: 0,
    afterPt: 6,
    lineHeight: 1.15,
    description: "Before: 0 pt, After: 6 pt, Line Spacing: 1.15"
  },
  {
    id: "open",
    name: "Open",
    beforePt: 0,
    afterPt: 10,
    lineHeight: 1.15,
    description: "Before: 0 pt, After: 10 pt, Line Spacing: 1.15"
  },
  {
    id: "relaxed",
    name: "Relaxed",
    beforePt: 0,
    afterPt: 12,
    lineHeight: 1.25,
    description: "Before: 0 pt, After: 12 pt, Line Spacing: 1.25"
  },
  {
    id: "double",
    name: "Double",
    beforePt: 0,
    afterPt: 12,
    lineHeight: 2,
    description: "Before: 0 pt, After: 12 pt, Line Spacing: 2.0"
  }
];

// src/services/nativeDocxEngine.ts
var TWIPS_PER_INCH = 1440;
var PX_PER_INCH = 96;
function twipsToPx(twips) {
  return twips * PX_PER_INCH / TWIPS_PER_INCH;
}
function pxToTwips(px) {
  return px * TWIPS_PER_INCH / PX_PER_INCH;
}
function ptToPx(pt) {
  return pt * 96 / 72;
}
function pxToPt(px) {
  return px * 72 / 96;
}
function getPageDimensionsPx(size, orientation) {
  let w_twips = 11906;
  let h_twips = 16838;
  switch (size.toLowerCase()) {
    case "letter":
      w_twips = 12240;
      h_twips = 15840;
      break;
    case "legal":
      w_twips = 12240;
      h_twips = 20160;
      break;
    case "executive":
      w_twips = 10440;
      h_twips = 15120;
      break;
    case "a5":
      w_twips = 8390;
      h_twips = 11906;
      break;
    case "a3":
      w_twips = 16838;
      h_twips = 23812;
      break;
    case "b5":
      w_twips = 10006;
      h_twips = 14173;
      break;
    case "a4":
    default:
      w_twips = 11906;
      h_twips = 16838;
      break;
  }
  if (orientation === "landscape") {
    const temp = w_twips;
    w_twips = h_twips;
    h_twips = temp;
  }
  return {
    width: Math.round(twipsToPx(w_twips) * 10) / 10,
    height: Math.round(twipsToPx(h_twips) * 10) / 10
  };
}
var measureCanvas = null;
var measureCtx = null;
function cleanFontFamily(font) {
  if (!font) return "Calibri";
  return font.replace(/\s*\([^)]*\)/g, "").trim() || "Calibri";
}
function measureText(text, fontFamily, fontSizePt, bold = false, italic = false) {
  if (typeof window === "undefined") return text.length * 8;
  if (!measureCanvas) {
    measureCanvas = document.createElement("canvas");
    measureCtx = measureCanvas.getContext("2d");
  }
  if (!measureCtx) return text.length * 8;
  const fontSizePx = ptToPx(fontSizePt);
  const boldStr = bold ? "bold " : "";
  const italicStr = italic ? "italic " : "";
  const cleanFamily = cleanFontFamily(fontFamily);
  measureCtx.font = `${boldStr}${italicStr}${fontSizePx}px "${cleanFamily}", Calibri, "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif`;
  return measureCtx.measureText(text).width;
}
function createDefaultRun(text = "") {
  return {
    id: `run-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    text,
    font_family: "Calibri",
    font_size_pt: 11,
    bold: false,
    italic: false,
    underline: false,
    strikethrough: false,
    subscript: false,
    superscript: false,
    color: "#000000",
    highlight: null,
    text_effect: null
  };
}
function createDefaultParagraph(text = "") {
  return {
    id: `p-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    runs: [createDefaultRun(text)],
    alignment: "left",
    indent_left_twips: 0,
    indent_right_twips: 0,
    first_line_twips: 0,
    spacing_before_twips: 0,
    spacing_after_twips: 160,
    line_spacing_multiplier: 1.15,
    list_type: null,
    heading_level: null,
    style_name: "Normal"
  };
}
function createCleanDocument() {
  return {
    id: `doc-${Date.now()}`,
    title: "Document 1",
    author: "User",
    created_at: (/* @__PURE__ */ new Date()).toISOString(),
    updated_at: (/* @__PURE__ */ new Date()).toISOString(),
    section: {
      page_size: "a4",
      orientation: "portrait",
      margins: {
        top_twips: 1440,
        bottom_twips: 1440,
        left_twips: 1440,
        right_twips: 1440
      },
      columns: 1,
      column_gap_twips: 720,
      header_text: "",
      footer_text: "",
      show_header: false,
      show_footer: false,
      page_number_format: "none",
      page_number_position: "right",
      page_color: "#FFFFFF",
      watermark: null,
      page_border: null,
      theme: "office"
    },
    body: [
      {
        type: "paragraph",
        data: createDefaultParagraph("")
      }
    ]
  };
}
function layoutDocxDocument(doc) {
  const { width: pageWidthPx, height: pageHeightPx } = getPageDimensionsPx(
    doc.section.page_size,
    doc.section.orientation
  );
  const marginLeftPx = Math.max(36, twipsToPx(doc.section.margins.left_twips));
  const marginRightPx = Math.max(36, twipsToPx(doc.section.margins.right_twips));
  const marginTopPx = Math.max(36, twipsToPx(doc.section.margins.top_twips));
  const marginBottomPx = Math.max(36, twipsToPx(doc.section.margins.bottom_twips));
  const totalContentWidth = Math.max(200, pageWidthPx - marginLeftPx - marginRightPx);
  const totalContentHeight = Math.max(200, pageHeightPx - marginTopPx - marginBottomPx);
  const numColumns = Math.max(1, doc.section.columns || 1);
  const columnGapPx = twipsToPx(doc.section.column_gap_twips || 720);
  const columnWidthPx = numColumns > 1 ? (totalContentWidth - columnGapPx * (numColumns - 1)) / numColumns : totalContentWidth;
  const pages = [];
  function createNewPage() {
    const pageIndex = pages.length;
    const newPage = {
      page_index: pageIndex,
      width_px: pageWidthPx,
      height_px: pageHeightPx,
      bg_color: doc.section.page_color || "#FFFFFF",
      header_text: doc.section.show_header ? doc.section.header_text : "",
      footer_text: doc.section.show_footer ? doc.section.footer_text : "",
      page_number_text: "",
      page_number_x: pageWidthPx - marginRightPx,
      page_number_y: pageHeightPx - marginBottomPx / 2,
      items: [],
      comments: []
    };
    if (doc.section.watermark && doc.section.watermark.enabled && doc.section.watermark.text) {
      newPage.watermark = {
        text: doc.section.watermark.text,
        font: doc.section.watermark.font || "Calibri",
        font_size_px: ptToPx(doc.section.watermark.fontSize || 72),
        color: doc.section.watermark.color || "#CBD5E1",
        opacity: doc.section.watermark.opacity ?? 0.15,
        layout: doc.section.watermark.layout || "diagonal",
        x: pageWidthPx / 2,
        y: pageHeightPx / 2,
        angle_rad: doc.section.watermark.layout === "diagonal" ? -Math.PI / 4 : 0
      };
    }
    if (doc.section.page_border && doc.section.page_border.enabled) {
      const pb = doc.section.page_border;
      const applyTo = pb.applyTo || "all_pages";
      const pageIndex2 = pages.length;
      const shouldApply = applyTo === "all_pages" || applyTo === "first_page" && pageIndex2 === 0 || applyTo === "except_first" && pageIndex2 > 0;
      if (shouldApply && pb.style !== "none") {
        const measureFrom = pb.measureFrom || "edge";
        const topPt = pb.topDistancePt ?? pb.distancePt ?? 18;
        const btmPt = pb.bottomDistancePt ?? pb.distancePt ?? 18;
        const leftPt = pb.leftDistancePt ?? pb.distancePt ?? 18;
        const rightPt = pb.rightDistancePt ?? pb.distancePt ?? 18;
        let borderX = ptToPx(leftPt);
        let borderY = ptToPx(topPt);
        let borderW = pageWidthPx - borderX - ptToPx(rightPt);
        let borderH = pageHeightPx - borderY - ptToPx(btmPt);
        if (measureFrom === "text") {
          const marginLPx = twipsToPx(doc.section.margins.left_twips);
          const marginRPx = twipsToPx(doc.section.margins.right_twips);
          const marginTPx = twipsToPx(doc.section.margins.top_twips);
          const marginBPx = twipsToPx(doc.section.margins.bottom_twips);
          borderX = Math.max(12, marginLPx - ptToPx(leftPt));
          borderY = Math.max(12, marginTPx - ptToPx(topPt));
          const rightEdge = Math.min(pageWidthPx - 12, pageWidthPx - marginRPx + ptToPx(rightPt));
          const btmEdge = Math.min(pageHeightPx - 12, pageHeightPx - marginBPx + ptToPx(btmPt));
          borderW = Math.max(50, rightEdge - borderX);
          borderH = Math.max(50, btmEdge - borderY);
        }
        newPage.page_border = {
          x: borderX,
          y: borderY,
          width: borderW,
          height: borderH,
          color: pb.color || "#000000",
          width_px: ptToPx(pb.widthPt || 1.5),
          style: pb.lineStyle || pb.style || "solid",
          artStyle: pb.style === "art" ? pb.artStyle || "gold_frame" : void 0,
          edges: pb.edges || { top: true, bottom: true, left: true, right: true },
          shadow: pb.style === "shadow",
          threeD: pb.style === "3d"
        };
      }
    }
    pages.push(newPage);
    return newPage;
  }
  let currentPage = createNewPage();
  const placedCommentIds = /* @__PURE__ */ new Set();
  let currentColumn = 0;
  let cursorY = marginTopPx;
  function advanceToNextPageOrColumn() {
    if (currentColumn + 1 < numColumns) {
      currentColumn += 1;
      cursorY = marginTopPx;
    } else {
      currentPage = createNewPage();
      currentColumn = 0;
      cursorY = marginTopPx;
    }
  }
  function getColumnLeft(colIdx) {
    return marginLeftPx + colIdx * (columnWidthPx + columnGapPx);
  }
  let listNumberCounter = 0;
  for (let blockIdx = 0; blockIdx < doc.body.length; blockIdx++) {
    const block = doc.body[blockIdx];
    if (block.type === "paragraph") {
      if (block.data.list_type === "number") {
        listNumberCounter++;
      } else {
        listNumberCounter = 0;
      }
    } else {
      listNumberCounter = 0;
    }
    if (block.type === "page_break") {
      if (block.breakPage) {
        currentPage = createNewPage();
        currentColumn = 0;
        cursorY = marginTopPx;
        continue;
      } else {
        const style = block.style || "dotted";
        if (cursorY + 32 > marginTopPx + totalContentHeight) {
          advanceToNextPageOrColumn();
        }
        const colLeft = getColumnLeft(currentColumn);
        const colW = columnWidthPx;
        const lineY = cursorY + 14;
        const badgeW = 130;
        const badgeH = 18;
        const badgeX = Math.round(colLeft + (colW - badgeW) / 2);
        const badgeY = Math.round(lineY - badgeH / 2);
        currentPage.items.push({
          type: "Line",
          x1: colLeft,
          y1: lineY,
          x2: badgeX - 8,
          y2: lineY,
          stroke_color: "#94a3b8",
          stroke_width: style === "solid" ? 2 : 1.5,
          dashed: style === "dotted"
        });
        currentPage.items.push({
          type: "Rect",
          x: badgeX,
          y: badgeY,
          width: badgeW,
          height: badgeH,
          fill_color: "#f8fafc",
          stroke_color: "#cbd5e1",
          stroke_width: 1
        });
        const badgeText = style === "solid" ? "\u2014 Page Break \u2014" : "\xB7\xB7\xB7 Page Break \xB7\xB7\xB7";
        currentPage.items.push({
          type: "Text",
          id: `pb_${blockIdx}`,
          x: badgeX + 12,
          y: badgeY + 13,
          text: badgeText,
          font_family: "monospace",
          font_size_px: 10,
          bold: true,
          italic: false,
          underline: false,
          strikethrough: false,
          color: "#64748b",
          block_idx: blockIdx,
          run_idx: 0,
          char_start: 0,
          width_px: badgeW - 24,
          height_px: badgeH
        });
        currentPage.items.push({
          type: "Line",
          x1: badgeX + badgeW + 8,
          y1: lineY,
          x2: colLeft + colW,
          y2: lineY,
          stroke_color: "#94a3b8",
          stroke_width: style === "solid" ? 2 : 1.5,
          dashed: style === "dotted"
        });
        cursorY = lineY + 18;
        continue;
      }
    }
    if (block.type === "image") {
      const img = block.data;
      const displayW = Math.min(img.width_px, columnWidthPx);
      const displayH = img.height_px * displayW / (img.width_px || 1);
      if (cursorY + displayH > marginTopPx + totalContentHeight) {
        advanceToNextPageOrColumn();
      }
      const imgX = getColumnLeft(currentColumn);
      currentPage.items.push({
        type: "Image",
        id: img.id,
        x: imgX,
        y: cursorY,
        width: displayW,
        height: displayH,
        src: img.src,
        alt: img.alt || "",
        styleId: img.styleId,
        borderColor: img.borderColor,
        borderWidth: img.borderWidth,
        borderStyle: img.borderStyle,
        effectId: img.effectId,
        brightness: img.brightness,
        contrast: img.contrast,
        colorPreset: img.colorPreset,
        artisticEffect: img.artisticEffect,
        crop: img.crop,
        wrapMode: img.wrapMode,
        rotation: img.rotation,
        flipH: img.flipH,
        flipV: img.flipV,
        opacity: img.opacity,
        zIndex: img.zIndex,
        vectorSvg: img.vectorSvg
      });
      cursorY += displayH + 16;
      continue;
    }
    if (block.type === "illustration") {
      const ill = block.data;
      const displayW = Math.min(ill.width_px, columnWidthPx);
      const displayH = ill.height_px * displayW / (ill.width_px || 1);
      if (cursorY + displayH > marginTopPx + totalContentHeight) {
        advanceToNextPageOrColumn();
      }
      const illX = ill.position?.x ?? getColumnLeft(currentColumn);
      const illY = ill.position?.y ?? cursorY;
      currentPage.items.push({
        type: "Illustration",
        id: ill.id,
        illustrationType: ill.illustrationType,
        x: illX,
        y: illY,
        width: displayW,
        height: displayH,
        html: ill.html,
        data: ill.data,
        wrapMode: ill.wrapMode,
        rotation: ill.rotation,
        flipH: ill.flipH,
        flipV: ill.flipV,
        opacity: ill.opacity,
        zIndex: ill.zIndex,
        vectorSvg: ill.vectorSvg
      });
      if (!ill.position) {
        cursorY += displayH + 16;
      }
      continue;
    }
    if (block.type === "table") {
      const tbl = block.data;
      const numCols = Math.max(1, tbl.rows[0]?.cells.length || 1);
      const colWidth = columnWidthPx / numCols;
      const themeColor = tbl.theme_color || "#185ABD";
      const styleOptions = tbl.style_options || { headerRow: true, bandedRows: true };
      for (let rIdx = 0; rIdx < tbl.rows.length; rIdx++) {
        const row = tbl.rows[rIdx];
        const rowHeight = 28;
        if (cursorY + rowHeight > marginTopPx + totalContentHeight) {
          advanceToNextPageOrColumn();
        }
        const startX = getColumnLeft(currentColumn);
        for (let cIdx = 0; cIdx < row.cells.length; cIdx++) {
          const cell = row.cells[cIdx];
          const cellX = startX + cIdx * colWidth;
          let cellFill = cell.shading;
          if (!cellFill) {
            if (styleOptions.headerRow !== false && rIdx === 0) {
              cellFill = `${themeColor}22`;
            } else if (styleOptions.totalRow && rIdx === tbl.rows.length - 1) {
              cellFill = `${themeColor}15`;
            } else if (styleOptions.bandedRows && rIdx % 2 === 1) {
              cellFill = "#F8FAFC";
            } else if (styleOptions.firstColumn && cIdx === 0) {
              cellFill = `${themeColor}0D`;
            } else {
              cellFill = "#FFFFFF";
            }
          }
          currentPage.items.push({
            type: "Rect",
            x: cellX,
            y: cursorY,
            width: colWidth,
            height: rowHeight,
            fill_color: cellFill,
            stroke_color: cell.border_color || "#CBD5E1",
            stroke_width: cell.border_width_pt || 1,
            block_idx: blockIdx,
            table_cell: { row_idx: rIdx, col_idx: cIdx }
          });
          if (!cell.paragraphs || cell.paragraphs.length === 0) {
            cell.paragraphs = [createDefaultParagraph("")];
          }
          const primaryP = cell.paragraphs[0];
          if (!primaryP.runs || primaryP.runs.length === 0) {
            primaryP.runs = [createDefaultRun("")];
          }
          let totalW = 0;
          for (const r of primaryP.runs) {
            if (r.text) {
              totalW += measureText(
                r.text,
                r.font_family || "Calibri",
                r.font_size_pt || 11,
                Boolean(r.bold || rIdx === 0 && styleOptions.headerRow !== false),
                Boolean(r.italic)
              );
            }
          }
          let startRunX = cellX + 6;
          if (primaryP.alignment === "center") {
            startRunX = cellX + Math.max(6, (colWidth - totalW) / 2);
          } else if (primaryP.alignment === "right") {
            startRunX = cellX + Math.max(6, colWidth - 6 - totalW);
          }
          let cellCharOffset = 0;
          let currentRunX = startRunX;
          const baselineY = cursorY + 18;
          for (let runIdx = 0; runIdx < primaryP.runs.length; runIdx++) {
            const r = primaryP.runs[runIdx];
            const isHeaderBold = rIdx === 0 && styleOptions.headerRow !== false;
            const isTotalBold = rIdx === tbl.rows.length - 1 && styleOptions.totalRow;
            const isFirstColBold = cIdx === 0 && styleOptions.firstColumn;
            const runBold = Boolean(r.bold || isHeaderBold || isTotalBold || isFirstColBold);
            const fontPt = r.font_size_pt || 10.5;
            const fontPx = ptToPx(fontPt);
            const runW = r.text ? measureText(r.text, r.font_family || "Calibri", fontPt, runBold, Boolean(r.italic)) : 0;
            currentPage.items.push({
              type: "Text",
              id: `${cell.id}-r${runIdx}`,
              x: currentRunX,
              y: baselineY,
              text: r.text || "",
              font_family: r.font_family || "Calibri",
              font_size_px: fontPx,
              bold: runBold,
              italic: Boolean(r.italic),
              underline: Boolean(r.underline),
              strikethrough: Boolean(r.strikethrough),
              color: r.color || "#1E293B",
              highlight: r.highlight || null,
              text_effect: r.text_effect || null,
              bookmark_name: r.bookmark_name || null,
              link_url: r.link_url || null,
              comment_id: r.comment_id || null,
              block_idx: blockIdx,
              run_idx: runIdx,
              char_start: cellCharOffset,
              width_px: runW,
              height_px: 16,
              table_cell: { row_idx: rIdx, col_idx: cIdx }
            });
            currentRunX += runW;
            cellCharOffset += (r.text || "").length;
          }
        }
        cursorY += rowHeight;
      }
      cursorY += 12;
      continue;
    }
    if (block.type === "paragraph") {
      const p = block.data;
      let indentLeft = twipsToPx(p.indent_left_twips || 0);
      if (p.list_type && indentLeft < 24) {
        indentLeft = 24;
      }
      const indentRight = twipsToPx(p.indent_right_twips || 0);
      const firstLineIndent = twipsToPx(p.first_line_twips || 0);
      const spaceBefore = twipsToPx(p.spacing_before_twips || 0);
      const spaceAfter = twipsToPx(p.spacing_after_twips || 160);
      const lineMultiplier = Math.max(1, p.line_spacing_multiplier || 1.15);
      cursorY += spaceBefore;
      const hasAnyText = p.runs.some((r) => r.text.length > 0);
      if (!hasAnyText) {
        const primaryRun = p.runs[0] || createDefaultRun("");
        const fontSizePx = ptToPx(primaryRun.font_size_pt);
        const lineHeight = fontSizePx * lineMultiplier;
        if (cursorY + lineHeight > marginTopPx + totalContentHeight) {
          advanceToNextPageOrColumn();
        }
        const startX = getColumnLeft(currentColumn) + indentLeft;
        const baselineY = cursorY + fontSizePx * 0.85;
        if (p.list_type) {
          const bulletStr = p.list_type === "number" ? `${listNumberCounter}.` : "\xC3\xA2\xE2\u201A\xAC\xC2\xA2";
          const bulletW = measureText(bulletStr, "Calibri", 11, false, false);
          currentPage.items.push({
            type: "Bullet",
            x: Math.max(marginLeftPx, startX - bulletW - 6),
            y: baselineY,
            text: bulletStr,
            font_size_px: fontSizePx,
            color: "#1E293B"
          });
        }
        if (p.is_textbox || p.border && p.border !== "none" || p.background_color) {
          const pad = p.padding_pt ? ptToPx(p.padding_pt) : 8;
          const boxW = Math.max(200, columnWidthPx - indentLeft - indentRight);
          const boxH = Math.max(48, lineHeight + pad * 2);
          if (p.background_color && p.background_color !== "transparent") {
            currentPage.items.push({
              type: "Rect",
              x: startX - pad,
              y: cursorY - 2,
              width: boxW,
              height: boxH,
              fill_color: p.background_color,
              stroke_width: 0,
              block_idx: blockIdx,
              placeholder: p.placeholder || null,
              is_textbox: Boolean(p.is_textbox)
            });
          }
          if (p.border && p.border !== "none") {
            const bColor = p.border_color || "#94A3B8";
            const bWidth = p.border_width_pt ? ptToPx(p.border_width_pt) : 1.2;
            currentPage.items.push({
              type: "Rect",
              x: startX - pad,
              y: cursorY - 2,
              width: boxW,
              height: boxH,
              stroke_color: bColor,
              stroke_width: bWidth,
              block_idx: blockIdx,
              placeholder: p.placeholder || null,
              is_textbox: Boolean(p.is_textbox)
            });
          }
        }
        currentPage.items.push({
          type: "Text",
          id: `${p.id}-empty`,
          x: startX,
          y: baselineY,
          text: "",
          placeholder: p.placeholder || primaryRun.placeholder || null,
          is_textbox: Boolean(p.is_textbox),
          font_family: primaryRun.font_family,
          font_size_px: fontSizePx,
          bold: primaryRun.bold,
          italic: primaryRun.italic,
          underline: primaryRun.underline,
          strikethrough: primaryRun.strikethrough,
          color: primaryRun.color,
          highlight: primaryRun.highlight,
          text_effect: primaryRun.text_effect || null,
          block_idx: blockIdx,
          run_idx: 0,
          char_start: 0,
          width_px: 0,
          height_px: lineHeight
        });
        cursorY += (p.is_textbox ? Math.max(48, lineHeight + 16) : lineHeight) + spaceAfter;
        continue;
      }
      const lines = [];
      let curLineFrags = [];
      let curLineWidth = 0;
      let curLineMaxFontSize = 14;
      const isFirstLine = lines.length === 0;
      let effectiveMaxWidth = columnWidthPx - indentLeft - indentRight - (isFirstLine ? firstLineIndent : 0);
      effectiveMaxWidth = Math.max(100, effectiveMaxWidth);
      for (let rIdx = 0; rIdx < p.runs.length; rIdx++) {
        const run = p.runs[rIdx];
        const fontSizePx = ptToPx(run.font_size_pt);
        const text = run.text;
        let charStart = 0;
        if (text.length === 0) {
          curLineFrags.push({
            run,
            text: "",
            block_idx: blockIdx,
            run_idx: rIdx,
            char_start: 0,
            width: 0,
            fontSizePx
          });
          continue;
        }
        const words = text.split(/(?<=\s)/);
        for (const word of words) {
          if (!word) continue;
          const wordWidth = measureText(
            word,
            run.font_family,
            run.font_size_pt,
            run.bold,
            run.italic
          );
          if (curLineWidth + wordWidth > effectiveMaxWidth && curLineFrags.length > 0) {
            const lineHeight = curLineMaxFontSize * lineMultiplier;
            const isBulletLine = lines.length === 0 && (p.list_type === "bullet" || p.list_type === "number");
            const bulletStr = p.list_type === "number" ? `${listNumberCounter}.` : "\xC3\xA2\xE2\u201A\xAC\xC2\xA2";
            lines.push({
              fragments: curLineFrags,
              width: curLineWidth,
              height: lineHeight,
              ascent: curLineMaxFontSize * 0.85,
              block_idx: blockIdx,
              align: p.alignment,
              isBullet: isBulletLine,
              bulletText: bulletStr,
              bulletFontSizePx: curLineMaxFontSize
            });
            curLineFrags = [];
            curLineWidth = 0;
            curLineMaxFontSize = 14;
            effectiveMaxWidth = Math.max(100, columnWidthPx - indentLeft - indentRight);
          }
          curLineFrags.push({
            run,
            text: word,
            block_idx: blockIdx,
            run_idx: rIdx,
            char_start: charStart,
            width: wordWidth,
            fontSizePx
          });
          curLineWidth += wordWidth;
          curLineMaxFontSize = Math.max(curLineMaxFontSize, fontSizePx);
          charStart += word.length;
        }
      }
      if (curLineFrags.length > 0) {
        const lineHeight = curLineMaxFontSize * lineMultiplier;
        const isBulletLine = lines.length === 0 && (p.list_type === "bullet" || p.list_type === "number");
        const bulletStr = p.list_type === "number" ? `${listNumberCounter}.` : "\xC3\xA2\xE2\u201A\xAC\xC2\xA2";
        lines.push({
          fragments: curLineFrags,
          width: curLineWidth,
          height: lineHeight,
          ascent: curLineMaxFontSize * 0.85,
          block_idx: blockIdx,
          align: p.alignment,
          isBullet: isBulletLine,
          bulletText: bulletStr,
          bulletFontSizePx: curLineMaxFontSize
        });
      }
      for (let lIdx = 0; lIdx < lines.length; lIdx++) {
        const line = lines[lIdx];
        if (cursorY + line.height > marginTopPx + totalContentHeight) {
          advanceToNextPageOrColumn();
        }
        const colLeft = getColumnLeft(currentColumn);
        let lineX = colLeft + indentLeft + (lIdx === 0 ? firstLineIndent : 0);
        const availWidth = columnWidthPx - indentLeft - indentRight - (lIdx === 0 ? firstLineIndent : 0);
        if (line.align === "center") {
          lineX += Math.max(0, (availWidth - line.width) / 2);
        } else if (line.align === "right") {
          lineX += Math.max(0, availWidth - line.width);
        }
        if (line.isBullet) {
          const bulletW = measureText(line.bulletText || "\xC3\xA2\xE2\u201A\xAC\xC2\xA2", "Calibri", 11, false, false);
          currentPage.items.push({
            type: "Bullet",
            x: Math.max(marginLeftPx, lineX - bulletW - 6),
            y: cursorY + line.ascent,
            text: line.bulletText || "\xC3\xA2\xE2\u201A\xAC\xC2\xA2",
            font_size_px: line.bulletFontSizePx || 14,
            color: "#1E293B"
          });
        }
        let fragX = lineX;
        for (let fIdx = 0; fIdx < line.fragments.length; fIdx++) {
          const frag = line.fragments[fIdx];
          const baselineY = cursorY + line.ascent;
          currentPage.items.push({
            type: "Text",
            id: `${frag.run.id}-${lIdx}-${fIdx}`,
            x: fragX,
            y: baselineY,
            text: frag.text,
            placeholder: frag.run.placeholder || null,
            font_family: frag.run.font_family,
            font_size_px: frag.fontSizePx,
            bold: frag.run.bold,
            italic: frag.run.italic,
            underline: frag.run.underline,
            strikethrough: frag.run.strikethrough,
            color: frag.run.color,
            highlight: frag.run.highlight,
            text_effect: frag.run.text_effect || null,
            wordart_preset: frag.run.wordart_preset || null,
            bookmark_name: frag.run.bookmark_name || null,
            link_url: frag.run.link_url || null,
            comment_id: frag.run.comment_id || null,
            block_idx: frag.block_idx,
            run_idx: frag.run_idx,
            char_start: frag.char_start,
            width_px: frag.width,
            height_px: line.height
          });
          if (frag.run.comment_id && doc.comments && doc.comments[frag.run.comment_id]) {
            const commentObj = doc.comments[frag.run.comment_id];
            if (!currentPage.comments) currentPage.comments = [];
            if (!currentPage.comments.some((c) => c.id === commentObj.id)) {
              currentPage.comments.push({
                id: commentObj.id,
                author: commentObj.author,
                text: commentObj.text,
                date: commentObj.date,
                selectedText: commentObj.selectedText,
                x: Math.min(pageWidthPx - 44, fragX + frag.width + 4),
                y: baselineY - frag.fontSizePx * 0.5
              });
            }
          }
          fragX += frag.width;
        }
        if (p.background_color) {
          const pLeft = colLeft + indentLeft;
          const pRight = colLeft + columnWidthPx - indentRight;
          currentPage.items.push({
            type: "Rect",
            x: pLeft - 4,
            y: cursorY - 2,
            width: pRight - pLeft + 8,
            height: line.height + 4,
            fill_color: p.background_color,
            stroke_color: null,
            stroke_width: 0
          });
        }
        if (p.border && p.border !== "none") {
          const pLeft = colLeft + indentLeft;
          const pRight = colLeft + columnWidthPx - indentRight;
          const pTop = cursorY;
          const pBottom = cursorY + line.height;
          const strokeColor = p.border_color || "#185ABD";
          const strokeWidth = p.border_width_pt ? ptToPx(p.border_width_pt) : 1.5;
          const isDashed = p.border_style === "dashed" || p.border_style === "dotted";
          const edges = p.border_edges || {
            top: p.border === "top" || p.border === "box" || p.border === "shadow" || p.border === "custom",
            bottom: p.border === "bottom" || p.border === "box" || p.border === "shadow" || p.border === "custom",
            left: p.border === "left" || p.border === "box" || p.border === "shadow" || p.border === "custom",
            right: p.border === "right" || p.border === "box" || p.border === "shadow" || p.border === "custom"
          };
          if (edges.bottom && lIdx === lines.length - 1) {
            currentPage.items.push({
              type: "Line",
              x1: pLeft - 4,
              y1: pBottom + 2,
              x2: pRight + 4,
              y2: pBottom + 2,
              stroke_color: strokeColor,
              stroke_width: strokeWidth,
              dashed: isDashed
            });
            if (p.border === "shadow") {
              currentPage.items.push({
                type: "Line",
                x1: pLeft - 2,
                y1: pBottom + 5,
                x2: pRight + 7,
                y2: pBottom + 5,
                stroke_color: "rgba(100, 116, 139, 0.4)",
                stroke_width: strokeWidth + 1,
                dashed: false
              });
            }
          }
          if (edges.top && lIdx === 0) {
            currentPage.items.push({
              type: "Line",
              x1: pLeft - 4,
              y1: pTop - 2,
              x2: pRight + 4,
              y2: pTop - 2,
              stroke_color: strokeColor,
              stroke_width: strokeWidth,
              dashed: isDashed
            });
          }
          if (edges.left) {
            currentPage.items.push({
              type: "Line",
              x1: pLeft - 4,
              y1: pTop - (lIdx === 0 ? 2 : 0),
              x2: pLeft - 4,
              y2: pBottom + (lIdx === lines.length - 1 ? 2 : 0),
              stroke_color: strokeColor,
              stroke_width: strokeWidth,
              dashed: isDashed
            });
          }
          if (edges.right) {
            currentPage.items.push({
              type: "Line",
              x1: pRight + 4,
              y1: pTop - (lIdx === 0 ? 2 : 0),
              x2: pRight + 4,
              y2: pBottom + (lIdx === lines.length - 1 ? 2 : 0),
              stroke_color: strokeColor,
              stroke_width: strokeWidth,
              dashed: isDashed
            });
            if (p.border === "shadow") {
              currentPage.items.push({
                type: "Line",
                x1: pRight + 7,
                y1: pTop + 2,
                x2: pRight + 7,
                y2: pBottom + (lIdx === lines.length - 1 ? 5 : 0),
                stroke_color: "rgba(100, 116, 139, 0.4)",
                stroke_width: strokeWidth + 1,
                dashed: false
              });
            }
          }
        }
        cursorY += line.height;
      }
      cursorY += spaceAfter;
    }
  }
  if (doc.comments && pages.length > 0) {
    for (const comm of Object.values(doc.comments)) {
      if (!placedCommentIds.has(comm.id)) {
        placedCommentIds.add(comm.id);
        const targetPage = pages[Math.min(pages.length - 1, Math.max(0, comm.block_idx < pages.length ? comm.block_idx : 0))];
        if (!targetPage.comments) targetPage.comments = [];
        targetPage.comments.push({
          id: comm.id,
          author: comm.author,
          date: comm.date,
          text: comm.text,
          selectedText: comm.selectedText,
          x: Math.min(pageWidthPx - 36, marginLeftPx + 20),
          y: Math.max(20, marginTopPx + 20)
        });
      }
    }
  }
  const totalPageCount = pages.length;
  const numFmt = doc.section.page_number_format || "none";
  const numPos = doc.section.page_number_position || "right";
  pages.forEach((pg, index) => {
    if (numFmt && numFmt !== "none") {
      if (numFmt === "page_x_of_y") {
        pg.page_number_text = `Page ${index + 1} of ${totalPageCount}`;
      } else if (numFmt === "page_x") {
        pg.page_number_text = `Page ${index + 1}`;
      } else if (numFmt === "dashes") {
        pg.page_number_text = `- ${index + 1} -`;
      } else if (numFmt === "roman") {
        const toRoman = (num) => {
          const lookup = {
            M: 1e3,
            CM: 900,
            D: 500,
            CD: 400,
            C: 100,
            XC: 90,
            L: 50,
            XL: 40,
            X: 10,
            IX: 9,
            V: 5,
            IV: 4,
            I: 1
          };
          let roman = "";
          for (const i in lookup) {
            while (num >= lookup[i]) {
              roman += i;
              num -= lookup[i];
            }
          }
          return roman || "I";
        };
        pg.page_number_text = `Page ${toRoman(index + 1)} of ${toRoman(totalPageCount)}`;
      } else {
        pg.page_number_text = `${index + 1}`;
      }
      if (numPos === "left") {
        pg.page_number_x = marginLeftPx;
      } else if (numPos === "center") {
        pg.page_number_x = pageWidthPx / 2;
      } else {
        pg.page_number_x = pageWidthPx - marginRightPx;
      }
      pg.page_number_y = pageHeightPx - marginBottomPx / 2;
    } else {
      pg.page_number_text = "";
    }
  });
  return pages;
}
function hitTestLayout(pages, pageIdx, clickX, clickY) {
  const page = pages[pageIdx] || pages[0];
  if (!page) {
    return {
      caret: { page_index: 0, x: 96, y: 96, height: 18, visible: true },
      pos: { block_idx: 0, run_idx: 0, char_offset: 0 }
    };
  }
  const cellRect = page.items.find(
    (it) => it.type === "Rect" && it.table_cell !== void 0 && clickX >= it.x && clickX <= it.x + it.width && clickY >= it.y && clickY <= it.y + it.height
  );
  if (cellRect && cellRect.table_cell) {
    const { row_idx, col_idx } = cellRect.table_cell;
    const blockIdx = cellRect.block_idx ?? 0;
    const cellTexts = page.items.filter(
      (it) => it.type === "Text" && it.block_idx === blockIdx && it.table_cell?.row_idx === row_idx && it.table_cell?.col_idx === col_idx
    );
    if (cellTexts.length === 0 || cellTexts.length === 1 && !cellTexts[0].text) {
      return {
        caret: {
          page_index: pageIdx,
          x: cellRect.x + 6,
          y: cellRect.y + 4,
          height: 18,
          visible: true
        },
        pos: {
          block_idx: blockIdx,
          run_idx: 0,
          char_offset: 0,
          table_cell: { row_idx, col_idx }
        }
      };
    }
    let targetItem2 = cellTexts[0];
    for (const it of cellTexts) {
      if (clickX >= it.x && clickX <= it.x + it.width_px) {
        targetItem2 = it;
        break;
      }
    }
    if (!targetItem2.text) {
      return {
        caret: {
          page_index: pageIdx,
          x: targetItem2.x,
          y: targetItem2.y - targetItem2.font_size_px * 0.85,
          height: targetItem2.height_px || 18,
          visible: true
        },
        pos: {
          block_idx: blockIdx,
          run_idx: targetItem2.run_idx,
          char_offset: 0,
          table_cell: { row_idx, col_idx }
        }
      };
    }
    let charOffset2 = 0;
    let bestCaretX2 = targetItem2.x;
    let minHorizDist2 = Math.abs(clickX - targetItem2.x);
    for (let i = 1; i <= targetItem2.text.length; i++) {
      const sub = targetItem2.text.substring(0, i);
      const subWidth = measureText(
        sub,
        targetItem2.font_family,
        pxToPt(targetItem2.font_size_px),
        targetItem2.bold,
        targetItem2.italic
      );
      const charX = targetItem2.x + subWidth;
      const dist = Math.abs(clickX - charX);
      if (dist < minHorizDist2) {
        minHorizDist2 = dist;
        charOffset2 = i;
        bestCaretX2 = charX;
      }
    }
    return {
      caret: {
        page_index: pageIdx,
        x: bestCaretX2,
        y: targetItem2.y - targetItem2.font_size_px * 0.85,
        height: targetItem2.font_size_px * 1.25,
        visible: true
      },
      pos: {
        block_idx: blockIdx,
        run_idx: targetItem2.run_idx,
        char_offset: targetItem2.char_start + charOffset2,
        table_cell: { row_idx, col_idx }
      }
    };
  }
  const nonTableTextItems = page.items.filter(
    (it) => it.type === "Text" && it.table_cell === void 0
  );
  if (nonTableTextItems.length === 0) {
    const tableRects = page.items.filter(
      (it) => it.type === "Rect" && it.table_cell !== void 0
    );
    if (tableRects.length > 0) {
      const minTableY = Math.min(...tableRects.map((r) => r.y));
      const maxTableY = Math.max(...tableRects.map((r) => r.y + r.height));
      const tblBlockIdx = tableRects[0].block_idx ?? 0;
      if (clickY < minTableY) {
        return {
          caret: { page_index: pageIdx, x: 96, y: Math.max(96, minTableY - 24), height: 18, visible: true },
          pos: { block_idx: Math.max(0, tblBlockIdx - 1), run_idx: 0, char_offset: 0, table_cell: void 0 }
        };
      } else {
        return {
          caret: { page_index: pageIdx, x: 96, y: maxTableY + 12, height: 18, visible: true },
          pos: { block_idx: tblBlockIdx + 1, run_idx: 0, char_offset: 0, table_cell: void 0 }
        };
      }
    }
    return {
      caret: { page_index: pageIdx, x: 96, y: 96, height: 18, visible: true },
      pos: { block_idx: 0, run_idx: 0, char_offset: 0, table_cell: void 0 }
    };
  }
  let closestItem = null;
  let minVerticalDist = Infinity;
  for (const item of nonTableTextItems) {
    const itemTop = item.y - item.height_px * 0.85;
    const itemBottom = item.y + item.height_px * 0.25;
    let dist = 0;
    if (clickY < itemTop) {
      dist = itemTop - clickY;
    } else if (clickY > itemBottom) {
      dist = clickY - itemBottom;
    }
    if (dist < minVerticalDist) {
      minVerticalDist = dist;
      closestItem = item;
    }
  }
  if (!closestItem) {
    closestItem = nonTableTextItems[0];
  }
  const lineItems = nonTableTextItems.filter(
    (it) => Math.abs(it.y - closestItem.y) < closestItem.height_px * 0.4
  );
  lineItems.sort((a, b) => a.x - b.x);
  let targetItem = closestItem;
  if (lineItems.length > 0) {
    if (clickX <= lineItems[0].x) {
      targetItem = lineItems[0];
    } else if (clickX >= lineItems[lineItems.length - 1].x + lineItems[lineItems.length - 1].width_px) {
      targetItem = lineItems[lineItems.length - 1];
    } else {
      for (const it of lineItems) {
        if (clickX >= it.x && clickX <= it.x + it.width_px) {
          targetItem = it;
          break;
        }
      }
    }
  }
  if (!targetItem.text) {
    return {
      caret: {
        page_index: pageIdx,
        x: targetItem.x,
        y: targetItem.y - targetItem.font_size_px * 0.85,
        height: targetItem.height_px || 18,
        visible: true
      },
      pos: {
        block_idx: targetItem.block_idx,
        run_idx: targetItem.run_idx,
        char_offset: 0,
        table_cell: void 0
      }
    };
  }
  let charOffset = 0;
  let bestCaretX = targetItem.x;
  let minHorizDist = Math.abs(clickX - targetItem.x);
  for (let i = 1; i <= targetItem.text.length; i++) {
    const sub = targetItem.text.substring(0, i);
    const subWidth = measureText(
      sub,
      targetItem.font_family,
      pxToPt(targetItem.font_size_px),
      targetItem.bold,
      targetItem.italic
    );
    const charX = targetItem.x + subWidth;
    const dist = Math.abs(clickX - charX);
    if (dist < minHorizDist) {
      minHorizDist = dist;
      charOffset = i;
      bestCaretX = charX;
    }
  }
  return {
    caret: {
      page_index: pageIdx,
      x: bestCaretX,
      y: targetItem.y - targetItem.font_size_px * 0.85,
      height: targetItem.font_size_px * 1.25,
      visible: true
    },
    pos: {
      block_idx: targetItem.block_idx,
      run_idx: targetItem.run_idx,
      char_offset: targetItem.char_start + charOffset,
      table_cell: void 0
    }
  };
}
function getCaretRectFromPos(pages, pos, doc) {
  for (const page of pages) {
    if (pos.table_cell) {
      const { row_idx, col_idx } = pos.table_cell;
      const matchingItems = page.items.filter(
        (it) => it.type === "Text" && it.block_idx === pos.block_idx && it.table_cell?.row_idx === row_idx && it.table_cell?.col_idx === col_idx
      );
      if (matchingItems.length > 0) {
        for (const it of matchingItems) {
          if (it.run_idx === pos.run_idx && pos.char_offset >= it.char_start && pos.char_offset <= it.char_start + it.text.length) {
            const subLen = pos.char_offset - it.char_start;
            let subWidth = 0;
            if (subLen > 0) {
              subWidth = measureText(
                it.text.substring(0, subLen),
                it.font_family,
                pxToPt(it.font_size_px),
                it.bold,
                it.italic
              );
            }
            return {
              page_index: page.page_index,
              x: it.x + subWidth,
              y: it.y - it.font_size_px * 0.85,
              height: it.font_size_px * 1.25,
              visible: true
            };
          }
        }
        const last = matchingItems[matchingItems.length - 1];
        return {
          page_index: page.page_index,
          x: last.x + last.width_px,
          y: last.y - last.font_size_px * 0.85,
          height: last.font_size_px * 1.25,
          visible: true
        };
      }
      const cellRect = page.items.find(
        (it) => it.type === "Rect" && it.block_idx === pos.block_idx && it.table_cell?.row_idx === row_idx && it.table_cell?.col_idx === col_idx
      );
      if (cellRect) {
        return {
          page_index: page.page_index,
          x: cellRect.x + 6,
          y: cellRect.y + 4,
          height: 18,
          visible: true
        };
      }
    } else {
      const matchingItems = page.items.filter(
        (it) => it.type === "Text" && it.block_idx === pos.block_idx && !it.table_cell
      );
      if (matchingItems.length > 0) {
        for (const it of matchingItems) {
          if (it.run_idx === pos.run_idx && pos.char_offset >= it.char_start && pos.char_offset <= it.char_start + it.text.length) {
            const subLen = pos.char_offset - it.char_start;
            let subWidth = 0;
            if (subLen > 0) {
              subWidth = measureText(
                it.text.substring(0, subLen),
                it.font_family,
                pxToPt(it.font_size_px),
                it.bold,
                it.italic
              );
            }
            return {
              page_index: page.page_index,
              x: it.x + subWidth,
              y: it.y - it.font_size_px * 0.85,
              height: it.font_size_px * 1.25,
              visible: true
            };
          }
        }
        const last = matchingItems[matchingItems.length - 1];
        return {
          page_index: page.page_index,
          x: last.x + last.width_px,
          y: last.y - last.font_size_px * 0.85,
          height: last.font_size_px * 1.25,
          visible: true
        };
      }
    }
  }
  const marginL = Math.max(36, twipsToPx(doc.section.margins.left_twips));
  const marginT = Math.max(36, twipsToPx(doc.section.margins.top_twips));
  return {
    page_index: 0,
    x: marginL,
    y: marginT,
    height: 18,
    visible: true
  };
}
function htmlToDocx(html, title = "Document 1") {
  const doc = createCleanDocument();
  doc.title = title;
  if (typeof DOMParser === "undefined") {
    return doc;
  }
  const parser = new DOMParser();
  const parsed = parser.parseFromString(html, "text/html");
  const bodyNodes = Array.from(parsed.body.childNodes);
  if (bodyNodes.length === 0) {
    return doc;
  }
  doc.body = [];
  for (const node of bodyNodes) {
    if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node;
      const tag = el.tagName.toLowerCase();
      if (tag === "table") {
        const rows = [];
        const trs = Array.from(el.querySelectorAll("tr"));
        for (const tr of trs) {
          const cells = [];
          const tds = Array.from(tr.querySelectorAll("th, td"));
          for (const td of tds) {
            cells.push({
              id: `cell-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
              paragraphs: [createDefaultParagraph(td.textContent || "")],
              width_twips: 2880,
              shading: td.style.backgroundColor || null
            });
          }
          if (cells.length > 0) {
            rows.push({
              id: `row-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
              cells
            });
          }
        }
        if (rows.length > 0) {
          doc.body.push({
            type: "table",
            data: {
              id: `tbl-${Date.now()}`,
              rows,
              alignment: "left"
            }
          });
        }
        continue;
      }
      if (el.classList.contains("column-break") || el.style.breakAfter === "column") {
        doc.body.push({ type: "column_break" });
        continue;
      }
      if (el.classList.contains("docx-page-break-divider") || el.hasAttribute("data-page-break") || el.classList.contains("page-break") || el.style.breakAfter === "page" || el.style.pageBreakAfter === "always") {
        const isDivider = el.classList.contains("docx-page-break-divider") || el.hasAttribute("data-page-break");
        const style = el.getAttribute("data-style") || (el.classList.contains("solid") ? "solid" : "dotted");
        const breakPage = el.getAttribute("data-break-page") === "true" || !isDivider;
        doc.body.push({ type: "page_break", style, breakPage });
        continue;
      }
      if (el.classList.contains("docx-illustration") || el.hasAttribute("data-illustration-type") || el.classList.contains("smartart-container") || el.classList.contains("chart-container") || el.classList.contains("drawing-container") || el.classList.contains("icon-container") || el.classList.contains("equation-container")) {
        const illType = el.getAttribute("data-illustration-type") || (el.classList.contains("smartart-container") ? "smartart" : el.classList.contains("chart-container") ? "chart" : el.classList.contains("drawing-container") ? "drawing" : el.classList.contains("icon-container") ? "icon" : el.classList.contains("equation-container") ? "equation" : "smartart");
        const w = parseInt(el.style.width || el.getAttribute("data-width") || "540", 10);
        const h = parseInt(el.style.height || el.getAttribute("data-height") || "240", 10);
        const rot = el.getAttribute("data-rotation") ? parseFloat(el.getAttribute("data-rotation")) : void 0;
        const wrapMode = el.getAttribute("data-wrap") || "inline";
        let rawData = null;
        const dataAttr = el.getAttribute("data-illustration-data") || el.getAttribute("data-data") || el.getAttribute("data-chart-data");
        if (dataAttr) {
          try {
            rawData = JSON.parse(decodeURIComponent(dataAttr));
          } catch {
          }
        }
        const themeAttr = el.getAttribute("data-theme") || el.querySelector("[data-theme]")?.getAttribute("data-theme");
        const layoutAttr = el.getAttribute("data-layout") || el.querySelector("[data-layout]")?.getAttribute("data-layout");
        if (illType === "smartart") {
          if (!rawData) rawData = {};
          if (themeAttr && !rawData.theme) rawData.theme = themeAttr;
          if (layoutAttr && !rawData.layout) rawData.layout = layoutAttr;
        }
        doc.body.push({
          type: "illustration",
          data: {
            id: el.getAttribute("data-illustration-id") || `ill-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            illustrationType: illType,
            width_px: isNaN(w) ? 540 : w,
            height_px: isNaN(h) ? 240 : h,
            html: el.innerHTML || "",
            data: rawData,
            theme: themeAttr || rawData?.theme,
            layout: layoutAttr || rawData?.layout,
            rotation: rot,
            wrapMode
          }
        });
        continue;
      }
      if (tag === "img" || tag === "div" && el.querySelector("img") && !el.querySelector("p")) {
        const childImg = tag === "img" ? el : el.querySelector("img");
        const imgId = childImg.getAttribute("data-image-id") || el.getAttribute("data-image-id") || `img-${Date.now()}`;
        const wrapMode = el.getAttribute("data-wrap") || childImg.getAttribute("data-wrap") || "inline";
        const rot = el.getAttribute("data-rotation") ? parseFloat(el.getAttribute("data-rotation")) : void 0;
        const vSvg = childImg.getAttribute("data-vector-svg") || el.getAttribute("data-vector-svg");
        doc.body.push({
          type: "image",
          data: {
            id: imgId,
            src: childImg.src,
            width_px: childImg.width || parseInt(childImg.style.width, 10) || 350,
            height_px: childImg.height || parseInt(childImg.style.height, 10) || 220,
            alt: childImg.alt || "",
            styleId: childImg.getAttribute("data-style-id") || void 0,
            wrapMode,
            rotation: rot,
            vectorSvg: vSvg ? decodeURIComponent(vSvg) : void 0
          }
        });
        continue;
      }
      const p = createDefaultParagraph("");
      if (tag === "h1") p.heading_level = 1;
      else if (tag === "h2") p.heading_level = 2;
      else if (tag === "h3") p.heading_level = 3;
      if (el.style.textAlign === "center") p.alignment = "center";
      else if (el.style.textAlign === "right") p.alignment = "right";
      else if (el.style.textAlign === "justify") p.alignment = "justify";
      if (el.style.marginTop) {
        const mt = parseFloat(el.style.marginTop);
        if (!isNaN(mt)) p.spacing_before_twips = Math.round(mt * 15);
      }
      if (el.style.marginBottom) {
        const mb = parseFloat(el.style.marginBottom);
        if (!isNaN(mb)) p.spacing_after_twips = Math.round(mb * 15);
      }
      if (el.style.lineHeight) {
        const lh = parseFloat(el.style.lineHeight);
        if (!isNaN(lh)) p.line_spacing_multiplier = lh > 3 ? lh / 16 : lh;
      }
      if (el.style.paddingLeft || el.style.marginLeft) {
        const pl = parseFloat(el.style.paddingLeft || el.style.marginLeft);
        if (!isNaN(pl)) p.indent_left_twips = Math.round(pl * 15);
      }
      if (el.style.textIndent) {
        const ti = parseFloat(el.style.textIndent);
        if (!isNaN(ti)) p.first_line_twips = Math.round(ti * 15);
      }
      if (el.style.backgroundColor && el.style.backgroundColor !== "transparent") {
        p.background_color = el.style.backgroundColor;
      }
      const runs = [];
      const walkChildren = (parent, inherited) => {
        parent.childNodes.forEach((child) => {
          if (child.nodeType === Node.TEXT_NODE) {
            const txt = child.textContent || "";
            if (txt) {
              const run = createDefaultRun(txt);
              if (inherited) Object.assign(run, inherited);
              if (p.heading_level === 1) {
                run.font_size_pt = inherited?.font_size_pt || 24;
                run.bold = true;
                run.color = inherited?.color || "#1F4E79";
              } else if (p.heading_level === 2) {
                run.font_size_pt = inherited?.font_size_pt || 18;
                run.bold = true;
                run.color = inherited?.color || "#2E75B5";
              } else if (p.heading_level === 3) {
                run.font_size_pt = inherited?.font_size_pt || 14;
                run.bold = true;
                run.color = inherited?.color || "#1F4E79";
              }
              runs.push(run);
            }
          } else if (child.nodeType === Node.ELEMENT_NODE) {
            const cEl = child;
            const cTag = cEl.tagName.toLowerCase();
            if (cTag === "br") {
              runs.push(createDefaultRun("\n"));
              return;
            }
            const currentStyle = { ...inherited || {} };
            if (cTag === "strong" || cTag === "b" || cEl.style.fontWeight === "bold") currentStyle.bold = true;
            if (cTag === "em" || cTag === "i" || cEl.style.fontStyle === "italic") currentStyle.italic = true;
            if (cTag === "u" || cEl.style.textDecoration?.includes("underline")) currentStyle.underline = true;
            if (cTag === "s" || cTag === "del" || cTag === "strike" || cEl.style.textDecoration?.includes("line-through")) currentStyle.strikethrough = true;
            if (cTag === "sub") currentStyle.subscript = true;
            if (cTag === "sup") currentStyle.superscript = true;
            if (cEl.style.color) currentStyle.color = cEl.style.color;
            if (cEl.style.backgroundColor) currentStyle.highlight = cEl.style.backgroundColor;
            if (cEl.style.fontFamily) {
              currentStyle.font_family = cEl.style.fontFamily.replace(/['"]/g, "").split(",")[0].trim();
            }
            if (cEl.style.fontSize) {
              const fs = parseFloat(cEl.style.fontSize);
              if (!isNaN(fs)) {
                currentStyle.font_size_pt = cEl.style.fontSize.includes("px") ? Math.round(fs * 0.75) : Math.round(fs);
              }
            }
            if (cTag === "a" || cEl.hasAttribute("href") || cEl.hasAttribute("data-link-url")) {
              currentStyle.underline = true;
              currentStyle.color = "#185ABD";
              currentStyle.link_url = cEl.getAttribute("href") || cEl.getAttribute("data-link-url") || "";
            }
            if (cEl.hasAttribute("data-bookmark") || cEl.classList.contains("docx-bookmark")) {
              currentStyle.bookmark_name = cEl.getAttribute("data-bookmark") || "";
            }
            if (cEl.childNodes.length > 0) {
              walkChildren(cEl, currentStyle);
            } else if (cEl.textContent) {
              const r = createDefaultRun(cEl.textContent);
              Object.assign(r, currentStyle);
              runs.push(r);
            }
          }
        });
      };
      walkChildren(el);
      if (runs.length > 0) {
        p.runs = runs;
      }
      doc.body.push({ type: "paragraph", data: p });
    }
  }
  if (doc.body.length === 0) {
    doc.body.push({ type: "paragraph", data: createDefaultParagraph("") });
  }
  return doc;
}
function docxToHtml(doc) {
  const parts = [];
  for (const block of doc.body) {
    if (block.type === "page_break") {
      if (block.breakPage) {
        parts.push('<div class="page-break" data-break-page="true" style="page-break-before: always;"></div>');
      } else {
        const borderClass = block.style === "solid" ? "border-t-2 border-solid border-slate-400" : "border-t-2 border-dotted border-slate-400";
        const label = block.style === "solid" ? "\u2014\u2014\u2014\u2014 Page Break \u2014\u2014\u2014\u2014" : "\xB7\xB7\xB7\xB7 Page Break \xB7\xB7\xB7\xB7";
        parts.push(
          `<div class="docx-page-break-divider page-break my-4 flex items-center gap-3 select-none py-1" contenteditable="false" data-page-break="true" data-style="${block.style || "dotted"}"><div class="flex-1 ${borderClass}"></div><span class="text-[10px] font-mono font-bold tracking-widest uppercase text-slate-500 bg-slate-100 px-3 py-0.5 rounded border border-slate-300 shadow-2xs">${label}</span><div class="flex-1 ${borderClass}"></div></div>`
        );
      }
      continue;
    }
    if (block.type === "image") {
      const img = block.data;
      const wrapAttr = img.wrapMode ? ` data-wrap="${img.wrapMode}"` : "";
      const rotAttr = img.rotation ? ` data-rotation="${img.rotation}"` : "";
      const vectorSvgAttr = img.vectorSvg ? ` data-vector-svg="${encodeURIComponent(img.vectorSvg)}"` : "";
      const styleIdAttr = img.styleId ? ` data-style-id="${img.styleId}"` : "";
      parts.push(
        `<div class="docx-image-container"${wrapAttr}${rotAttr} style="display:inline-block;margin:8px;"><img src="${img.src}" alt="${img.alt}" data-image-id="${img.id}"${vectorSvgAttr}${styleIdAttr} style="width:${img.width_px}px;height:${img.height_px}px;display:block;" /></div>`
      );
      continue;
    }
    if (block.type === "illustration") {
      const ill = block.data;
      const themeVal = ill.data?.theme || ill.theme;
      const layoutVal = ill.data?.layout || ill.layout;
      const dataAttr = ill.data ? ` data-illustration-data="${encodeURIComponent(JSON.stringify(ill.data))}" data-data="${encodeURIComponent(JSON.stringify(ill.data))}"` : "";
      const themeAttr = themeVal ? ` data-theme="${themeVal}"` : "";
      const layoutAttr = layoutVal ? ` data-layout="${layoutVal}"` : "";
      const rotAttr = ill.rotation ? ` data-rotation="${ill.rotation}"` : "";
      const wrapAttr = ill.wrapMode ? ` data-wrap="${ill.wrapMode}"` : "";
      parts.push(
        `<div class="docx-illustration" data-illustration-id="${ill.id}" data-illustration-type="${ill.illustrationType}"${dataAttr}${themeAttr}${layoutAttr}${rotAttr}${wrapAttr} style="width:${ill.width_px}px;height:${ill.height_px}px;margin:12px auto;">${ill.html}</div>`
      );
      continue;
    }
    if (block.type === "table") {
      const rowsHtml = block.data.rows.map((r) => {
        const cellsHtml = r.cells.map((c) => {
          const cText = c.paragraphs.flatMap((p) => p.runs.map((rn) => rn.text)).join(" ");
          const bg = c.shading ? ` style="background-color: ${c.shading};"` : "";
          return `<td${bg}>${cText}</td>`;
        }).join("");
        return `<tr>${cellsHtml}</tr>`;
      }).join("");
      parts.push(`<table border="1" style="border-collapse: collapse; width: 100%;">${rowsHtml}</table>`);
      continue;
    }
    if (block.type === "paragraph") {
      const p = block.data;
      const tag = p.heading_level ? `h${p.heading_level}` : "p";
      const alignStyle = p.alignment !== "left" ? ` text-align: ${p.alignment};` : "";
      const runsHtml = p.runs.map((r) => {
        let t = r.text;
        if (!t) return "";
        if (r.bold) t = `<strong>${t}</strong>`;
        if (r.italic) t = `<em>${t}</em>`;
        if (r.underline) t = `<u>${t}</u>`;
        if (r.strikethrough) t = `<s>${t}</s>`;
        if (r.subscript) t = `<sub>${t}</sub>`;
        if (r.superscript) t = `<sup>${t}</sup>`;
        const styles = [];
        if (r.font_family && r.font_family !== "Calibri") styles.push(`font-family: "${r.font_family}";`);
        if (r.font_size_pt && r.font_size_pt !== 11) styles.push(`font-size: ${r.font_size_pt}pt;`);
        if (r.color && r.color !== "#000000") styles.push(`color: ${r.color};`);
        if (r.highlight) styles.push(`background-color: ${r.highlight};`);
        if (r.bookmark_name) {
          styles.push("background-color: #EFF6FF; border: 1px solid #2563EB; border-radius: 4px; padding: 1px 4px;");
        }
        if (r.link_url) {
          styles.push("color: #185ABD; text-decoration: underline; background-color: rgba(24, 90, 189, 0.08); border-radius: 3px; padding: 1px 3px;");
        }
        if (styles.length > 0) {
          const bmAttr = r.bookmark_name ? ` data-bookmark="${r.bookmark_name}"` : "";
          const linkAttr = r.link_url ? ` data-link-url="${r.link_url}"` : "";
          return `<span${bmAttr}${linkAttr} style="${styles.join(" ")}">${t}</span>`;
        }
        return t;
      }).join("");
      parts.push(`<${tag}${alignStyle ? ` style="${alignStyle.trim()}"` : ""}>${runsHtml || "<br/>"}</${tag}>`);
    }
  }
  return parts.join("\n");
}
var NativeDocxEngine = class {
  constructor() {
    this.selection = null;
    this.pages = [];
    this.undoStack = [];
    this.redoStack = [];
    this.lastTypingTime = 0;
    this.document = createCleanDocument();
    this.caret = { block_idx: 0, run_idx: 0, char_offset: 0 };
    this.refreshLayout();
  }
  pushUndoSnapshot(label = "Edit", isTyping = false) {
    const now = Date.now();
    if (isTyping && this.undoStack.length > 0) {
      const last = this.undoStack[this.undoStack.length - 1];
      if (last.label === "Typing" && now - this.lastTypingTime < 1200) {
        this.lastTypingTime = now;
        return;
      }
    }
    if (isTyping) {
      this.lastTypingTime = now;
    }
    this.undoStack.push({
      id: Math.random().toString(36).substring(2, 9),
      label,
      timestamp: now,
      doc: JSON.parse(JSON.stringify(this.document)),
      caret: JSON.parse(JSON.stringify(this.caret))
    });
    if (this.undoStack.length > 100) this.undoStack.shift();
    this.redoStack = [];
  }
  undo() {
    if (this.undoStack.length > 0) {
      const snap = this.undoStack.pop();
      this.redoStack.push({
        id: Math.random().toString(36).substring(2, 9),
        label: snap.label,
        timestamp: Date.now(),
        doc: JSON.parse(JSON.stringify(this.document)),
        caret: JSON.parse(JSON.stringify(this.caret))
      });
      this.document = snap.doc;
      this.caret = snap.caret;
      this.selection = null;
      this.refreshLayout();
    }
    return { caret: this.getCaretRect(), pages: this.pages };
  }
  redo() {
    if (this.redoStack.length > 0) {
      const snap = this.redoStack.pop();
      this.undoStack.push({
        id: Math.random().toString(36).substring(2, 9),
        label: snap.label,
        timestamp: Date.now(),
        doc: JSON.parse(JSON.stringify(this.document)),
        caret: JSON.parse(JSON.stringify(this.caret))
      });
      this.document = snap.doc;
      this.caret = snap.caret;
      this.selection = null;
      this.refreshLayout();
    }
    return { caret: this.getCaretRect(), pages: this.pages };
  }
  undoMultiple(count) {
    if (count <= 0 || this.undoStack.length === 0) {
      return { caret: this.getCaretRect(), pages: this.pages };
    }
    const steps = Math.min(count, this.undoStack.length);
    for (let i = 0; i < steps; i++) {
      if (this.undoStack.length === 0) break;
      const snap = this.undoStack.pop();
      this.redoStack.push({
        id: Math.random().toString(36).substring(2, 9),
        label: snap.label,
        timestamp: Date.now(),
        doc: JSON.parse(JSON.stringify(this.document)),
        caret: JSON.parse(JSON.stringify(this.caret))
      });
      this.document = snap.doc;
      this.caret = snap.caret;
    }
    this.selection = null;
    this.refreshLayout();
    return { caret: this.getCaretRect(), pages: this.pages };
  }
  redoMultiple(count) {
    if (count <= 0 || this.redoStack.length === 0) {
      return { caret: this.getCaretRect(), pages: this.pages };
    }
    const steps = Math.min(count, this.redoStack.length);
    for (let i = 0; i < steps; i++) {
      if (this.redoStack.length === 0) break;
      const snap = this.redoStack.pop();
      this.undoStack.push({
        id: Math.random().toString(36).substring(2, 9),
        label: snap.label,
        timestamp: Date.now(),
        doc: JSON.parse(JSON.stringify(this.document)),
        caret: JSON.parse(JSON.stringify(this.caret))
      });
      this.document = snap.doc;
      this.caret = snap.caret;
    }
    this.selection = null;
    this.refreshLayout();
    return { caret: this.getCaretRect(), pages: this.pages };
  }
  getUndoHistory() {
    return [...this.undoStack].reverse().map((s) => ({
      id: s.id,
      label: s.label,
      timestamp: s.timestamp
    }));
  }
  getRedoHistory() {
    return [...this.redoStack].reverse().map((s) => ({
      id: s.id,
      label: s.label,
      timestamp: s.timestamp
    }));
  }
  canUndo() {
    return this.undoStack.length > 0;
  }
  canRedo() {
    return this.redoStack.length > 0;
  }
  setSelection(start, end) {
    if (!end || start.block_idx === end.block_idx && start.run_idx === end.run_idx && start.char_offset === end.char_offset && (!start.table_cell || start.table_cell.row_idx === end.table_cell?.row_idx && start.table_cell.col_idx === end.table_cell?.col_idx)) {
      this.selection = null;
      return;
    }
    const comparePos = (a, b) => {
      if (a.block_idx !== b.block_idx) return a.block_idx - b.block_idx;
      if (a.table_cell && b.table_cell) {
        if (a.table_cell.row_idx !== b.table_cell.row_idx) {
          return a.table_cell.row_idx - b.table_cell.row_idx;
        }
        if (a.table_cell.col_idx !== b.table_cell.col_idx) {
          return a.table_cell.col_idx - b.table_cell.col_idx;
        }
      }
      if (a.run_idx !== b.run_idx) return a.run_idx - b.run_idx;
      return a.char_offset - b.char_offset;
    };
    if (comparePos(start, end) > 0) {
      this.selection = { start: end, end: start };
    } else {
      this.selection = { start, end };
    }
  }
  clearSelection() {
    this.selection = null;
  }
  selectAll() {
    const lastBlock = Math.max(0, this.document.body.length - 1);
    const lastBlockEl = this.document.body[lastBlock];
    let lastRun = 0;
    let lastChar = 0;
    if (lastBlockEl && lastBlockEl.type === "paragraph") {
      lastRun = Math.max(0, lastBlockEl.data.runs.length - 1);
      lastChar = lastBlockEl.data.runs[lastRun]?.text.length || 0;
    }
    this.selection = {
      start: { block_idx: 0, run_idx: 0, char_offset: 0 },
      end: { block_idx: lastBlock, run_idx: lastRun, char_offset: lastChar }
    };
    this.caret = { ...this.selection.end };
  }
  getOrderedSelection() {
    if (!this.selection) return null;
    const { start, end } = this.selection;
    if (start.block_idx > end.block_idx || start.block_idx === end.block_idx && start.run_idx > end.run_idx || start.block_idx === end.block_idx && start.run_idx === end.run_idx && start.char_offset > end.char_offset) {
      return { start: end, end: start };
    }
    return { start, end };
  }
  getSelectedText() {
    if (!this.selection) return "";
    const { start, end } = this.selection;
    let result = "";
    for (let bIdx = start.block_idx; bIdx <= end.block_idx; bIdx++) {
      const block = this.document.body[bIdx];
      if (!block) continue;
      if (block.type === "table") {
        const tbl = block.data;
        const rStart = bIdx === start.block_idx && start.table_cell ? start.table_cell.row_idx : 0;
        const rEnd = bIdx === end.block_idx && end.table_cell ? end.table_cell.row_idx : tbl.rows.length - 1;
        for (let r = rStart; r <= rEnd; r++) {
          const row = tbl.rows[r];
          if (!row) continue;
          const cStart = bIdx === start.block_idx && r === rStart && start.table_cell ? start.table_cell.col_idx : 0;
          const cEnd = bIdx === end.block_idx && r === rEnd && end.table_cell ? end.table_cell.col_idx : row.cells.length - 1;
          for (let c = cStart; c <= cEnd; c++) {
            const cell = row.cells[c];
            if (!cell || !cell.paragraphs[0]) continue;
            const p = cell.paragraphs[0];
            const isStartCell = bIdx === start.block_idx && r === rStart && c === cStart;
            const isEndCell = bIdx === end.block_idx && r === rEnd && c === cEnd;
            const runStart = isStartCell ? start.run_idx : 0;
            const runEnd = isEndCell ? end.run_idx : p.runs.length - 1;
            for (let rn = runStart; rn <= runEnd; rn++) {
              const run = p.runs[rn];
              if (!run) continue;
              const chStart = isStartCell && rn === runStart ? start.char_offset : 0;
              const chEnd = isEndCell && rn === runEnd ? end.char_offset : run.text.length;
              result += run.text.substring(chStart, chEnd);
            }
            result += "	";
          }
          result += "\n";
        }
        continue;
      }
      if (block.type === "paragraph") {
        const rStart = bIdx === start.block_idx ? start.run_idx : 0;
        const rEnd = bIdx === end.block_idx ? end.run_idx : block.data.runs.length - 1;
        for (let rIdx = rStart; rIdx <= rEnd; rIdx++) {
          const run = block.data.runs[rIdx];
          if (!run) continue;
          const cStart = bIdx === start.block_idx && rIdx === start.run_idx ? start.char_offset : 0;
          const cEnd = bIdx === end.block_idx && rIdx === end.run_idx ? end.char_offset : run.text.length;
          result += run.text.substring(cStart, cEnd);
        }
        if (bIdx < end.block_idx) {
          result += "\n";
        }
      }
    }
    return result;
  }
  deleteSelection() {
    if (!this.selection) return { caret: this.getCaretRect(), pages: this.pages };
    this.pushUndoSnapshot("Delete");
    const { start, end } = this.selection;
    if (start.block_idx === end.block_idx) {
      const block = this.document.body[start.block_idx];
      if (block && block.type === "table") {
        const rIdx = start.table_cell?.row_idx ?? 0;
        const cIdx = start.table_cell?.col_idx ?? 0;
        const cell = block.data.rows[rIdx]?.cells[cIdx];
        if (cell && cell.paragraphs[0]) {
          const p = cell.paragraphs[0];
          if (start.run_idx === end.run_idx) {
            const run = p.runs[start.run_idx];
            if (run) {
              run.text = run.text.substring(0, start.char_offset) + run.text.substring(end.char_offset);
            }
          } else {
            const firstRun = p.runs[start.run_idx];
            if (firstRun) firstRun.text = firstRun.text.substring(0, start.char_offset);
            const lastRun = p.runs[end.run_idx];
            if (lastRun) lastRun.text = lastRun.text.substring(end.char_offset);
            if (end.run_idx > start.run_idx + 1) {
              p.runs.splice(start.run_idx + 1, end.run_idx - start.run_idx - 1);
            }
          }
        }
      } else if (block && block.type === "paragraph") {
        if (start.run_idx === end.run_idx) {
          const run = block.data.runs[start.run_idx];
          if (run) {
            if (run.bookmark_name || run.link_url) {
              const bm = run.bookmark_name;
              if (bm && this.document.bookmarks) {
                delete this.document.bookmarks[bm];
              }
              block.data.runs.splice(start.run_idx, 1);
              if (block.data.runs.length === 0) {
                block.data.runs.push(createDefaultRun(""));
              }
            } else {
              run.text = run.text.substring(0, start.char_offset) + run.text.substring(end.char_offset);
            }
          }
        } else {
          const firstRun = block.data.runs[start.run_idx];
          if (firstRun) {
            if (firstRun.bookmark_name || firstRun.link_url) {
              const bm = firstRun.bookmark_name;
              if (bm && this.document.bookmarks) delete this.document.bookmarks[bm];
              firstRun.text = "";
            } else {
              firstRun.text = firstRun.text.substring(0, start.char_offset);
            }
          }
          const lastRun = block.data.runs[end.run_idx];
          if (lastRun) {
            if (lastRun.bookmark_name || lastRun.link_url) {
              const bm = lastRun.bookmark_name;
              if (bm && this.document.bookmarks) delete this.document.bookmarks[bm];
              lastRun.text = "";
            } else {
              lastRun.text = lastRun.text.substring(end.char_offset);
            }
          }
          if (end.run_idx > start.run_idx + 1) {
            const removed = block.data.runs.splice(start.run_idx + 1, end.run_idx - start.run_idx - 1);
            for (const r of removed) {
              if (r.bookmark_name && this.document.bookmarks) {
                delete this.document.bookmarks[r.bookmark_name];
              }
            }
          }
          block.data.runs = block.data.runs.filter((r) => r.text.length > 0);
          if (block.data.runs.length === 0) {
            block.data.runs.push(createDefaultRun(""));
          }
        }
      }
    } else {
      const startBlock = this.document.body[start.block_idx];
      const endBlock = this.document.body[end.block_idx];
      if (startBlock && startBlock.type === "paragraph" && endBlock && endBlock.type === "paragraph") {
        const startRun = startBlock.data.runs[start.run_idx];
        if (startRun) startRun.text = startRun.text.substring(0, start.char_offset);
        startBlock.data.runs.splice(start.run_idx + 1);
        const endRun = endBlock.data.runs[end.run_idx];
        if (endRun) endRun.text = endRun.text.substring(end.char_offset);
        const remainingEndRuns = endBlock.data.runs.slice(end.run_idx);
        startBlock.data.runs.push(...remainingEndRuns);
        this.document.body.splice(start.block_idx + 1, end.block_idx - start.block_idx);
      }
    }
    this.caret = { ...start };
    this.selection = null;
    this.refreshLayout();
    return {
      caret: this.getCaretRect(),
      pages: this.pages
    };
  }
  getSelectionRects() {
    if (!this.selection) return [];
    const { start, end } = this.selection;
    const rects = [];
    for (const page of this.pages) {
      for (const item of page.items) {
        if (item.type !== "Text" || !item.text) continue;
        if (item.block_idx < start.block_idx || item.block_idx > end.block_idx) continue;
        if (item.table_cell && (start.table_cell || end.table_cell)) {
          const itemR = item.table_cell.row_idx;
          const itemC = item.table_cell.col_idx;
          if (item.block_idx === start.block_idx && start.table_cell) {
            if (itemR < start.table_cell.row_idx) continue;
            if (itemR === start.table_cell.row_idx && itemC < start.table_cell.col_idx) continue;
          }
          if (item.block_idx === end.block_idx && end.table_cell) {
            if (itemR > end.table_cell.row_idx) continue;
            if (itemR === end.table_cell.row_idx && itemC > end.table_cell.col_idx) continue;
          }
        } else {
          if (item.block_idx === start.block_idx && item.run_idx < start.run_idx) continue;
          if (item.block_idx === end.block_idx && item.run_idx > end.run_idx) continue;
        }
        const isStartItem = item.block_idx === start.block_idx && (!item.table_cell || !start.table_cell || item.table_cell.row_idx === start.table_cell.row_idx && item.table_cell.col_idx === start.table_cell.col_idx) && item.run_idx === start.run_idx;
        const isEndItem = item.block_idx === end.block_idx && (!item.table_cell || !end.table_cell || item.table_cell.row_idx === end.table_cell.row_idx && item.table_cell.col_idx === end.table_cell.col_idx) && item.run_idx === end.run_idx;
        const itemCharEnd = item.char_start + item.text.length;
        let selStartChar = 0;
        if (isStartItem) {
          if (start.char_offset >= itemCharEnd) continue;
          selStartChar = Math.max(0, start.char_offset - item.char_start);
        }
        let selEndChar = item.text.length;
        if (isEndItem) {
          if (end.char_offset <= item.char_start) continue;
          selEndChar = Math.min(item.text.length, end.char_offset - item.char_start);
        }
        if (selEndChar <= selStartChar) continue;
        const prefixText = item.text.substring(0, selStartChar);
        const prefixWidth = prefixText ? measureText(
          prefixText,
          item.font_family,
          pxToPt(item.font_size_px),
          item.bold,
          item.italic
        ) : 0;
        const selectedText = item.text.substring(selStartChar, selEndChar);
        const selectedWidth = measureText(
          selectedText,
          item.font_family,
          pxToPt(item.font_size_px),
          item.bold,
          item.italic
        );
        rects.push({
          page_index: page.page_index,
          x: item.x + prefixWidth,
          y: item.y - item.font_size_px * 0.85,
          width: selectedWidth,
          height: item.font_size_px * 1.25
        });
      }
    }
    return rects;
  }
  ensureTrailingParagraph() {
    if (this.document.body.length === 0) {
      this.document.body.push({ type: "paragraph", data: createDefaultParagraph("") });
      return true;
    }
    const lastBlock = this.document.body[this.document.body.length - 1];
    if (lastBlock.type === "table") {
      this.document.body.push({ type: "paragraph", data: createDefaultParagraph("") });
      return true;
    }
    return false;
  }
  refreshLayout() {
    this.ensureTrailingParagraph();
    this.pages = layoutDocxDocument(this.document);
  }
  getCaretRect() {
    return getCaretRectFromPos(this.pages, this.caret, this.document);
  }
  getActiveFormatting() {
    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === "table") {
      const rIdx = this.caret.table_cell?.row_idx ?? 0;
      const cIdx = this.caret.table_cell?.col_idx ?? 0;
      const cell = block.data.rows[rIdx]?.cells[cIdx];
      const p = cell?.paragraphs[0];
      const run = p?.runs[this.caret.run_idx] || p?.runs[0];
      return {
        font_name: run?.font_family || "Calibri",
        font_size: String(run?.font_size_pt || 11),
        bold: Boolean(run?.bold),
        italic: Boolean(run?.italic),
        underline: Boolean(run?.underline),
        strikethrough: Boolean(run?.strikethrough),
        subscript: Boolean(run?.subscript),
        superscript: Boolean(run?.superscript),
        color: run?.color || "#000000",
        highlight: run?.highlight || "transparent",
        align: p?.alignment || "left",
        is_bullet_list: false,
        is_ordered_list: false,
        line_spacing: String(p?.line_spacing_multiplier || 1.15),
        heading: p?.style_name || "Normal",
        text_effect: run?.text_effect || null,
        style: p?.style_name || "Normal"
      };
    }
    if (block && block.type === "paragraph") {
      const run = block.data.runs[this.caret.run_idx] || block.data.runs[0];
      return {
        font_name: run?.font_family || "Calibri",
        font_size: String(run?.font_size_pt || 11),
        bold: Boolean(run?.bold),
        italic: Boolean(run?.italic),
        underline: Boolean(run?.underline),
        strikethrough: Boolean(run?.strikethrough),
        subscript: Boolean(run?.subscript),
        superscript: Boolean(run?.superscript),
        color: run?.color || "#000000",
        highlight: run?.highlight || "transparent",
        align: block.data.alignment || "left",
        is_bullet_list: block.data.list_type === "bullet",
        is_ordered_list: block.data.list_type === "number",
        line_spacing: String(block.data.line_spacing_multiplier || 1.15),
        heading: block.data.style_name || (block.data.heading_level ? `Heading ${block.data.heading_level}` : "Normal"),
        text_effect: run?.text_effect || null,
        style: block.data.style_name || "Normal"
      };
    }
    return {
      font_name: "Calibri",
      font_size: "11",
      bold: false,
      italic: false,
      underline: false,
      strikethrough: false,
      subscript: false,
      superscript: false,
      color: "#000000",
      highlight: "transparent",
      align: "left",
      is_bullet_list: false,
      is_ordered_list: false,
      line_spacing: "1.15",
      heading: "Normal",
      text_effect: null,
      style: "Normal"
    };
  }
  insertText(text) {
    if (this.selection) {
      this.deleteSelection();
    }
    this.pushUndoSnapshot("Typing", true);
    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === "table") {
      const rIdx = this.caret.table_cell?.row_idx ?? 0;
      const cIdx = this.caret.table_cell?.col_idx ?? 0;
      const row = block.data.rows[rIdx] || block.data.rows[0];
      if (row) {
        const cell = row.cells[cIdx] || row.cells[0];
        if (cell) {
          if (!cell.paragraphs || cell.paragraphs.length === 0) {
            cell.paragraphs = [createDefaultParagraph("")];
          }
          const p = cell.paragraphs[0];
          if (!p.runs || p.runs.length === 0) {
            p.runs = [createDefaultRun("")];
          }
          let run = p.runs[this.caret.run_idx];
          if (!run) {
            run = p.runs[0];
            this.caret.run_idx = 0;
          }
          const offset = Math.min(this.caret.char_offset, run.text.length);
          run.text = run.text.substring(0, offset) + text + run.text.substring(offset);
          this.caret.char_offset = offset + text.length;
          this.refreshLayout();
        }
      }
    } else if (block && block.type === "paragraph") {
      if (block.data.runs.length === 0) {
        block.data.runs.push(createDefaultRun(""));
      }
      let run = block.data.runs[this.caret.run_idx];
      if (!run) {
        run = createDefaultRun("");
        block.data.runs.push(run);
        this.caret.run_idx = block.data.runs.length - 1;
      }
      const offset = Math.min(this.caret.char_offset, run.text.length);
      run.text = run.text.substring(0, offset) + text + run.text.substring(offset);
      this.caret.char_offset = offset + text.length;
      this.refreshLayout();
    }
    return {
      caret: this.getCaretRect(),
      pages: this.pages
    };
  }
  deleteBackspace() {
    if (this.selection) {
      return this.deleteSelection();
    }
    this.pushUndoSnapshot("Backspace");
    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === "table") {
      const rIdx = this.caret.table_cell?.row_idx ?? 0;
      const cIdx = this.caret.table_cell?.col_idx ?? 0;
      const cell = block.data.rows[rIdx]?.cells[cIdx];
      if (cell && cell.paragraphs[0]) {
        const p = cell.paragraphs[0];
        const run = p.runs[this.caret.run_idx] || p.runs[0];
        if (run && this.caret.char_offset > 0) {
          const offset = Math.min(this.caret.char_offset, run.text.length);
          run.text = run.text.substring(0, offset - 1) + run.text.substring(offset);
          this.caret.char_offset = offset - 1;
        } else if (this.caret.run_idx > 0) {
          if (run && run.text.length === 0) {
            p.runs.splice(this.caret.run_idx, 1);
          }
          this.caret.run_idx -= 1;
          const prevRun = p.runs[this.caret.run_idx];
          this.caret.char_offset = prevRun ? prevRun.text.length : 0;
        }
        this.refreshLayout();
      }
    } else if (block && block.type === "paragraph") {
      const isCurrentEmpty = block.data.runs.length === 0 || block.data.runs.every((r) => !r.text || r.text.length === 0);
      if (isCurrentEmpty && this.caret.block_idx > 0) {
        const prevBlock = this.document.body[this.caret.block_idx - 1];
        if (prevBlock && prevBlock.type === "page_break") {
          this.document.body.splice(this.caret.block_idx - 1, 2);
          const targetIdx = Math.max(0, this.caret.block_idx - 2);
          this.caret.block_idx = targetIdx;
          const targetBlock = this.document.body[targetIdx];
          if (targetBlock && targetBlock.type === "paragraph") {
            const lastRunIdx = Math.max(0, targetBlock.data.runs.length - 1);
            const lastRun = targetBlock.data.runs[lastRunIdx];
            this.caret.run_idx = lastRunIdx;
            this.caret.char_offset = lastRun ? lastRun.text.length : 0;
          } else {
            this.caret.run_idx = 0;
            this.caret.char_offset = 0;
          }
          if (this.document.body.length === 0) {
            this.document.body.push({ type: "paragraph", data: createDefaultParagraph("") });
            this.caret.block_idx = 0;
            this.caret.run_idx = 0;
            this.caret.char_offset = 0;
          }
          this.refreshLayout();
          return {
            caret: this.getCaretRect(),
            pages: this.pages
          };
        }
      }
      const run = block.data.runs[this.caret.run_idx];
      if (run && (run.bookmark_name || run.link_url)) {
        const bmName = run.bookmark_name;
        if (bmName) {
          this.deleteBookmark(bmName);
        } else {
          block.data.runs.splice(this.caret.run_idx, 1);
          if (block.data.runs.length === 0) {
            block.data.runs.push(createDefaultRun(""));
          }
          this.caret.run_idx = Math.max(0, this.caret.run_idx - 1);
          this.caret.char_offset = block.data.runs[this.caret.run_idx]?.text.length || 0;
        }
        this.refreshLayout();
        return { caret: this.getCaretRect(), pages: this.pages };
      }
      if (run && this.caret.char_offset > 0) {
        const offset = Math.min(this.caret.char_offset, run.text.length);
        run.text = run.text.substring(0, offset - 1) + run.text.substring(offset);
        this.caret.char_offset = offset - 1;
      } else if (this.caret.run_idx > 0) {
        if (run && run.text.length === 0) {
          block.data.runs.splice(this.caret.run_idx, 1);
        }
        this.caret.run_idx -= 1;
        const prevRun = block.data.runs[this.caret.run_idx];
        if (prevRun && prevRun.text.length > 0) {
          prevRun.text = prevRun.text.slice(0, -1);
          this.caret.char_offset = prevRun.text.length;
        } else {
          this.caret.char_offset = 0;
        }
      } else if (this.caret.block_idx > 0) {
        const prevBlock = this.document.body[this.caret.block_idx - 1];
        if (prevBlock && prevBlock.type === "page_break") {
          this.document.body.splice(this.caret.block_idx - 1, 1);
          this.caret.block_idx -= 1;
        } else if (prevBlock && prevBlock.type === "paragraph") {
          const prevLastRunIdx = Math.max(0, prevBlock.data.runs.length - 1);
          const prevLastRun = prevBlock.data.runs[prevLastRunIdx];
          const prevOffset = prevLastRun ? prevLastRun.text.length : 0;
          prevBlock.data.runs.push(...block.data.runs);
          this.document.body.splice(this.caret.block_idx, 1);
          this.caret.block_idx -= 1;
          this.caret.run_idx = prevLastRunIdx;
          this.caret.char_offset = prevOffset;
        }
      }
      this.refreshLayout();
    }
    return {
      caret: this.getCaretRect(),
      pages: this.pages
    };
  }
  deleteForward() {
    if (this.selection) {
      return this.deleteSelection();
    }
    this.pushUndoSnapshot();
    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === "table") {
      const rIdx = this.caret.table_cell?.row_idx ?? 0;
      const cIdx = this.caret.table_cell?.col_idx ?? 0;
      const cell = block.data.rows[rIdx]?.cells[cIdx];
      if (cell && cell.paragraphs[0]) {
        const p = cell.paragraphs[0];
        const run = p.runs[this.caret.run_idx] || p.runs[0];
        if (run && this.caret.char_offset < run.text.length) {
          const offset = this.caret.char_offset;
          run.text = run.text.substring(0, offset) + run.text.substring(offset + 1);
        } else if (this.caret.run_idx + 1 < p.runs.length) {
          const nextRun = p.runs[this.caret.run_idx + 1];
          if (nextRun.text.length > 0) {
            nextRun.text = nextRun.text.substring(1);
          }
        }
        this.refreshLayout();
      }
    } else if (block && block.type === "paragraph") {
      const run = block.data.runs[this.caret.run_idx];
      if (run && (run.bookmark_name || run.link_url)) {
        const bmToRemove = run.bookmark_name;
        block.data.runs.splice(this.caret.run_idx, 1);
        if (bmToRemove && this.document.bookmarks) {
          delete this.document.bookmarks[bmToRemove];
        }
        if (block.data.runs.length === 0) {
          block.data.runs.push(createDefaultRun(""));
        }
        this.caret.run_idx = Math.min(this.caret.run_idx, block.data.runs.length - 1);
        this.caret.char_offset = 0;
        this.refreshLayout();
        return {
          caret: this.getCaretRect(),
          pages: this.pages
        };
      }
      if (run && this.caret.char_offset >= run.text.length && this.caret.run_idx + 1 < block.data.runs.length) {
        const nextRun = block.data.runs[this.caret.run_idx + 1];
        if (nextRun && (nextRun.bookmark_name || nextRun.link_url)) {
          const bmToRemove = nextRun.bookmark_name;
          block.data.runs.splice(this.caret.run_idx + 1, 1);
          if (bmToRemove && this.document.bookmarks) {
            delete this.document.bookmarks[bmToRemove];
          }
          this.refreshLayout();
          return {
            caret: this.getCaretRect(),
            pages: this.pages
          };
        }
      }
      if (run && this.caret.char_offset < run.text.length) {
        const offset = this.caret.char_offset;
        run.text = run.text.substring(0, offset) + run.text.substring(offset + 1);
      } else if (this.caret.run_idx + 1 < block.data.runs.length) {
        const nextRun = block.data.runs[this.caret.run_idx + 1];
        if (nextRun.text.length > 0) {
          nextRun.text = nextRun.text.substring(1);
        }
      } else if (this.caret.block_idx + 1 < this.document.body.length) {
        const nextBlock = this.document.body[this.caret.block_idx + 1];
        if (nextBlock && nextBlock.type === "page_break") {
          const nextNextBlock = this.document.body[this.caret.block_idx + 2];
          const isNextNextEmpty = nextNextBlock && nextNextBlock.type === "paragraph" && (nextNextBlock.data.runs.length === 0 || nextNextBlock.data.runs.every((r) => !r.text || r.text.length === 0));
          if (isNextNextEmpty) {
            this.document.body.splice(this.caret.block_idx + 1, 2);
          } else {
            this.document.body.splice(this.caret.block_idx + 1, 1);
          }
        } else if (nextBlock && nextBlock.type === "paragraph") {
          block.data.runs.push(...nextBlock.data.runs);
          this.document.body.splice(this.caret.block_idx + 1, 1);
        }
      }
      this.refreshLayout();
    }
    return {
      caret: this.getCaretRect(),
      pages: this.pages
    };
  }
  splitParagraph() {
    if (this.selection) {
      this.deleteSelection();
    }
    this.pushUndoSnapshot("New Paragraph");
    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === "table") {
      const rIdx = this.caret.table_cell?.row_idx ?? 0;
      const cIdx = this.caret.table_cell?.col_idx ?? 0;
      const cell = block.data.rows[rIdx]?.cells[cIdx];
      if (cell && cell.paragraphs[0]) {
        const p = cell.paragraphs[0];
        const run = p.runs[this.caret.run_idx] || p.runs[0];
        if (run) {
          const offset = Math.min(this.caret.char_offset, run.text.length);
          run.text = run.text.substring(0, offset) + " " + run.text.substring(offset);
          this.caret.char_offset = offset + 1;
        }
        this.refreshLayout();
      }
      return {
        caret: this.getCaretRect(),
        pages: this.pages
      };
    }
    if (block && block.type === "paragraph") {
      if (block.data.list_type && block.data.runs.every((r) => !r.text || r.text.trim() === "")) {
        block.data.list_type = null;
        block.data.indent_left_twips = 0;
        this.refreshLayout();
        return {
          caret: this.getCaretRect(),
          pages: this.pages
        };
      }
      const currentRun = block.data.runs[this.caret.run_idx] || createDefaultRun("");
      const offset = Math.min(this.caret.char_offset, currentRun.text.length);
      const leftText = currentRun.text.substring(0, offset);
      const rightText = currentRun.text.substring(offset);
      currentRun.text = leftText;
      const newRun = {
        ...currentRun,
        id: `run-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        text: rightText
      };
      const remainingRuns = block.data.runs.splice(this.caret.run_idx + 1);
      const newParagraph = {
        id: `p-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        runs: [newRun, ...remainingRuns],
        alignment: block.data.alignment,
        indent_left_twips: block.data.indent_left_twips,
        indent_right_twips: block.data.indent_right_twips,
        first_line_twips: block.data.first_line_twips,
        spacing_before_twips: 0,
        spacing_after_twips: block.data.spacing_after_twips,
        line_spacing_multiplier: block.data.line_spacing_multiplier,
        list_type: block.data.list_type,
        heading_level: null
      };
      this.document.body.splice(this.caret.block_idx + 1, 0, {
        type: "paragraph",
        data: newParagraph
      });
      this.caret.block_idx += 1;
      this.caret.run_idx = 0;
      this.caret.char_offset = 0;
      this.refreshLayout();
    }
    return {
      caret: this.getCaretRect(),
      pages: this.pages
    };
  }
  formatSelection(command, value = "") {
    if (!this.selection) return;
    const { start, end } = this.selection;
    let newStartPos = null;
    let newEndPos = null;
    const applyToRun = (run) => {
      switch (command) {
        case "bold":
          run.bold = !run.bold;
          break;
        case "italic":
          run.italic = !run.italic;
          break;
        case "underline":
          run.underline = value === "none" ? false : !run.underline;
          break;
        case "strikethrough":
        case "strikeThrough":
          run.strikethrough = !run.strikethrough;
          break;
        case "subscript":
          run.subscript = !run.subscript;
          if (run.subscript) run.superscript = false;
          break;
        case "superscript":
          run.superscript = !run.superscript;
          if (run.superscript) run.subscript = false;
          break;
        case "fontName":
          if (value) run.font_family = value;
          break;
        case "fontSize":
          if (value) {
            const sz = parseFloat(value);
            if (!isNaN(sz) && sz > 0) run.font_size_pt = sz;
          }
          break;
        case "growFont":
        case "increaseFontSize":
          run.font_size_pt = Math.min(144, run.font_size_pt + 2);
          break;
        case "shrinkFont":
        case "decreaseFontSize":
          run.font_size_pt = Math.max(6, run.font_size_pt - 2);
          break;
        case "foreColor":
          if (value) run.color = value;
          break;
        case "hiliteColor":
          run.highlight = value === "transparent" ? null : value;
          break;
        case "clearFormatting":
          run.font_family = "Calibri";
          run.font_size_pt = 11;
          run.bold = false;
          run.italic = false;
          run.underline = false;
          run.strikethrough = false;
          run.subscript = false;
          run.superscript = false;
          run.color = "#000000";
          run.highlight = null;
          break;
        case "textEffect":
          run.text_effect = value === "none" ? null : value;
          break;
        case "changeCase":
          if (run.text) {
            if (value === "uppercase") run.text = run.text.toUpperCase();
            else if (value === "lowercase") run.text = run.text.toLowerCase();
            else if (value === "capitalize") run.text = run.text.replace(/\b\w/g, (c) => c.toUpperCase());
            else if (value === "sentence") run.text = run.text.charAt(0).toUpperCase() + run.text.slice(1).toLowerCase();
            else if (value === "toggle") run.text = run.text.split("").map((c) => c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()).join("");
          }
          break;
      }
    };
    if (start.block_idx === end.block_idx) {
      const block = this.document.body[start.block_idx];
      if (block && block.type === "table") {
        const rIdx = start.table_cell?.row_idx ?? 0;
        const cIdx = start.table_cell?.col_idx ?? 0;
        const cell = block.data.rows[rIdx]?.cells[cIdx];
        if (cell && cell.paragraphs[0]) {
          const p = cell.paragraphs[0];
          for (let rn = start.run_idx; rn <= Math.min(end.run_idx, p.runs.length - 1); rn++) {
            const run = p.runs[rn];
            if (run) applyToRun(run);
          }
        }
        return;
      }
    }
    for (let bIdx = start.block_idx; bIdx <= end.block_idx; bIdx++) {
      const block = this.document.body[bIdx];
      if (!block || block.type !== "paragraph") continue;
      const p = block.data;
      if (command === "justifyLeft") p.alignment = "left";
      else if (command === "justifyCenter") p.alignment = "center";
      else if (command === "justifyRight") p.alignment = "right";
      else if (command === "justifyFull") p.alignment = "justify";
      else if (command === "insertUnorderedList") p.list_type = p.list_type === "bullet" ? null : "bullet";
      else if (command === "insertOrderedList") p.list_type = p.list_type === "number" ? null : "number";
      else if (command === "indent") p.indent_left_twips += 720;
      else if (command === "outdent") p.indent_left_twips = Math.max(0, p.indent_left_twips - 720);
      else if (command === "lineSpacing" && value) {
        const mult = parseFloat(value);
        if (!isNaN(mult)) p.line_spacing_multiplier = mult;
      } else if (command === "heading" || command === "style") {
        this.applyStyleToParagraph(p, value);
      } else if (command === "clearFormatting") {
        p.alignment = "left";
        p.indent_left_twips = 0;
        p.indent_right_twips = 0;
        p.heading_level = null;
        p.list_type = null;
      }
      const isStartBlock = bIdx === start.block_idx;
      const isEndBlock = bIdx === end.block_idx;
      const rStart = isStartBlock ? start.run_idx : 0;
      const rEnd = isEndBlock ? end.run_idx : p.runs.length - 1;
      const newRuns = [];
      for (let rIdx = 0; rIdx < p.runs.length; rIdx++) {
        const run = p.runs[rIdx];
        if (rIdx < rStart || rIdx > rEnd) {
          newRuns.push(run);
          continue;
        }
        const isRunStart = isStartBlock && rIdx === start.run_idx;
        const isRunEnd = isEndBlock && rIdx === end.run_idx;
        const charFrom = isRunStart ? start.char_offset : 0;
        const charTo = isRunEnd ? end.char_offset : run.text.length;
        if (charFrom <= 0 && charTo >= run.text.length) {
          applyToRun(run);
          if (isRunStart && !newStartPos) {
            newStartPos = { block_idx: bIdx, run_idx: newRuns.length, char_offset: 0 };
          }
          newRuns.push(run);
          if (isRunEnd) {
            newEndPos = { block_idx: bIdx, run_idx: newRuns.length - 1, char_offset: run.text.length };
          }
        } else {
          const prefix = run.text.slice(0, charFrom);
          const middle = run.text.slice(charFrom, charTo);
          const suffix = run.text.slice(charTo);
          if (prefix) {
            newRuns.push({ ...run, id: `run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, text: prefix });
          }
          if (middle) {
            const middleRun = { ...run, id: `run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, text: middle };
            applyToRun(middleRun);
            if (isRunStart && !newStartPos) {
              newStartPos = { block_idx: bIdx, run_idx: newRuns.length, char_offset: 0 };
            }
            newRuns.push(middleRun);
            if (isRunEnd) {
              newEndPos = { block_idx: bIdx, run_idx: newRuns.length - 1, char_offset: middle.length };
            }
          }
          if (suffix) {
            newRuns.push({ ...run, id: `run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, text: suffix });
          }
        }
      }
      p.runs = newRuns.length > 0 ? newRuns : [createDefaultRun("")];
    }
    if (newStartPos && newEndPos) {
      this.selection = { start: newStartPos, end: newEndPos };
      this.caret = { ...newEndPos };
    }
  }
  applyFormat(command, value = "") {
    const formatLabel = (() => {
      switch (command.toLowerCase()) {
        case "bold":
          return "Bold";
        case "italic":
          return "Italic";
        case "underline":
          return "Underline";
        case "strikethrough":
          return "Strikethrough";
        case "subscript":
          return "Subscript";
        case "superscript":
          return "Superscript";
        case "fontname":
          return `Font: ${value || "Change"}`;
        case "fontsize":
          return `Font Size: ${value || "Change"}pt`;
        case "forecolor":
          return "Font Color";
        case "hilitecolor":
          return "Highlight Color";
        case "justifyleft":
          return "Align Left";
        case "justifycenter":
          return "Align Center";
        case "justifyright":
          return "Align Right";
        case "justifyfull":
          return "Justify";
        case "insertunorderedlist":
          return "Bullets";
        case "insertorderedlist":
          return "Numbering";
        case "linespacing":
          return `Line Spacing: ${value || "Change"}`;
        default:
          return `Format: ${command}`;
      }
    })();
    this.pushUndoSnapshot(formatLabel);
    if (this.selection) {
      this.formatSelection(command, value);
      this.refreshLayout();
      return {
        formatting: this.getActiveFormatting(),
        pages: this.pages
      };
    }
    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === "table") {
      const rIdx = this.caret.table_cell?.row_idx ?? 0;
      const cIdx = this.caret.table_cell?.col_idx ?? 0;
      const cell = block.data.rows[rIdx]?.cells[cIdx];
      if (cell && cell.paragraphs[0]) {
        const p = cell.paragraphs[0];
        let run = p.runs[this.caret.run_idx] || p.runs[0];
        if (!run) {
          run = createDefaultRun("");
          p.runs.push(run);
        }
        const applyToRun = (r) => {
          switch (command) {
            case "bold":
              r.bold = !r.bold;
              break;
            case "italic":
              r.italic = !r.italic;
              break;
            case "underline":
              r.underline = value === "none" ? false : !r.underline;
              break;
            case "strikethrough":
            case "strikeThrough":
              r.strikethrough = !r.strikethrough;
              break;
            case "subscript":
              r.subscript = !r.subscript;
              if (r.subscript) r.superscript = false;
              break;
            case "superscript":
              r.superscript = !r.superscript;
              if (r.superscript) r.subscript = false;
              break;
            case "fontName":
              if (value) r.font_family = value;
              break;
            case "fontSize":
              if (value) {
                const sz = parseFloat(value);
                if (!isNaN(sz) && sz > 0) r.font_size_pt = sz;
              }
              break;
            case "growFont":
            case "increaseFontSize":
              r.font_size_pt = Math.min(144, r.font_size_pt + 2);
              break;
            case "shrinkFont":
            case "decreaseFontSize":
              r.font_size_pt = Math.max(6, r.font_size_pt - 2);
              break;
            case "foreColor":
              if (value) r.color = value;
              break;
            case "hiliteColor":
              r.highlight = value === "transparent" ? null : value;
              break;
            case "clearFormatting":
              r.font_family = "Calibri";
              r.font_size_pt = 11;
              r.bold = false;
              r.italic = false;
              r.underline = false;
              r.strikethrough = false;
              r.subscript = false;
              r.superscript = false;
              r.color = "#000000";
              r.highlight = null;
              break;
          }
        };
        switch (command) {
          case "justifyLeft":
            p.alignment = "left";
            break;
          case "justifyCenter":
            p.alignment = "center";
            break;
          case "justifyRight":
            p.alignment = "right";
            break;
          case "justifyFull":
            p.alignment = "justify";
            break;
          case "clearFormatting":
            p.alignment = "left";
            if (run) applyToRun(run);
            break;
          default:
            applyToRun(run);
            break;
        }
        this.refreshLayout();
      }
      return {
        formatting: this.getActiveFormatting(),
        pages: this.pages
      };
    }
    if (block && block.type === "paragraph") {
      const p = block.data;
      let run = p.runs[this.caret.run_idx] || p.runs[0];
      const applyToRun = (r) => {
        switch (command) {
          case "bold":
            r.bold = !r.bold;
            break;
          case "italic":
            r.italic = !r.italic;
            break;
          case "underline":
            r.underline = value === "none" ? false : !r.underline;
            break;
          case "strikethrough":
          case "strikeThrough":
            r.strikethrough = !r.strikethrough;
            break;
          case "subscript":
            r.subscript = !r.subscript;
            if (r.subscript) r.superscript = false;
            break;
          case "superscript":
            r.superscript = !r.superscript;
            if (r.superscript) r.subscript = false;
            break;
          case "fontName":
            if (value) r.font_family = value;
            break;
          case "fontSize":
            if (value) {
              const sz = parseFloat(value);
              if (!isNaN(sz) && sz > 0) r.font_size_pt = sz;
            }
            break;
          case "growFont":
          case "increaseFontSize":
            r.font_size_pt = Math.min(144, r.font_size_pt + 2);
            break;
          case "shrinkFont":
          case "decreaseFontSize":
            r.font_size_pt = Math.max(6, r.font_size_pt - 2);
            break;
          case "foreColor":
            if (value) r.color = value;
            break;
          case "hiliteColor":
            r.highlight = value === "transparent" ? null : value;
            break;
          case "clearFormatting":
            r.font_family = "Calibri";
            r.font_size_pt = 11;
            r.bold = false;
            r.italic = false;
            r.underline = false;
            r.strikethrough = false;
            r.subscript = false;
            r.superscript = false;
            r.color = "#000000";
            r.highlight = null;
            break;
        }
      };
      switch (command) {
        case "justifyLeft":
          p.alignment = "left";
          break;
        case "justifyCenter":
          p.alignment = "center";
          break;
        case "justifyRight":
          p.alignment = "right";
          break;
        case "justifyFull":
          p.alignment = "justify";
          break;
        case "insertUnorderedList":
          p.list_type = p.list_type === "bullet" ? null : "bullet";
          break;
        case "insertOrderedList":
          p.list_type = p.list_type === "number" ? null : "number";
          break;
        case "indent":
          p.indent_left_twips += 720;
          break;
        case "outdent":
          p.indent_left_twips = Math.max(0, p.indent_left_twips - 720);
          break;
        case "lineSpacing":
          if (value) {
            const mult = parseFloat(value);
            if (!isNaN(mult)) p.line_spacing_multiplier = mult;
          }
          break;
        case "style":
        case "heading":
          if (value) {
            this.applyStyleToParagraph(p, value);
          }
          break;
        case "textEffect":
          if (run) {
            run.text_effect = value === "none" ? null : value;
          }
          break;
        case "clearFormatting":
          p.alignment = "left";
          p.indent_left_twips = 0;
          p.indent_right_twips = 0;
          p.heading_level = null;
          p.list_type = null;
          if (run) applyToRun(run);
          break;
        default:
          if (run) {
            if (run.text.length === 0) {
              applyToRun(run);
            } else if (this.caret.char_offset >= run.text.length) {
              const newRun = { ...run, id: `run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, text: "" };
              applyToRun(newRun);
              p.runs.splice(this.caret.run_idx + 1, 0, newRun);
              this.caret.run_idx += 1;
              this.caret.char_offset = 0;
            } else if (this.caret.char_offset === 0) {
              const newRun = { ...run, id: `run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, text: "" };
              applyToRun(newRun);
              p.runs.splice(this.caret.run_idx, 0, newRun);
              this.caret.char_offset = 0;
            } else {
              const prefix = run.text.slice(0, this.caret.char_offset);
              const suffix = run.text.slice(this.caret.char_offset);
              run.text = prefix;
              const newRun = { ...run, id: `run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, text: "" };
              applyToRun(newRun);
              const suffixRun = { ...run, id: `run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, text: suffix };
              p.runs.splice(this.caret.run_idx + 1, 0, newRun, suffixRun);
              this.caret.run_idx += 1;
              this.caret.char_offset = 0;
            }
          }
          break;
      }
      this.refreshLayout();
    }
    return {
      formatting: this.getActiveFormatting(),
      pages: this.pages
    };
  }
  hitTest(pageIdx, x, y) {
    this.ensureTrailingParagraph();
    const res = hitTestLayout(this.pages, pageIdx, x, y);
    if (res.pos.block_idx >= this.document.body.length) {
      this.document.body.push({
        type: "paragraph",
        data: createDefaultParagraph("")
      });
      this.refreshLayout();
      res.pos.block_idx = this.document.body.length - 1;
      res.pos.run_idx = 0;
      res.pos.char_offset = 0;
      res.pos.table_cell = void 0;
      this.caret = res.pos;
      return this.getCaretRect();
    }
    const block = this.document.body[res.pos.block_idx];
    if (!res.pos.table_cell && block && block.type === "table") {
      if (res.pos.block_idx + 1 < this.document.body.length && this.document.body[res.pos.block_idx + 1].type === "paragraph") {
        res.pos.block_idx += 1;
      } else if (res.pos.block_idx > 0 && this.document.body[res.pos.block_idx - 1].type === "paragraph") {
        res.pos.block_idx -= 1;
      } else {
        this.document.body.splice(res.pos.block_idx + 1, 0, {
          type: "paragraph",
          data: createDefaultParagraph("")
        });
        this.refreshLayout();
        res.pos.block_idx += 1;
      }
      res.pos.run_idx = 0;
      res.pos.char_offset = 0;
      res.pos.table_cell = void 0;
      this.caret = res.pos;
      return this.getCaretRect();
    }
    this.caret = res.pos;
    return res.caret;
  }
  insertTable(rows, cols, preset = "plain_grid", themeColor = "#185ABD") {
    this.pushUndoSnapshot();
    const tableRows = [];
    for (let r = 0; r < rows; r++) {
      const cells = [];
      for (let c = 0; c < cols; c++) {
        cells.push({
          id: `cell-${Date.now()}-${r}-${c}`,
          paragraphs: [createDefaultParagraph("")],
          width_twips: 2880,
          border_color: "#CBD5E1",
          border_width_pt: 1
        });
      }
      tableRows.push({
        id: `row-${Date.now()}-${r}`,
        cells
      });
    }
    const targetIdx = this.caret.block_idx + 1;
    this.document.body.splice(targetIdx, 0, {
      type: "table",
      data: {
        id: `tbl-${Date.now()}`,
        rows: tableRows,
        alignment: "left",
        theme_color: themeColor,
        style_preset: preset,
        style_options: {
          headerRow: true,
          bandedRows: true,
          firstColumn: false,
          totalRow: false,
          lastColumn: false,
          bandedColumns: false
        }
      }
    });
    if (targetIdx + 1 >= this.document.body.length) {
      this.document.body.splice(targetIdx + 1, 0, {
        type: "paragraph",
        data: createDefaultParagraph("")
      });
    }
    this.caret = {
      block_idx: targetIdx,
      run_idx: 0,
      char_offset: 0,
      table_cell: { row_idx: 0, col_idx: 0 }
    };
    this.refreshLayout();
    return this.pages;
  }
  getComments() {
    if (!this.document.comments) return [];
    return Object.values(this.document.comments);
  }
  insertComment(text, author = "Reviewer", selectedText) {
    const trimmed = (text || "").trim();
    if (!trimmed) return this.pages;
    this.pushUndoSnapshot("Insert Comment");
    if (!this.document.comments) {
      this.document.comments = {};
    }
    const commentId = `comment-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const now = (/* @__PURE__ */ new Date()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const quoted = selectedText || this.getSelectedText();
    const comment = {
      id: commentId,
      author: (author || "").trim() || "Reviewer",
      date: now,
      text: trimmed,
      selectedText: quoted || void 0,
      block_idx: this.caret.block_idx,
      run_idx: this.caret.run_idx,
      char_offset: this.caret.char_offset
    };
    if (this.selection) {
      const { start, end } = this.selection;
      const startB = Math.min(start.block_idx, end.block_idx);
      const endB = Math.max(start.block_idx, end.block_idx);
      for (let b = startB; b <= endB; b++) {
        const blk = this.document.body[b];
        if (blk && blk.type === "paragraph") {
          for (let r = 0; r < blk.data.runs.length; r++) {
            blk.data.runs[r].comment_id = commentId;
          }
        }
      }
      this.clearSelection();
    } else {
      const blk = this.document.body[this.caret.block_idx];
      if (blk && blk.type === "paragraph" && blk.data.runs[this.caret.run_idx]) {
        blk.data.runs[this.caret.run_idx].comment_id = commentId;
      }
    }
    this.document.comments[commentId] = comment;
    this.refreshLayout();
    return this.pages;
  }
  deleteComment(commentId) {
    this.pushUndoSnapshot("Delete Comment");
    if (this.document.comments && this.document.comments[commentId]) {
      delete this.document.comments[commentId];
    }
    for (const blk of this.document.body) {
      if (blk.type === "paragraph") {
        for (const run of blk.data.runs) {
          if (run.comment_id === commentId) {
            run.comment_id = void 0;
          }
        }
      }
    }
    this.refreshLayout();
    return this.pages;
  }
  insertImage(src, width = 350, height = 220, options) {
    this.pushUndoSnapshot("Insert Image");
    this.document.body.splice(this.caret.block_idx + 1, 0, {
      type: "image",
      data: {
        id: `img-${Date.now()}`,
        src,
        width_px: width,
        height_px: height,
        alt: "Embedded Image",
        styleId: options?.styleId,
        borderColor: options?.borderColor,
        borderWidth: options?.borderWidth,
        borderStyle: options?.borderStyle,
        effectId: options?.effectId,
        brightness: options?.brightness,
        contrast: options?.contrast,
        colorPreset: options?.colorPreset,
        artisticEffect: options?.artisticEffect,
        crop: options?.crop,
        position: options?.position,
        wrapMode: options?.wrapMode || "inline",
        rotation: options?.rotation,
        flipH: options?.flipH,
        flipV: options?.flipV,
        opacity: options?.opacity,
        vectorSvg: options?.vectorSvg
      }
    });
    this.caret.block_idx += 1;
    this.refreshLayout();
    return this.pages;
  }
  insertIllustration(block) {
    this.pushUndoSnapshot();
    this.document.body.splice(this.caret.block_idx + 1, 0, {
      type: "illustration",
      data: block
    });
    this.caret.block_idx += 1;
    this.refreshLayout();
    return this.pages;
  }
  getIllustration(id) {
    for (const b of this.document.body) {
      if (b.type === "illustration" && b.data.id === id) {
        return b.data;
      }
    }
    return void 0;
  }
  deleteIllustration(id) {
    this.pushUndoSnapshot();
    const idx = this.document.body.findIndex(
      (b) => b.type === "illustration" && b.data.id === id
    );
    if (idx !== -1) {
      this.document.body.splice(idx, 1);
      if (this.caret.block_idx >= this.document.body.length) {
        this.caret.block_idx = Math.max(0, this.document.body.length - 1);
      }
      this.refreshLayout();
    }
    return this.pages;
  }
  updateIllustration(id, updates) {
    this.pushUndoSnapshot("Update Illustration");
    const ill = this.getIllustration(id);
    if (ill) {
      Object.assign(ill, updates);
      if (updates.position) {
        ill.position = { ...ill.position || {}, ...updates.position };
      }
      const w = updates.width_px || ill.width_px || 540;
      const h = updates.height_px || ill.height_px || 240;
      if (ill.illustrationType === "smartart" && ill.data) {
        ill.html = generateSmartArtHtml(
          ill.data.layout || "basic_list",
          ill.data.theme || "colorful",
          ill.data.items || DEFAULT_SMARTART_ITEMS,
          w,
          h
        );
      } else if (ill.illustrationType === "chart" && ill.data) {
        ill.html = generateChartHtml(
          ill.data.type || "column",
          ill.data.title,
          ill.data.showLegend,
          ill.data.legendPos,
          ill.data.showDataLabels,
          pxToPt(w),
          pxToPt(h),
          ill.data.data
        );
      }
      this.refreshLayout();
    }
    return this.pages;
  }
  updateSmartArt(id, layout, theme, items) {
    this.pushUndoSnapshot("Update SmartArt");
    let target;
    if (id) {
      target = this.getIllustration(id);
    }
    if (!target) {
      target = this.document.body.filter((b) => b.type === "illustration" && b.data.illustrationType === "smartart").map((b) => b.data).pop();
    }
    if (target) {
      const currentData = target.data || {};
      const newLayout = layout || currentData.layout || "basic_list";
      const newTheme = theme || currentData.theme || "colorful";
      const newItems = items || currentData.items || DEFAULT_SMARTART_ITEMS;
      const newHtml = generateSmartArtHtml(newLayout, newTheme, newItems, target.width_px || 540, target.height_px || 240);
      target.html = newHtml;
      target.data = {
        ...currentData,
        layout: newLayout,
        theme: newTheme,
        items: newItems
      };
      this.refreshLayout();
    }
    return this.pages;
  }
  updateChart(id, updates) {
    this.pushUndoSnapshot("Update Chart");
    let target;
    if (id) {
      target = this.getIllustration(id);
    }
    if (!target) {
      target = this.document.body.filter((b) => b.type === "illustration" && b.data.illustrationType === "chart").map((b) => b.data).pop();
    }
    if (target) {
      const currentData = target.data || {};
      const chartType = updates?.type || currentData.type || "column";
      const title = updates?.title !== void 0 ? updates.title : currentData.title ?? "Sales Performance";
      const showLegend = updates?.showLegend !== void 0 ? updates.showLegend : currentData.showLegend ?? true;
      const legendPos = updates?.legendPos || currentData.legendPos || "right";
      const showDataLabels = updates?.showDataLabels !== void 0 ? updates.showDataLabels : Boolean(currentData.showDataLabels);
      const categories = updates?.categories || currentData.categories || ["Q1", "Q2", "Q3", "Q4"];
      const series = updates?.series || currentData.series || [
        { name: "Series 1", values: [4.3, 2.5, 3.5, 4.5], color: "#4472C4" },
        { name: "Series 2", values: [2.4, 4.4, 1.8, 2.8], color: "#ED7D31" },
        { name: "Series 3", values: [2, 2, 3, 5], color: "#A5A5A5" }
      ];
      const widthPt = (target.width_px || 566) / 1.33;
      const heightPt = (target.height_px || 283) / 1.33;
      const newHtml = generateChartHtml(chartType, title, showLegend, legendPos, showDataLabels, widthPt, heightPt, { categories, series });
      target.html = newHtml;
      target.data = {
        ...currentData,
        type: chartType,
        title,
        showLegend,
        legendPos,
        showDataLabels,
        categories,
        series
      };
      this.refreshLayout();
    }
    return this.pages;
  }
  updateDrawing(id, updates) {
    this.pushUndoSnapshot();
    let target;
    if (id) {
      target = this.getIllustration(id);
    } else {
      target = this.document.body.filter((b) => b.type === "illustration" && b.data.illustrationType === "drawing").map((b) => b.data).pop();
    }
    if (target) {
      const currentData = target.data || {};
      const dataUrl = updates?.dataUrl || currentData.dataUrl;
      const fill = updates?.fill !== void 0 ? updates.fill : currentData.fill || "#FFFFFF";
      const stroke = updates?.stroke !== void 0 ? updates.stroke : currentData.stroke || "#0078D4";
      const strokeWidth = updates?.strokeWidth !== void 0 ? updates.strokeWidth : currentData.strokeWidth || 2;
      const shadow = updates?.shadow !== void 0 ? updates.shadow : currentData.shadow ?? true;
      target.data = {
        ...currentData,
        dataUrl,
        fill,
        stroke,
        strokeWidth,
        shadow
      };
      const shadowCss = shadow ? "box-shadow: 0 4px 12px rgba(0,0,0,0.12);" : "";
      const borderCss = `border: ${strokeWidth}px solid ${stroke};`;
      const bgCss = fill ? `background-color: ${fill};` : "";
      target.html = `<div class="doc-drawing-wrapper" style="text-align: center; margin: 8px 0; ${bgCss}"><img src="${dataUrl}" alt="Drawing Canvas" style="max-width: 100%; height: auto; border-radius: 4px; ${borderCss} ${shadowCss}" /></div>`;
      this.refreshLayout();
    }
    return this.pages;
  }
  insertPageBreak(style = "dotted") {
    this.pushUndoSnapshot("Insert Page Break");
    this.document.body.splice(this.caret.block_idx + 1, 0, {
      type: "page_break",
      style,
      breakPage: false
    });
    this.document.body.splice(this.caret.block_idx + 2, 0, {
      type: "paragraph",
      data: createDefaultParagraph("")
    });
    this.caret.block_idx += 2;
    this.caret.run_idx = 0;
    this.caret.char_offset = 0;
    this.refreshLayout();
    return this.pages;
  }
  insertBlankPage() {
    this.pushUndoSnapshot("Insert Blank Page");
    this.document.body.splice(
      this.caret.block_idx + 1,
      0,
      { type: "page_break", breakPage: true },
      { type: "paragraph", data: createDefaultParagraph("") }
    );
    this.caret.block_idx += 2;
    this.caret.run_idx = 0;
    this.caret.char_offset = 0;
    this.refreshLayout();
    return this.pages;
  }
  insertColumnBreak(options) {
    this.pushUndoSnapshot();
    if (this.document.section.columns < 2) {
      this.document.section.columns = 2;
    }
    this.document.body.splice(this.caret.block_idx + 1, 0, {
      type: "column_break"
    });
    this.document.body.splice(this.caret.block_idx + 2, 0, {
      type: "paragraph",
      data: createDefaultParagraph("")
    });
    this.caret.block_idx += 2;
    this.caret.run_idx = 0;
    this.caret.char_offset = 0;
    this.refreshLayout();
    return this.pages;
  }
  getImage(id) {
    if (id) {
      const b = this.document.body.find((item) => item.type === "image" && item.data.id === id);
      if (b && b.type === "image") return b.data;
    }
    const images = this.document.body.filter((item) => item.type === "image");
    return images.length > 0 ? images[images.length - 1].data : void 0;
  }
  applyPictureStyle(styleId, id) {
    this.pushUndoSnapshot();
    const img = this.getImage(id);
    if (img) {
      img.styleId = styleId;
      if (styleId === "simple_white") {
        img.borderColor = "#FFFFFF";
        img.borderWidth = 2;
        img.borderStyle = "solid";
        img.effectId = "shadow";
      } else if (styleId === "matte_frame") {
        img.borderColor = "#E2E8F0";
        img.borderWidth = 8;
        img.borderStyle = "solid";
        img.effectId = "shadow";
      } else if (styleId === "compound_black") {
        img.borderColor = "#0F172A";
        img.borderWidth = 4;
        img.borderStyle = "solid";
        img.effectId = "shadow";
      } else if (styleId === "drop_shadow_rect") {
        img.borderColor = "#CBD5E1";
        img.borderWidth = 1;
        img.borderStyle = "solid";
        img.effectId = "shadow";
      } else if (styleId === "soft_edge_rect") {
        img.borderColor = void 0;
        img.borderWidth = 0;
        img.effectId = "soft_edge";
      } else if (styleId === "beveled_oval" || styleId === "circle_photo") {
        img.borderColor = "#FFFFFF";
        img.borderWidth = 3;
        img.effectId = "shadow";
      } else if (styleId === "metal_frame") {
        img.borderColor = "#64748B";
        img.borderWidth = 6;
        img.borderStyle = "solid";
        img.effectId = "shadow";
      } else if (styleId === "glow_accent") {
        img.borderColor = "#185ABD";
        img.borderWidth = 2;
        img.effectId = "glow";
      } else if (styleId === "double_frame") {
        img.borderColor = "#1E293B";
        img.borderWidth = 4;
        img.borderStyle = "solid";
      }
      this.refreshLayout();
    }
    return this.pages;
  }
  applyPictureBorder(color, width, style, id) {
    this.pushUndoSnapshot();
    const img = this.getImage(id);
    if (img) {
      img.borderColor = color;
      if (width !== void 0) img.borderWidth = width;
      if (style !== void 0) img.borderStyle = style;
      this.refreshLayout();
    }
    return this.pages;
  }
  applyPictureEffect(effectId, id) {
    this.pushUndoSnapshot();
    const img = this.getImage(id);
    if (img) {
      img.effectId = effectId;
      this.refreshLayout();
    }
    return this.pages;
  }
  applyPictureCorrection(brightness, contrast, id) {
    this.pushUndoSnapshot();
    const img = this.getImage(id);
    if (img) {
      img.brightness = brightness;
      img.contrast = contrast;
      this.refreshLayout();
    }
    return this.pages;
  }
  applyPictureColor(preset, id) {
    this.pushUndoSnapshot();
    const img = this.getImage(id);
    if (img) {
      img.colorPreset = preset;
      this.refreshLayout();
    }
    return this.pages;
  }
  applyPictureArtisticEffect(effectId, id) {
    this.pushUndoSnapshot();
    const img = this.getImage(id);
    if (img) {
      img.artisticEffect = effectId;
      this.refreshLayout();
    }
    return this.pages;
  }
  resetPicture(id) {
    this.pushUndoSnapshot();
    const img = this.getImage(id);
    if (img) {
      img.styleId = void 0;
      img.borderColor = void 0;
      img.borderWidth = 0;
      img.borderStyle = "solid";
      img.effectId = void 0;
      img.brightness = 0;
      img.contrast = 0;
      img.colorPreset = void 0;
      img.artisticEffect = void 0;
      img.crop = void 0;
      this.refreshLayout();
    }
    return this.pages;
  }
  changePicture(newSrc, id) {
    this.pushUndoSnapshot();
    const img = this.getImage(id);
    if (img) {
      img.src = newSrc;
      this.refreshLayout();
    }
    return this.pages;
  }
  setPictureDimensions(width, height, id, position) {
    this.pushUndoSnapshot();
    const img = this.getImage(id);
    if (img) {
      if (width !== void 0 && width > 0) img.width_px = width;
      if (height !== void 0 && height > 0) img.height_px = height;
      if (position) {
        img.position = { ...img.position || {}, ...position };
      }
      this.refreshLayout();
    }
    return this.pages;
  }
  applyPictureCrop(type, value, id) {
    this.pushUndoSnapshot();
    const img = this.getImage(id);
    if (img) {
      img.crop = { type, value };
      this.refreshLayout();
    }
    return this.pages;
  }
  deleteImage(id) {
    this.pushUndoSnapshot("Delete Image");
    let idx = -1;
    if (id) {
      idx = this.document.body.findIndex((b) => b.type === "image" && b.data.id === id);
    }
    if (idx === -1) {
      const target = this.getImage(id);
      if (target) {
        idx = this.document.body.findIndex((b) => b.type === "image" && b.data.id === target.id);
      }
    }
    if (idx === -1) {
      for (let i = this.document.body.length - 1; i >= 0; i--) {
        if (this.document.body[i].type === "image") {
          idx = i;
          break;
        }
      }
    }
    if (idx !== -1) {
      this.document.body.splice(idx, 1);
      this.caret.block_idx = Math.max(0, this.document.body.length - 1);
      this.caret.char_offset = 0;
      this.caret.run_idx = 0;
      this.refreshLayout();
    }
    return this.pages;
  }
  getElement(id) {
    if (id) {
      for (const b of this.document.body) {
        if ((b.type === "image" || b.type === "illustration") && b.data.id === id) {
          return b.data;
        }
      }
    }
    for (let i = this.document.body.length - 1; i >= 0; i--) {
      const b = this.document.body[i];
      if (b.type === "image" || b.type === "illustration") {
        return b.data;
      }
    }
    return void 0;
  }
  wrapElement(mode, id) {
    this.pushUndoSnapshot();
    const el = this.getElement(id);
    if (el) {
      el.wrapMode = mode;
      this.refreshLayout();
    }
    return this.pages;
  }
  positionElement(pos, id) {
    this.pushUndoSnapshot();
    const el = this.getElement(id);
    if (el) {
      if (typeof pos === "string") {
        const [v, h] = pos.includes("_") ? pos.split("_") : ["middle", pos];
        el.position = {
          alignV: v === "top" ? "top" : v === "bottom" ? "bottom" : "middle",
          alignH: h === "left" ? "left" : h === "right" ? "right" : "center"
        };
      } else {
        el.position = { x: pos.x, y: pos.y };
      }
      this.refreshLayout();
    }
    return this.pages;
  }
  rotateElement(deg, flip, id, isAbsolute) {
    this.pushUndoSnapshot();
    const el = this.getElement(id);
    if (el) {
      if (flip === "x") {
        el.flipH = !el.flipH;
      } else if (flip === "y") {
        el.flipV = !el.flipV;
      } else {
        if (isAbsolute || deg === 0 && !flip) {
          el.rotation = (deg % 360 + 360) % 360;
        } else {
          el.rotation = (((el.rotation || 0) + deg) % 360 + 360) % 360;
        }
      }
      this.refreshLayout();
    }
    return this.pages;
  }
  setElementRotation(deg, id) {
    return this.rotateElement(deg, void 0, id, true);
  }
  alignElement(align, id) {
    this.pushUndoSnapshot();
    const el = this.getElement(id);
    if (el) {
      if (!el.position) el.position = {};
      if (["left", "center", "right"].includes(align)) {
        el.position.alignH = align;
      } else if (["top", "middle", "bottom"].includes(align)) {
        el.position.alignV = align;
      }
      this.refreshLayout();
    }
    return this.pages;
  }
  arrangeElementLayer(direction, id) {
    this.pushUndoSnapshot();
    const idx = this.document.body.findIndex(
      (b) => (b.type === "image" || b.type === "illustration") && (!id || b.data.id === id)
    );
    if (idx !== -1) {
      const [item] = this.document.body.splice(idx, 1);
      if (direction === "front") {
        this.document.body.push(item);
      } else if (direction === "back") {
        this.document.body.unshift(item);
      } else if (direction === "forward") {
        this.document.body.splice(Math.min(this.document.body.length, idx + 1), 0, item);
      } else if (direction === "backward") {
        this.document.body.splice(Math.max(0, idx - 1), 0, item);
      }
      this.refreshLayout();
    }
    return this.pages;
  }
  setPageSetup(pageSize, orientation, marginsOrTop, bottomTwipsOrColumns, leftTwips, rightTwips, columns = 1) {
    this.document.section.page_size = pageSize;
    this.document.section.orientation = orientation;
    if (typeof marginsOrTop === "object") {
      this.document.section.margins = {
        top_twips: marginsOrTop.top_twips ?? 1440,
        bottom_twips: marginsOrTop.bottom_twips ?? 1440,
        left_twips: marginsOrTop.left_twips ?? 1440,
        right_twips: marginsOrTop.right_twips ?? 1440
      };
      this.document.section.columns = typeof bottomTwipsOrColumns === "number" ? bottomTwipsOrColumns : 1;
    } else {
      this.document.section.margins = {
        top_twips: marginsOrTop ?? 1440,
        bottom_twips: bottomTwipsOrColumns ?? 1440,
        left_twips: leftTwips ?? 1440,
        right_twips: rightTwips ?? 1440
      };
      this.document.section.columns = columns ?? 1;
    }
    this.refreshLayout();
    return this.pages;
  }
  setParagraphBorder(borderType) {
    this.pushUndoSnapshot();
    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === "paragraph") {
      if (typeof borderType === "string") {
        block.data.border = borderType === "none" ? null : borderType;
        if (borderType === "none") {
          block.data.border_edges = null;
        } else {
          block.data.border_color = block.data.border_color || "#185ABD";
          block.data.border_width_pt = block.data.border_width_pt || 1;
          block.data.border_style = block.data.border_style || "solid";
        }
      } else if (borderType && typeof borderType === "object") {
        block.data.border = borderType.setting === "none" ? null : borderType.setting || "box";
        block.data.border_color = borderType.color || "#185ABD";
        block.data.border_width_pt = borderType.widthPt || 1;
        block.data.border_style = borderType.lineStyle || "solid";
        block.data.border_edges = borderType.edges || { top: true, bottom: true, left: true, right: true };
      }
      this.refreshLayout();
    }
    return this.pages;
  }
  setParagraphShading(color) {
    this.pushUndoSnapshot();
    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === "paragraph") {
      block.data.background_color = color === "transparent" || color === "#FFFFFF" ? null : color;
      this.refreshLayout();
    }
    return this.pages;
  }
  selectCurrentBlock() {
    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === "paragraph") {
      const p = block.data;
      if (p.runs.length === 0) return;
      const lastRun = p.runs[p.runs.length - 1];
      this.setSelection(
        { block_idx: this.caret.block_idx, run_idx: 0, char_offset: 0 },
        { block_idx: this.caret.block_idx, run_idx: p.runs.length - 1, char_offset: lastRun.text.length }
      );
    } else if (block && block.type === "table") {
      const rIdx = this.caret.table_cell?.row_idx ?? 0;
      const cIdx = this.caret.table_cell?.col_idx ?? 0;
      const cell = block.data.rows[rIdx]?.cells[cIdx];
      if (cell && cell.paragraphs[0]) {
        const p = cell.paragraphs[0];
        const lastRun = p.runs[p.runs.length - 1];
        this.setSelection(
          { block_idx: this.caret.block_idx, run_idx: 0, char_offset: 0, table_cell: { row_idx: rIdx, col_idx: cIdx } },
          { block_idx: this.caret.block_idx, run_idx: p.runs.length - 1, char_offset: lastRun.text.length, table_cell: { row_idx: rIdx, col_idx: cIdx } }
        );
      }
    }
  }
  selectWordAtCaret() {
    const block = this.document.body[this.caret.block_idx];
    const p = block && block.type === "paragraph" ? block.data : block && block.type === "table" ? block.data.rows[this.caret.table_cell?.row_idx ?? 0]?.cells[this.caret.table_cell?.col_idx ?? 0]?.paragraphs[0] : null;
    if (!p) return;
    const run = p.runs[this.caret.run_idx];
    if (!run || !run.text) return;
    const offset = Math.min(this.caret.char_offset, run.text.length);
    const text = run.text;
    let start = offset;
    while (start > 0 && /\w/.test(text[start - 1])) {
      start--;
    }
    let end = offset;
    while (end < text.length && /\w/.test(text[end])) {
      end++;
    }
    if (start < end) {
      this.setSelection(
        { block_idx: this.caret.block_idx, run_idx: this.caret.run_idx, char_offset: start, table_cell: this.caret.table_cell },
        { block_idx: this.caret.block_idx, run_idx: this.caret.run_idx, char_offset: end, table_cell: this.caret.table_cell }
      );
      this.caret = { block_idx: this.caret.block_idx, run_idx: this.caret.run_idx, char_offset: end, table_cell: this.caret.table_cell };
    }
  }
  findText(query, matchCase = false, forward = true) {
    if (!query) return { found: false };
    const q = matchCase ? query : query.toLowerCase();
    const startBlock = this.caret.block_idx;
    const startRun = this.caret.run_idx;
    const startOffset = this.caret.char_offset;
    const blocksCount = this.document.body.length;
    const searchInParagraph = (p, bIdx, fromOffset, tableCell) => {
      for (let rIdx = 0; rIdx < p.runs.length; rIdx++) {
        const run = p.runs[rIdx];
        const textToSearch = matchCase ? run.text : run.text.toLowerCase();
        const searchFrom = bIdx === startBlock && rIdx === startRun ? fromOffset : 0;
        const foundIdx = textToSearch.indexOf(q, searchFrom);
        if (foundIdx !== -1) {
          const matchStart = {
            block_idx: bIdx,
            run_idx: rIdx,
            char_offset: foundIdx,
            table_cell: tableCell
          };
          const matchEnd = {
            block_idx: bIdx,
            run_idx: rIdx,
            char_offset: foundIdx + query.length,
            table_cell: tableCell
          };
          this.setSelection(matchStart, matchEnd);
          this.caret = { ...matchEnd };
          this.refreshLayout();
          return true;
        }
      }
      return false;
    };
    for (let i = 0; i < blocksCount; i++) {
      const bIdx = (startBlock + i) % blocksCount;
      const block = this.document.body[bIdx];
      const fromOffset = i === 0 ? startOffset : 0;
      if (block.type === "paragraph") {
        if (searchInParagraph(block.data, bIdx, fromOffset)) {
          return { found: true, caret: this.getCaretRect() };
        }
      } else if (block.type === "table") {
        for (let r = 0; r < block.data.rows.length; r++) {
          const row = block.data.rows[r];
          for (let c = 0; c < row.cells.length; c++) {
            const cell = row.cells[c];
            for (const p of cell.paragraphs) {
              if (searchInParagraph(p, bIdx, fromOffset, { row_idx: r, col_idx: c })) {
                return { found: true, caret: this.getCaretRect() };
              }
            }
          }
        }
      }
    }
    return { found: false };
  }
  replaceText(findText, replaceText, replaceAll = false, matchCase = false) {
    if (!findText) return { count: 0, pages: this.pages };
    this.pushUndoSnapshot();
    let count = 0;
    const flags = matchCase ? replaceAll ? "g" : "" : replaceAll ? "gi" : "i";
    const escaped = findText.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, flags);
    const replaceInParagraph = (p) => {
      let replaced = false;
      for (const run of p.runs) {
        if (regex.test(run.text)) {
          run.text = run.text.replace(regex, replaceText);
          count++;
          replaced = true;
          if (!replaceAll) return true;
        }
      }
      return replaced;
    };
    if (replaceAll) {
      for (const block of this.document.body) {
        if (block.type === "paragraph") {
          replaceInParagraph(block.data);
        } else if (block.type === "table") {
          for (const row of block.data.rows) {
            for (const cell of row.cells) {
              for (const p of cell.paragraphs) {
                replaceInParagraph(p);
              }
            }
          }
        }
      }
    } else {
      const selText = this.getSelectedText();
      const isMatch = matchCase ? selText === findText : selText.toLowerCase() === findText.toLowerCase();
      if (isMatch) {
        this.insertText(replaceText);
        count = 1;
      }
      this.findText(findText, matchCase, true);
    }
    this.refreshLayout();
    return { count, pages: this.pages };
  }
  replaceWord(oldWord, newWord, replaceAll = false) {
    this.pushUndoSnapshot();
    const flags = replaceAll ? "gi" : "i";
    const escaped = oldWord.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`\\b${escaped}\\b`, flags);
    let replaced = false;
    const replaceInParagraph = (p) => {
      for (const run of p.runs) {
        if (regex.test(run.text)) {
          run.text = run.text.replace(regex, newWord);
          replaced = true;
          if (!replaceAll) return;
        }
      }
    };
    for (const block of this.document.body) {
      if (block.type === "paragraph") {
        replaceInParagraph(block.data);
        if (replaced && !replaceAll) break;
      } else if (block.type === "table") {
        for (const row of block.data.rows) {
          for (const cell of row.cells) {
            for (const p of cell.paragraphs) {
              replaceInParagraph(p);
              if (replaced && !replaceAll) break;
            }
            if (replaced && !replaceAll) break;
          }
          if (replaced && !replaceAll) break;
        }
        if (replaced && !replaceAll) break;
      }
    }
    this.refreshLayout();
    return this.pages;
  }
  setPageNumber(format, position = "right") {
    this.document.section.page_number_format = format;
    this.document.section.page_number_position = position;
    this.refreshLayout();
    return this.pages;
  }
  setWatermark(watermark) {
    this.document.section.watermark = watermark;
    this.refreshLayout();
    return this.pages;
  }
  setPageBorder(pageBorder) {
    this.document.section.page_border = pageBorder;
    this.refreshLayout();
    return this.pages;
  }
  setTheme(themeId, pushUndo = true) {
    if (pushUndo) this.pushUndoSnapshot();
    const theme = OFFICE_THEMES.find((t) => t.id === themeId) || OFFICE_THEMES[0];
    this.document.section.theme = theme.id;
    for (const block of this.document.body) {
      if (block.type === "paragraph") {
        const p = block.data;
        const isHeading = p.heading_level !== null && p.heading_level !== void 0 || p.style_name && /heading|title|subtitle/i.test(p.style_name);
        if (isHeading) {
          for (const run of p.runs) {
            run.font_family = theme.headingFont;
            if (p.heading_level === 1 || p.style_name === "Title" || p.style_name === "Heading 1") {
              run.color = theme.primaryColor;
            } else if (p.heading_level === 2 || p.style_name === "Heading 2") {
              run.color = theme.colors[0] || theme.primaryColor;
            } else if (p.heading_level === 3 || p.style_name === "Heading 3") {
              run.color = theme.colors[1] || theme.primaryColor;
            } else if (p.style_name === "Subtitle") {
              run.color = theme.colors[2] || "#64748B";
            }
          }
          if (p.border && p.border !== "none") {
            p.border_color = theme.primaryColor;
          }
        } else {
          for (const run of p.runs) {
            run.font_family = theme.bodyFont;
          }
        }
      } else if (block.type === "table") {
        block.data.theme_color = theme.primaryColor;
        if (block.data.rows && block.data.rows.length > 0) {
          for (const cell of block.data.rows[0].cells) {
            cell.shading = theme.primaryColor;
            for (const p of cell.paragraphs) {
              for (const run of p.runs) {
                run.color = "#FFFFFF";
                run.bold = true;
              }
            }
          }
        }
      }
    }
    this.refreshLayout();
    return this.pages;
  }
  setStyleSet(styleSetId, pushUndo = true) {
    if (pushUndo) this.pushUndoSnapshot();
    const styleSet = DOCUMENT_STYLE_SETS.find((s) => s.id === styleSetId) || DOCUMENT_STYLE_SETS[0];
    const currentTheme = OFFICE_THEMES.find((t) => t.id === this.document.section.theme) || OFFICE_THEMES[0];
    for (const block of this.document.body) {
      if (block.type === "paragraph") {
        const p = block.data;
        const sName = (p.style_name || "").toLowerCase();
        if (sName === "title" || p.heading_level === 1 && sName !== "heading 1") {
          p.alignment = styleSet.isCentered ? "center" : "left";
          for (const run of p.runs) {
            run.font_family = styleSet.titleFont || currentTheme.headingFont;
            run.bold = styleSet.titleWeight.includes("bold") || styleSet.titleWeight.includes("semibold");
            run.color = styleSet.titleColorType === "primary" ? currentTheme.primaryColor : styleSet.titleColorType === "white" ? "#FFFFFF" : "#1E293B";
            if (styleSet.titleCase === "uppercase" && run.text) {
              run.text = run.text.toUpperCase();
            }
          }
          if (styleSet.hasTitleBanner) {
            p.border = "box";
            p.border_color = currentTheme.primaryColor;
            p.background_color = styleSet.titleBannerBg || "rgba(24, 90, 189, 0.1)";
          } else if (styleSet.hasHeadingUnderline || styleSet.hasRulesAboveBelow) {
            p.border = "bottom";
            p.border_color = currentTheme.primaryColor;
            p.background_color = null;
          } else {
            p.border = null;
            p.background_color = null;
          }
        } else if (p.heading_level === 1 || sName === "heading 1") {
          p.alignment = styleSet.isCentered ? "center" : "left";
          for (const run of p.runs) {
            run.font_family = styleSet.heading1Font || currentTheme.headingFont;
            run.bold = styleSet.heading1Weight.includes("bold") || styleSet.heading1Weight.includes("semibold");
            run.italic = Boolean(styleSet.isItalicHeading);
            run.color = styleSet.heading1ColorType === "primary" ? currentTheme.primaryColor : styleSet.heading1ColorType === "accent" ? currentTheme.colors[0] : "#1E293B";
          }
          if (styleSet.hasHeadingLeftBar) {
            p.border = "left";
            p.border_color = currentTheme.primaryColor;
          } else if (styleSet.hasHeadingUnderline || styleSet.hasRulesAboveBelow) {
            p.border = "bottom";
            p.border_color = currentTheme.primaryColor;
          } else {
            p.border = null;
          }
        } else if (p.heading_level === 2 || sName === "heading 2") {
          p.alignment = styleSet.isCentered ? "center" : "left";
          for (const run of p.runs) {
            run.font_family = styleSet.heading1Font || currentTheme.headingFont;
            run.color = currentTheme.colors[0] || currentTheme.primaryColor;
          }
          p.border = null;
        } else if (p.heading_level === 3 || sName === "heading 3") {
          p.alignment = styleSet.isCentered ? "center" : "left";
          for (const run of p.runs) {
            run.font_family = styleSet.heading1Font || currentTheme.headingFont;
            run.color = currentTheme.colors[1] || currentTheme.primaryColor;
          }
          p.border = null;
        } else {
          if (styleSet.id === "formal") {
            p.alignment = "justify";
          } else if (styleSet.isCentered) {
            p.alignment = "center";
          } else {
            p.alignment = "left";
          }
        }
      }
    }
    this.refreshLayout();
    return this.pages;
  }
  setColorPalette(paletteId, pushUndo = true) {
    if (pushUndo) this.pushUndoSnapshot();
    const pal = COLOR_PALETTES.find((p) => p.id === paletteId) || COLOR_PALETTES[0];
    const primary = pal.colors[0];
    for (const block of this.document.body) {
      if (block.type === "paragraph") {
        const p = block.data;
        const sName = (p.style_name || "").toLowerCase();
        if (p.heading_level === 1 || sName === "title" || sName === "heading 1") {
          for (const run of p.runs) {
            run.color = primary;
          }
          if (p.border && p.border !== "none") {
            p.border_color = primary;
          }
        } else if (p.heading_level === 2 || sName === "heading 2") {
          for (const run of p.runs) {
            run.color = pal.colors[1] || primary;
          }
        } else if (p.heading_level === 3 || sName === "heading 3") {
          for (const run of p.runs) {
            run.color = pal.colors[2] || primary;
          }
        } else if (sName === "subtitle") {
          for (const run of p.runs) {
            run.color = pal.colors[2] || "#64748B";
          }
        }
      } else if (block.type === "table") {
        block.data.theme_color = primary;
        if (block.data.rows && block.data.rows.length > 0) {
          for (const cell of block.data.rows[0].cells) {
            cell.shading = primary;
          }
        }
      }
    }
    this.refreshLayout();
    return this.pages;
  }
  setFontPairing(fontPairingId, pushUndo = true) {
    if (pushUndo) this.pushUndoSnapshot();
    const fp = FONT_PAIRINGS.find((p) => p.id === fontPairingId) || FONT_PAIRINGS[0];
    for (const block of this.document.body) {
      if (block.type === "paragraph") {
        const p = block.data;
        const isHeading = p.heading_level !== null && p.heading_level !== void 0 || p.style_name && /heading|title|subtitle/i.test(p.style_name);
        const targetFont = isHeading ? fp.headingFont : fp.bodyFont;
        for (const run of p.runs) {
          run.font_family = targetFont;
        }
      } else if (block.type === "table") {
        for (const row of block.data.rows) {
          for (const cell of row.cells) {
            for (const p of cell.paragraphs) {
              for (const run of p.runs) {
                run.font_family = fp.bodyFont;
              }
            }
          }
        }
      }
    }
    this.refreshLayout();
    return this.pages;
  }
  setDocParagraphSpacing(spacingId, pushUndo = true) {
    if (pushUndo) this.pushUndoSnapshot();
    const sp = PARAGRAPH_SPACING_PRESETS.find((p) => p.id === spacingId) || PARAGRAPH_SPACING_PRESETS[3];
    const beforeTwips = Math.round(sp.beforePt * 20);
    const afterTwips = Math.round(sp.afterPt * 20);
    const lineMult = sp.lineHeight;
    for (const block of this.document.body) {
      if (block.type === "paragraph") {
        const p = block.data;
        const isHeading = p.heading_level !== null && p.heading_level !== void 0 || p.style_name && /heading|title/i.test(p.style_name);
        if (!isHeading) {
          p.spacing_before_twips = beforeTwips;
          p.spacing_after_twips = afterTwips;
          p.line_spacing_multiplier = lineMult;
        }
      }
    }
    this.refreshLayout();
    return this.pages;
  }
  setEffectsTheme(effectsId, pushUndo = true) {
    if (pushUndo) this.pushUndoSnapshot();
    this.refreshLayout();
    return this.pages;
  }
  insertSampleDesignDocument() {
    this.pushUndoSnapshot();
    const currentTheme = OFFICE_THEMES.find((t) => t.id === this.document.section.theme) || OFFICE_THEMES[0];
    this.document.body = [
      {
        type: "paragraph",
        data: {
          id: `p-${Date.now()}-1`,
          runs: [{
            id: `r-${Date.now()}-1`,
            text: "The Art of Document Design",
            font_family: currentTheme.headingFont,
            font_size_pt: 26,
            bold: true,
            italic: false,
            underline: false,
            strikethrough: false,
            subscript: false,
            superscript: false,
            color: currentTheme.primaryColor
          }],
          alignment: "left",
          indent_left_twips: 0,
          indent_right_twips: 0,
          first_line_twips: 0,
          spacing_before_twips: 0,
          spacing_after_twips: 120,
          line_spacing_multiplier: 1.15,
          heading_level: 1,
          style_name: "Title"
        }
      },
      {
        type: "paragraph",
        data: {
          id: `p-${Date.now()}-2`,
          runs: [{
            id: `r-${Date.now()}-2`,
            text: "A Comprehensive Demonstration of Coordinated Office Themes and Style Sets",
            font_family: currentTheme.headingFont,
            font_size_pt: 12,
            bold: false,
            italic: true,
            underline: false,
            strikethrough: false,
            subscript: false,
            superscript: false,
            color: "#64748B"
          }],
          alignment: "left",
          indent_left_twips: 0,
          indent_right_twips: 0,
          first_line_twips: 0,
          spacing_before_twips: 0,
          spacing_after_twips: 240,
          line_spacing_multiplier: 1.15,
          heading_level: null,
          style_name: "Subtitle"
        }
      },
      {
        type: "paragraph",
        data: {
          id: `p-${Date.now()}-3`,
          runs: [{
            id: `r-${Date.now()}-3`,
            text: "1. Overview of Document Formatting",
            font_family: currentTheme.headingFont,
            font_size_pt: 16,
            bold: true,
            italic: false,
            underline: false,
            strikethrough: false,
            subscript: false,
            superscript: false,
            color: currentTheme.primaryColor
          }],
          alignment: "left",
          indent_left_twips: 0,
          indent_right_twips: 0,
          first_line_twips: 0,
          spacing_before_twips: 240,
          spacing_after_twips: 100,
          line_spacing_multiplier: 1.15,
          heading_level: 1,
          style_name: "Heading 1"
        }
      },
      {
        type: "paragraph",
        data: {
          id: `p-${Date.now()}-4`,
          runs: [{
            id: `r-${Date.now()}-4`,
            text: "Themes in Word combine coordinated color palettes, heading and body font pairings, and graphical effects to give your document an immediate, polished personality. When you apply a theme, every heading, table, and body paragraph transforms harmoniously to present a cohesive brand aesthetic.",
            font_family: currentTheme.bodyFont,
            font_size_pt: 11,
            bold: false,
            italic: false,
            underline: false,
            strikethrough: false,
            subscript: false,
            superscript: false,
            color: "#1E293B"
          }],
          alignment: "left",
          indent_left_twips: 0,
          indent_right_twips: 0,
          first_line_twips: 0,
          spacing_before_twips: 0,
          spacing_after_twips: 160,
          line_spacing_multiplier: 1.15,
          heading_level: null,
          style_name: "Normal"
        }
      },
      {
        type: "paragraph",
        data: {
          id: `p-${Date.now()}-5`,
          runs: [{
            id: `r-${Date.now()}-5`,
            text: "\u201CGood design is obvious. Great design is transparent.\u201D \u2014 Joe Sparano",
            font_family: currentTheme.bodyFont,
            font_size_pt: 11,
            bold: false,
            italic: true,
            underline: false,
            strikethrough: false,
            subscript: false,
            superscript: false,
            color: "#475569"
          }],
          alignment: "left",
          indent_left_twips: 720,
          indent_right_twips: 720,
          first_line_twips: 0,
          spacing_before_twips: 140,
          spacing_after_twips: 140,
          line_spacing_multiplier: 1.2,
          border: "left",
          border_color: currentTheme.primaryColor,
          heading_level: null,
          style_name: "Quote"
        }
      },
      {
        type: "paragraph",
        data: {
          id: `p-${Date.now()}-6`,
          runs: [{
            id: `r-${Date.now()}-6`,
            text: "Key Elements of a Cohesive Style Set",
            font_family: currentTheme.headingFont,
            font_size_pt: 13,
            bold: true,
            italic: false,
            underline: false,
            strikethrough: false,
            subscript: false,
            superscript: false,
            color: currentTheme.colors[0] || currentTheme.primaryColor
          }],
          alignment: "left",
          indent_left_twips: 0,
          indent_right_twips: 0,
          first_line_twips: 0,
          spacing_before_twips: 200,
          spacing_after_twips: 80,
          line_spacing_multiplier: 1.15,
          heading_level: 2,
          style_name: "Heading 2"
        }
      },
      {
        type: "table",
        data: {
          id: `tbl-${Date.now()}-1`,
          alignment: "left",
          theme_color: currentTheme.primaryColor,
          style_preset: "Table Grid",
          style_options: { headerRow: true, bandedRows: true },
          rows: [
            {
              id: `row-${Date.now()}-1`,
              cells: [
                {
                  id: `c-1`,
                  width_twips: 2800,
                  shading: currentTheme.primaryColor,
                  paragraphs: [{
                    id: `tp-1`,
                    runs: [{ id: `tr-1`, text: "Feature", font_family: currentTheme.headingFont, font_size_pt: 10, bold: true, italic: false, underline: false, strikethrough: false, subscript: false, superscript: false, color: "#FFFFFF" }],
                    alignment: "left",
                    indent_left_twips: 0,
                    indent_right_twips: 0,
                    first_line_twips: 0,
                    spacing_before_twips: 40,
                    spacing_after_twips: 40,
                    line_spacing_multiplier: 1
                  }]
                },
                {
                  id: `c-2`,
                  width_twips: 3200,
                  shading: currentTheme.primaryColor,
                  paragraphs: [{
                    id: `tp-2`,
                    runs: [{ id: `tr-2`, text: "Theme Scope", font_family: currentTheme.headingFont, font_size_pt: 10, bold: true, italic: false, underline: false, strikethrough: false, subscript: false, superscript: false, color: "#FFFFFF" }],
                    alignment: "left",
                    indent_left_twips: 0,
                    indent_right_twips: 0,
                    first_line_twips: 0,
                    spacing_before_twips: 40,
                    spacing_after_twips: 40,
                    line_spacing_multiplier: 1
                  }]
                },
                {
                  id: `c-3`,
                  width_twips: 3200,
                  shading: currentTheme.primaryColor,
                  paragraphs: [{
                    id: `tp-3`,
                    runs: [{ id: `tr-3`, text: "Style Set Effect", font_family: currentTheme.headingFont, font_size_pt: 10, bold: true, italic: false, underline: false, strikethrough: false, subscript: false, superscript: false, color: "#FFFFFF" }],
                    alignment: "left",
                    indent_left_twips: 0,
                    indent_right_twips: 0,
                    first_line_twips: 0,
                    spacing_before_twips: 40,
                    spacing_after_twips: 40,
                    line_spacing_multiplier: 1
                  }]
                }
              ]
            },
            {
              id: `row-${Date.now()}-2`,
              cells: [
                {
                  id: `c-4`,
                  width_twips: 2800,
                  paragraphs: [{
                    id: `tp-4`,
                    runs: [{ id: `tr-4`, text: "Typography", font_family: currentTheme.bodyFont, font_size_pt: 9.5, bold: true, italic: false, underline: false, strikethrough: false, subscript: false, superscript: false, color: "#1E293B" }],
                    alignment: "left",
                    indent_left_twips: 0,
                    indent_right_twips: 0,
                    first_line_twips: 0,
                    spacing_before_twips: 40,
                    spacing_after_twips: 40,
                    line_spacing_multiplier: 1
                  }]
                },
                {
                  id: `c-5`,
                  width_twips: 3200,
                  paragraphs: [{
                    id: `tp-5`,
                    runs: [{ id: `tr-5`, text: "Heading & Body font pairs", font_family: currentTheme.bodyFont, font_size_pt: 9.5, bold: false, italic: false, underline: false, strikethrough: false, subscript: false, superscript: false, color: "#475569" }],
                    alignment: "left",
                    indent_left_twips: 0,
                    indent_right_twips: 0,
                    first_line_twips: 0,
                    spacing_before_twips: 40,
                    spacing_after_twips: 40,
                    line_spacing_multiplier: 1
                  }]
                },
                {
                  id: `c-6`,
                  width_twips: 3200,
                  paragraphs: [{
                    id: `tp-6`,
                    runs: [{ id: `tr-6`, text: "Weight, case, and size scale", font_family: currentTheme.bodyFont, font_size_pt: 9.5, bold: false, italic: false, underline: false, strikethrough: false, subscript: false, superscript: false, color: "#475569" }],
                    alignment: "left",
                    indent_left_twips: 0,
                    indent_right_twips: 0,
                    first_line_twips: 0,
                    spacing_before_twips: 40,
                    spacing_after_twips: 40,
                    line_spacing_multiplier: 1
                  }]
                }
              ]
            },
            {
              id: `row-${Date.now()}-3`,
              cells: [
                {
                  id: `c-7`,
                  width_twips: 2800,
                  paragraphs: [{
                    id: `tp-7`,
                    runs: [{ id: `tr-7`, text: "Color Accents", font_family: currentTheme.bodyFont, font_size_pt: 9.5, bold: true, italic: false, underline: false, strikethrough: false, subscript: false, superscript: false, color: "#1E293B" }],
                    alignment: "left",
                    indent_left_twips: 0,
                    indent_right_twips: 0,
                    first_line_twips: 0,
                    spacing_before_twips: 40,
                    spacing_after_twips: 40,
                    line_spacing_multiplier: 1
                  }]
                },
                {
                  id: `c-8`,
                  width_twips: 3200,
                  paragraphs: [{
                    id: `tp-8`,
                    runs: [{ id: `tr-8`, text: "6-color palette + primary", font_family: currentTheme.bodyFont, font_size_pt: 9.5, bold: false, italic: false, underline: false, strikethrough: false, subscript: false, superscript: false, color: "#475569" }],
                    alignment: "left",
                    indent_left_twips: 0,
                    indent_right_twips: 0,
                    first_line_twips: 0,
                    spacing_before_twips: 40,
                    spacing_after_twips: 40,
                    line_spacing_multiplier: 1
                  }]
                },
                {
                  id: `c-9`,
                  width_twips: 3200,
                  paragraphs: [{
                    id: `tp-9`,
                    runs: [{ id: `tr-9`, text: "Borders, banners & rules", font_family: currentTheme.bodyFont, font_size_pt: 9.5, bold: false, italic: false, underline: false, strikethrough: false, subscript: false, superscript: false, color: "#475569" }],
                    alignment: "left",
                    indent_left_twips: 0,
                    indent_right_twips: 0,
                    first_line_twips: 0,
                    spacing_before_twips: 40,
                    spacing_after_twips: 40,
                    line_spacing_multiplier: 1
                  }]
                }
              ]
            }
          ]
        }
      },
      {
        type: "paragraph",
        data: {
          id: `p-${Date.now()}-7`,
          runs: [{
            id: `r-${Date.now()}-7`,
            text: "Try selecting different themes, style sets, color palettes, and font pairings in the ribbon above to see how this document dynamically transforms.",
            font_family: currentTheme.bodyFont,
            font_size_pt: 11,
            bold: false,
            italic: false,
            underline: false,
            strikethrough: false,
            subscript: false,
            superscript: false,
            color: "#475569"
          }],
          alignment: "left",
          indent_left_twips: 0,
          indent_right_twips: 0,
          first_line_twips: 0,
          spacing_before_twips: 160,
          spacing_after_twips: 160,
          line_spacing_multiplier: 1.15,
          heading_level: null,
          style_name: "Normal"
        }
      }
    ];
    this.caret = { block_idx: 0, run_idx: 0, char_offset: 0 };
    this.refreshLayout();
    return this.pages;
  }
  setPageColor(color) {
    this.document.section.page_color = color;
    this.refreshLayout();
    return this.pages;
  }
  loadHtml(html, title = "Document 1") {
    this.pushUndoSnapshot();
    this.document = htmlToDocx(html, title);
    this.caret = { block_idx: 0, run_idx: 0, char_offset: 0 };
    this.selection = null;
    this.refreshLayout();
    return this.pages;
  }
  insertHtml(html) {
    const trimmed = (html || "").trim();
    if (!trimmed) return this.pages;
    const hasBlockTags = /<(?:p|div|table|tr|td|th|h[1-6]|ul|ol|li|blockquote|section|article|header|footer)\b/i.test(trimmed);
    if (!hasBlockTags) {
      let textContent = trimmed;
      if (typeof document !== "undefined") {
        const tempDiv = document.createElement("div");
        tempDiv.innerHTML = trimmed;
        textContent = tempDiv.textContent || tempDiv.innerText || trimmed;
      }
      if (textContent) {
        const res = this.insertText(textContent);
        return res.pages;
      }
    }
    this.pushUndoSnapshot();
    const parsed = htmlToDocx(html, "Snippet");
    this.document.body.splice(this.caret.block_idx + 1, 0, ...parsed.body);
    this.caret.block_idx += parsed.body.length;
    this.refreshLayout();
    return this.pages;
  }
  isCaretInTable() {
    const block = this.document.body[this.caret.block_idx];
    return Boolean(block && block.type === "table" && this.caret.table_cell !== void 0);
  }
  deselectTable() {
    if (!this.isCaretInTable()) {
      return this.getCaretRect();
    }
    const currentBlockIdx = this.caret.block_idx;
    let targetBlockIdx = -1;
    for (let i = currentBlockIdx + 1; i < this.document.body.length; i++) {
      if (this.document.body[i].type === "paragraph") {
        targetBlockIdx = i;
        break;
      }
    }
    if (targetBlockIdx === -1) {
      for (let i = currentBlockIdx - 1; i >= 0; i--) {
        if (this.document.body[i].type === "paragraph") {
          targetBlockIdx = i;
          break;
        }
      }
    }
    if (targetBlockIdx === -1) {
      this.document.body.splice(currentBlockIdx + 1, 0, {
        type: "paragraph",
        data: createDefaultParagraph("")
      });
      this.refreshLayout();
      targetBlockIdx = currentBlockIdx + 1;
    }
    this.caret = {
      block_idx: targetBlockIdx,
      run_idx: 0,
      char_offset: 0,
      table_cell: void 0
    };
    this.clearSelection();
    return this.getCaretRect();
  }
  navigateTableCell(direction) {
    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === "table") {
      const rows = block.data.rows;
      let rIdx = this.caret.table_cell?.row_idx ?? 0;
      let cIdx = this.caret.table_cell?.col_idx ?? 0;
      if (direction === "next") {
        if (cIdx + 1 < (rows[rIdx]?.cells.length ?? 0)) {
          cIdx += 1;
        } else if (rIdx + 1 < rows.length) {
          rIdx += 1;
          cIdx = 0;
        } else {
          this.insertTableRow("below");
          rIdx += 1;
          cIdx = 0;
        }
      } else {
        if (cIdx > 0) {
          cIdx -= 1;
        } else if (rIdx > 0) {
          rIdx -= 1;
          cIdx = Math.max(0, rows[rIdx].cells.length - 1);
        }
      }
      this.caret.table_cell = { row_idx: rIdx, col_idx: cIdx };
      this.caret.run_idx = 0;
      this.caret.char_offset = 0;
      this.refreshLayout();
    }
    return this.getCaretRect();
  }
  getActiveTableBlock() {
    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === "table") {
      if (!this.caret.table_cell && block.data.rows.length > 0 && block.data.rows[0].cells.length > 0) {
        this.caret.table_cell = { row_idx: 0, col_idx: 0 };
      }
      return { block, blockIdx: this.caret.block_idx };
    }
    if (this.caret.table_cell !== void 0) {
      for (let i = 0; i < this.document.body.length; i++) {
        const b = this.document.body[i];
        if (b && b.type === "table") {
          this.caret.block_idx = i;
          return { block: b, blockIdx: i };
        }
      }
    }
    for (let i = 0; i < this.document.body.length; i++) {
      const b = this.document.body[i];
      if (b && b.type === "table") {
        this.caret.block_idx = i;
        if (!this.caret.table_cell && b.data.rows.length > 0 && b.data.rows[0].cells.length > 0) {
          this.caret.table_cell = { row_idx: 0, col_idx: 0 };
        }
        return { block: b, blockIdx: i };
      }
    }
    return null;
  }
  insertTableRow(position = "below") {
    const tableInfo = this.getActiveTableBlock();
    if (tableInfo && tableInfo.block.data.rows.length > 0) {
      const block = tableInfo.block;
      this.pushUndoSnapshot();
      const colCount = block.data.rows[0].cells.length;
      const currentRIdx = this.caret.table_cell?.row_idx ?? (position === "above" ? 0 : block.data.rows.length - 1);
      const newCells = Array.from({ length: colCount }, (_, i) => ({
        id: `cell-${Date.now()}-${i}`,
        paragraphs: [createDefaultParagraph("")],
        width_twips: 2880,
        border_color: "#CBD5E1",
        border_width_pt: 1
      }));
      const newRow = {
        id: `row-${Date.now()}`,
        cells: newCells
      };
      const targetIdx = position === "above" ? currentRIdx : currentRIdx + 1;
      block.data.rows.splice(targetIdx, 0, newRow);
      this.caret.table_cell = {
        row_idx: targetIdx,
        col_idx: this.caret.table_cell?.col_idx ?? 0
      };
      this.caret.run_idx = 0;
      this.caret.char_offset = 0;
      this.refreshLayout();
    }
    return this.pages;
  }
  insertTableColumn(position = "right") {
    const tableInfo = this.getActiveTableBlock();
    if (tableInfo && tableInfo.block.data.rows.length > 0) {
      const block = tableInfo.block;
      this.pushUndoSnapshot();
      const currentCIdx = this.caret.table_cell?.col_idx ?? (position === "left" ? 0 : block.data.rows[0].cells.length - 1);
      const targetCIdx = position === "left" ? currentCIdx : currentCIdx + 1;
      for (let r = 0; r < block.data.rows.length; r++) {
        const newCell = {
          id: `cell-${Date.now()}-${r}`,
          paragraphs: [createDefaultParagraph("")],
          width_twips: 2880,
          border_color: "#CBD5E1",
          border_width_pt: 1
        };
        block.data.rows[r].cells.splice(targetCIdx, 0, newCell);
      }
      this.caret.table_cell = {
        row_idx: this.caret.table_cell?.row_idx ?? 0,
        col_idx: targetCIdx
      };
      this.caret.run_idx = 0;
      this.caret.char_offset = 0;
      this.refreshLayout();
    }
    return this.pages;
  }
  deleteTableRow() {
    const tableInfo = this.getActiveTableBlock();
    if (tableInfo) {
      const block = tableInfo.block;
      if (block.data.rows.length > 1) {
        this.pushUndoSnapshot();
        const currentRIdx = this.caret.table_cell?.row_idx ?? block.data.rows.length - 1;
        block.data.rows.splice(currentRIdx, 1);
        const newRIdx = Math.min(currentRIdx, block.data.rows.length - 1);
        this.caret.table_cell = {
          row_idx: newRIdx,
          col_idx: Math.min(this.caret.table_cell?.col_idx ?? 0, block.data.rows[newRIdx].cells.length - 1)
        };
        this.caret.run_idx = 0;
        this.caret.char_offset = 0;
        this.refreshLayout();
      } else {
        return this.deleteTable();
      }
    }
    return this.pages;
  }
  deleteTableColumn() {
    const tableInfo = this.getActiveTableBlock();
    if (tableInfo && tableInfo.block.data.rows.length > 0) {
      const block = tableInfo.block;
      if (block.data.rows[0].cells.length > 1) {
        this.pushUndoSnapshot();
        const currentCIdx = this.caret.table_cell?.col_idx ?? block.data.rows[0].cells.length - 1;
        for (const row of block.data.rows) {
          row.cells.splice(currentCIdx, 1);
        }
        const newCIdx = Math.min(currentCIdx, block.data.rows[0].cells.length - 1);
        this.caret.table_cell = {
          row_idx: Math.min(this.caret.table_cell?.row_idx ?? 0, block.data.rows.length - 1),
          col_idx: newCIdx
        };
        this.caret.run_idx = 0;
        this.caret.char_offset = 0;
        this.refreshLayout();
      } else {
        return this.deleteTable();
      }
    }
    return this.pages;
  }
  deleteTable() {
    const tableInfo = this.getActiveTableBlock();
    if (tableInfo) {
      this.pushUndoSnapshot();
      this.document.body.splice(tableInfo.blockIdx, 1);
      this.caret.table_cell = void 0;
      this.caret.block_idx = Math.max(0, tableInfo.blockIdx - 1);
      this.caret.run_idx = 0;
      this.caret.char_offset = 0;
      if (this.document.body.length === 0) {
        this.document.body.push({
          type: "paragraph",
          data: createDefaultParagraph("")
        });
      }
      this.refreshLayout();
    }
    return this.pages;
  }
  setTableCellShading(color) {
    const tableInfo = this.getActiveTableBlock();
    if (tableInfo) {
      const block = tableInfo.block;
      this.pushUndoSnapshot();
      const rIdx = this.caret.table_cell?.row_idx ?? 0;
      const cIdx = this.caret.table_cell?.col_idx ?? 0;
      const cell = block.data.rows[rIdx]?.cells[cIdx];
      if (cell) {
        cell.shading = color === "transparent" ? null : color;
        this.refreshLayout();
      }
    }
    return this.pages;
  }
  setTableCellAlignment(align) {
    const tableInfo = this.getActiveTableBlock();
    if (tableInfo) {
      const block = tableInfo.block;
      this.pushUndoSnapshot();
      const rIdx = this.caret.table_cell?.row_idx ?? 0;
      const cIdx = this.caret.table_cell?.col_idx ?? 0;
      const cell = block.data.rows[rIdx]?.cells[cIdx];
      if (cell) {
        for (const p of cell.paragraphs) {
          p.alignment = align;
        }
        this.refreshLayout();
      }
    }
    return this.pages;
  }
  setTableBorders(borderType) {
    const tableInfo = this.getActiveTableBlock();
    if (tableInfo) {
      const block = tableInfo.block;
      this.pushUndoSnapshot();
      for (const row of block.data.rows) {
        for (const cell of row.cells) {
          cell.border_color = borderType === "none" ? "transparent" : borderType === "box" ? "#000000" : "#CBD5E1";
          cell.border_width_pt = borderType === "thick" ? 2 : 1;
        }
      }
      this.refreshLayout();
    }
    return this.pages;
  }
  formatTable(preset, themeColor) {
    const tableInfo = this.getActiveTableBlock();
    if (tableInfo) {
      const block = tableInfo.block;
      this.pushUndoSnapshot();
      block.data.style_preset = preset;
      if (themeColor) block.data.theme_color = themeColor;
      this.refreshLayout();
    }
    return this.pages;
  }
  updateTableStyleOptions(options, themeColor) {
    const tableInfo = this.getActiveTableBlock();
    if (tableInfo) {
      const block = tableInfo.block;
      this.pushUndoSnapshot();
      block.data.style_options = {
        ...block.data.style_options || {},
        ...options
      };
      if (themeColor) block.data.theme_color = themeColor;
      this.refreshLayout();
    }
    return this.pages;
  }
  setTableThemeColor(color) {
    const tableInfo = this.getActiveTableBlock();
    if (tableInfo) {
      const block = tableInfo.block;
      this.pushUndoSnapshot();
      block.data.theme_color = color;
      this.refreshLayout();
    }
    return this.pages;
  }
  moveCaret(direction) {
    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === "table") {
      const tbl = block.data;
      let rIdx = this.caret.table_cell?.row_idx ?? 0;
      let cIdx = this.caret.table_cell?.col_idx ?? 0;
      const cell = tbl.rows[rIdx]?.cells[cIdx];
      const p = cell?.paragraphs[0];
      const run = p?.runs[this.caret.run_idx] || p?.runs[0];
      const runLen = run ? run.text.length : 0;
      if (direction === "left") {
        if (this.caret.char_offset > 0) {
          this.caret.char_offset -= 1;
        } else if (cIdx > 0) {
          cIdx -= 1;
          const prevCell = tbl.rows[rIdx].cells[cIdx];
          const prevRun = prevCell?.paragraphs[0]?.runs[0];
          this.caret.table_cell = { row_idx: rIdx, col_idx: cIdx };
          this.caret.run_idx = 0;
          this.caret.char_offset = prevRun ? prevRun.text.length : 0;
        } else if (rIdx > 0) {
          rIdx -= 1;
          cIdx = tbl.rows[rIdx].cells.length - 1;
          const prevCell = tbl.rows[rIdx].cells[cIdx];
          const prevRun = prevCell?.paragraphs[0]?.runs[0];
          this.caret.table_cell = { row_idx: rIdx, col_idx: cIdx };
          this.caret.run_idx = 0;
          this.caret.char_offset = prevRun ? prevRun.text.length : 0;
        } else if (this.caret.block_idx > 0) {
          this.caret.block_idx -= 1;
          this.caret.table_cell = void 0;
          this.caret.run_idx = 0;
          this.caret.char_offset = 0;
        } else {
          this.document.body.unshift({
            type: "paragraph",
            data: createDefaultParagraph("")
          });
          this.refreshLayout();
          this.caret.block_idx = 0;
          this.caret.table_cell = void 0;
          this.caret.run_idx = 0;
          this.caret.char_offset = 0;
        }
      } else if (direction === "right") {
        if (this.caret.char_offset < runLen) {
          this.caret.char_offset += 1;
        } else if (cIdx + 1 < (tbl.rows[rIdx]?.cells.length ?? 0)) {
          cIdx += 1;
          this.caret.table_cell = { row_idx: rIdx, col_idx: cIdx };
          this.caret.run_idx = 0;
          this.caret.char_offset = 0;
        } else if (rIdx + 1 < tbl.rows.length) {
          rIdx += 1;
          cIdx = 0;
          this.caret.table_cell = { row_idx: rIdx, col_idx: cIdx };
          this.caret.run_idx = 0;
          this.caret.char_offset = 0;
        } else if (this.caret.block_idx + 1 < this.document.body.length) {
          this.caret.block_idx += 1;
          this.caret.table_cell = void 0;
          this.caret.run_idx = 0;
          this.caret.char_offset = 0;
        } else {
          this.document.body.push({
            type: "paragraph",
            data: createDefaultParagraph("")
          });
          this.refreshLayout();
          this.caret.block_idx = this.document.body.length - 1;
          this.caret.table_cell = void 0;
          this.caret.run_idx = 0;
          this.caret.char_offset = 0;
        }
      } else if (direction === "up") {
        if (rIdx > 0) {
          this.caret.table_cell = { row_idx: rIdx - 1, col_idx: cIdx };
        } else if (this.caret.block_idx > 0) {
          this.caret.block_idx -= 1;
          this.caret.table_cell = void 0;
          this.caret.run_idx = 0;
          this.caret.char_offset = 0;
        } else {
          this.document.body.unshift({
            type: "paragraph",
            data: createDefaultParagraph("")
          });
          this.refreshLayout();
          this.caret.block_idx = 0;
          this.caret.table_cell = void 0;
          this.caret.run_idx = 0;
          this.caret.char_offset = 0;
        }
      } else if (direction === "down") {
        if (rIdx + 1 < tbl.rows.length) {
          this.caret.table_cell = { row_idx: rIdx + 1, col_idx: cIdx };
        } else if (this.caret.block_idx + 1 < this.document.body.length) {
          this.caret.block_idx += 1;
          this.caret.table_cell = void 0;
          this.caret.run_idx = 0;
          this.caret.char_offset = 0;
        } else {
          this.document.body.push({
            type: "paragraph",
            data: createDefaultParagraph("")
          });
          this.refreshLayout();
          this.caret.block_idx = this.document.body.length - 1;
          this.caret.table_cell = void 0;
          this.caret.run_idx = 0;
          this.caret.char_offset = 0;
        }
      } else if (direction === "home") {
        this.caret.char_offset = 0;
      } else if (direction === "end") {
        this.caret.char_offset = runLen;
      }
      return this.getCaretRect();
    }
    if (block && block.type === "paragraph") {
      const run = block.data.runs[this.caret.run_idx];
      const runLen = run ? run.text.length : 0;
      if (direction === "left") {
        if (this.caret.char_offset > 0) {
          this.caret.char_offset -= 1;
        } else if (this.caret.run_idx > 0) {
          this.caret.run_idx -= 1;
          const prevRun = block.data.runs[this.caret.run_idx];
          this.caret.char_offset = prevRun ? Math.max(0, prevRun.text.length - 1) : 0;
        } else if (this.caret.block_idx > 0) {
          this.caret.block_idx -= 1;
          const prevBlock = this.document.body[this.caret.block_idx];
          if (prevBlock && prevBlock.type === "paragraph") {
            this.caret.run_idx = Math.max(0, prevBlock.data.runs.length - 1);
            const prevRun = prevBlock.data.runs[this.caret.run_idx];
            this.caret.char_offset = prevRun ? prevRun.text.length : 0;
          } else if (prevBlock && prevBlock.type === "table") {
            const lastRow = prevBlock.data.rows.length - 1;
            const lastCol = prevBlock.data.rows[lastRow].cells.length - 1;
            this.caret.table_cell = { row_idx: lastRow, col_idx: lastCol };
            this.caret.run_idx = 0;
            this.caret.char_offset = 0;
          }
        }
      } else if (direction === "right") {
        if (this.caret.char_offset < runLen) {
          this.caret.char_offset += 1;
        } else if (this.caret.run_idx + 1 < block.data.runs.length) {
          this.caret.run_idx += 1;
          this.caret.char_offset = 0;
        } else if (this.caret.block_idx + 1 < this.document.body.length) {
          this.caret.block_idx += 1;
          const nextBlock = this.document.body[this.caret.block_idx];
          if (nextBlock && nextBlock.type === "table") {
            this.caret.table_cell = { row_idx: 0, col_idx: 0 };
          }
          this.caret.run_idx = 0;
          this.caret.char_offset = 0;
        }
      } else if (direction === "home") {
        this.caret.run_idx = 0;
        this.caret.char_offset = 0;
      } else if (direction === "end") {
        this.caret.run_idx = Math.max(0, block.data.runs.length - 1);
        const lastRun = block.data.runs[this.caret.run_idx];
        this.caret.char_offset = lastRun ? lastRun.text.length : 0;
      } else if (direction === "up") {
        const curRect = this.getCaretRect();
        return this.hitTest(curRect.page_index, curRect.x, curRect.y - 18);
      } else if (direction === "down") {
        const curRect = this.getCaretRect();
        return this.hitTest(curRect.page_index, curRect.x, curRect.y + curRect.height + 8);
      }
    }
    return this.getCaretRect();
  }
  applyStyleToParagraph(p, styleName) {
    if (!p.runs || p.runs.length === 0) {
      p.runs = [createDefaultRun("")];
    }
    const s = styleName.toLowerCase().trim();
    if (s === "normal") {
      p.heading_level = null;
      p.alignment = "left";
      p.spacing_before_twips = 0;
      p.spacing_after_twips = 160;
      p.line_spacing_multiplier = 1.15;
      p.indent_left_twips = 0;
      p.indent_right_twips = 0;
      p.border = null;
      p.style_name = "Normal";
      for (const r of p.runs) {
        r.font_size_pt = 11;
        r.bold = false;
        r.italic = false;
        r.color = "#000000";
      }
    } else if (s === "no spacing" || s === "no_spacing") {
      p.heading_level = null;
      p.alignment = "left";
      p.spacing_before_twips = 0;
      p.spacing_after_twips = 0;
      p.line_spacing_multiplier = 1;
      p.indent_left_twips = 0;
      p.indent_right_twips = 0;
      p.border = null;
      p.style_name = "No Spacing";
      for (const r of p.runs) {
        r.font_size_pt = 11;
        r.bold = false;
        r.italic = false;
        r.color = "#000000";
      }
    } else if (s === "heading 1" || s === "heading1" || s === "h1") {
      p.heading_level = 1;
      p.spacing_before_twips = 240;
      p.spacing_after_twips = 120;
      p.line_spacing_multiplier = 1.15;
      p.border = null;
      p.style_name = "Heading 1";
      for (const r of p.runs) {
        r.font_size_pt = 20;
        r.bold = true;
        r.italic = false;
        r.color = "#185ABD";
      }
    } else if (s === "heading 2" || s === "heading2" || s === "h2") {
      p.heading_level = 2;
      p.spacing_before_twips = 200;
      p.spacing_after_twips = 80;
      p.line_spacing_multiplier = 1.15;
      p.border = null;
      p.style_name = "Heading 2";
      for (const r of p.runs) {
        r.font_size_pt = 15;
        r.bold = true;
        r.italic = false;
        r.color = "#2B579A";
      }
    } else if (s === "heading 3" || s === "heading3" || s === "h3") {
      p.heading_level = 3;
      p.spacing_before_twips = 160;
      p.spacing_after_twips = 60;
      p.line_spacing_multiplier = 1.15;
      p.border = null;
      p.style_name = "Heading 3";
      for (const r of p.runs) {
        r.font_size_pt = 13;
        r.bold = true;
        r.italic = false;
        r.color = "#1F4E79";
      }
    } else if (s === "title") {
      p.heading_level = 1;
      p.spacing_before_twips = 0;
      p.spacing_after_twips = 200;
      p.line_spacing_multiplier = 1.15;
      p.border = null;
      p.style_name = "Title";
      for (const r of p.runs) {
        r.font_size_pt = 28;
        r.bold = true;
        r.italic = false;
        r.color = "#185ABD";
      }
    } else if (s === "subtitle") {
      p.heading_level = null;
      p.spacing_before_twips = 0;
      p.spacing_after_twips = 160;
      p.line_spacing_multiplier = 1.15;
      p.border = null;
      p.style_name = "Subtitle";
      for (const r of p.runs) {
        r.font_size_pt = 12;
        r.bold = false;
        r.italic = true;
        r.color = "#64748B";
      }
    } else if (s === "quote") {
      p.heading_level = null;
      p.indent_left_twips = 720;
      p.indent_right_twips = 720;
      p.spacing_before_twips = 160;
      p.spacing_after_twips = 160;
      p.line_spacing_multiplier = 1.2;
      p.border = "left";
      p.style_name = "Quote";
      for (const r of p.runs) {
        r.font_size_pt = 11;
        r.bold = false;
        r.italic = true;
        r.color = "#334155";
      }
    } else if (s === "emphasis") {
      p.style_name = "Emphasis";
      for (const r of p.runs) {
        r.italic = true;
        r.color = "#185ABD";
      }
    } else if (s === "strong") {
      p.style_name = "Strong";
      for (const r of p.runs) {
        r.bold = true;
        r.color = "#0F172A";
      }
    }
  }
  applyStyle(styleName, pushUndo = true) {
    if (pushUndo) {
      this.pushUndoSnapshot();
    }
    const s = styleName.toLowerCase().trim();
    if (this.selection) {
      if (s === "emphasis" || s === "strong") {
        const { start, end } = this.selection;
        const startB = Math.min(start.block_idx, end.block_idx);
        const endB = Math.max(start.block_idx, end.block_idx);
        for (let bIdx = startB; bIdx <= endB; bIdx++) {
          const block = this.document.body[bIdx];
          if (!block || block.type !== "paragraph") continue;
          const isStartBlock = bIdx === start.block_idx;
          const isEndBlock = bIdx === end.block_idx;
          const rStart = isStartBlock ? start.run_idx : 0;
          const rEnd = isEndBlock ? end.run_idx : block.data.runs.length - 1;
          for (let rIdx = rStart; rIdx <= rEnd; rIdx++) {
            const run = block.data.runs[rIdx];
            if (run) {
              if (s === "emphasis") {
                run.italic = true;
                run.color = "#185ABD";
              }
              if (s === "strong") {
                run.bold = true;
                run.color = "#0F172A";
              }
            }
          }
        }
      } else {
        const { start, end } = this.selection;
        const startB = Math.min(start.block_idx, end.block_idx);
        const endB = Math.max(start.block_idx, end.block_idx);
        for (let bIdx = startB; bIdx <= endB; bIdx++) {
          const block = this.document.body[bIdx];
          if (block && block.type === "paragraph") {
            this.applyStyleToParagraph(block.data, styleName);
          } else if (block && block.type === "table") {
            for (const row of block.data.rows) {
              for (const cell of row.cells) {
                for (const p of cell.paragraphs) {
                  this.applyStyleToParagraph(p, styleName);
                }
              }
            }
          }
        }
      }
    } else {
      const block = this.document.body[this.caret.block_idx];
      if (block && block.type === "paragraph") {
        this.applyStyleToParagraph(block.data, styleName);
      } else if (block && block.type === "table") {
        const rIdx = this.caret.table_cell?.row_idx ?? 0;
        const cIdx = this.caret.table_cell?.col_idx ?? 0;
        const p = block.data.rows[rIdx]?.cells[cIdx]?.paragraphs[0];
        if (p) {
          this.applyStyleToParagraph(p, styleName);
        }
      }
    }
    this.refreshLayout();
    return {
      caret: this.getCaretRect(),
      pages: this.pages,
      formatting: this.getActiveFormatting()
    };
  }
  setTextEffect(effectType) {
    this.pushUndoSnapshot();
    const eff = effectType === "none" ? null : effectType;
    if (this.selection) {
      const { start, end } = this.selection;
      const startB = Math.min(start.block_idx, end.block_idx);
      const endB = Math.max(start.block_idx, end.block_idx);
      for (let bIdx = startB; bIdx <= endB; bIdx++) {
        const block = this.document.body[bIdx];
        if (!block) continue;
        if (block.type === "paragraph") {
          const isStartBlock = bIdx === start.block_idx;
          const isEndBlock = bIdx === end.block_idx;
          const rStart = isStartBlock ? start.run_idx : 0;
          const rEnd = isEndBlock ? end.run_idx : block.data.runs.length - 1;
          for (let rIdx = rStart; rIdx <= rEnd; rIdx++) {
            const run = block.data.runs[rIdx];
            if (run) run.text_effect = eff;
          }
        } else if (block.type === "table") {
          for (const row of block.data.rows) {
            for (const cell of row.cells) {
              for (const p of cell.paragraphs) {
                for (const run of p.runs) {
                  run.text_effect = eff;
                }
              }
            }
          }
        }
      }
    } else {
      const block = this.document.body[this.caret.block_idx];
      if (block && block.type === "paragraph") {
        const run = block.data.runs[this.caret.run_idx] || block.data.runs[0];
        if (run) {
          run.text_effect = eff;
        }
      } else if (block && block.type === "table") {
        const rIdx = this.caret.table_cell?.row_idx ?? 0;
        const cIdx = this.caret.table_cell?.col_idx ?? 0;
        const cell = block.data.rows[rIdx]?.cells[cIdx];
        const run = cell?.paragraphs[0]?.runs[this.caret.run_idx] || cell?.paragraphs[0]?.runs[0];
        if (run) {
          run.text_effect = eff;
        }
      }
    }
    this.refreshLayout();
    return this.pages;
  }
  insertTextBox(style = "simple") {
    this.pushUndoSnapshot("Insert Text Box");
    let borderColor = "#94A3B8";
    let bgColor = "#F8FAFC";
    let borderWidth = 1.5;
    let borderEdges = { top: true, bottom: true, left: true, right: true };
    let borderType = "box";
    let placeholder = "[Type your text here]";
    let fontFamily = "Calibri";
    let fontSizePt = 11;
    let textColor = "#1E293B";
    let isItalic = false;
    if (style === "sidebar") {
      borderColor = "#185ABD";
      bgColor = "#EFF6FF";
      borderWidth = 4;
      borderEdges = { top: false, bottom: false, left: true, right: false };
      borderType = "custom";
      placeholder = "[Type sidebar callout here]";
      fontFamily = "Segoe UI";
      textColor = "#1E3A8A";
    } else if (style === "quote") {
      borderColor = "#64748B";
      bgColor = "#F8FAFC";
      borderWidth = 3;
      borderEdges = { top: false, bottom: false, left: true, right: false };
      borderType = "custom";
      placeholder = "[Type quotation text here]";
      fontFamily = "Georgia";
      fontSizePt = 12.5;
      textColor = "#334155";
      isItalic = true;
    } else if (style === "warning") {
      borderColor = "#D97706";
      bgColor = "#FEF3C7";
      borderWidth = 2.5;
      borderEdges = { top: true, bottom: true, left: true, right: true };
      borderType = "box";
      placeholder = "[Type notice or alert here]";
      fontFamily = "Segoe UI";
      textColor = "#92400E";
    }
    let runs = [
      {
        id: `run-${Date.now()}-1`,
        text: "",
        placeholder,
        font_family: fontFamily,
        font_size_pt: fontSizePt,
        bold: false,
        italic: isItalic,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: textColor,
        highlight: null,
        text_effect: null,
        wordart_preset: null
      }
    ];
    const boxParagraph = {
      type: "paragraph",
      data: {
        id: `textbox-${Date.now()}`,
        alignment: "left",
        indent_left_twips: 0,
        indent_right_twips: 0,
        first_line_twips: 0,
        spacing_before_twips: 160,
        spacing_after_twips: 160,
        line_spacing_multiplier: 1.15,
        border: borderType,
        border_color: borderColor,
        border_width_pt: borderWidth,
        border_edges: borderEdges,
        background_color: bgColor,
        padding_pt: 10,
        placeholder,
        is_textbox: true,
        runs
      }
    };
    this.document.body.splice(this.caret.block_idx + 1, 0, boxParagraph, {
      type: "paragraph",
      data: createDefaultParagraph("")
    });
    this.caret.block_idx += 1;
    this.caret.run_idx = 0;
    this.caret.char_offset = 0;
    this.refreshLayout();
    return this.pages;
  }
  previewWordArt(preset) {
    return this.applyWordArt(preset);
  }
  applyWordArt(preset) {
    this.pushUndoSnapshot("Apply WordArt");
    if (this.selection) {
      const sel = this.getOrderedSelection();
      if (sel) {
        const { start, end } = sel;
        for (let b = start.block_idx; b <= end.block_idx; b++) {
          const blk = this.document.body[b];
          if (blk && blk.type === "paragraph") {
            for (const run of blk.data.runs) {
              run.wordart_preset = preset;
            }
          }
        }
      }
    } else {
      const blk = this.document.body[this.caret.block_idx];
      if (blk && blk.type === "paragraph") {
        const run = blk.data.runs[this.caret.run_idx];
        if (run) {
          run.wordart_preset = preset;
        }
      }
    }
    this.refreshLayout();
    return this.pages;
  }
  setHeaderFooter(headerText, footerText, showHeader = true, showFooter = true) {
    this.pushUndoSnapshot("Set Header & Footer");
    if (headerText !== void 0) {
      this.document.section.header_text = headerText;
      this.document.section.show_header = showHeader;
    }
    if (footerText !== void 0) {
      this.document.section.footer_text = footerText;
      this.document.section.show_footer = showFooter;
    }
    this.refreshLayout();
    return this.pages;
  }
  getCurrentParagraphIndent() {
    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === "paragraph") {
      const p = block.data;
      const leftInches = (p.indent_left_twips || 0) / 1440;
      const rightInches = (p.indent_right_twips || 0) / 1440;
      const fl = (p.first_line_twips || 0) / 1440;
      const firstLineInches = fl > 0 ? fl : 0;
      const hangingInches = fl < 0 ? Math.abs(fl) : 0;
      return { leftInches, rightInches, firstLineInches, hangingInches };
    }
    return { leftInches: 0, rightInches: 0, firstLineInches: 0, hangingInches: 0 };
  }
  getBookmarks() {
    const map = /* @__PURE__ */ new Map();
    if (this.document.bookmarks) {
      for (const [name, bm] of Object.entries(this.document.bookmarks)) {
        if (name && !map.has(name)) {
          map.set(name, { id: bm.id || name, name, text: bm.text, block_idx: bm.block_idx });
        }
      }
    }
    for (let bIdx = 0; bIdx < this.document.body.length; bIdx++) {
      const block = this.document.body[bIdx];
      if (block.type === "paragraph") {
        if (block.data.bookmark && !map.has(block.data.bookmark)) {
          map.set(block.data.bookmark, {
            id: block.data.bookmark,
            name: block.data.bookmark,
            block_idx: bIdx
          });
        }
        for (const run of block.data.runs) {
          if (run.bookmark_name && !map.has(run.bookmark_name)) {
            map.set(run.bookmark_name, {
              id: run.bookmark_name,
              name: run.bookmark_name,
              text: run.text,
              block_idx: bIdx
            });
          }
        }
      }
    }
    return Array.from(map.values());
  }
  insertBookmark(name) {
    const clean = name.trim().replace(/\s+/g, "_");
    if (!clean) return this.pages;
    this.pushUndoSnapshot("Insert Bookmark");
    if (!this.document.bookmarks) {
      this.document.bookmarks = {};
    }
    this.document.bookmarks[clean] = {
      id: clean,
      name: clean,
      block_idx: this.caret.block_idx,
      run_idx: this.caret.run_idx
    };
    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === "paragraph") {
      block.data.bookmark = clean;
      if (this.selection) {
        const sel = this.getOrderedSelection();
        if (sel) {
          const { start, end } = sel;
          for (let b = start.block_idx; b <= end.block_idx; b++) {
            const blk = this.document.body[b];
            if (blk && blk.type === "paragraph") {
              for (let r = 0; r < blk.data.runs.length; r++) {
                blk.data.runs[r].bookmark_name = clean;
              }
            }
          }
          this.clearSelection();
        }
      } else {
        const tagText = `[\u{1F516} ${clean}]`;
        const tagRun = {
          id: `bm-${Date.now()}`,
          text: tagText,
          font_family: "monospace",
          font_size_pt: 10,
          bold: true,
          italic: false,
          underline: false,
          strikethrough: false,
          subscript: false,
          superscript: false,
          color: "#185ABD",
          bookmark_name: clean
        };
        const currentRun = block.data.runs[this.caret.run_idx];
        if (currentRun && currentRun.text.length > 0) {
          const beforeText = currentRun.text.substring(0, this.caret.char_offset);
          const afterText = currentRun.text.substring(this.caret.char_offset);
          currentRun.text = beforeText;
          const afterRun = {
            ...currentRun,
            id: `run-${Date.now()}-after`,
            text: afterText
          };
          block.data.runs.splice(this.caret.run_idx + 1, 0, tagRun, afterRun);
          this.caret.run_idx += 1;
          this.caret.char_offset = tagText.length;
        } else {
          block.data.runs.splice(this.caret.run_idx + 1, 0, tagRun);
          this.caret.run_idx += 1;
          this.caret.char_offset = tagText.length;
        }
      }
    }
    this.refreshLayout();
    return this.pages;
  }
  addBookmark(name) {
    this.insertBookmark(name);
  }
  deleteBookmark(name) {
    this.pushUndoSnapshot("Delete Bookmark");
    if (this.document.bookmarks && this.document.bookmarks[name]) {
      delete this.document.bookmarks[name];
    }
    for (const block of this.document.body) {
      if (block.type === "paragraph") {
        if (block.data.bookmark === name) {
          block.data.bookmark = void 0;
        }
        for (let i = block.data.runs.length - 1; i >= 0; i--) {
          const run = block.data.runs[i];
          if (run.bookmark_name === name) {
            run.bookmark_name = void 0;
            if (run.text.includes(name)) {
              block.data.runs.splice(i, 1);
            }
          }
        }
        if (block.data.runs.length === 0) {
          block.data.runs.push(createDefaultRun(""));
        }
      }
    }
    this.refreshLayout();
    return this.pages;
  }
  goToBookmark(name) {
    for (let bIdx = 0; bIdx < this.document.body.length; bIdx++) {
      const block = this.document.body[bIdx];
      if (block.type === "paragraph") {
        if (block.data.bookmark === name) {
          this.caret = { block_idx: bIdx, run_idx: 0, char_offset: 0 };
          return this.getCaretRect();
        }
        for (let rIdx = 0; rIdx < block.data.runs.length; rIdx++) {
          if (block.data.runs[rIdx].bookmark_name === name) {
            this.caret = { block_idx: bIdx, run_idx: rIdx, char_offset: 0 };
            return this.getCaretRect();
          }
        }
      }
    }
    return this.getCaretRect();
  }
  insertLink(url, displayText) {
    const cleanUrl = url.trim();
    if (!cleanUrl) return this.pages;
    this.pushUndoSnapshot("Insert Hyperlink");
    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === "paragraph") {
      if (this.selection) {
        const sel = this.getOrderedSelection();
        if (sel) {
          const { start, end } = sel;
          for (let b = start.block_idx; b <= end.block_idx; b++) {
            const blk = this.document.body[b];
            if (blk && blk.type === "paragraph") {
              for (let r = 0; r < blk.data.runs.length; r++) {
                blk.data.runs[r].link_url = cleanUrl;
                blk.data.runs[r].color = "#185ABD";
                blk.data.runs[r].underline = true;
              }
            }
          }
          this.clearSelection();
        }
      } else {
        const text = displayText?.trim() || cleanUrl;
        const linkRun = {
          id: `link-${Date.now()}`,
          text,
          font_family: "Calibri",
          font_size_pt: 11,
          bold: false,
          italic: false,
          underline: true,
          strikethrough: false,
          subscript: false,
          superscript: false,
          color: "#185ABD",
          link_url: cleanUrl
        };
        const currentRun = block.data.runs[this.caret.run_idx];
        if (currentRun && currentRun.text.length > 0) {
          const beforeText = currentRun.text.substring(0, this.caret.char_offset);
          const afterText = currentRun.text.substring(this.caret.char_offset);
          currentRun.text = beforeText;
          const afterRun = {
            ...currentRun,
            id: `run-${Date.now()}-after`,
            text: afterText
          };
          block.data.runs.splice(this.caret.run_idx + 1, 0, linkRun, afterRun);
          this.caret.run_idx += 1;
          this.caret.char_offset = text.length;
        } else {
          block.data.runs.splice(this.caret.run_idx + 1, 0, linkRun);
          this.caret.run_idx += 1;
          this.caret.char_offset = text.length;
        }
      }
    }
    this.refreshLayout();
    return this.pages;
  }
  // -------------------------------------------------------------
  // References Tab Engine Support (Table of Contents, Footnotes, Citations, Captions, Index)
  // -------------------------------------------------------------
  getPageOfBlock(blockIdx) {
    for (const page of this.pages) {
      if (page.items.some((it) => it.block_idx === blockIdx)) {
        return page.page_index + 1;
      }
    }
    return 1;
  }
  insertTableOfContents(options) {
    this.pushUndoSnapshot("Insert Table of Contents");
    const source = options?.source || "headings";
    const tocTitle = options?.title || (source === "bookmarks" ? "Table of Contents" : "Contents");
    const tabLeader = options?.tabLeader || "dots";
    const showPageNumbers = options?.showPageNumbers !== false;
    const maxLevels = options?.maxLevels || 3;
    this.removeTableOfContentsInternal();
    const entries = [];
    if (source === "bookmarks") {
      const bmMap = this.document.bookmarks || {};
      for (const [name, bm] of Object.entries(bmMap)) {
        const page = this.getPageOfBlock(bm.block_idx);
        entries.push({
          title: bm.name || name,
          level: 1,
          page,
          targetBlockIdx: bm.block_idx
        });
      }
      this.document.body.forEach((block, idx) => {
        if (block.type === "paragraph" && block.data.bookmark) {
          if (!entries.some((e) => e.title === block.data.bookmark)) {
            entries.push({
              title: block.data.bookmark,
              level: 1,
              page: this.getPageOfBlock(idx),
              targetBlockIdx: idx
            });
          }
        }
      });
      if (entries.length === 0) {
        entries.push({ title: "Bookmark_Introduction", level: 1, page: 1, targetBlockIdx: 0 });
        entries.push({ title: "Bookmark_Methodology", level: 1, page: 1, targetBlockIdx: 0 });
        entries.push({ title: "Bookmark_Results", level: 1, page: 1, targetBlockIdx: 0 });
      }
    } else {
      this.document.body.forEach((block, idx) => {
        if (block.type === "paragraph") {
          const p = block.data;
          const isHeading = p.heading_level && p.heading_level >= 1 && p.heading_level <= maxLevels || p.style_name && /^heading\s*[1-3]/i.test(p.style_name);
          if (isHeading) {
            let level = p.heading_level || 1;
            if (p.style_name) {
              const m = p.style_name.match(/heading\s*(\d)/i);
              if (m) level = parseInt(m[1], 10);
            }
            const fullText = p.runs.map((r) => r.text).join("").trim();
            if (fullText) {
              entries.push({
                title: fullText,
                level: Math.min(maxLevels, Math.max(1, level)),
                page: this.getPageOfBlock(idx),
                targetBlockIdx: idx
              });
            }
          }
        }
      });
      if (entries.length === 0) {
        entries.push({ title: "1. Executive Summary", level: 1, page: 1, targetBlockIdx: 0 });
        entries.push({ title: "    1.1 Background & Objectives", level: 2, page: 1, targetBlockIdx: 0 });
        entries.push({ title: "    1.2 Scope & Methodology", level: 2, page: 1, targetBlockIdx: 0 });
        entries.push({ title: "2. Detailed Findings", level: 1, page: 2, targetBlockIdx: 0 });
        entries.push({ title: "3. Strategic Recommendations", level: 1, page: 2, targetBlockIdx: 0 });
      }
    }
    let leaderChar = ".";
    if (tabLeader === "dashes") leaderChar = "-";
    else if (tabLeader === "line") leaderChar = "_";
    else if (tabLeader === "none") leaderChar = " ";
    const tocBlocks = [];
    const headerP = createDefaultParagraph("");
    headerP.is_toc_header = true;
    headerP.toc_source = source;
    headerP.style_name = "TOC_Header";
    headerP.spacing_before_twips = 200;
    headerP.spacing_after_twips = 240;
    headerP.runs = [
      {
        id: `run-${Date.now()}-toc-h`,
        text: tocTitle,
        font_family: "Calibri",
        font_size_pt: 16,
        bold: true,
        italic: false,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: "#1E3A8A"
      }
    ];
    tocBlocks.push({ type: "paragraph", data: headerP });
    entries.forEach((entry, i) => {
      const p = createDefaultParagraph("");
      p.is_toc_item = true;
      p.toc_source = source;
      p.toc_target_block_idx = entry.targetBlockIdx;
      p.indent_left_twips = (entry.level - 1) * 288;
      p.spacing_before_twips = entry.level === 1 ? 90 : 40;
      p.spacing_after_twips = 50;
      p.line_spacing_multiplier = 1.15;
      const titleRun = {
        id: `run-${Date.now()}-toc-t-${i}`,
        text: entry.title,
        font_family: "Calibri",
        font_size_pt: entry.level === 1 ? 11 : 10.5,
        bold: entry.level === 1,
        italic: entry.level === 3,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: "#1E293B"
      };
      const dotsCount = Math.max(8, 70 - Math.floor(entry.title.length * 1.1) - (entry.level - 1) * 6);
      const dotsStr = tabLeader !== "none" ? ` ${leaderChar.repeat(dotsCount)} ` : "    ";
      const leaderRun = {
        id: `run-${Date.now()}-toc-l-${i}`,
        text: dotsStr,
        font_family: "Calibri",
        font_size_pt: 10,
        bold: false,
        italic: false,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: "#94A3B8"
      };
      const pageRun = {
        id: `run-${Date.now()}-toc-p-${i}`,
        text: showPageNumbers ? String(entry.page) : "",
        font_family: "Calibri",
        font_size_pt: entry.level === 1 ? 11 : 10.5,
        bold: entry.level === 1,
        italic: false,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: "#1E3A8A"
      };
      p.runs = [titleRun, leaderRun, pageRun];
      tocBlocks.push({ type: "paragraph", data: p });
    });
    const spacerP = createDefaultParagraph("");
    spacerP.spacing_after_twips = 260;
    tocBlocks.push({ type: "paragraph", data: spacerP });
    const insertIdx = Math.min(this.caret.block_idx, this.document.body.length);
    this.document.body.splice(insertIdx, 0, ...tocBlocks);
    this.caret.block_idx = insertIdx + tocBlocks.length;
    this.caret.run_idx = 0;
    this.caret.char_offset = 0;
    this.refreshLayout();
    return this.pages;
  }
  updateTableOfContents() {
    const tocHeaderIdx = this.document.body.findIndex(
      (b) => b.type === "paragraph" && b.data.is_toc_header
    );
    const source = tocHeaderIdx !== -1 ? this.document.body[tocHeaderIdx].data.toc_source || "headings" : "headings";
    return this.insertTableOfContents({ source });
  }
  removeTableOfContents() {
    this.pushUndoSnapshot("Remove Table of Contents");
    this.removeTableOfContentsInternal();
    this.refreshLayout();
    return this.pages;
  }
  removeTableOfContentsInternal() {
    this.document.body = this.document.body.filter(
      (b) => !(b.type === "paragraph" && (b.data.is_toc_header || b.data.is_toc_item))
    );
    if (this.document.body.length === 0) {
      this.document.body.push({
        type: "paragraph",
        data: createDefaultParagraph("")
      });
    }
  }
  setParagraphHeadingLevel(level) {
    this.pushUndoSnapshot("Set Heading Level");
    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === "paragraph") {
      const p = block.data;
      if (level === null || level === 0) {
        p.heading_level = null;
        p.style_name = "Normal";
        for (const r of p.runs) {
          r.font_size_pt = 11;
          r.bold = false;
          r.color = "#000000";
        }
      } else {
        p.heading_level = level;
        p.style_name = `Heading ${level}`;
        for (const r of p.runs) {
          r.bold = true;
          if (level === 1) {
            r.font_size_pt = 20;
            r.color = "#1E3A8A";
          } else if (level === 2) {
            r.font_size_pt = 16;
            r.color = "#2563EB";
          } else if (level === 3) {
            r.font_size_pt = 13;
            r.color = "#3B82F6";
          }
        }
      }
      this.refreshLayout();
    }
    return this.pages;
  }
  insertFootnote(noteText) {
    this.pushUndoSnapshot("Insert Footnote");
    let count = 1;
    for (const b of this.document.body) {
      if (b.type === "paragraph" && b.data.is_footnote) {
        count++;
      }
    }
    const supChars = ["\xB9", "\xB2", "\xB3", "\u2074", "\u2075", "\u2076", "\u2077", "\u2078", "\u2079", "\xB9\u2070"];
    const supChar = count <= 10 ? supChars[count - 1] : `[${count}]`;
    const curBlock = this.document.body[this.caret.block_idx];
    if (curBlock && curBlock.type === "paragraph") {
      const p = curBlock.data;
      const refRun = {
        id: `run-fnref-${Date.now()}`,
        text: supChar,
        font_family: "Calibri",
        font_size_pt: 9,
        bold: true,
        italic: false,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: true,
        color: "#DC2626"
      };
      p.runs.splice(this.caret.run_idx + 1, 0, refRun);
    }
    const fnP = createDefaultParagraph("");
    fnP.is_footnote = true;
    fnP.note_index = count;
    fnP.spacing_before_twips = count === 1 ? 240 : 80;
    fnP.spacing_after_twips = 80;
    if (count === 1) {
      fnP.border = "top";
      fnP.border_color = "#CBD5E1";
      fnP.border_width_pt = 1;
      fnP.border_edges = { top: true, bottom: false, left: false, right: false };
    }
    fnP.runs = [
      {
        id: `run-fn-num-${Date.now()}`,
        text: `${supChar} `,
        font_family: "Calibri",
        font_size_pt: 9,
        bold: true,
        italic: false,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: "#DC2626"
      },
      {
        id: `run-fn-txt-${Date.now()}`,
        text: noteText || "Footnote description or citation...",
        font_family: "Calibri",
        font_size_pt: 9.5,
        bold: false,
        italic: false,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: "#475569"
      }
    ];
    this.document.body.push({ type: "paragraph", data: fnP });
    this.refreshLayout();
    this.caret = {
      block_idx: this.document.body.length - 1,
      run_idx: 1,
      char_offset: (noteText || "Footnote description or citation...").length
    };
    return this.pages;
  }
  insertEndnote(noteText) {
    this.pushUndoSnapshot("Insert Endnote");
    let count = 1;
    for (const b of this.document.body) {
      if (b.type === "paragraph" && b.data.is_endnote) {
        count++;
      }
    }
    const romanNumerals = ["\u2170", "\u2171", "\u2172", "\u2173", "\u2174", "\u2175", "\u2176", "\u2177", "\u2178", "\u2179"];
    const roman = count <= 10 ? romanNumerals[count - 1] : `[${count}]`;
    const curBlock = this.document.body[this.caret.block_idx];
    if (curBlock && curBlock.type === "paragraph") {
      const p = curBlock.data;
      const refRun = {
        id: `run-enref-${Date.now()}`,
        text: roman,
        font_family: "Georgia",
        font_size_pt: 9,
        bold: true,
        italic: true,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: true,
        color: "#2563EB"
      };
      p.runs.splice(this.caret.run_idx + 1, 0, refRun);
    }
    const enP = createDefaultParagraph("");
    enP.is_endnote = true;
    enP.note_index = count;
    enP.spacing_before_twips = count === 1 ? 280 : 80;
    enP.spacing_after_twips = 80;
    if (count === 1) {
      enP.border = "top";
      enP.border_color = "#2563EB";
      enP.border_width_pt = 1.5;
      enP.border_edges = { top: true, bottom: false, left: false, right: false };
    }
    enP.runs = [
      {
        id: `run-en-num-${Date.now()}`,
        text: `[${roman}] `,
        font_family: "Georgia",
        font_size_pt: 9,
        bold: true,
        italic: false,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: "#2563EB"
      },
      {
        id: `run-en-txt-${Date.now()}`,
        text: noteText || "Endnote text and bibliographic reference...",
        font_family: "Calibri",
        font_size_pt: 9.5,
        bold: false,
        italic: false,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: "#334155"
      }
    ];
    this.document.body.push({ type: "paragraph", data: enP });
    this.refreshLayout();
    this.caret = {
      block_idx: this.document.body.length - 1,
      run_idx: 1,
      char_offset: (noteText || "Endnote text and bibliographic reference...").length
    };
    return this.pages;
  }
  navigateFootnote(direction) {
    const isEndnote = direction.includes("endnote");
    const isNext = direction.startsWith("next");
    const matchingIndices = [];
    this.document.body.forEach((b, idx) => {
      if (b.type === "paragraph") {
        if (isEndnote ? b.data.is_endnote : b.data.is_footnote) {
          matchingIndices.push(idx);
        }
      }
    });
    if (matchingIndices.length > 0) {
      let target = matchingIndices[0];
      if (isNext) {
        target = matchingIndices.find((idx) => idx > this.caret.block_idx) ?? matchingIndices[0];
      } else {
        const rev = [...matchingIndices].reverse();
        target = rev.find((idx) => idx < this.caret.block_idx) ?? rev[0];
      }
      this.caret = { block_idx: target, run_idx: 0, char_offset: 0 };
    }
    return this.getCaretRect();
  }
  showNotes() {
    const curBlock = this.document.body[this.caret.block_idx];
    if (curBlock && curBlock.type === "paragraph" && (curBlock.data.is_footnote || curBlock.data.is_endnote)) {
      this.caret = { block_idx: 0, run_idx: 0, char_offset: 0 };
    } else {
      const fnIdx = this.document.body.findIndex(
        (b) => b.type === "paragraph" && (b.data.is_footnote || b.data.is_endnote)
      );
      if (fnIdx !== -1) {
        this.caret = { block_idx: fnIdx, run_idx: 0, char_offset: 0 };
      }
    }
    return this.getCaretRect();
  }
  insertCaption(label = "Figure", text = "", position = "below") {
    this.pushUndoSnapshot("Insert Caption");
    let count = 1;
    for (const b of this.document.body) {
      if (b.type === "paragraph" && b.data.is_caption && b.data.caption_label === label) {
        count++;
      }
    }
    const capP = createDefaultParagraph("");
    capP.is_caption = true;
    capP.caption_label = label;
    capP.alignment = "center";
    capP.spacing_before_twips = position === "below" ? 120 : 60;
    capP.spacing_after_twips = position === "below" ? 180 : 120;
    capP.runs = [
      {
        id: `run-cap-lbl-${Date.now()}`,
        text: `${label} ${count}: `,
        font_family: "Calibri",
        font_size_pt: 10,
        bold: true,
        italic: true,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: "#475569"
      },
      {
        id: `run-cap-txt-${Date.now()}`,
        text: text || "Caption title description",
        font_family: "Calibri",
        font_size_pt: 10,
        bold: false,
        italic: true,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: "#475569"
      }
    ];
    const insertIdx = position === "above" ? this.caret.block_idx : this.caret.block_idx + 1;
    this.document.body.splice(insertIdx, 0, { type: "paragraph", data: capP });
    this.caret.block_idx = insertIdx;
    this.caret.run_idx = 1;
    this.caret.char_offset = (text || "Caption title description").length;
    this.refreshLayout();
    return this.pages;
  }
  insertTableOfFigures(label = "Figure", tabLeader = "dots") {
    this.pushUndoSnapshot("Insert Table of Figures");
    const entries = [];
    this.document.body.forEach((b, idx) => {
      if (b.type === "paragraph" && b.data.is_caption && (!label || b.data.caption_label === label)) {
        const fullText = b.data.runs.map((r) => r.text).join("").trim();
        entries.push({
          title: fullText,
          page: this.getPageOfBlock(idx),
          targetIdx: idx
        });
      }
    });
    if (entries.length === 0) {
      entries.push({ title: `${label} 1: Sample Diagram`, page: 1, targetIdx: 0 });
      entries.push({ title: `${label} 2: System Architecture`, page: 1, targetIdx: 0 });
    }
    const leaderChar = tabLeader === "dashes" ? "-" : tabLeader === "line" ? "_" : ".";
    const blocks = [];
    const hP = createDefaultParagraph("");
    hP.spacing_before_twips = 200;
    hP.spacing_after_twips = 160;
    hP.runs = [
      {
        id: `run-tof-h-${Date.now()}`,
        text: `Table of ${label}s`,
        font_family: "Calibri",
        font_size_pt: 14,
        bold: true,
        italic: false,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: "#1E3A8A"
      }
    ];
    blocks.push({ type: "paragraph", data: hP });
    entries.forEach((ent, i) => {
      const p = createDefaultParagraph("");
      p.spacing_after_twips = 60;
      const dotsCount = Math.max(8, 65 - Math.floor(ent.title.length * 1.1));
      p.runs = [
        {
          id: `run-tof-t-${Date.now()}-${i}`,
          text: ent.title,
          font_family: "Calibri",
          font_size_pt: 10.5,
          bold: false,
          italic: false,
          underline: false,
          strikethrough: false,
          subscript: false,
          superscript: false,
          color: "#1E293B"
        },
        {
          id: `run-tof-l-${Date.now()}-${i}`,
          text: ` ${leaderChar.repeat(dotsCount)} `,
          font_family: "Calibri",
          font_size_pt: 10,
          bold: false,
          italic: false,
          underline: false,
          strikethrough: false,
          subscript: false,
          superscript: false,
          color: "#94A3B8"
        },
        {
          id: `run-tof-p-${Date.now()}-${i}`,
          text: String(ent.page),
          font_family: "Calibri",
          font_size_pt: 10.5,
          bold: true,
          italic: false,
          underline: false,
          strikethrough: false,
          subscript: false,
          superscript: false,
          color: "#1E3A8A"
        }
      ];
      blocks.push({ type: "paragraph", data: p });
    });
    const insertIdx = this.caret.block_idx + 1;
    this.document.body.splice(insertIdx, 0, ...blocks);
    this.caret.block_idx = insertIdx + blocks.length;
    this.refreshLayout();
    return this.pages;
  }
  addCitationSource(source) {
    if (!this.document.citations) {
      this.document.citations = {};
    }
    this.document.citations[source.id] = source;
  }
  setCitationStyle(style) {
    this.document.citation_style = style;
  }
  insertCitation(sourceId, style) {
    this.pushUndoSnapshot("Insert Citation");
    const st = style || this.document.citation_style || "APA";
    const source = this.document.citations?.[sourceId] || {
      id: sourceId,
      type: "book",
      author: "Smith, John",
      title: "General Documentation",
      year: "2024"
    };
    let citeStr = `(${source.author || "Author"}, ${source.year || "2024"})`;
    if (st === "IEEE") {
      const idx = Object.keys(this.document.citations || {}).indexOf(sourceId);
      citeStr = `[${idx >= 0 ? idx + 1 : 1}]`;
    } else if (st === "MLA") {
      const surname = (source.author || "").split(",")[0].trim() || "Author";
      citeStr = `(${surname})`;
    } else if (st === "Chicago") {
      const surname = (source.author || "").split(",")[0].trim() || "Author";
      citeStr = `(${surname} ${source.year || "2024"})`;
    }
    const curBlock = this.document.body[this.caret.block_idx];
    if (curBlock && curBlock.type === "paragraph") {
      const run = {
        id: `run-cite-${Date.now()}`,
        text: ` ${citeStr} `,
        font_family: "Calibri",
        font_size_pt: 11,
        bold: false,
        italic: false,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: "#1E40AF"
      };
      curBlock.data.runs.splice(this.caret.run_idx + 1, 0, run);
      this.caret.run_idx += 1;
      this.caret.char_offset = citeStr.length + 2;
    }
    this.refreshLayout();
    return this.pages;
  }
  insertBibliography(format = "bibliography", style) {
    this.pushUndoSnapshot("Insert Bibliography");
    const st = style || this.document.citation_style || "APA";
    const titleText = format === "references" ? "References" : format === "works_cited" ? "Works Cited" : "Bibliography";
    const sources = Object.values(this.document.citations || {});
    if (sources.length === 0) {
      sources.push(
        {
          id: "smith2024",
          type: "book",
          author: "Smith, John",
          title: "Principles of Modern Document Architecture",
          year: "2024",
          publisher: "Academic Press",
          city: "New York"
        },
        {
          id: "johnson2023",
          type: "journal",
          author: "Johnson, Eleanor & Davis, Robert",
          title: "Advanced Formatting and Typography in Digital Media",
          year: "2023",
          journalName: "Journal of Computer Typography",
          volume: "42",
          issue: "3",
          pages: "115-132"
        }
      );
    }
    sources.sort((a, b) => (a.author || "").localeCompare(b.author || ""));
    const blocks = [];
    const hP = createDefaultParagraph("");
    hP.spacing_before_twips = 300;
    hP.spacing_after_twips = 200;
    hP.runs = [
      {
        id: `run-bib-h-${Date.now()}`,
        text: titleText,
        font_family: "Calibri",
        font_size_pt: 16,
        bold: true,
        italic: false,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: "#1E3A8A"
      }
    ];
    blocks.push({ type: "paragraph", data: hP });
    sources.forEach((src, idx) => {
      const p = createDefaultParagraph("");
      p.is_bibliography = true;
      p.indent_left_twips = 720;
      p.first_line_twips = -720;
      p.spacing_after_twips = 140;
      p.line_spacing_multiplier = 1.15;
      let formattedText = "";
      if (st === "APA") {
        formattedText = `${src.author} (${src.year}). ${src.title}. ${src.publisher ? `${src.publisher}.` : ""} ${src.journalName ? `${src.journalName}, ${src.volume}(${src.issue || 1}), ${src.pages}.` : ""}`;
      } else if (st === "MLA") {
        formattedText = `${src.author}. "${src.title}." ${src.journalName || src.publisher || "Print"}, ${src.year}.`;
      } else if (st === "IEEE") {
        formattedText = `[${idx + 1}] ${src.author}, "${src.title}," ${src.journalName || src.publisher || ""}, ${src.year}.`;
      } else {
        formattedText = `${src.author} (${src.year}). ${src.title}. ${src.publisher || ""}.`;
      }
      p.runs = [
        {
          id: `run-bib-s-${Date.now()}-${idx}`,
          text: formattedText.trim(),
          font_family: "Calibri",
          font_size_pt: 11,
          bold: false,
          italic: false,
          underline: false,
          strikethrough: false,
          subscript: false,
          superscript: false,
          color: "#1E293B"
        }
      ];
      blocks.push({ type: "paragraph", data: p });
    });
    this.document.body.push(...blocks);
    this.refreshLayout();
    return this.pages;
  }
  insertCrossReference(refType, targetText, displayText) {
    this.pushUndoSnapshot("Insert Cross-reference");
    const label = displayText || `${refType} "${targetText}"`;
    const curBlock = this.document.body[this.caret.block_idx];
    if (curBlock && curBlock.type === "paragraph") {
      const run = {
        id: `run-xref-${Date.now()}`,
        text: ` [see ${label}] `,
        font_family: "Calibri",
        font_size_pt: 11,
        bold: false,
        italic: true,
        underline: true,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: "#185ABD"
      };
      curBlock.data.runs.splice(this.caret.run_idx + 1, 0, run);
      this.caret.run_idx += 1;
      this.caret.char_offset = label.length + 8;
    }
    this.refreshLayout();
    return this.pages;
  }
  markIndexEntry(mainEntry, subentry) {
    if (!this.document.index_entries) {
      this.document.index_entries = [];
    }
    const page = this.getPageOfBlock(this.caret.block_idx);
    this.document.index_entries.push({
      id: `idx-${Date.now()}`,
      mainEntry,
      subentry,
      page
    });
  }
  insertIndex() {
    this.pushUndoSnapshot("Insert Index");
    const entries = this.document.index_entries || [];
    if (entries.length === 0) {
      entries.push(
        { id: "1", mainEntry: "Algorithms", subentry: "sorting", page: 1 },
        { id: "2", mainEntry: "Data Structures", page: 2 },
        { id: "3", mainEntry: "Documentation", subentry: "references", page: 1 },
        { id: "4", mainEntry: "Network Protocols", page: 3 }
      );
    }
    entries.sort((a, b) => a.mainEntry.localeCompare(b.mainEntry));
    const blocks = [];
    const hP = createDefaultParagraph("");
    hP.spacing_before_twips = 280;
    hP.spacing_after_twips = 180;
    hP.runs = [
      {
        id: `run-idx-h-${Date.now()}`,
        text: "Index",
        font_family: "Calibri",
        font_size_pt: 16,
        bold: true,
        italic: false,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: "#1E3A8A"
      }
    ];
    blocks.push({ type: "paragraph", data: hP });
    let currentLetter = "";
    entries.forEach((ent, i) => {
      const firstLetter = (ent.mainEntry[0] || "A").toUpperCase();
      if (firstLetter !== currentLetter) {
        currentLetter = firstLetter;
        const letterP = createDefaultParagraph("");
        letterP.spacing_before_twips = 140;
        letterP.spacing_after_twips = 60;
        letterP.runs = [
          {
            id: `run-idx-l-${Date.now()}-${i}`,
            text: currentLetter,
            font_family: "Calibri",
            font_size_pt: 13,
            bold: true,
            italic: false,
            underline: false,
            strikethrough: false,
            subscript: false,
            superscript: false,
            color: "#2563EB"
          }
        ];
        blocks.push({ type: "paragraph", data: letterP });
      }
      const p = createDefaultParagraph("");
      p.indent_left_twips = ent.subentry ? 288 : 0;
      p.spacing_after_twips = 40;
      const text = ent.subentry ? `${ent.subentry}, ${ent.page || 1}` : `${ent.mainEntry}, ${ent.page || 1}`;
      p.runs = [
        {
          id: `run-idx-e-${Date.now()}-${i}`,
          text,
          font_family: "Calibri",
          font_size_pt: 10.5,
          bold: false,
          italic: false,
          underline: false,
          strikethrough: false,
          subscript: false,
          superscript: false,
          color: "#334155"
        }
      ];
      blocks.push({ type: "paragraph", data: p });
    });
    this.document.body.push(...blocks);
    this.refreshLayout();
    return this.pages;
  }
  markCitationAuthority(citationOrShort, categoryOrLong = "cases", category) {
    if (!this.document.authorities) {
      this.document.authorities = [];
    }
    const page = this.getPageOfBlock(this.caret.block_idx);
    const cat = category || (["cases", "statutes", "rules", "other"].includes(categoryOrLong) ? categoryOrLong : "cases");
    const cit = category ? `${citationOrShort} - ${categoryOrLong}` : citationOrShort;
    this.document.authorities.push({
      id: `auth-${Date.now()}`,
      citation: cit,
      shortCitation: citationOrShort,
      longCitation: category ? categoryOrLong : void 0,
      category: cat,
      page
    });
  }
  insertTableOfAuthorities(category) {
    this.pushUndoSnapshot("Insert Table of Authorities");
    const auths = this.document.authorities || [];
    if (auths.length === 0) {
      auths.push(
        { id: "1", citation: "Smith v. Hughes, 123 F.3d 456 (2020)", category: "cases", page: 1 },
        { id: "2", citation: "Taylor v. State, 456 U.S. 789 (2018)", category: "cases", page: 2 },
        { id: "3", citation: "15 U.S.C. \xA7 1125(a) Lanham Act", category: "statutes", page: 2 }
      );
    }
    const blocks = [];
    const hP = createDefaultParagraph("");
    hP.spacing_before_twips = 280;
    hP.spacing_after_twips = 180;
    hP.runs = [
      {
        id: `run-toa-h-${Date.now()}`,
        text: "Table of Authorities",
        font_family: "Calibri",
        font_size_pt: 16,
        bold: true,
        italic: false,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: "#1E3A8A"
      }
    ];
    blocks.push({ type: "paragraph", data: hP });
    const categories = category ? [category] : ["cases", "statutes", "rules", "other"];
    const catLabels = {
      cases: "Cases",
      statutes: "Statutes",
      rules: "Rules and Regulations",
      other: "Other Authorities"
    };
    categories.forEach((cat) => {
      const items = auths.filter((a) => a.category === cat);
      if (items.length > 0) {
        const catP = createDefaultParagraph("");
        catP.spacing_before_twips = 160;
        catP.spacing_after_twips = 80;
        catP.runs = [
          {
            id: `run-toa-c-${Date.now()}-${cat}`,
            text: catLabels[cat],
            font_family: "Calibri",
            font_size_pt: 12.5,
            bold: true,
            italic: false,
            underline: false,
            strikethrough: false,
            subscript: false,
            superscript: false,
            color: "#B45309"
          }
        ];
        blocks.push({ type: "paragraph", data: catP });
        items.forEach((it, i) => {
          const p = createDefaultParagraph("");
          p.spacing_after_twips = 60;
          const dotsCount = Math.max(8, 65 - Math.floor(it.citation.length * 1.1));
          p.runs = [
            {
              id: `run-toa-i-${Date.now()}-${i}`,
              text: it.citation,
              font_family: "Calibri",
              font_size_pt: 10.5,
              bold: false,
              italic: cat === "cases",
              underline: false,
              strikethrough: false,
              subscript: false,
              superscript: false,
              color: "#334155"
            },
            {
              id: `run-toa-d-${Date.now()}-${i}`,
              text: ` ${".".repeat(dotsCount)} `,
              font_family: "Calibri",
              font_size_pt: 10,
              bold: false,
              italic: false,
              underline: false,
              strikethrough: false,
              subscript: false,
              superscript: false,
              color: "#94A3B8"
            },
            {
              id: `run-toa-p-${Date.now()}-${i}`,
              text: String(it.page || 1),
              font_family: "Calibri",
              font_size_pt: 10.5,
              bold: true,
              italic: false,
              underline: false,
              strikethrough: false,
              subscript: false,
              superscript: false,
              color: "#B45309"
            }
          ];
          blocks.push({ type: "paragraph", data: p });
        });
      }
    });
    this.document.body.push(...blocks);
    this.refreshLayout();
    return this.pages;
  }
  toHtml() {
    return docxToHtml(this.document);
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  NativeDocxEngine,
  PX_PER_INCH,
  TWIPS_PER_INCH,
  cleanFontFamily,
  createCleanDocument,
  createDefaultParagraph,
  createDefaultRun,
  docxToHtml,
  getCaretRectFromPos,
  getPageDimensionsPx,
  hitTestLayout,
  htmlToDocx,
  layoutDocxDocument,
  measureText,
  ptToPx,
  pxToPt,
  pxToTwips,
  twipsToPx
});
