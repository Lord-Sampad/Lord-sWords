/**
 * Signet Word Plugin: Mermaid Diagrams (Flowchart-as-Code)
 * Zero-dependency, pure SVG diagram parser & renderer supporting Flowcharts/Graphs,
 * Sequence Diagrams, State Diagrams, and Pie Charts. Avoids <foreignObject> so
 * browser PNG rasterization for MS Word .docx export is never canvas-tainted.
 */

const THEMES = {
  ocean: {
    name: 'Ocean Blue',
    canvasBg: '#FFFFFF',
    subgraphBg: '#F8FAFC',
    subgraphBorder: '#CBD5E1',
    subgraphText: '#334155',
    nodeFill: '#EFF6FF',
    nodeStroke: '#1D4ED8',
    nodeText: '#0F172A',
    accentFill: '#DBEAFE',
    accentStroke: '#2563EB',
    edgeStroke: '#475569',
    edgeLabelBg: '#FFFFFF',
    edgeLabelText: '#1E293B',
    pieColors: ['#2563EB', '#0EA5E9', '#06B6D4', '#6366F1', '#14B8A6', '#3B82F6', '#8B5CF6', '#F59E0B'],
  },
  emerald: {
    name: 'Emerald Forest',
    canvasBg: '#FFFFFF',
    subgraphBg: '#F0FDF4',
    subgraphBorder: '#BBF7D0',
    subgraphText: '#166534',
    nodeFill: '#ECFDF5',
    nodeStroke: '#059669',
    nodeText: '#064E3B',
    accentFill: '#D1FAE5',
    accentStroke: '#10B981',
    edgeStroke: '#334155',
    edgeLabelBg: '#FFFFFF',
    edgeLabelText: '#064E3B',
    pieColors: ['#059669', '#10B981', '#14B8A6', '#0D9488', '#65A30D', '#0EA5E9', '#F59E0B', '#6366F1'],
  },
  slate: {
    name: 'Minimal Slate',
    canvasBg: '#FFFFFF',
    subgraphBg: '#F8FAFC',
    subgraphBorder: '#E2E8F0',
    subgraphText: '#475569',
    nodeFill: '#F8FAFC',
    nodeStroke: '#334155',
    nodeText: '#0F172A',
    accentFill: '#E2E8F0',
    accentStroke: '#1E293B',
    edgeStroke: '#64748B',
    edgeLabelBg: '#FFFFFF',
    edgeLabelText: '#334155',
    pieColors: ['#1E293B', '#334155', '#475569', '#64748B', '#0EA5E9', '#6366F1', '#10B981', '#F59E0B'],
  },
  amber: {
    name: 'Warm Amber',
    canvasBg: '#FFFFFF',
    subgraphBg: '#FFFBEB',
    subgraphBorder: '#FDE68A',
    subgraphText: '#92400E',
    nodeFill: '#FEF3C7',
    nodeStroke: '#D97706',
    nodeText: '#451A03',
    accentFill: '#FDE68A',
    accentStroke: '#B45309',
    edgeStroke: '#78350F',
    edgeLabelBg: '#FFFFFF',
    edgeLabelText: '#78350F',
    pieColors: ['#D97706', '#F59E0B', '#EA580C', '#0EA5E9', '#059669', '#6366F1', '#E11D48', '#8B5CF6'],
  },
};

const TEMPLATES = [
  {
    id: 'flowchart-td',
    label: 'Flowchart',
    type: 'flowchart',
    code: `flowchart TD
    A([Draft Document]) --> B{Ready for Review?}
    B -->|Yes| C[Generate .docx & PDF]
    B -->|Needs Edits| D[Refine in Signet Word]
    D --> B
    C --> E((Publish))`,
  },
  {
    id: 'architecture-lr',
    label: 'Pipeline LR',
    type: 'flowchart',
    code: `flowchart LR
    U[Markdown / Mermaid] --> P[AST Layout Engine]
    P --> S[Pure Vector SVG]
    S --> C[Canvas Overlay]
    S --> D[High-DPI PNG in .docx]`,
  },
  {
    id: 'sequence',
    label: 'Sequence',
    type: 'sequence',
    code: `sequenceDiagram
    participant User
    participant Editor as Signet Word
    participant Exporter as OpenXML Engine
    User->>Editor: Edit Mermaid Diagram
    Editor-->>User: Live SVG Preview
    User->>Exporter: Export .docx
    Exporter-->>User: Embedded 288 DPI Graphic`,
  },
  {
    id: 'state',
    label: 'State',
    type: 'state',
    code: `stateDiagram-v2
    [*] --> Drafting
    Drafting --> Reviewing : submit
    Reviewing --> Approved : signOff
    Reviewing --> Drafting : requestChanges
    Approved --> [*]`,
  },
  {
    id: 'pie',
    label: 'Pie Chart',
    type: 'pie',
    code: `pie
    title Quarterly Content Breakdown
    "Technical Specs" : 42
    "Design Flows" : 28
    "Release Notes" : 18
    "Meeting Summaries" : 12`,
  },
];

function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function stripQuotes(s) {
  const t = String(s || '').trim();
  if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) {
    return t.slice(1, -1);
  }
  return t;
}

function wrapLabelLines(text, maxChars = 18) {
  const raw = String(text || '').replace(/\\n|<br\s*\/?>/gi, '\n');
  const paragraphs = raw.split('\n');
  const out = [];
  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) continue;
    let line = '';
    for (const w of words) {
      if (!line) {
        line = w;
      } else if (line.length + 1 + w.length <= maxChars) {
        line += ' ' + w;
      } else {
        out.push(line);
        line = w;
      }
    }
    if (line) out.push(line);
  }
  return out.length > 0 ? out : ['Node'];
}

