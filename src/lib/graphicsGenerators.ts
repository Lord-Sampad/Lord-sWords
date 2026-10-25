/**
 * Modern Microsoft Office 365 SmartArt and Chart HTML/SVG Generators
 */

export function generateSmartArtHtml(
  layout: 'process_list' | 'process_dots' | 'cycle' | 'hierarchy' | 'pyramid' | 'matrix' | 'grid' | 'venn' = 'process_list',
  colorTheme = 'colorful'
): string {
  const themes: Record<string, string[]> = {
    colorful: ['#4472C4', '#ED7D31', '#A5A5A5', '#FFC000', '#5B9BD5'],
    accent_blue: ['#185ABD', '#2B78E4', '#5599F5', '#80B5FA', '#ABCEFC'],
    emerald: ['#107C41', '#1FA65A', '#38C172', '#6EE7B7', '#A7F3D0'],
    sunset: ['#EA580C', '#F97316', '#FB923C', '#FBBF24', '#FCD34D'],
  };

  const palette = themes[colorTheme] || themes.colorful;

  if (layout === 'process_dots') {
    return `
<div class="docx-smartart-container my-4 p-4 bg-slate-50 border border-slate-200 rounded-lg shadow-xs select-none" data-smartart="true" data-layout="process_dots" data-theme="${colorTheme}" contenteditable="false">
  <div class="flex items-center justify-between relative max-w-xl mx-auto py-3">
    <div class="absolute left-6 right-6 top-7 h-1 bg-slate-200 -z-0"></div>
    ${[
      { step: '01', title: 'Phase 1', desc: 'Planning & Discovery' },
      { step: '02', title: 'Phase 2', desc: 'Design & Prototype' },
      { step: '03', title: 'Phase 3', desc: 'Execution & Launch' },
    ].map((item, idx) => `
      <div class="flex flex-col items-center relative z-10 text-center w-36">
        <div class="w-10 h-10 rounded-full flex items-center justify-center font-bold text-white text-sm shadow-md mb-2" style="background-color: ${palette[idx % palette.length]}">
          ${item.step}
        </div>
        <div class="font-semibold text-slate-800 text-xs">${item.title}</div>
        <div class="text-[10px] text-slate-500 mt-0.5">${item.desc}</div>
      </div>
    `).join('')}
  </div>
</div>`;
  }

  if (layout === 'cycle') {
    return `
<div class="docx-smartart-container my-4 p-4 bg-slate-50 border border-slate-200 rounded-lg shadow-xs select-none" data-smartart="true" data-layout="cycle" data-theme="${colorTheme}" contenteditable="false">
  <div class="flex flex-wrap items-center justify-center gap-3 py-2 max-w-md mx-auto">
    ${['Step 1: Input', 'Step 2: Process', 'Step 3: Analyze', 'Step 4: Output'].map((title, idx) => `
      <div class="flex items-center gap-2">
        <div class="w-28 py-3 px-2 rounded-lg text-white font-medium text-xs text-center shadow-sm" style="background-color: ${palette[idx % palette.length]}">
          ${title}
        </div>
        ${idx < 3 ? '<div class="text-slate-400 font-bold text-base">➔</div>' : '<div class="text-slate-400 font-bold text-base">↺</div>'}
      </div>
    `).join('')}
  </div>
</div>`;
  }

  if (layout === 'hierarchy') {
    return `
<div class="docx-smartart-container my-4 p-4 bg-slate-50 border border-slate-200 rounded-lg shadow-xs select-none" data-smartart="true" data-layout="hierarchy" data-theme="${colorTheme}" contenteditable="false">
  <div class="flex flex-col items-center max-w-md mx-auto">
    <div class="px-5 py-2.5 rounded text-white font-semibold text-xs shadow-sm mb-3" style="background-color: ${palette[0]}">
      Executive Leadership
    </div>
    <div class="w-0.5 h-4 bg-slate-300"></div>
    <div class="w-3/4 h-0.5 bg-slate-300"></div>
    <div class="flex justify-between w-full pt-3 gap-2">
      ${['Operations', 'Engineering', 'Marketing'].map((team, idx) => `
        <div class="flex-1 py-2 px-1 text-center rounded text-white font-medium text-xs shadow-xs" style="background-color: ${palette[(idx + 1) % palette.length]}">
          ${team}
        </div>
      `).join('')}
    </div>
  </div>
</div>`;
  }

  if (layout === 'pyramid') {
    return `
<div class="docx-smartart-container my-4 p-4 bg-slate-50 border border-slate-200 rounded-lg shadow-xs select-none" data-smartart="true" data-layout="pyramid" data-theme="${colorTheme}" contenteditable="false">
  <div class="flex flex-col items-center max-w-xs mx-auto gap-1.5">
    <div class="w-24 py-2 text-center rounded text-white font-semibold text-xs shadow-xs" style="background-color: ${palette[0]}">
      Top Strategy
    </div>
    <div class="w-48 py-2 text-center rounded text-white font-medium text-xs shadow-xs" style="background-color: ${palette[1]}">
      Management & Tactics
    </div>
    <div class="w-72 py-2 text-center rounded text-white font-medium text-xs shadow-xs" style="background-color: ${palette[2]}">
      Foundation & Operations
    </div>
  </div>
</div>`;
  }

  if (layout === 'matrix') {
    return `
<div class="docx-smartart-container my-4 p-4 bg-slate-50 border border-slate-200 rounded-lg shadow-xs select-none" data-smartart="true" data-layout="matrix" data-theme="${colorTheme}" contenteditable="false">
  <div class="grid grid-cols-2 gap-2 max-w-sm mx-auto">
    ${[
      { label: 'Q1: Urgent & Important', color: palette[0] },
      { label: 'Q2: Strategic Planning', color: palette[1] },
      { label: 'Q3: Routine & Delegation', color: palette[2] },
      { label: 'Q4: Optimization & Review', color: palette[3] || palette[0] },
    ].map((quad) => `
      <div class="p-3 rounded text-white font-medium text-xs text-center shadow-xs flex items-center justify-center h-20" style="background-color: ${quad.color}">
        ${quad.label}
      </div>
    `).join('')}
  </div>
</div>`;
  }

  if (layout === 'grid') {
    return `
<div class="docx-smartart-container my-4 p-4 bg-slate-50 border border-slate-200 rounded-lg shadow-xs select-none" data-smartart="true" data-layout="grid" data-theme="${colorTheme}" contenteditable="false">
  <div class="grid grid-cols-3 gap-2.5 max-w-lg mx-auto">
    ${['Feature Alpha', 'Feature Beta', 'Feature Gamma'].map((feat, idx) => `
      <div class="p-3 rounded-lg bg-white border-t-4 border-slate-200 shadow-xs flex flex-col items-center text-center" style="border-top-color: ${palette[idx % palette.length]}">
        <div class="w-6 h-6 rounded-full flex items-center justify-center text-white text-[11px] font-bold mb-1.5" style="background-color: ${palette[idx % palette.length]}">${idx + 1}</div>
        <div class="font-semibold text-slate-800 text-xs">${feat}</div>
        <div class="text-[10px] text-slate-500 mt-1">High capability component</div>
      </div>
    `).join('')}
  </div>
</div>`;
  }

  if (layout === 'venn') {
    return `
<div class="docx-smartart-container my-4 p-4 bg-slate-50 border border-slate-200 rounded-lg shadow-xs select-none" data-smartart="true" data-layout="venn" data-theme="${colorTheme}" contenteditable="false">
  <div class="flex items-center justify-center -space-x-8 max-w-sm mx-auto py-2">
    <div class="w-32 h-32 rounded-full flex items-center justify-center text-white font-semibold text-xs shadow-md opacity-85" style="background-color: ${palette[0]}">
      Innovation
    </div>
    <div class="w-32 h-32 rounded-full flex items-center justify-center text-white font-semibold text-xs shadow-md opacity-85" style="background-color: ${palette[1]}">
      Feasibility
    </div>
    <div class="w-32 h-32 rounded-full flex items-center justify-center text-white font-semibold text-xs shadow-md opacity-85" style="background-color: ${palette[2]}">
      Value
    </div>
  </div>
</div>`;
  }

  // Default: process_list
  return `
<div class="docx-smartart-container my-4 p-4 bg-slate-50 border border-slate-200 rounded-lg shadow-xs select-none" data-smartart="true" data-layout="process_list" data-theme="${colorTheme}" contenteditable="false">
  <div class="flex items-center justify-center gap-3 py-1 overflow-x-auto">
    ${[
      { step: 'Step 1', title: 'Initiation', desc: 'Scope definition and baseline metrics' },
      { step: 'Step 2', title: 'Development', desc: 'Iterative construction and unit validation' },
      { step: 'Step 3', title: 'Delivery', desc: 'Production rollout and user telemetry' },
    ].map((item, idx) => `
      <div class="flex items-center gap-2">
        <div class="w-40 p-2.5 rounded-lg bg-white border border-slate-200 shadow-2xs flex flex-col border-l-4" style="border-left-color: ${palette[idx % palette.length]}">
          <span class="text-[10px] font-bold uppercase tracking-wider" style="color: ${palette[idx % palette.length]}">${item.step}</span>
          <span class="font-semibold text-slate-800 text-xs mt-0.5">${item.title}</span>
          <span class="text-[10px] text-slate-500 mt-1">${item.desc}</span>
        </div>
        ${idx < 2 ? '<span class="text-slate-400 font-bold text-base">➔</span>' : ''}
      </div>
    `).join('')}
  </div>
</div>`;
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