function measureTextWidthApprox(text, fontSize = 12) {
  let w = 0;
  for (const ch of String(text || '')) {
    if ('ilIj1.,:;!| '.includes(ch)) w += fontSize * 0.34;
    else if ('mwMWQG'.includes(ch)) w += fontSize * 0.78;
    else if (ch.charCodeAt(0) > 255) w += fontSize * 0.92;
    else w += fontSize * 0.56;
  }
  return w;
}

function parseNodeToken(tokenRaw) {
  const token = String(tokenRaw || '').trim();
  if (!token) return null;

  // Match shapes from most specific delimiters to simplest
  const patterns = [
    { re: /^([A-Za-z0-9_.-]+)\(\[([\s\S]+?)\]\)$/, shape: 'stadium' },
    { re: /^([A-Za-z0-9_.-]+)\[\[([\s\S]+?)\]\]$/, shape: 'subroutine' },
    { re: /^([A-Za-z0-9_.-]+)\[\(([\s\S]+?)\)\]$/, shape: 'cylinder' },
    { re: /^([A-Za-z0-9_.-]+)\(\(([\s\S]+?)\)\)$/, shape: 'circle' },
    { re: /^([A-Za-z0-9_.-]+)\{\{([\s\S]+?)\}\}$/, shape: 'hexagon' },
    { re: /^([A-Za-z0-9_.-]+)\[\/([\s\S]+?)\/\]$/, shape: 'parallelogram' },
    { re: /^([A-Za-z0-9_.-]+)\[([\s\S]+?)\]$/, shape: 'rect' },
    { re: /^([A-Za-z0-9_.-]+)\(([\s\S]+?)\)$/, shape: 'rounded' },
    { re: /^([A-Za-z0-9_.-]+)\{([\s\S]+?)\}$/, shape: 'diamond' },
    { re: /^([A-Za-z0-9_.-]+)$/, shape: 'bare' },
  ];

  for (const pat of patterns) {
    const m = token.match(pat.re);
    if (m) {
      return {
        id: m[1],
        label: m[2] !== undefined ? stripQuotes(m[2]) : m[1],
        shape: pat.shape === 'bare' ? 'rect' : pat.shape,
        hasExplicitDef: pat.shape !== 'bare',
      };
    }
  }
  return null;
}

function splitFlowchartChain(line) {
  // Recognizes edge arrows outside quoted strings / brackets
  // Supported operators: -->, ---, -.->, -.-, ==>, ===, -->|label|, -- label -->, -. label .->, == label ==>
  const edgeRe = /(-->\|[^|]+\||-.->\|[^|]+\||==>\|[^|]+\||--\s+[^-]+?\s+-->|-\.\s+[^.]+?\s+\.->|==\s+[^=]+?\s+==>|-->|-.->|==>|---|-\.-)/g;
  const parts = [];
  const edges = [];
  let lastIdx = 0;
  let match;

  while ((match = edgeRe.exec(line)) !== null) {
    const before = line.slice(lastIdx, match.index).trim();
    if (before) parts.push(before);
    edges.push(match[0].trim());
    lastIdx = match.index + match[0].length;
  }
  const tail = line.slice(lastIdx).trim();
  if (tail) parts.push(tail);

  if (edges.length === 0 || parts.length < 2) {
    return null;
  }
  return { parts, edges };
}

function parseEdgeStyleAndLabel(edgeRaw) {
  let style = 'solid';
  let arrow = true;
  let label = '';

  if (edgeRaw.includes('-.') || edgeRaw.includes('.->')) style = 'dashed';
  else if (edgeRaw.includes('==')) style = 'thick';

  if (edgeRaw === '---' || edgeRaw === '-.-') arrow = false;

  const pipeMatch = edgeRaw.match(/\|([^|]+)\|/);
  if (pipeMatch) {
    label = stripQuotes(pipeMatch[1]);
  } else {
    const inlineMatch =
      edgeRaw.match(/^--\s+(.+?)\s+-->$/) ||
      edgeRaw.match(/^-\.\s+(.+?)\s+\.->$/) ||
      edgeRaw.match(/^==\s+(.+?)\s+==>$/);
    if (inlineMatch) {
      label = stripQuotes(inlineMatch[1]);
    }
  }
  return { style, arrow, label };
}

function renderFlowchartSvg(lines, headerLine, theme, preferredDirection) {
  const dirMatch = headerLine.match(/\b(TD|TB|LR|RL|BT)\b/i);
  const rawDir = (dirMatch ? dirMatch[1] : preferredDirection || 'TD').toUpperCase();
  const dir = rawDir === 'TB' ? 'TD' : rawDir;
  const isHorizontal = dir === 'LR' || dir === 'RL';
  const isReversed = dir === 'RL' || dir === 'BT';

  const nodeMap = new Map();
  const nodeOrder = [];
  const edges = [];
  const subgraphs = [];
  const classStyles = new Map();
  const warnings = [];
  let activeSubgraph = null;

  const ensureNode = (parsed) => {
    if (!parsed) return null;
    const existing = nodeMap.get(parsed.id);
    if (!existing) {
      const rec = {
        id: parsed.id,
        label: parsed.label,
        shape: parsed.shape,
        subgraphId: activeSubgraph ? activeSubgraph.id : null,
        customFill: null,
        customStroke: null,
      };
      nodeMap.set(parsed.id, rec);
      nodeOrder.push(rec);
      if (activeSubgraph) activeSubgraph.nodeIds.push(parsed.id);
      return rec;
    }
    if (parsed.hasExplicitDef) {
      existing.label = parsed.label;
      existing.shape = parsed.shape;
    }
    if (activeSubgraph && !existing.subgraphId) {
      existing.subgraphId = activeSubgraph.id;
      activeSubgraph.nodeIds.push(parsed.id);
    }
    return existing;
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('%%')) continue;

    if (/^subgraph\b/i.test(line)) {
      const rest = line.replace(/^subgraph\s+/i, '').trim();
      const sgMatch = rest.match(/^([A-Za-z0-9_.-]+)\s*\[(.+)\]$/);
      const sgId = sgMatch ? sgMatch[1] : `sg-${subgraphs.length + 1}`;
      const sgTitle = sgMatch ? stripQuotes(sgMatch[2]) : stripQuotes(rest || `Group ${subgraphs.length + 1}`);
      activeSubgraph = { id: sgId, title: sgTitle, nodeIds: [] };
      subgraphs.push(activeSubgraph);
      continue;
    }
    if (/^end\b/i.test(line)) {
      activeSubgraph = null;
      continue;
    }
    if (/^(direction|style|linkStyle|classDef|class|click)\b/i.test(line)) {
      const styleMatch = line.match(/^style\s+([A-Za-z0-9_.-]+)\s+(.+)$/i);
      if (styleMatch) {
        const props = styleMatch[2];
        const fillM = props.match(/fill\s*:\s*([^,\s]+)/i);
        const strokeM = props.match(/stroke\s*:\s*([^,\s]+)/i);
        classStyles.set(styleMatch[1], {
          fill: fillM ? fillM[1] : null,
          stroke: strokeM ? strokeM[1] : null,
        });
      }
      continue;
    }

    const statements = line.split(';').map((s) => s.trim()).filter(Boolean);
    for (const stmt of statements) {
      const chain = splitFlowchartChain(stmt);
      if (chain) {
        for (let i = 0; i < chain.edges.length; i++) {
          const leftNodes = chain.parts[i].split('&').map((t) => ensureNode(parseNodeToken(t))).filter(Boolean);
          const rightNodes = chain.parts[i + 1].split('&').map((t) => ensureNode(parseNodeToken(t))).filter(Boolean);
          const edgeMeta = parseEdgeStyleAndLabel(chain.edges[i]);
          for (const src of leftNodes) {
            for (const dst of rightNodes) {
              edges.push({
                from: src.id,
                to: dst.id,
                ...edgeMeta,
              });
            }
          }
        }
      } else {
        const single = parseNodeToken(stmt);
        if (single) {
          ensureNode(single);
        } else {
          warnings.push(`Skipped unrecognized flowchart line: ${stmt}`);
        }
      }
    }
  }

  for (const [id, sty] of classStyles.entries()) {
    const rec = nodeMap.get(id);
    if (rec) {
      if (sty.fill) rec.customFill = sty.fill;
      if (sty.stroke) rec.customStroke = sty.stroke;
    }
  }

  if (nodeOrder.length === 0) {
    return {
      ok: false,
      svg: '',
      width: 480,
      height: 220,
      diagramType: 'flowchart',
      nodeCount: 0,
      edgeCount: 0,
      errors: ['No flowchart nodes found. Try: A[Start] --> B[End]'],
      warnings,
    };
  }

  // Size each node according to label & shape
  for (const n of nodeOrder) {
    const linesArr = wrapLabelLines(n.label, 20);
    const maxLineW = Math.max(...linesArr.map((ln) => measureTextWidthApprox(ln, 12.5)), 40);
    n.lines = linesArr;
    if (n.shape === 'diamond') {
      n.w = Math.max(118, Math.round(maxLineW * 1.48 + 44));
      n.h = Math.max(76, Math.round(linesArr.length * 16 + 44));
    } else if (n.shape === 'circle') {
      const side = Math.max(66, Math.round(Math.max(maxLineW + 26, linesArr.length * 16 + 28)));
      n.w = side;
      n.h = side;
    } else if (n.shape === 'parallelogram') {
      n.w = Math.max(122, Math.round(maxLineW + 46));
      n.h = Math.max(44, Math.round(linesArr.length * 16 + 22));
    } else {
      n.w = Math.max(108, Math.round(maxLineW + 34));
      n.h = Math.max(44, Math.round(linesArr.length * 16 + 22));
    }
  }

  // Topological layering (with back-edge cycle guard)
  const inDeg = new Map();
  const adj = new Map();
  for (const n of nodeOrder) {
    inDeg.set(n.id, 0);
    adj.set(n.id, []);
  }
  const visitedEdges = new Set();
  for (const e of edges) {
    if (e.from === e.to) continue;
    adj.get(e.from)?.push(e.to);
    inDeg.set(e.to, (inDeg.get(e.to) || 0) + 1);
  }

  const rank = new Map();
  for (const n of nodeOrder) rank.set(n.id, 0);

  // Kahn's topological pass + deterministic fallback for cycles
  const queue = [];
  for (const n of nodeOrder) {
    if ((inDeg.get(n.id) || 0) === 0) queue.push(n.id);
  }
  const topoOrder = [];
  const seen = new Set();
  while (topoOrder.length < nodeOrder.length) {
    if (queue.length === 0) {
      const nextUnseen = nodeOrder.find((n) => !seen.has(n.id));
      if (!nextUnseen) break;
      queue.push(nextUnseen.id);
    }
    const curr = queue.shift();
    if (seen.has(curr)) continue;
    seen.add(curr);
    topoOrder.push(curr);
    const currRank = rank.get(curr) || 0;
    for (const nxt of adj.get(curr) || []) {
      const key = `${curr}->${nxt}`;
      if (!visitedEdges.has(key)) {
        visitedEdges.add(key);
        if (!seen.has(nxt)) {
          rank.set(nxt, Math.max(rank.get(nxt) || 0, currRank + 1));
        }
      }
      inDeg.set(nxt, Math.max(0, (inDeg.get(nxt) || 0) - 1));
      if (inDeg.get(nxt) === 0 && !seen.has(nxt)) {
        queue.push(nxt);
      }
    }
  }

  let maxRank = 0;
  for (const r of rank.values()) {
    if (r > maxRank) maxRank = r;
  }

  const layers = new Map();
  for (const n of nodeOrder) {
    const r = isReversed ? maxRank - (rank.get(n.id) || 0) : rank.get(n.id) || 0;
    n.rank = r;
    if (!layers.has(r)) layers.set(r, []);
    layers.get(r).push(n);
  }

  const layerKeys = Array.from(layers.keys()).sort((a, b) => a - b);
  const gapCross = 38;
  const gapMain = edges.some((e) => e.label) ? 74 : 58;
  const padX = 40;
  const padY = 40;

  // Measure spans along main & cross axis
  const layerThickness = new Map();
  const layerCrossSpan = new Map();
  let maxCrossSpan = 0;

  for (const lk of layerKeys) {
    const nodes = layers.get(lk);
    let thick = 0;
    let cross = 0;
    nodes.forEach((n, idx) => {
      const mainSize = isHorizontal ? n.w : n.h;
      const crossSize = isHorizontal ? n.h : n.w;
      if (mainSize > thick) thick = mainSize;
      cross += crossSize + (idx > 0 ? gapCross : 0);
    });
    layerThickness.set(lk, thick);
    layerCrossSpan.set(lk, cross);
    if (cross > maxCrossSpan) maxCrossSpan = cross;
  }

  let cursorMain = isHorizontal ? padX : padY;
  const layerStartMain = new Map();
  for (const lk of layerKeys) {
    layerStartMain.set(lk, cursorMain);
    cursorMain += layerThickness.get(lk) + gapMain;
  }

  const totalMain = cursorMain - gapMain + (isHorizontal ? padX : padY);
  const totalCross = maxCrossSpan + (isHorizontal ? padY * 2 : padX * 2);

  for (const lk of layerKeys) {
    const nodes = layers.get(lk);
    const thick = layerThickness.get(lk);
    const span = layerCrossSpan.get(lk);
    let cursorCross = (totalCross - span) / 2;
    const startMain = layerStartMain.get(lk);

    for (const n of nodes) {
      const crossSize = isHorizontal ? n.h : n.w;
      const mainSize = isHorizontal ? n.w : n.h;
      if (isHorizontal) {
        n.x = startMain + (thick - mainSize) / 2;
        n.y = cursorCross;
      } else {
        n.x = cursorCross;
        n.y = startMain + (thick - mainSize) / 2;
      }
      n.cx = n.x + n.w / 2;
      n.cy = n.y + n.h / 2;
      cursorCross += crossSize + gapCross;
    }
  }

  const svgW = Math.max(300, Math.ceil(isHorizontal ? totalMain : totalCross));
  const svgH = Math.max(200, Math.ceil(isHorizontal ? totalCross : totalMain));

  const parts = [];
  const markerId = 'mermaid-arrow';
  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}">`,
    `<defs>`,
    `<marker id="${markerId}" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">`,
    `<path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="${theme.edgeStroke}" />`,
    `</marker>`,
    `<filter id="node-shadow" x="-10%" y="-10%" width="120%" height="125%">`,
    `<feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-color="#0F172A" flood-opacity="0.08" />`,
    `</filter>`,
    `</defs>`,
    `<rect x="0" y="0" width="${svgW}" height="${svgH}" rx="8" fill="${theme.canvasBg}" />`
  );

  // Subgraph boxes
  for (const sg of subgraphs) {
    const memberNodes = sg.nodeIds.map((id) => nodeMap.get(id)).filter(Boolean);
    if (memberNodes.length === 0) continue;
    const minX = Math.min(...memberNodes.map((n) => n.x)) - 16;
    const minY = Math.min(...memberNodes.map((n) => n.y)) - 30;
    const maxX = Math.max(...memberNodes.map((n) => n.x + n.w)) + 16;
    const maxY = Math.max(...memberNodes.map((n) => n.y + n.h)) + 16;
    parts.push(
      `<g class="mermaid-subgraph">`,
      `<rect x="${minX}" y="${minY}" width="${maxX - minX}" height="${maxY - minY}" rx="10" fill="${theme.subgraphBg}" stroke="${theme.subgraphBorder}" stroke-width="1.4" stroke-dasharray="5,3" />`,
      `<text x="${minX + 12}" y="${minY + 18}" font-family="Calibri, 'Segoe UI', Arial, sans-serif" font-size="11.5" font-weight="700" fill="${theme.subgraphText}">${escapeXml(sg.title)}</text>`,
      `</g>`
    );
  }

  // Edges (drawn under nodes, labels on top)
  const edgeLabelElements = [];
  edges.forEach((e, idx) => {
    const a = nodeMap.get(e.from);
    const b = nodeMap.get(e.to);
    if (!a || !b) return;

    let d = '';
    let lx = 0;
    let ly = 0;
    const isBackEdge = isHorizontal
      ? a.x + a.w * 0.5 > b.x + b.w * 0.5
      : a.y + a.h * 0.5 > b.y + b.h * 0.5;

    if (a.id === b.id) {
      const sx = a.x + a.w;
      const sy = a.cy - 8;
      d = `M ${sx} ${sy} C ${sx + 38} ${sy - 24}, ${sx + 38} ${sy + 32}, ${sx} ${sy + 16}`;
      lx = sx + 32;
      ly = sy + 4;
    } else if (!isHorizontal) {
      if (isBackEdge) {
        // Loop back cleanly around the outer side
        const xOff = (idx % 2 === 0 ? -1 : 1) * (Math.max(a.w, b.w) / 2 + 28 + (idx % 3) * 10);
        const sideX = Math.max(16, Math.min(svgW - 16, Math.max(a.cx, b.cx) + Math.abs(xOff)));
        const sx = a.x + a.w;
        const sy = a.cy;
        const ex = b.x + b.w;
        const ey = b.cy;
        d = `M ${sx} ${sy} C ${sideX} ${sy}, ${sideX} ${ey}, ${ex} ${ey}`;
        lx = sideX - 8;
        ly = (sy + ey) / 2;
      } else {
        const sy = a.y + a.h;
        const ey = b.y;
        const sx = a.cx;
        const ex = b.cx;
        const midY = (sy + ey) / 2;
        d = `M ${sx} ${sy} C ${sx} ${midY}, ${ex} ${midY}, ${ex} ${ey}`;
        lx = (sx + ex) / 2;
        ly = midY;
      }
    } else {
      if (isBackEdge) {
        const sy = a.cy;
        const ey = b.cy;
        const sx = a.cx;
        const ex = b.cx;
        const loopY = Math.min(a.y, b.y) - 28 - (idx % 3) * 10;
        d = `M ${sx} ${a.y} C ${sx} ${loopY}, ${ex} ${loopY}, ${ex} ${b.y}`;
        lx = (sx + ex) / 2;
        ly = loopY + 4;
      } else {
        const sx = a.x + a.w;
        const sy = a.cy;
        const ex = b.x;
        const ey = b.cy;
        const midX = (sx + ex) / 2;
        d = `M ${sx} ${sy} C ${midX} ${sy}, ${midX} ${ey}, ${ex} ${ey}`;
        lx = midX;
        ly = (sy + ey) / 2;
      }
    }

    const strokeW = e.style === 'thick' ? 2.6 : 1.7;
    const dash = e.style === 'dashed' ? 'stroke-dasharray="5,4"' : '';
    const markerAttr = e.arrow ? `marker-end="url(#${markerId})"` : '';
    parts.push(
      `<path d="${d}" fill="none" stroke="${theme.edgeStroke}" stroke-width="${strokeW}" stroke-linecap="round" ${dash} ${markerAttr} />`
    );

    if (e.label) {
      const lw = Math.round(measureTextWidthApprox(e.label, 11) + 14);
      const lh = 20;
      edgeLabelElements.push(
        `<g>`,
        `<rect x="${Math.round(lx - lw / 2)}" y="${Math.round(ly - lh / 2)}" width="${lw}" height="${lh}" rx="5" fill="${theme.edgeLabelBg}" stroke="${theme.subgraphBorder}" stroke-width="1" />`,
        `<text x="${Math.round(lx)}" y="${Math.round(ly + 4)}" text-anchor="middle" font-family="Calibri, 'Segoe UI', Arial, sans-serif" font-size="11" font-weight="600" fill="${theme.edgeLabelText}">${escapeXml(e.label)}</text>`,
        `</g>`
      );
    }
  });

  // Nodes
  for (const n of nodeOrder) {
    const fill = n.customFill || (n.shape === 'diamond' ? theme.accentFill : theme.nodeFill);
    const stroke = n.customStroke || (n.shape === 'diamond' ? theme.accentStroke : theme.nodeStroke);
    let shapeSvg = '';
    const x = n.x;
    const y = n.y;
    const w = n.w;
    const h = n.h;

    if (n.shape === 'rounded') {
      shapeSvg = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${fill}" stroke="${stroke}" stroke-width="1.8" filter="url(#node-shadow)" />`;
    } else if (n.shape === 'stadium') {
      shapeSvg = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.round(h / 2)}" fill="${fill}" stroke="${stroke}" stroke-width="1.8" filter="url(#node-shadow)" />`;
    } else if (n.shape === 'circle') {
      const r = Math.min(w, h) / 2;
      shapeSvg = `<circle cx="${n.cx}" cy="${n.cy}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="1.8" filter="url(#node-shadow)" />`;
    } else if (n.shape === 'diamond') {
      const pts = `${n.cx},${y} ${x + w},${n.cy} ${n.cx},${y + h} ${x},${n.cy}`;
      shapeSvg = `<polygon points="${pts}" fill="${fill}" stroke="${stroke}" stroke-width="1.8" stroke-linejoin="round" filter="url(#node-shadow)" />`;
    } else if (n.shape === 'parallelogram') {
      const skew = 12;
      const pts = `${x + skew},${y} ${x + w},${y} ${x + w - skew},${y + h} ${x},${y + h}`;
      shapeSvg = `<polygon points="${pts}" fill="${fill}" stroke="${stroke}" stroke-width="1.8" stroke-linejoin="round" filter="url(#node-shadow)" />`;
    } else if (n.shape === 'hexagon') {
      const dx = 14;
      const pts = `${x + dx},${y} ${x + w - dx},${y} ${x + w},${n.cy} ${x + w - dx},${y + h} ${x + dx},${y + h} ${x},${n.cy}`;
      shapeSvg = `<polygon points="${pts}" fill="${fill}" stroke="${stroke}" stroke-width="1.8" stroke-linejoin="round" filter="url(#node-shadow)" />`;
    } else if (n.shape === 'cylinder') {
      const ry = 8;
      shapeSvg = [
        `<path d="M ${x} ${y + ry} L ${x} ${y + h - ry} A ${w / 2} ${ry} 0 0 0 ${x + w} ${y + h - ry} L ${x + w} ${y + ry} Z" fill="${fill}" stroke="${stroke}" stroke-width="1.8" />`,
        `<ellipse cx="${n.cx}" cy="${y + ry}" rx="${w / 2}" ry="${ry}" fill="${theme.accentFill}" stroke="${stroke}" stroke-width="1.8" />`,
      ].join('');
    } else {
      shapeSvg = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${fill}" stroke="${stroke}" stroke-width="1.8" filter="url(#node-shadow)" />`;
    }

    const lineHeight = 16;
    const totalTextH = n.lines.length * lineHeight;
    const startY = n.cy - totalTextH / 2 + 12.5;
    const tspans = n.lines
      .map((ln, li) => `<tspan x="${Math.round(n.cx)}" y="${Math.round(startY + li * lineHeight)}">${escapeXml(ln)}</tspan>`)
      .join('');

    parts.push(
      `<g class="mermaid-node">`,
      shapeSvg,
      `<text text-anchor="middle" font-family="Calibri, 'Segoe UI', Arial, sans-serif" font-size="12.5" font-weight="600" fill="${theme.nodeText}">${tspans}</text>`,
      `</g>`
    );
  }

  parts.push(...edgeLabelElements, `</svg>`);

  return {
    ok: true,
    svg: parts.join('\n'),
    width: svgW,
    height: svgH,
    diagramType: 'flowchart',
    nodeCount: nodeOrder.length,
    edgeCount: edges.length,
    errors: [],
    warnings,
  };
}

function renderSequenceSvg(lines, theme) {
  const participants = [];
  const pMap = new Map();
  const events = [];
  const warnings = [];

  const ensureParticipant = (idRaw, aliasRaw) => {
    const id = String(idRaw || '').trim();
    if (!id) return null;
    if (!pMap.has(id)) {
      const p = { id, label: stripQuotes(aliasRaw || id) };
      pMap.set(id, p);
      participants.push(p);
      return p;
    }
    const existing = pMap.get(id);
    if (aliasRaw) existing.label = stripQuotes(aliasRaw);
    return existing;
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith('%%') || /^sequenceDiagram\b/i.test(line)) continue;

    const pDecl = line.match(/^(?:participant|actor)\s+([A-Za-z0-9_.-]+)(?:\s+as\s+(.+))?$/i);
    if (pDecl) {
      ensureParticipant(pDecl[1], pDecl[2]);
      continue;
    }

    const noteM = line.match(/^Note\s+(right of|left of|over)\s+([^:]+):\s*(.+)$/i);
    if (noteM) {
      const targets = noteM[2].split(',').map((t) => ensureParticipant(t.trim())).filter(Boolean);
      if (targets.length > 0) {
        events.push({ kind: 'note', pos: noteM[1].toLowerCase(), targets: targets.map((t) => t.id), text: stripQuotes(noteM[3]) });
      }
      continue;
    }

    const msgM = line.match(/^([A-Za-z0-9_.]+(?:-[A-Za-z0-9_.]+)*)\s*(-->>|->>|-->|->)\s*([A-Za-z0-9_.]+(?:-[A-Za-z0-9_.]+)*)\s*:\s*(.*)$/);
    if (msgM) {
      const from = ensureParticipant(msgM[1]);
      const arrow = msgM[2];
      const to = ensureParticipant(msgM[3]);
      if (from && to) {
        events.push({
          kind: 'message',
          from: from.id,
          to: to.id,
          dashed: arrow.startsWith('--'),
          text: stripQuotes(msgM[4]),
        });
      }
      continue;
    }

    if (!/^(autonumber|activate|deactivate|loop|alt|else|opt|end)\b/i.test(line)) {
      warnings.push(`Skipped sequence line: ${line}`);
    }
  }

  if (participants.length === 0) {
    return {
      ok: false,
      svg: '',
      width: 480,
      height: 220,
      diagramType: 'sequence',
      nodeCount: 0,
      edgeCount: 0,
      errors: ['No participants or messages found. Example: Alice->>Bob: Hello'],
      warnings,
    };
  }

  const colGap = 158;
  const padX = 44;
  const headerH = 38;
  const topY = 24;
  const rowH = 44;
  const msgStartY = topY + headerH + 30;
  const bottomBoxY = msgStartY + Math.max(1, events.length) * rowH + 14;
  const svgW = Math.max(380, padX * 2 + (participants.length - 1) * colGap + 128);
  const svgH = bottomBoxY + headerH + 24;

  const pX = new Map();
  participants.forEach((p, i) => {
    const cx = padX + 64 + i * colGap;
    p.cx = cx;
    p.w = Math.max(108, Math.round(measureTextWidthApprox(p.label, 12.5) + 28));
    pX.set(p.id, cx);
  });

  const parts = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}">`,
    `<defs>`,
    `<marker id="seq-arrow" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">`,
    `<path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="${theme.edgeStroke}" />`,
    `</marker>`,
    `</defs>`,
    `<rect x="0" y="0" width="${svgW}" height="${svgH}" rx="8" fill="${theme.canvasBg}" />`,
  ];

  // Lifelines
  for (const p of participants) {
    parts.push(
      `<line x1="${p.cx}" y1="${topY + headerH}" x2="${p.cx}" y2="${bottomBoxY}" stroke="${theme.subgraphBorder}" stroke-width="1.6" stroke-dasharray="5,4" />`
    );
  }

  // Participant top & bottom boxes
  for (const yBox of [topY, bottomBoxY]) {
    for (const p of participants) {
      parts.push(
        `<rect x="${p.cx - p.w / 2}" y="${yBox}" width="${p.w}" height="${headerH}" rx="6" fill="${theme.nodeFill}" stroke="${theme.nodeStroke}" stroke-width="1.7" />`,
        `<text x="${p.cx}" y="${yBox + headerH / 2 + 4.5}" text-anchor="middle" font-family="Calibri, 'Segoe UI', Arial, sans-serif" font-size="12.5" font-weight="700" fill="${theme.nodeText}">${escapeXml(p.label)}</text>`
      );
    }
  }

  // Messages & Notes
  events.forEach((ev, idx) => {
    const y = msgStartY + idx * rowH;
    if (ev.kind === 'message') {
      const x1 = pX.get(ev.from) || 80;
      const x2 = pX.get(ev.to) || 200;
      const dash = ev.dashed ? 'stroke-dasharray="5,4"' : '';
      if (x1 === x2) {
        parts.push(
          `<path d="M ${x1} ${y} H ${x1 + 38} V ${y + 18} H ${x1 + 2}" fill="none" stroke="${theme.edgeStroke}" stroke-width="1.7" ${dash} marker-end="url(#seq-arrow)" />`,
          `<text x="${x1 + 44}" y="${y + 13}" font-family="Calibri, 'Segoe UI', Arial, sans-serif" font-size="11.5" font-weight="600" fill="${theme.edgeLabelText}">${escapeXml(ev.text)}</text>`
        );
      } else {
        const midX = (x1 + x2) / 2;
        parts.push(
          `<line x1="${x1}" y1="${y + 6}" x2="${x2}" y2="${y + 6}" stroke="${theme.edgeStroke}" stroke-width="1.7" ${dash} marker-end="url(#seq-arrow)" />`,
          `<rect x="${midX - measureTextWidthApprox(ev.text, 11.5) / 2 - 5}" y="${y - 14}" width="${measureTextWidthApprox(ev.text, 11.5) + 10}" height="17" rx="3" fill="${theme.canvasBg}" />`,
          `<text x="${midX}" y="${y - 1}" text-anchor="middle" font-family="Calibri, 'Segoe UI', Arial, sans-serif" font-size="11.5" font-weight="600" fill="${theme.edgeLabelText}">${escapeXml(ev.text)}</text>`
        );
      }
    } else if (ev.kind === 'note') {
      const xs = ev.targets.map((id) => pX.get(id) || 120);
      const minX = Math.min(...xs);
      const maxX = Math.max(...xs);
      const nw = Math.max(116, Math.round(measureTextWidthApprox(ev.text, 11.5) + 22));
      const nx =
        ev.pos === 'right of'
          ? maxX + 12
          : ev.pos === 'left of'
          ? minX - nw - 12
          : (minX + maxX) / 2 - nw / 2;
      parts.push(
        `<rect x="${nx}" y="${y - 10}" width="${nw}" height="26" rx="4" fill="${theme.accentFill}" stroke="${theme.accentStroke}" stroke-width="1.3" />`,
        `<text x="${nx + nw / 2}" y="${y + 7}" text-anchor="middle" font-family="Calibri, 'Segoe UI', Arial, sans-serif" font-size="11.5" fill="${theme.nodeText}">${escapeXml(ev.text)}</text>`
      );
    }
  });

  parts.push(`</svg>`);
  return {
    ok: true,
    svg: parts.join('\n'),
    width: svgW,
    height: svgH,
    diagramType: 'sequence',
    nodeCount: participants.length,
    edgeCount: events.length,
    errors: [],
    warnings,
  };
}

function renderStateSvg(lines, theme) {
  // Convert stateDiagram syntax to flowchart lines cleanly
  const fcLines = [];
  let startCount = 0;
  let endCount = 0;
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith('%%') || /^stateDiagram/i.test(line)) continue;
    const aliasM = line.match(/^state\s+"([^"]+)"\s+as\s+([A-Za-z0-9_.-]+)$/i);
    if (aliasM) {
      fcLines.push(`${aliasM[2]}(${aliasM[1]})`);
      continue;
    }
    const transM = line.match(/^(\[\*\]|[A-Za-z0-9_.-]+)\s*-->\s*(\[\*\]|[A-Za-z0-9_.-]+)(?:\s*:\s*(.+))?$/);
    if (transM) {
      let src = transM[1];
      let dst = transM[2];
      if (src === '[*]') src = `__start${++startCount}((Start))`;
      else src = `${src}(${src})`;
      if (dst === '[*]') dst = `__end${++endCount}((End))`;
      else dst = `${dst}(${dst})`;
      const lbl = transM[3] ? `|${transM[3].trim()}|` : '';
      fcLines.push(`${src} -->${lbl} ${dst}`);
    }
  }
  const res = renderFlowchartSvg(fcLines, 'flowchart LR', theme, 'LR');
  return { ...res, diagramType: 'state' };
}

function renderPieSvg(lines, theme) {
  let title = '';
  const slices = [];
  const warnings = [];

  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith('%%') || /^pie\b/i.test(line)) continue;
    const titleM = line.match(/^title\s+(.+)$/i);
    if (titleM) {
      title = stripQuotes(titleM[1]);
      continue;
    }
    const sliceM = line.match(/^"([^"]+)"\s*:\s*([0-9]+(?:\.[0-9]+)?)$/) || line.match(/^([^:]+)\s*:\s*([0-9]+(?:\.[0-9]+)?)$/);
    if (sliceM) {
      const value = parseFloat(sliceM[2]);
      if (value > 0) slices.push({ label: stripQuotes(sliceM[1]), value });
    } else {
      warnings.push(`Skipped pie line: ${line}`);
    }
  }

  if (slices.length === 0) {
    return {
      ok: false,
      svg: '',
      width: 460,
      height: 240,
      diagramType: 'pie',
      nodeCount: 0,
      edgeCount: 0,
      errors: ['No pie slices found. Example: "Docs" : 60'],
      warnings,
    };
  }

  const total = slices.reduce((sum, s) => sum + s.value, 0);
  const svgW = 540;
  const svgH = Math.max(260, 78 + slices.length * 26);
  const cx = 148;
  const cy = (title ? 44 : 20) + (svgH - (title ? 52 : 24)) / 2;
  const r = 92;

  const parts = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}">`,
    `<rect x="0" y="0" width="${svgW}" height="${svgH}" rx="8" fill="${theme.canvasBg}" />`,
  ];

  if (title) {
    parts.push(
      `<text x="${svgW / 2}" y="28" text-anchor="middle" font-family="Calibri, 'Segoe UI', Arial, sans-serif" font-size="14.5" font-weight="700" fill="${theme.nodeText}">${escapeXml(title)}</text>`
    );
  }

  let angle = -Math.PI / 2;
  slices.forEach((sl, idx) => {
    const frac = sl.value / total;
    const sweep = frac * Math.PI * 2;
    const endAngle = angle + sweep;
    const color = theme.pieColors[idx % theme.pieColors.length];

    const x1 = cx + r * Math.cos(angle);
    const y1 = cy + r * Math.sin(angle);
    const x2 = cx + r * Math.cos(endAngle);
    const y2 = cy + r * Math.sin(endAngle);
    const largeArc = sweep > Math.PI ? 1 : 0;

    if (slices.length === 1) {
      parts.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}" stroke="#FFFFFF" stroke-width="2" />`);
    } else {
      parts.push(
        `<path d="M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z" fill="${color}" stroke="#FFFFFF" stroke-width="2" />`
      );
    }

    const mid = angle + sweep / 2;
    if (frac >= 0.06) {
      const tx = cx + r * 0.62 * Math.cos(mid);
      const ty = cy + r * 0.62 * Math.sin(mid) + 4;
      parts.push(
        `<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="middle" font-family="Calibri, 'Segoe UI', Arial, sans-serif" font-size="11" font-weight="700" fill="#FFFFFF">${Math.round(frac * 100)}%</text>`
      );
    }

    // Legend row
    const ly = (title ? 66 : 44) + idx * 26;
    parts.push(
      `<rect x="276" y="${ly - 11}" width="13" height="13" rx="3" fill="${color}" />`,
      `<text x="296" y="${ly}" font-family="Calibri, 'Segoe UI', Arial, sans-serif" font-size="12" font-weight="600" fill="${theme.nodeText}">${escapeXml(sl.label)} (${Math.round(frac * 100)}%)</text>`
    );

    angle = endAngle;
  });

  parts.push(`</svg>`);
  return {
    ok: true,
    svg: parts.join('\n'),
    width: svgW,
    height: svgH,
    diagramType: 'pie',
    nodeCount: slices.length,
    edgeCount: 0,
    errors: [],
    warnings,
  };
}

export function renderMermaidToSvg(source, options = {}) {
  const code = String(source || '').trim();
  const theme = THEMES[options.theme] || THEMES.ocean;
  if (!code) {
    return {
      ok: false,
      svg: '',
      width: 480,
      height: 220,
      diagramType: 'unknown',
      nodeCount: 0,
      edgeCount: 0,
      errors: ['Enter Mermaid diagram syntax to preview and insert.'],
      warnings: [],
    };
  }

  const lines = code.split(/\r?\n/);
  const firstMeaningful = lines.find((l) => l.trim() && !l.trim().startsWith('%%'))?.trim() || '';

  if (/^sequenceDiagram\b/i.test(firstMeaningful)) {
    return renderSequenceSvg(lines, theme);
  }
  if (/^stateDiagram/i.test(firstMeaningful)) {
    return renderStateSvg(lines, theme);
  }
  if (/^pie\b/i.test(firstMeaningful)) {
    return renderPieSvg(lines, theme);
  }
  // Default / explicit flowchart or graph
  const hasExplicitHeader = /^(flowchart|graph)\b/i.test(firstMeaningful);
  const bodyLines = hasExplicitHeader ? lines.slice(lines.indexOf(lines.find((l) => l.trim() === firstMeaningful)) + 1) : lines;
  return renderFlowchartSvg(bodyLines, hasExplicitHeader ? firstMeaningful : `flowchart ${options.direction || 'TD'}`, theme, options.direction || 'TD');
}

export function getTemplates() {
  return TEMPLATES.map((t) => ({ ...t }));
}

export function getThemes() {
  return Object.entries(THEMES).map(([id, t]) => ({ id, name: t.name }));
}

export function activate() {
  return {
    pluginId: 'mermaid-diagrams',
    renderMermaidToSvg,
    getTemplates,
    getThemes,
    dispose() {},
  };
}

export default {
  activate,
  renderMermaidToSvg,
  getTemplates,
  getThemes,
};
