/**
 * shapeLibrary.ts
 * Complete library of Microsoft Word shapes categorized exactly as in Word 365:
 * 1. Basic shapes
 * 2. Figured arrows
 * 3. Math
 * 4. Charts / Flowcharts
 * 5. Stars & ribbons
 * 6. Callouts
 * 7. Buttons (Action Buttons)
 * 8. Rectangles
 * 9. Lines & Connectors
 *
 * Full OpenXML DrawingML preset geometry (`a:prstGeom prst="..."`) compliance
 * adhering to ECMA-376 / ISO/IEC 29500 / MS-ODRAWXML specifications.
 */

export type ShapeCategory =
  | 'basic'
  | 'arrows'
  | 'math'
  | 'flowchart'
  | 'stars_ribbons'
  | 'callouts'
  | 'buttons'
  | 'rectangles'
  | 'lines';

export interface ShapeDefinition {
  id: string;
  name: string;
  category: ShapeCategory;
  prst: string; // OpenXML DrawingML preset name, e.g. "rect", "star5", "flowChartDecision"
  defaultWidth: number;
  defaultHeight: number;
  viewBox: string;
  isLineOnly?: boolean;
  supportsText?: boolean;
  defaultText?: string;
  generateSvgPath: (w?: number, h?: number) => string;
  renderInnerContent?: (w: number, h: number, fill: string, stroke: string, strokeWidth: number) => string;
}

// Utility: Generate regular polygon points centered in viewBox
function regularPolygonPath(n: number, w: number = 100, h: number = 100, rotOffset: number = -Math.PI / 2): string {
  const cx = w / 2;
  const cy = h / 2;
  const rx = (w - 6) / 2;
  const ry = (h - 6) / 2;
  const pts: string[] = [];
  for (let i = 0; i < n; i++) {
    const angle = rotOffset + (i * 2 * Math.PI) / n;
    const x = cx + rx * Math.cos(angle);
    const y = cy + ry * Math.sin(angle);
    pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`);
  }
  return pts.join(' ') + ' Z';
}

// Utility: Generate regular star points
function starPath(points: number, innerRatio: number, w: number = 100, h: number = 100): string {
  const cx = w / 2;
  const cy = h / 2;
  const outerRx = (w - 6) / 2;
  const outerRy = (h - 6) / 2;
  const innerRx = outerRx * innerRatio;
  const innerRy = outerRy * innerRatio;
  const totalVertices = points * 2;
  const pts: string[] = [];
  for (let i = 0; i < totalVertices; i++) {
    const angle = -Math.PI / 2 + (i * Math.PI) / points;
    const isOuter = i % 2 === 0;
    const rx = isOuter ? outerRx : innerRx;
    const ry = isOuter ? outerRy : innerRy;
    const x = cx + rx * Math.cos(angle);
    const y = cy + ry * Math.sin(angle);
    pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`);
  }
  return pts.join(' ') + ' Z';
}

export const SHAPE_DEFINITIONS: ShapeDefinition[] = [
  // ==========================================
  // 1. BASIC SHAPES (Image 3 Parity)
  // ==========================================
  {
    id: 'text_box',
    name: 'Text Box',
    category: 'basic',
    prst: 'rect',
    defaultWidth: 160,
    defaultHeight: 90,
    viewBox: '0 0 100 100',
    supportsText: true,
    defaultText: 'Type your text here',
    generateSvgPath: () => 'M 4 4 H 96 V 96 H 4 Z',
  },
  {
    id: 'rect',
    name: 'Rectangle',
    category: 'basic',
    prst: 'rect',
    defaultWidth: 140,
    defaultHeight: 100,
    viewBox: '0 0 100 100',
    supportsText: true,
    generateSvgPath: () => 'M 4 4 H 96 V 96 H 4 Z',
  },
  {
    id: 'ellipse',
    name: 'Oval',
    category: 'basic',
    prst: 'ellipse',
    defaultWidth: 120,
    defaultHeight: 120,
    viewBox: '0 0 100 100',
    supportsText: true,
    generateSvgPath: () => 'M 50 4 A 46 46 0 1 0 50 96 A 46 46 0 1 0 50 4 Z',
  },
  {
    id: 'triangle',
    name: 'Isosceles Triangle',
    category: 'basic',
    prst: 'triangle',
    defaultWidth: 120,
    defaultHeight: 110,
    viewBox: '0 0 100 100',
    supportsText: true,
    generateSvgPath: () => 'M 50 4 L 96 96 L 4 96 Z',
  },
  {
    id: 'right_triangle',
    name: 'Right Triangle',
    category: 'basic',
    prst: 'rtTriangle',
    defaultWidth: 120,
    defaultHeight: 110,
    viewBox: '0 0 100 100',
    supportsText: true,
    generateSvgPath: () => 'M 4 4 L 96 96 L 4 96 Z',
  },
  {
    id: 'parallelogram',
    name: 'Parallelogram',
    category: 'basic',
    prst: 'parallelogram',
    defaultWidth: 140,
    defaultHeight: 100,
    viewBox: '0 0 100 100',
    supportsText: true,
    generateSvgPath: () => 'M 22 4 H 96 L 78 96 H 4 Z',
  },
  {
    id: 'trapezoid',
    name: 'Trapezoid',
    category: 'basic',
    prst: 'trapezoid',
    defaultWidth: 140,
    defaultHeight: 100,
    viewBox: '0 0 100 100',
    supportsText: true,
    generateSvgPath: () => 'M 24 4 H 76 L 96 96 H 4 Z',
  },
  {
    id: 'diamond',
    name: 'Diamond',
    category: 'basic',
    prst: 'diamond',
    defaultWidth: 120,
    defaultHeight: 120,
    viewBox: '0 0 100 100',
    supportsText: true,
    generateSvgPath: () => 'M 50 4 L 96 50 L 50 96 L 4 50 Z',
  },
  {
    id: 'pentagon',
    name: 'Regular Pentagon',
    category: 'basic',
    prst: 'pentagon',
    defaultWidth: 120,
    defaultHeight: 120,
    viewBox: '0 0 100 100',
    supportsText: true,
    generateSvgPath: () => regularPolygonPath(5),
  },
  {
    id: 'hexagon',
    name: 'Hexagon',
    category: 'basic',
    prst: 'hexagon',
    defaultWidth: 120,
    defaultHeight: 110,
    viewBox: '0 0 100 100',
    supportsText: true,
    generateSvgPath: () => regularPolygonPath(6, 100, 100, 0),
  },
  {
    id: 'heptagon',
    name: 'Heptagon',
    category: 'basic',
    prst: 'heptagon',
    defaultWidth: 120,
    defaultHeight: 120,
    viewBox: '0 0 100 100',
    supportsText: true,
    generateSvgPath: () => regularPolygonPath(7),
  },
  {
    id: 'octagon',
    name: 'Octagon',
    category: 'basic',
    prst: 'octagon',
    defaultWidth: 120,
    defaultHeight: 120,
    viewBox: '0 0 100 100',
    supportsText: true,
    generateSvgPath: () => regularPolygonPath(8, 100, 100, Math.PI / 8),
  },
  {
    id: 'decagon',
    name: 'Decagon',
    category: 'basic',
    prst: 'decagon',
    defaultWidth: 120,
    defaultHeight: 120,
    viewBox: '0 0 100 100',
    supportsText: true,
    generateSvgPath: () => regularPolygonPath(10),
  },
  {
    id: 'dodecagon',
    name: 'Dodecagon',
    category: 'basic',
    prst: 'dodecagon',
    defaultWidth: 120,
    defaultHeight: 120,
    viewBox: '0 0 100 100',
    supportsText: true,
    generateSvgPath: () => regularPolygonPath(12),
  },
  {
    id: 'pie',
    name: 'Pie',
    category: 'basic',
    prst: 'pie',
    defaultWidth: 120,
    defaultHeight: 120,
    viewBox: '0 0 100 100',
    supportsText: true,
    generateSvgPath: () => 'M 50 50 L 96 50 A 46 46 0 1 0 50 4 Z',
  },
  {
    id: 'chord',
    name: 'Chord',
    category: 'basic',
    prst: 'chord',
    defaultWidth: 120,
    defaultHeight: 120,
    viewBox: '0 0 100 100',
    supportsText: true,
    generateSvgPath: () => 'M 20 20 A 46 46 0 1 0 80 80 Z',
  },
  {
    id: 'teardrop',
    name: 'Teardrop',
    category: 'basic',
    prst: 'teardrop',
    defaultWidth: 110,
    defaultHeight: 130,
    viewBox: '0 0 100 100',
    supportsText: true,
    generateSvgPath: () => 'M 50 4 C 65 24 96 55 96 72 A 46 46 0 0 1 4 72 C 4 55 35 24 50 4 Z',
  },
  {
    id: 'frame',
    name: 'Frame',
    category: 'basic',
    prst: 'frame',
    defaultWidth: 130,
    defaultHeight: 100,
    viewBox: '0 0 100 100',
    generateSvgPath: () => 'M 4 4 H 96 V 96 H 4 Z M 18 18 V 82 H 82 V 18 Z',
  },
  {
    id: 'l_shape',
    name: 'L-Shape',
    category: 'basic',
    prst: 'corner',
    defaultWidth: 110,
    defaultHeight: 110,
    viewBox: '0 0 100 100',
    generateSvgPath: () => 'M 4 4 H 40 V 60 H 96 V 96 H 4 Z',
  },
  {
    id: 'diagonal_stripe',
    name: 'Diagonal Stripe',
    category: 'basic',
    prst: 'diagStripe',
    defaultWidth: 120,
    defaultHeight: 120,
    viewBox: '0 0 100 100',
    generateSvgPath: () => 'M 40 4 L 96 60 V 96 L 4 4 Z',
  },
  {
    id: 'cross',
    name: 'Cross',
    category: 'basic',
    prst: 'plus',
    defaultWidth: 110,
    defaultHeight: 110,
    viewBox: '0 0 100 100',
    supportsText: true,
    generateSvgPath: () => 'M 35 4 H 65 V 35 H 96 V 65 H 65 V 96 H 35 V 65 H 4 V 35 H 35 Z',
  },
  {
    id: 'plaque',
    name: 'Plaque',
    category: 'basic',
    prst: 'plaque',
    defaultWidth: 140,
    defaultHeight: 90,
    viewBox: '0 0 100 100',
    supportsText: true,
    generateSvgPath: () => 'M 20 4 H 80 A 16 16 0 0 0 96 20 V 80 A 16 16 0 0 0 80 96 H 20 A 16 16 0 0 0 4 80 V 20 A 16 16 0 0 0 20 4 Z',
  },
  {
    id: 'cylinder',
    name: 'Can / Cylinder',
    category: 'basic',
    prst: 'can',
    defaultWidth: 100,
    defaultHeight: 130,
    viewBox: '0 0 100 100',
    supportsText: true,
    generateSvgPath: () => 'M 4 20 A 46 16 0 0 1 96 20 V 80 A 46 16 0 0 1 4 80 Z',
    renderInnerContent: (_w, _h, fill, stroke, strokeWidth) => `
      <ellipse cx="50" cy="20" rx="46" ry="16" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}" />
    `,
  },
  {
    id: 'cube',
    name: 'Cube',
    category: 'basic',
    prst: 'cube',
    defaultWidth: 120,
    defaultHeight: 120,
    viewBox: '0 0 100 100',
    generateSvgPath: () => 'M 4 28 L 28 4 H 96 L 72 28 H 4 Z M 4 28 H 72 V 96 H 4 Z M 72 28 L 96 4 V 72 L 72 96 Z',
  },
  {
    id: 'bevel',
    name: 'Bevel',
    category: 'basic',
    prst: 'bevel',
    defaultWidth: 130,
    defaultHeight: 100,
    viewBox: '0 0 100 100',
    generateSvgPath: () => 'M 4 4 H 96 V 96 H 4 Z M 16 16 V 84 H 84 V 16 Z',
  },
  {
    id: 'donut',
    name: 'Donut',
    category: 'basic',
    prst: 'donut',
    defaultWidth: 120,
    defaultHeight: 120,
    viewBox: '0 0 100 100',
    generateSvgPath: () => 'M 50 4 A 46 46 0 1 0 50 96 A 46 46 0 1 0 50 4 Z M 50 25 A 25 25 0 1 1 50 75 A 25 25 0 1 1 50 25 Z',
  },
  {
    id: 'no_symbol',
    name: "'No' Symbol",
    category: 'basic',
    prst: 'noSmoking',
    defaultWidth: 120,
    defaultHeight: 120,
    viewBox: '0 0 100 100',
    generateSvgPath: () => 'M 50 4 A 46 46 0 1 0 50 96 A 46 46 0 1 0 50 4 Z M 50 18 A 32 32 0 0 1 73 27 L 27 73 A 32 32 0 0 1 50 18 Z M 27 73 L 73 27 A 32 32 0 0 1 27 73 Z',
  },
  {
    id: 'block_arc',
    name: 'Block Arc',
    category: 'basic',
    prst: 'blockArc',
    defaultWidth: 120,
    defaultHeight: 120,
    viewBox: '0 0 100 100',
    generateSvgPath: () => 'M 50 4 A 46 46 0 0 1 96 50 H 76 A 26 26 0 0 0 50 24 Z',
  },
  {
    id: 'folded_corner',
    name: 'Folded Corner',
    category: 'basic',
    prst: 'foldedCorner',
    defaultWidth: 110,
    defaultHeight: 130,
    viewBox: '0 0 100 100',
    supportsText: true,
    generateSvgPath: () => 'M 4 4 H 74 L 96 26 V 96 H 4 Z',
    renderInnerContent: (_w, _h, fill, stroke, strokeWidth) => `
      <path d="M 74 4 V 26 H 96 Z" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}" />
    `,
  },
  {
    id: 'smiley_face',
    name: 'Smiley Face',
    category: 'basic',
    prst: 'smileyFace',
    defaultWidth: 120,
    defaultHeight: 120,
    viewBox: '0 0 100 100',
    generateSvgPath: () => 'M 50 4 A 46 46 0 1 0 50 96 A 46 46 0 1 0 50 4 Z',
    renderInnerContent: (_w, _h, _fill, stroke, strokeWidth) => `
      <circle cx="35" cy="38" r="4.5" fill="${stroke}" />
      <circle cx="65" cy="38" r="4.5" fill="${stroke}" />
      <path d="M 28 62 Q 50 82 72 62" fill="none" stroke="${stroke}" stroke-width="${strokeWidth * 1.5}" stroke-linecap="round" />
    `,
  },
  {
    id: 'heart',
    name: 'Heart',
    category: 'basic',
    prst: 'heart',
    defaultWidth: 120,
    defaultHeight: 110,
    viewBox: '0 0 100 100',
    supportsText: true,
    generateSvgPath: () => 'M 50 88 C 20 68 4 45 4 28 A 24 24 0 0 1 50 20 A 24 24 0 0 1 96 28 C 96 45 80 68 50 88 Z',
  },
  {
    id: 'lightning_bolt',
    name: 'Lightning Bolt',
    category: 'basic',
    prst: 'lightningBolt',
    defaultWidth: 80,
    defaultHeight: 130,
    viewBox: '0 0 100 100',
    generateSvgPath: () => 'M 58 2 L 18 52 H 48 L 40 98 L 84 46 H 52 Z',
  },
  {
    id: 'sun',
    name: 'Sun',
    category: 'basic',
    prst: 'sun',
    defaultWidth: 120,
    defaultHeight: 120,
    viewBox: '0 0 100 100',
    generateSvgPath: () => starPath(12, 0.72, 100, 100),
  },
  {
    id: 'moon',
    name: 'Moon',
    category: 'basic',
    prst: 'moon',
    defaultWidth: 100,
    defaultHeight: 120,
    viewBox: '0 0 100 100',
    generateSvgPath: () => 'M 65 4 A 46 46 0 1 0 92 78 A 38 38 0 0 1 65 4 Z',
  },
  {
    id: 'cloud',
    name: 'Cloud',
    category: 'basic',
    prst: 'cloud',
    defaultWidth: 140,
    defaultHeight: 90,
    viewBox: '0 0 100 100',
    supportsText: true,
    generateSvgPath: () => 'M 28 76 H 78 A 18 18 0 0 0 88 44 A 22 22 0 0 0 62 24 A 26 26 0 0 0 24 38 A 18 18 0 0 0 28 76 Z',
  },
  {
    id: 'curved_arc',
    name: 'Arc',
    category: 'basic',
    prst: 'arc',
    defaultWidth: 100,
    defaultHeight: 100,
    viewBox: '0 0 100 100',
    isLineOnly: true,
    generateSvgPath: () => 'M 4 96 A 92 92 0 0 1 96 4',
  },
  {
    id: 'double_bracket',
    name: 'Double Bracket',
    category: 'basic',
    prst: 'bracketPair',
    defaultWidth: 120,
    defaultHeight: 110,
    viewBox: '0 0 100 100',
    isLineOnly: true,
    generateSvgPath: () => 'M 25 4 H 8 V 96 H 25 M 75 4 H 92 V 96 H 75',
  },
  {
    id: 'double_brace',
    name: 'Double Brace',
    category: 'basic',
    prst: 'bracePair',
    defaultWidth: 120,
    defaultHeight: 110,
    viewBox: '0 0 100 100',
    isLineOnly: true,
    generateSvgPath: () => 'M 25 4 Q 8 4 8 25 V 40 Q 8 50 2 50 Q 8 50 8 60 V 75 Q 8 96 25 96 M 75 4 Q 92 4 92 25 V 40 Q 92 50 98 50 Q 92 50 92 60 V 75 Q 92 96 75 96',
  },
  {
    id: 'left_bracket',
    name: 'Left Bracket',
    category: 'basic',
    prst: 'leftBracket',
    defaultWidth: 60,
    defaultHeight: 110,
    viewBox: '0 0 50 100',
    isLineOnly: true,
    generateSvgPath: () => 'M 42 4 H 8 V 96 H 42',
  },
  {
    id: 'right_bracket',
    name: 'Right Bracket',
    category: 'basic',
    prst: 'rightBracket',
    defaultWidth: 60,
    defaultHeight: 110,
    viewBox: '0 0 50 100',
    isLineOnly: true,
    generateSvgPath: () => 'M 8 4 H 42 V 96 H 8',
  },
  {
    id: 'left_brace',
    name: 'Left Brace',
    category: 'basic',
    prst: 'leftBrace',
    defaultWidth: 60,
    defaultHeight: 110,
    viewBox: '0 0 50 100',
    isLineOnly: true,
    generateSvgPath: () => 'M 42 4 Q 12 4 12 25 V 40 Q 12 50 2 50 Q 12 50 12 60 V 75 Q 12 96 42 96',
  },
  {
    id: 'right_brace',
    name: 'Right Brace',
    category: 'basic',
    prst: 'rightBrace',
    defaultWidth: 60,
    defaultHeight: 110,
    viewBox: '0 0 50 100',
    isLineOnly: true,
    generateSvgPath: () => 'M 8 4 Q 38 4 38 25 V 40 Q 38 50 48 50 Q 38 50 38 60 V 75 Q 38 96 8 96',
  },

  // ==========================================
  // 2. FIGURED ARROWS (Image 3 Parity - 27 Arrows)
  // ==========================================
  {
    id: 'arrow_right',
    name: 'Right Arrow',
    category: 'arrows',
    prst: 'rightArrow',
    defaultWidth: 140,
    defaultHeight: 70,
    viewBox: '0 0 100 60',
    supportsText: true,
    generateSvgPath: () => 'M 4 20 H 60 V 4 L 96 30 L 60 56 V 40 H 4 Z',
  },
  {
    id: 'arrow_left',
    name: 'Left Arrow',
    category: 'arrows',
    prst: 'leftArrow',
    defaultWidth: 140,
    defaultHeight: 70,
    viewBox: '0 0 100 60',
    supportsText: true,
    generateSvgPath: () => 'M 96 20 H 40 V 4 L 4 30 L 40 56 V 40 H 96 Z',
  },
  {
    id: 'arrow_up',
    name: 'Up Arrow',
    category: 'arrows',
    prst: 'upArrow',
    defaultWidth: 70,
    defaultHeight: 140,
    viewBox: '0 0 60 100',
    supportsText: true,
    generateSvgPath: () => 'M 20 96 V 40 H 4 L 30 4 L 56 40 H 40 V 96 Z',
  },
  {
    id: 'arrow_down',
    name: 'Down Arrow',
    category: 'arrows',
    prst: 'downArrow',
    defaultWidth: 70,
    defaultHeight: 140,
    viewBox: '0 0 60 100',
    supportsText: true,
    generateSvgPath: () => 'M 20 4 V 60 H 4 L 30 96 L 56 60 H 40 V 4 Z',
  },
  {
    id: 'arrow_left_right',
    name: 'Left-Right Arrow',
    category: 'arrows',
    prst: 'leftRightArrow',
    defaultWidth: 150,
    defaultHeight: 70,
    viewBox: '0 0 100 60',
    supportsText: true,
    generateSvgPath: () => 'M 4 30 L 30 4 V 18 H 70 V 4 L 96 30 L 70 56 V 42 H 30 V 56 Z',
  },
  {
    id: 'arrow_up_down',
    name: 'Up-Down Arrow',
    category: 'arrows',
    prst: 'upDownArrow',
    defaultWidth: 70,
    defaultHeight: 150,
    viewBox: '0 0 60 100',
    supportsText: true,
    generateSvgPath: () => 'M 30 4 L 4 30 H 18 V 70 H 4 L 30 96 L 56 70 H 42 V 30 H 56 Z',
  },
  {
    id: 'arrow_quad',
    name: 'Quad Arrow',
    category: 'arrows',
    prst: 'quadArrow',
    defaultWidth: 130,
    defaultHeight: 130,
    viewBox: '0 0 100 100',
    supportsText: true,
    generateSvgPath: () => 'M 50 4 L 66 22 H 56 V 38 H 78 V 28 L 96 50 L 78 72 V 62 H 56 V 78 H 66 L 50 96 L 34 78 H 44 V 62 H 22 V 72 L 4 50 L 22 28 V 38 H 44 V 22 H 34 Z',
  },
  {
    id: 'arrow_left_right_up',
    name: 'Left-Right-Up Arrow',
    category: 'arrows',
    prst: 'leftRightUpArrow',
    defaultWidth: 140,
    defaultHeight: 110,
    viewBox: '0 0 100 80',
    generateSvgPath: () => 'M 50 4 L 68 22 H 56 V 52 H 78 V 40 L 96 60 L 78 80 V 68 H 22 V 80 L 4 60 L 22 40 V 52 H 44 V 22 H 32 Z',
  },
  {
    id: 'arrow_bent',
    name: 'Bent Arrow',
    category: 'arrows',
    prst: 'bentArrow',
    defaultWidth: 110,
    defaultHeight: 110,
    viewBox: '0 0 100 100',
    generateSvgPath: () => 'M 4 36 V 4 H 36 V 18 H 68 V 4 L 96 30 L 68 56 V 42 H 22 V 96 H 4 Z',
  },
  {
    id: 'arrow_uturn',
    name: 'U-Turn Arrow',
    category: 'arrows',
    prst: 'uturnArrow',
    defaultWidth: 110,
    defaultHeight: 110,
    viewBox: '0 0 100 100',
    generateSvgPath: () => 'M 4 62 L 28 40 V 52 H 48 A 24 24 0 0 0 96 52 V 96 H 76 V 52 A 4 4 0 0 0 48 52 H 28 V 84 Z',
  },
  {
    id: 'arrow_left_up',
    name: 'Left-Up Arrow',
    category: 'arrows',
    prst: 'leftUpArrow',
    defaultWidth: 110,
    defaultHeight: 110,
    viewBox: '0 0 100 100',
    generateSvgPath: () => 'M 30 4 L 56 26 H 42 V 58 H 74 V 44 L 96 70 L 74 96 V 82 H 28 V 26 H 14 Z',
  },
  {
    id: 'arrow_bent_up',
    name: 'Bent-Up Arrow',
    category: 'arrows',
    prst: 'bentUpArrow',
    defaultWidth: 110,
    defaultHeight: 110,
    viewBox: '0 0 100 100',
    generateSvgPath: () => 'M 4 96 V 76 H 54 V 38 H 36 L 68 4 L 96 38 H 78 V 96 Z',
  },
  {
    id: 'arrow_curved_right',
    name: 'Curved Right Arrow',
    category: 'arrows',
    prst: 'curvedRightArrow',
    defaultWidth: 130,
    defaultHeight: 80,
    viewBox: '0 0 100 60',
    generateSvgPath: () => 'M 4 56 Q 30 14 62 18 V 4 L 96 30 L 62 56 V 40 Q 36 36 4 56 Z',
  },
  {
    id: 'arrow_curved_left',
    name: 'Curved Left Arrow',
    category: 'arrows',
    prst: 'curvedLeftArrow',
    defaultWidth: 130,
    defaultHeight: 80,
    viewBox: '0 0 100 60',
    generateSvgPath: () => 'M 96 56 Q 70 14 38 18 V 4 L 4 30 L 38 56 V 40 Q 64 36 96 56 Z',
  },
  {
    id: 'arrow_curved_up',
    name: 'Curved Up Arrow',
    category: 'arrows',
    prst: 'curvedUpArrow',
    defaultWidth: 80,
    defaultHeight: 130,
    viewBox: '0 0 60 100',
    generateSvgPath: () => 'M 4 96 Q 46 70 42 38 H 56 L 30 4 L 4 38 H 20 Q 24 64 4 96 Z',
  },
  {
    id: 'arrow_curved_down',
    name: 'Curved Down Arrow',
    category: 'arrows',
    prst: 'curvedDownArrow',
    defaultWidth: 80,
    defaultHeight: 130,
    viewBox: '0 0 60 100',
    generateSvgPath: () => 'M 4 4 Q 46 30 42 62 H 56 L 30 96 L 4 62 H 20 Q 24 36 4 4 Z',
  },
  {
    id: 'arrow_striped_right',
    name: 'Striped Right Arrow',
    category: 'arrows',
    prst: 'stripedRightArrow',
    defaultWidth: 140,
    defaultHeight: 70,
    viewBox: '0 0 100 60',
    generateSvgPath: () => 'M 24 20 H 60 V 4 L 96 30 L 60 56 V 40 H 24 Z M 4 20 H 14 V 40 H 4 Z',
  },
  {
    id: 'arrow_notched_right',
    name: 'Notched Right Arrow',
    category: 'arrows',
    prst: 'notchedRightArrow',
    defaultWidth: 140,
    defaultHeight: 70,
    viewBox: '0 0 100 60',
    supportsText: true,
    generateSvgPath: () => 'M 4 20 H 60 V 4 L 96 30 L 60 56 V 40 H 4 L 20 30 Z',
  },
  {
    id: 'arrow_pentagon',
    name: 'Pentagon Arrow',
    category: 'arrows',
    prst: 'homePlate',
    defaultWidth: 130,
    defaultHeight: 80,
    viewBox: '0 0 100 60',
    supportsText: true,
    generateSvgPath: () => 'M 4 8 H 60 L 96 30 L 60 52 H 4 Z',
  },
  {
    id: 'arrow_chevron',
    name: 'Chevron',
    category: 'arrows',
    prst: 'chevron',
    defaultWidth: 120,
    defaultHeight: 80,
    viewBox: '0 0 100 60',
    supportsText: true,
    generateSvgPath: () => 'M 4 4 H 60 L 96 30 L 60 56 H 4 L 40 30 Z',
  },
  {
    id: 'callout_arrow_right',
    name: 'Right Arrow Callout',
    category: 'arrows',
    prst: 'rightArrowCallout',
    defaultWidth: 140,
    defaultHeight: 90,
    viewBox: '0 0 100 60',
    supportsText: true,
    generateSvgPath: () => 'M 4 4 H 60 V 16 H 68 V 4 L 96 30 L 68 56 V 44 H 60 V 56 H 4 Z',
  },
  {
    id: 'callout_arrow_down',
    name: 'Down Arrow Callout',
    category: 'arrows',
    prst: 'downArrowCallout',
    defaultWidth: 90,
    defaultHeight: 140,
    viewBox: '0 0 60 100',
    supportsText: true,
    generateSvgPath: () => 'M 4 4 H 56 V 60 H 44 V 68 H 56 L 30 96 L 4 68 H 16 V 60 H 4 Z',
  },
  {
    id: 'callout_arrow_left',
    name: 'Left Arrow Callout',
    category: 'arrows',
    prst: 'leftArrowCallout',
    defaultWidth: 140,
    defaultHeight: 90,
    viewBox: '0 0 100 60',
    supportsText: true,
    generateSvgPath: () => 'M 96 4 H 40 V 16 H 32 V 4 L 4 30 L 32 56 V 44 H 40 V 56 H 96 Z',
  },
  {
    id: 'callout_arrow_up',
    name: 'Up Arrow Callout',
    category: 'arrows',
    prst: 'upArrowCallout',
    defaultWidth: 90,
    defaultHeight: 140,
    viewBox: '0 0 60 100',
    supportsText: true,
    generateSvgPath: () => 'M 4 96 H 56 V 40 H 44 V 32 H 56 L 30 4 L 4 32 H 16 V 40 H 4 Z',
  },
  {
    id: 'callout_arrow_left_right',
    name: 'Left-Right Arrow Callout',
    category: 'arrows',
    prst: 'leftRightArrowCallout',
    defaultWidth: 160,
    defaultHeight: 90,
    viewBox: '0 0 100 60',
    supportsText: true,
    generateSvgPath: () => 'M 4 30 L 26 8 V 18 H 34 V 8 H 66 V 18 H 74 V 8 L 96 30 L 74 52 V 42 H 66 V 52 H 34 V 42 H 26 V 52 Z',
  },
  {
    id: 'callout_arrow_quad',
    name: 'Quad Arrow Callout',
    category: 'arrows',
    prst: 'quadArrowCallout',
    defaultWidth: 140,
    defaultHeight: 140,
    viewBox: '0 0 100 100',
    supportsText: true,
    generateSvgPath: () => 'M 50 4 L 66 22 H 56 V 34 H 68 V 24 L 86 40 L 68 56 V 46 H 56 V 58 H 66 L 50 76 L 34 58 H 44 V 46 H 32 V 56 L 14 40 L 32 24 V 34 H 44 V 22 H 34 Z',
  },
  {
    id: 'arrow_circular',
    name: 'Circular Arrow',
    category: 'arrows',
    prst: 'circularArrow',
    defaultWidth: 120,
    defaultHeight: 120,
    viewBox: '0 0 100 100',
    generateSvgPath: () => 'M 50 4 A 46 46 0 1 0 96 50 H 76 A 26 26 0 1 1 50 24 V 40 L 80 16 L 50 4 Z',
  },

  // ==========================================
  // 3. MATH (Image 3 Parity - 6 Shapes)
  // ==========================================
  {
    id: 'math_plus',
    name: 'Math Plus',
    category: 'math',
    prst: 'mathPlus',
    defaultWidth: 100,
    defaultHeight: 100,
    viewBox: '0 0 100 100',
    generateSvgPath: () => 'M 38 4 H 62 V 38 H 96 V 62 H 62 V 96 H 38 V 62 H 4 V 38 H 38 Z',
  },
  {
    id: 'math_minus',
    name: 'Math Minus',
    category: 'math',
    prst: 'mathMinus',
    defaultWidth: 120,
    defaultHeight: 60,
    viewBox: '0 0 100 50',
    generateSvgPath: () => 'M 4 14 H 96 V 36 H 4 Z',
  },
  {
    id: 'math_multiply',
    name: 'Math Multiply',
    category: 'math',
    prst: 'mathMultiply',
    defaultWidth: 100,
    defaultHeight: 100,
    viewBox: '0 0 100 100',
    generateSvgPath: () => 'M 20 4 L 50 34 L 80 4 L 96 20 L 66 50 L 96 80 L 80 96 L 50 66 L 20 96 L 4 80 L 34 50 L 4 20 Z',
  },
  {
    id: 'math_divide',
    name: 'Math Divide',
    category: 'math',
    prst: 'mathDivide',
    defaultWidth: 100,
    defaultHeight: 100,
    viewBox: '0 0 100 100',
    generateSvgPath: () => 'M 4 42 H 96 V 58 H 4 Z M 50 12 A 10 10 0 1 0 50 32 A 10 10 0 1 0 50 12 Z M 50 68 A 10 10 0 1 0 50 88 A 10 10 0 1 0 50 68 Z',
  },
  {
    id: 'math_equal',
    name: 'Math Equal',
    category: 'math',
    prst: 'mathEqual',
    defaultWidth: 120,
    defaultHeight: 80,
    viewBox: '0 0 100 70',
    generateSvgPath: () => 'M 4 12 H 96 V 28 H 4 Z M 4 42 H 96 V 58 H 4 Z',
  },
  {
    id: 'math_not_equal',
    name: 'Math Not Equal',
    category: 'math',
    prst: 'mathNotEqual',
    defaultWidth: 120,
    defaultHeight: 80,
    viewBox: '0 0 100 70',
    generateSvgPath: () => 'M 4 14 H 96 V 26 H 4 Z M 4 44 H 96 V 56 H 4 Z M 68 4 L 78 8 L 32 66 L 22 62 Z',
  },

  // ==========================================
  // 4. CHARTS / FLOWCHARTS (Image 3 Parity - 28 Shapes)
  // ==========================================
  {
    id: 'flow_process',
    name: 'Flowchart: Process',
    category: 'flowchart',
    prst: 'flowChartProcess',
    defaultWidth: 140,
    defaultHeight: 80,
    viewBox: '0 0 100 60',
    supportsText: true,
    generateSvgPath: () => 'M 4 4 H 96 V 56 H 4 Z',
  },
  {
    id: 'flow_alt_process',
    name: 'Flowchart: Alternate Process',
    category: 'flowchart',
    prst: 'flowChartAlternateProcess',
    defaultWidth: 140,
    defaultHeight: 80,
    viewBox: '0 0 100 60',
    supportsText: true,
    generateSvgPath: () => 'M 18 4 H 82 A 14 14 0 0 1 96 18 V 42 A 14 14 0 0 1 82 56 H 18 A 14 14 0 0 1 4 42 V 18 A 14 14 0 0 1 18 4 Z',
  },
  {
    id: 'flow_decision',
    name: 'Flowchart: Decision',
    category: 'flowchart',
    prst: 'flowChartDecision',
    defaultWidth: 130,
    defaultHeight: 90,
    viewBox: '0 0 100 70',
    supportsText: true,
    generateSvgPath: () => 'M 50 4 L 96 35 L 50 66 L 4 35 Z',
  },
  {
    id: 'flow_data',
    name: 'Flowchart: Data (Input/Output)',
    category: 'flowchart',
    prst: 'flowChartInputOutput',
    defaultWidth: 140,
    defaultHeight: 80,
    viewBox: '0 0 100 60',
    supportsText: true,
    generateSvgPath: () => 'M 20 4 H 96 L 80 56 H 4 Z',
  },
  {
    id: 'flow_predefined_process',
    name: 'Flowchart: Predefined Process',
    category: 'flowchart',
    prst: 'flowChartPredefinedProcess',
    defaultWidth: 140,
    defaultHeight: 80,
    viewBox: '0 0 100 60',
    supportsText: true,
    generateSvgPath: () => 'M 4 4 H 96 V 56 H 4 Z M 16 4 V 56 M 84 4 V 56',
  },
  {
    id: 'flow_internal_storage',
    name: 'Flowchart: Internal Storage',
    category: 'flowchart',
    prst: 'flowChartInternalStorage',
    defaultWidth: 140,
    defaultHeight: 80,
    viewBox: '0 0 100 60',
    supportsText: true,
    generateSvgPath: () => 'M 4 4 H 96 V 56 H 4 Z M 16 4 V 56 M 4 16 H 96',
  },
  {
    id: 'flow_document',
    name: 'Flowchart: Document',
    category: 'flowchart',
    prst: 'flowChartDocument',
    defaultWidth: 130,
    defaultHeight: 90,
    viewBox: '0 0 100 70',
    supportsText: true,
    generateSvgPath: () => 'M 4 4 H 96 V 54 Q 72 40 50 54 Q 28 68 4 54 Z',
  },
  {
    id: 'flow_multidocument',
    name: 'Flowchart: Multidocument',
    category: 'flowchart',
    prst: 'flowChartMultidocument',
    defaultWidth: 140,
    defaultHeight: 100,
    viewBox: '0 0 100 75',
    supportsText: true,
    generateSvgPath: () => 'M 14 4 H 96 V 46 Q 74 34 55 46 Q 36 58 14 46 Z M 4 14 H 86 V 56 Q 64 44 45 56 Q 26 68 4 56 Z',
  },
  {
    id: 'flow_terminator',
    name: 'Flowchart: Terminator',
    category: 'flowchart',
    prst: 'flowChartTerminator',
    defaultWidth: 140,
    defaultHeight: 70,
    viewBox: '0 0 100 50',
    supportsText: true,
    generateSvgPath: () => 'M 25 4 H 75 A 21 21 0 0 1 96 25 A 21 21 0 0 1 75 46 H 25 A 21 21 0 0 1 4 25 A 21 21 0 0 1 25 4 Z',
  },
  {
    id: 'flow_preparation',
    name: 'Flowchart: Preparation',
    category: 'flowchart',
    prst: 'flowChartPreparation',
    defaultWidth: 140,
    defaultHeight: 80,
    viewBox: '0 0 100 60',
    supportsText: true,
    generateSvgPath: () => 'M 22 4 H 78 L 96 30 L 78 56 H 22 L 4 30 Z',
  },
  {
    id: 'flow_manual_input',
    name: 'Flowchart: Manual Input',
    category: 'flowchart',
    prst: 'flowChartManualInput',
    defaultWidth: 140,
    defaultHeight: 80,
    viewBox: '0 0 100 60',
    supportsText: true,
    generateSvgPath: () => 'M 4 18 L 96 4 V 56 H 4 Z',
  },
  {
    id: 'flow_manual_operation',
    name: 'Flowchart: Manual Operation',
    category: 'flowchart',
    prst: 'flowChartManualOperation',
    defaultWidth: 140,
    defaultHeight: 80,
    viewBox: '0 0 100 60',
    supportsText: true,
    generateSvgPath: () => 'M 4 4 H 96 L 80 56 H 20 Z',
  },
  {
    id: 'flow_connector',
    name: 'Flowchart: Connector',
    category: 'flowchart',
    prst: 'flowChartConnector',
    defaultWidth: 70,
    defaultHeight: 70,
    viewBox: '0 0 60 60',
    supportsText: true,
    generateSvgPath: () => 'M 30 4 A 26 26 0 1 0 30 56 A 26 26 0 1 0 30 4 Z',
  },
  {
    id: 'flow_offpage_connector',
    name: 'Flowchart: Off-page Connector',
    category: 'flowchart',
    prst: 'flowChartOffpageConnector',
    defaultWidth: 90,
    defaultHeight: 90,
    viewBox: '0 0 70 70',
    supportsText: true,
    generateSvgPath: () => 'M 4 4 H 66 V 42 L 35 66 L 4 42 Z',
  },
  {
    id: 'flow_card',
    name: 'Flowchart: Card',
    category: 'flowchart',
    prst: 'flowChartPunchedCard',
    defaultWidth: 140,
    defaultHeight: 80,
    viewBox: '0 0 100 60',
    supportsText: true,
    generateSvgPath: () => 'M 20 4 H 96 V 56 H 4 V 20 Z',
  },
  {
    id: 'flow_punched_tape',
    name: 'Flowchart: Punched Tape',
    category: 'flowchart',
    prst: 'flowChartPunchedTape',
    defaultWidth: 140,
    defaultHeight: 80,
    viewBox: '0 0 100 60',
    supportsText: true,
    generateSvgPath: () => 'M 4 14 Q 28 2 50 14 Q 72 26 96 14 V 46 Q 72 34 50 46 Q 28 58 4 46 Z',
  },
  {
    id: 'flow_summing_junction',
    name: 'Flowchart: Summing Junction',
    category: 'flowchart',
    prst: 'flowChartSummingJunction',
    defaultWidth: 80,
    defaultHeight: 80,
    viewBox: '0 0 60 60',
    generateSvgPath: () => 'M 30 4 A 26 26 0 1 0 30 56 A 26 26 0 1 0 30 4 Z M 12 12 L 48 48 M 48 12 L 12 48',
  },
  {
    id: 'flow_or',
    name: 'Flowchart: Or',
    category: 'flowchart',
    prst: 'flowChartOr',
    defaultWidth: 80,
    defaultHeight: 80,
    viewBox: '0 0 60 60',
    generateSvgPath: () => 'M 30 4 A 26 26 0 1 0 30 56 A 26 26 0 1 0 30 4 Z M 30 4 V 56 M 4 30 H 56',
  },
  {
    id: 'flow_collate',
    name: 'Flowchart: Collate',
    category: 'flowchart',
    prst: 'flowChartCollate',
    defaultWidth: 100,
    defaultHeight: 100,
    viewBox: '0 0 100 100',
    supportsText: true,
    generateSvgPath: () => 'M 4 4 H 96 L 4 96 H 96 Z',
  },
  {
    id: 'flow_sort',
    name: 'Flowchart: Sort',
    category: 'flowchart',
    prst: 'flowChartSort',
    defaultWidth: 110,
    defaultHeight: 110,
    viewBox: '0 0 100 100',
    supportsText: true,
    generateSvgPath: () => 'M 50 4 L 96 50 L 50 96 L 4 50 Z M 4 50 H 96',
  },
  {
    id: 'flow_extract',
    name: 'Flowchart: Extract',
    category: 'flowchart',
    prst: 'flowChartExtract',
    defaultWidth: 110,
    defaultHeight: 90,
    viewBox: '0 0 100 80',
    supportsText: true,
    generateSvgPath: () => 'M 4 4 H 96 L 50 76 Z',
  },
  {
    id: 'flow_merge',
    name: 'Flowchart: Merge',
    category: 'flowchart',
    prst: 'flowChartMerge',
    defaultWidth: 110,
    defaultHeight: 90,
    viewBox: '0 0 100 80',
    supportsText: true,
    generateSvgPath: () => 'M 50 4 L 96 76 H 4 Z',
  },
  {
    id: 'flow_stored_data',
    name: 'Flowchart: Stored Data',
    category: 'flowchart',
    prst: 'flowChartOnlineStorage',
    defaultWidth: 140,
    defaultHeight: 80,
    viewBox: '0 0 100 60',
    supportsText: true,
    generateSvgPath: () => 'M 18 4 H 96 A 14 26 0 0 1 96 56 H 18 A 14 26 0 0 1 4 30 A 14 26 0 0 1 18 4 Z',
  },
  {
    id: 'flow_delay',
    name: 'Flowchart: Delay',
    category: 'flowchart',
    prst: 'flowChartDelay',
    defaultWidth: 140,
    defaultHeight: 80,
    viewBox: '0 0 100 60',
    supportsText: true,
    generateSvgPath: () => 'M 4 4 H 68 A 26 26 0 0 1 68 56 H 4 Z',
  },
  {
    id: 'flow_magnetic_tape',
    name: 'Flowchart: Sequential Data (Tape)',
    category: 'flowchart',
    prst: 'flowChartMagneticTape',
    defaultWidth: 110,
    defaultHeight: 110,
    viewBox: '0 0 100 100',
    supportsText: true,
    generateSvgPath: () => 'M 50 4 A 42 42 0 1 1 12 70 L 96 70',
  },
  {
    id: 'flow_magnetic_disk',
    name: 'Flowchart: Magnetic Disk',
    category: 'flowchart',
    prst: 'flowChartMagneticDisk',
    defaultWidth: 110,
    defaultHeight: 120,
    viewBox: '0 0 100 100',
    supportsText: true,
    generateSvgPath: () => 'M 4 20 A 46 14 0 0 1 96 20 V 80 A 46 14 0 0 1 4 80 Z',
    renderInnerContent: (_w, _h, fill, stroke, strokeWidth) => `
      <ellipse cx="50" cy="20" rx="46" ry="14" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}" />
    `,
  },
  {
    id: 'flow_direct_access',
    name: 'Flowchart: Direct Access Storage',
    category: 'flowchart',
    prst: 'flowChartMagneticDrum',
    defaultWidth: 120,
    defaultHeight: 100,
    viewBox: '0 0 100 80',
    supportsText: true,
    generateSvgPath: () => 'M 20 4 H 80 A 16 36 0 0 1 80 76 H 20 A 16 36 0 0 1 20 4 Z',
  },
  {
    id: 'flow_display',
    name: 'Flowchart: Display',
    category: 'flowchart',
    prst: 'flowChartDisplay',
    defaultWidth: 140,
    defaultHeight: 80,
    viewBox: '0 0 100 60',
    supportsText: true,
    generateSvgPath: () => 'M 22 4 H 74 A 26 26 0 0 1 96 30 A 26 26 0 0 1 74 56 H 22 L 4 30 Z',
  },

  // ==========================================
  // 5. STARS & RIBBONS (Image 3 Parity - 20 Shapes)
  // ==========================================
  {
    id: 'explosion_1',
    name: 'Explosion 1',
    category: 'stars_ribbons',
    prst: 'irregularSeal1',
    defaultWidth: 130,
    defaultHeight: 110,
    viewBox: '0 0 100 80',
    supportsText: true,
    generateSvgPath: () => 'M 10 4 L 32 18 L 52 4 L 56 22 L 80 14 L 72 34 L 96 42 L 74 54 L 84 76 L 60 66 L 46 76 L 40 60 L 16 66 L 24 48 L 4 38 L 24 30 Z',
  },
  {
    id: 'explosion_2',
    name: 'Explosion 2',
    category: 'stars_ribbons',
    prst: 'irregularSeal2',
    defaultWidth: 130,
    defaultHeight: 110,
    viewBox: '0 0 100 80',
    supportsText: true,
    generateSvgPath: () => 'M 18 8 L 36 2 L 46 16 L 68 8 L 68 24 L 92 28 L 78 44 L 94 60 L 74 64 L 68 80 L 50 68 L 34 78 L 30 62 L 8 60 L 18 44 L 4 30 L 22 26 Z',
  },
  {
    id: 'star_4',
    name: '4-Point Star',
    category: 'stars_ribbons',
    prst: 'star4',
    defaultWidth: 120,
    defaultHeight: 120,
    viewBox: '0 0 100 100',
    supportsText: true,
    generateSvgPath: () => starPath(4, 0.28),
  },
  {
    id: 'star_5',
    name: '5-Point Star',
    category: 'stars_ribbons',
    prst: 'star5',
    defaultWidth: 120,
    defaultHeight: 120,
    viewBox: '0 0 100 100',
    supportsText: true,
    generateSvgPath: () => starPath(5, 0.38),
  },
  {
    id: 'star_6',
    name: '6-Point Star',
    category: 'stars_ribbons',
    prst: 'star6',
    defaultWidth: 120,
    defaultHeight: 120,
    viewBox: '0 0 100 100',
    supportsText: true,
    generateSvgPath: () => starPath(6, 0.55),
  },
  {
    id: 'star_7',
    name: '7-Point Star',
    category: 'stars_ribbons',
    prst: 'star7',
    defaultWidth: 120,
    defaultHeight: 120,
    viewBox: '0 0 100 100',
    supportsText: true,
    generateSvgPath: () => starPath(7, 0.58),
  },
  {
    id: 'star_8',
    name: '8-Point Star',
    category: 'stars_ribbons',
    prst: 'star8',
    defaultWidth: 120,
    defaultHeight: 120,
    viewBox: '0 0 100 100',
    supportsText: true,
    generateSvgPath: () => starPath(8, 0.62),
  },
  {
    id: 'star_10',
    name: '10-Point Star',
    category: 'stars_ribbons',
    prst: 'star10',
    defaultWidth: 120,
    defaultHeight: 120,
    viewBox: '0 0 100 100',
    supportsText: true,
    generateSvgPath: () => starPath(10, 0.7),
  },
  {
    id: 'star_12',
    name: '12-Point Star',
    category: 'stars_ribbons',
    prst: 'star12',
    defaultWidth: 120,
    defaultHeight: 120,
    viewBox: '0 0 100 100',
    supportsText: true,
    generateSvgPath: () => starPath(12, 0.72),
  },
  {
    id: 'star_16',
    name: '16-Point Star',
    category: 'stars_ribbons',
    prst: 'star16',
    defaultWidth: 120,
    defaultHeight: 120,
    viewBox: '0 0 100 100',
    supportsText: true,
    generateSvgPath: () => starPath(16, 0.78),
  },
  {
    id: 'star_24',
    name: '24-Point Star',
    category: 'stars_ribbons',
    prst: 'star24',
    defaultWidth: 120,
    defaultHeight: 120,
    viewBox: '0 0 100 100',
    supportsText: true,
    generateSvgPath: () => starPath(24, 0.82),
  },
  {
    id: 'star_32',
    name: '32-Point Star',
    category: 'stars_ribbons',
    prst: 'star32',
    defaultWidth: 120,
    defaultHeight: 120,
    viewBox: '0 0 100 100',
    supportsText: true,
    generateSvgPath: () => starPath(32, 0.86),
  },
  {
    id: 'ribbon_up',
    name: 'Up Ribbon',
    category: 'stars_ribbons',
    prst: 'ribbon',
    defaultWidth: 150,
    defaultHeight: 80,
    viewBox: '0 0 100 50',
    supportsText: true,
    generateSvgPath: () => 'M 18 10 H 82 V 38 H 18 Z M 4 22 L 18 10 V 38 L 4 50 L 10 36 Z M 96 22 L 82 10 V 38 L 96 50 L 90 36 Z',
  },
  {
    id: 'ribbon_down',
    name: 'Down Ribbon',
    category: 'stars_ribbons',
    prst: 'ribbon2',
    defaultWidth: 150,
    defaultHeight: 80,
    viewBox: '0 0 100 50',
    supportsText: true,
    generateSvgPath: () => 'M 18 12 H 82 V 40 H 18 Z M 4 4 L 18 12 V 40 L 4 32 L 10 18 Z M 96 4 L 82 12 V 40 L 96 32 L 90 18 Z',
  },
  {
    id: 'ribbon_curved_up',
    name: 'Curved Up Ribbon',
    category: 'stars_ribbons',
    prst: 'ellipseRibbon',
    defaultWidth: 150,
    defaultHeight: 80,
    viewBox: '0 0 100 50',
    supportsText: true,
    generateSvgPath: () => 'M 16 16 Q 50 4 84 16 V 36 Q 50 24 16 36 Z M 4 26 L 16 16 V 36 L 4 46 L 8 36 Z M 96 26 L 84 16 V 36 L 96 46 L 92 36 Z',
  },
  {
    id: 'ribbon_curved_down',
    name: 'Curved Down Ribbon',
    category: 'stars_ribbons',
    prst: 'ellipseRibbon2',
    defaultWidth: 150,
    defaultHeight: 80,
    viewBox: '0 0 100 50',
    supportsText: true,
    generateSvgPath: () => 'M 16 14 Q 50 26 84 14 V 34 Q 50 46 16 34 Z M 4 6 L 16 14 V 34 L 4 26 L 8 16 Z M 96 6 L 84 14 V 34 L 96 26 L 92 16 Z',
  },
  {
    id: 'scroll_vertical',
    name: 'Vertical Scroll',
    category: 'stars_ribbons',
    prst: 'verticalScroll',
    defaultWidth: 110,
    defaultHeight: 140,
    viewBox: '0 0 80 100',
    supportsText: true,
    generateSvgPath: () => 'M 14 14 H 66 A 10 10 0 0 1 76 24 V 86 A 10 10 0 0 1 66 96 H 14 A 10 10 0 0 1 4 86 V 24 A 10 10 0 0 1 14 14 Z M 4 24 Q 20 10 36 24 M 44 76 Q 60 90 76 76',
  },
  {
    id: 'scroll_horizontal',
    name: 'Horizontal Scroll',
    category: 'stars_ribbons',
    prst: 'horizontalScroll',
    defaultWidth: 150,
    defaultHeight: 90,
    viewBox: '0 0 100 60',
    supportsText: true,
    generateSvgPath: () => 'M 14 10 H 86 A 10 10 0 0 1 96 20 V 44 A 10 10 0 0 1 86 54 H 14 A 10 10 0 0 1 4 44 V 20 A 10 10 0 0 1 14 10 Z M 20 4 Q 10 18 20 32 M 80 28 Q 90 42 80 56',
  },
  {
    id: 'wave',
    name: 'Wave',
    category: 'stars_ribbons',
    prst: 'wave',
    defaultWidth: 140,
    defaultHeight: 80,
    viewBox: '0 0 100 60',
    supportsText: true,
    generateSvgPath: () => 'M 4 16 Q 28 4 50 16 Q 72 28 96 16 V 44 Q 72 56 50 44 Q 28 32 4 44 Z',
  },
  {
    id: 'double_wave',
    name: 'Double Wave',
    category: 'stars_ribbons',
    prst: 'doubleWave',
    defaultWidth: 140,
    defaultHeight: 80,
    viewBox: '0 0 100 60',
    supportsText: true,
    generateSvgPath: () => 'M 4 20 Q 28 8 50 20 Q 72 32 96 20 V 48 Q 72 60 50 48 Q 28 36 4 48 Z M 4 10 Q 28 -2 50 10 Q 72 22 96 10',
  },

  // ==========================================
  // 6. CALLOUTS (Image 3 Parity - 14 Shapes)
  // ==========================================
  {
    id: 'callout_rect',
    name: 'Rectangular Callout',
    category: 'callouts',
    prst: 'wedgeRectCallout',
    defaultWidth: 140,
    defaultHeight: 110,
    viewBox: '0 0 100 80',
    supportsText: true,
    defaultText: 'Callout text',
    generateSvgPath: () => 'M 4 4 H 96 V 56 H 42 L 18 76 L 26 56 H 4 Z',
  },
  {
    id: 'callout_rounded_rect',
    name: 'Rounded Rectangular Callout',
    category: 'callouts',
    prst: 'wedgeRoundRectCallout',
    defaultWidth: 140,
    defaultHeight: 110,
    viewBox: '0 0 100 80',
    supportsText: true,
    defaultText: 'Callout text',
    generateSvgPath: () => 'M 16 4 H 84 A 12 12 0 0 1 96 16 V 44 A 12 12 0 0 1 84 56 H 42 L 18 76 L 26 56 H 16 A 12 12 0 0 1 4 44 V 16 A 12 12 0 0 1 16 4 Z',
  },
  {
    id: 'callout_oval',
    name: 'Oval Callout',
    category: 'callouts',
    prst: 'wedgeEllipseCallout',
    defaultWidth: 140,
    defaultHeight: 110,
    viewBox: '0 0 100 80',
    supportsText: true,
    defaultText: 'Callout text',
    generateSvgPath: () => 'M 50 4 C 75 4 96 16 96 30 C 96 44 75 56 50 56 C 42 56 34 54 28 52 L 8 72 L 18 48 C 9 43 4 37 4 30 C 4 16 25 4 50 4 Z',
  },
  {
    id: 'callout_cloud',
    name: 'Cloud Callout',
    category: 'callouts',
    prst: 'cloudCallout',
    defaultWidth: 140,
    defaultHeight: 110,
    viewBox: '0 0 100 80',
    supportsText: true,
    defaultText: 'Thought text',
    generateSvgPath: () => 'M 28 56 H 76 A 16 16 0 0 0 88 32 A 18 18 0 0 0 62 14 A 20 20 0 0 0 26 24 A 16 16 0 0 0 28 56 Z M 16 66 A 4 4 0 1 0 16 74 A 4 4 0 1 0 16 66 Z M 8 74 A 3 3 0 1 0 8 80 A 3 3 0 1 0 8 74 Z',
  },
  {
    id: 'callout_line_1',
    name: 'Line Callout 1',
    category: 'callouts',
    prst: 'lineCallout1',
    defaultWidth: 140,
    defaultHeight: 80,
    viewBox: '0 0 100 60',
    supportsText: true,
    generateSvgPath: () => 'M 30 8 H 96 V 52 H 30 Z M 30 52 L 4 8',
  },
  {
    id: 'callout_line_2',
    name: 'Line Callout 2',
    category: 'callouts',
    prst: 'lineCallout2',
    defaultWidth: 140,
    defaultHeight: 90,
    viewBox: '0 0 100 70',
    supportsText: true,
    generateSvgPath: () => 'M 32 8 H 96 V 52 H 32 Z M 32 52 L 18 52 L 4 70',
  },
  {
    id: 'callout_line_3',
    name: 'Line Callout 3',
    category: 'callouts',
    prst: 'lineCallout3',
    defaultWidth: 140,
    defaultHeight: 90,
    viewBox: '0 0 100 70',
    supportsText: true,
    generateSvgPath: () => 'M 32 8 H 96 V 52 H 32 Z M 32 52 L 20 52 L 10 68 L 4 68',
  },
  {
    id: 'callout_line_accent_1',
    name: 'Line Callout 1 (Accent Bar)',
    category: 'callouts',
    prst: 'lineCallout1',
    defaultWidth: 140,
    defaultHeight: 80,
    viewBox: '0 0 100 60',
    supportsText: true,
    generateSvgPath: () => 'M 30 8 H 96 V 52 H 30 Z M 30 8 V 52 M 30 52 L 4 8',
  },
  {
    id: 'callout_line_accent_2',
    name: 'Line Callout 2 (Accent Bar)',
    category: 'callouts',
    prst: 'lineCallout2',
    defaultWidth: 140,
    defaultHeight: 90,
    viewBox: '0 0 100 70',
    supportsText: true,
    generateSvgPath: () => 'M 32 8 H 96 V 52 H 32 Z M 32 8 V 52 M 32 52 L 18 52 L 4 70',
  },
  {
    id: 'callout_line_accent_3',
    name: 'Line Callout 3 (Accent Bar)',
    category: 'callouts',
    prst: 'lineCallout3',
    defaultWidth: 140,
    defaultHeight: 90,
    viewBox: '0 0 100 70',
    supportsText: true,
    generateSvgPath: () => 'M 32 8 H 96 V 52 H 32 Z M 32 8 V 52 M 32 52 L 20 52 L 10 68 L 4 68',
  },
  {
    id: 'callout_line_border_1',
    name: 'Line Callout 1 (No Border)',
    category: 'callouts',
    prst: 'lineCallout1',
    defaultWidth: 140,
    defaultHeight: 80,
    viewBox: '0 0 100 60',
    isLineOnly: true,
    generateSvgPath: () => 'M 30 52 H 96 M 30 52 L 4 8',
  },
  {
    id: 'callout_line_border_2',
    name: 'Line Callout 2 (No Border)',
    category: 'callouts',
    prst: 'lineCallout2',
    defaultWidth: 140,
    defaultHeight: 90,
    viewBox: '0 0 100 70',
    isLineOnly: true,
    generateSvgPath: () => 'M 32 52 H 96 M 32 52 L 18 52 L 4 70',
  },
  {
    id: 'callout_line_border_3',
    name: 'Line Callout 3 (No Border)',
    category: 'callouts',
    prst: 'lineCallout3',
    defaultWidth: 140,
    defaultHeight: 90,
    viewBox: '0 0 100 70',
    isLineOnly: true,
    generateSvgPath: () => 'M 32 52 H 96 M 32 52 L 20 52 L 10 68 L 4 68',
  },
  {
    id: 'callout_line_border_accent',
    name: 'Line Callout 4',
    category: 'callouts',
    prst: 'lineCallout4',
    defaultWidth: 140,
    defaultHeight: 90,
    viewBox: '0 0 100 70',
    supportsText: true,
    generateSvgPath: () => 'M 32 8 H 96 V 52 H 32 Z M 32 8 V 52 M 32 20 L 14 20 L 4 60',
  },

  // ==========================================
  // 7. BUTTONS / ACTION BUTTONS (Image 3 Parity - 12 Shapes)
  // ==========================================
  {
    id: 'btn_back',
    name: 'Action Button: Back or Previous',
    category: 'buttons',
    prst: 'actionButtonBackPrevious',
    defaultWidth: 80,
    defaultHeight: 80,
    viewBox: '0 0 100 100',
    generateSvgPath: () => 'M 8 8 H 92 V 92 H 8 Z',
    renderInnerContent: (_w, _h, _fill, stroke, strokeWidth) => `
      <polygon points="70,25 70,75 25,50" fill="${stroke}" stroke="${stroke}" stroke-width="${strokeWidth}" />
    `,
  },
  {
    id: 'btn_forward',
    name: 'Action Button: Forward or Next',
    category: 'buttons',
    prst: 'actionButtonForwardNext',
    defaultWidth: 80,
    defaultHeight: 80,
    viewBox: '0 0 100 100',
    generateSvgPath: () => 'M 8 8 H 92 V 92 H 8 Z',
    renderInnerContent: (_w, _h, _fill, stroke, strokeWidth) => `
      <polygon points="30,25 30,75 75,50" fill="${stroke}" stroke="${stroke}" stroke-width="${strokeWidth}" />
    `,
  },
  {
    id: 'btn_beginning',
    name: 'Action Button: Beginning',
    category: 'buttons',
    prst: 'actionButtonBeginning',
    defaultWidth: 80,
    defaultHeight: 80,
    viewBox: '0 0 100 100',
    generateSvgPath: () => 'M 8 8 H 92 V 92 H 8 Z',
    renderInnerContent: (_w, _h, _fill, stroke, strokeWidth) => `
      <polygon points="72,25 72,75 35,50" fill="${stroke}" stroke="${stroke}" stroke-width="${strokeWidth}" />
      <rect x="24" y="25" width="7" height="50" fill="${stroke}" />
    `,
  },
  {
    id: 'btn_end',
    name: 'Action Button: End',
    category: 'buttons',
    prst: 'actionButtonEnd',
    defaultWidth: 80,
    defaultHeight: 80,
    viewBox: '0 0 100 100',
    generateSvgPath: () => 'M 8 8 H 92 V 92 H 8 Z',
    renderInnerContent: (_w, _h, _fill, stroke, strokeWidth) => `
      <polygon points="28,25 28,75 65,50" fill="${stroke}" stroke="${stroke}" stroke-width="${strokeWidth}" />
      <rect x="69" y="25" width="7" height="50" fill="${stroke}" />
    `,
  },
  {
    id: 'btn_home',
    name: 'Action Button: Home',
    category: 'buttons',
    prst: 'actionButtonHome',
    defaultWidth: 80,
    defaultHeight: 80,
    viewBox: '0 0 100 100',
    generateSvgPath: () => 'M 8 8 H 92 V 92 H 8 Z',
    renderInnerContent: (_w, _h, _fill, stroke, strokeWidth) => `
      <path d="M 50 24 L 26 44 V 76 H 42 V 56 H 58 V 76 H 74 V 44 Z" fill="${stroke}" stroke="${stroke}" stroke-width="${strokeWidth}" />
    `,
  },
  {
    id: 'btn_info',
    name: 'Action Button: Information',
    category: 'buttons',
    prst: 'actionButtonInformation',
    defaultWidth: 80,
    defaultHeight: 80,
    viewBox: '0 0 100 100',
    generateSvgPath: () => 'M 8 8 H 92 V 92 H 8 Z',
    renderInnerContent: (_w, _h, _fill, stroke) => `
      <circle cx="50" cy="50" r="26" fill="none" stroke="${stroke}" stroke-width="4" />
      <circle cx="50" cy="36" r="3.5" fill="${stroke}" />
      <rect x="47" y="44" width="6" height="18" rx="2" fill="${stroke}" />
    `,
  },
  {
    id: 'btn_return',
    name: 'Action Button: Return',
    category: 'buttons',
    prst: 'actionButtonReturn',
    defaultWidth: 80,
    defaultHeight: 80,
    viewBox: '0 0 100 100',
    generateSvgPath: () => 'M 8 8 H 92 V 92 H 8 Z',
    renderInnerContent: (_w, _h, _fill, stroke, strokeWidth) => `
      <path d="M 32 46 L 50 30 V 40 H 68 A 12 12 0 0 1 80 52 A 12 12 0 0 1 68 64 H 46" fill="none" stroke="${stroke}" stroke-width="${Math.max(4, strokeWidth * 2)}" stroke-linecap="round" />
    `,
  },
  {
    id: 'btn_movie',
    name: 'Action Button: Movie',
    category: 'buttons',
    prst: 'actionButtonMovie',
    defaultWidth: 80,
    defaultHeight: 80,
    viewBox: '0 0 100 100',
    generateSvgPath: () => 'M 8 8 H 92 V 92 H 8 Z',
    renderInnerContent: (_w, _h, _fill, stroke) => `
      <rect x="24" y="32" width="34" height="36" rx="3" fill="${stroke}" />
      <polygon points="62,42 76,32 76,68 62,58" fill="${stroke}" />
    `,
  },
  {
    id: 'btn_document',
    name: 'Action Button: Document',
    category: 'buttons',
    prst: 'actionButtonDocument',
    defaultWidth: 80,
    defaultHeight: 80,
    viewBox: '0 0 100 100',
    generateSvgPath: () => 'M 8 8 H 92 V 92 H 8 Z',
    renderInnerContent: (_w, _h, _fill, stroke, strokeWidth) => `
      <path d="M 30 22 H 60 L 70 32 V 78 H 30 Z" fill="none" stroke="${stroke}" stroke-width="${Math.max(3, strokeWidth * 1.5)}" />
      <line x1="38" y1="42" x2="62" y2="42" stroke="${stroke}" stroke-width="3" stroke-linecap="round" />
      <line x1="38" y1="52" x2="62" y2="52" stroke="${stroke}" stroke-width="3" stroke-linecap="round" />
      <line x1="38" y1="62" x2="54" y2="62" stroke="${stroke}" stroke-width="3" stroke-linecap="round" />
    `,
  },
  {
    id: 'btn_sound',
    name: 'Action Button: Sound',
    category: 'buttons',
    prst: 'actionButtonSound',
    defaultWidth: 80,
    defaultHeight: 80,
    viewBox: '0 0 100 100',
    generateSvgPath: () => 'M 8 8 H 92 V 92 H 8 Z',
    renderInnerContent: (_w, _h, _fill, stroke) => `
      <path d="M 24 40 H 36 L 52 26 V 74 L 36 60 H 24 Z" fill="${stroke}" />
      <path d="M 60 38 Q 68 50 60 62 M 66 30 Q 78 50 66 70" fill="none" stroke="${stroke}" stroke-width="3.5" stroke-linecap="round" />
    `,
  },
  {
    id: 'btn_help',
    name: 'Action Button: Help',
    category: 'buttons',
    prst: 'actionButtonHelp',
    defaultWidth: 80,
    defaultHeight: 80,
    viewBox: '0 0 100 100',
    generateSvgPath: () => 'M 8 8 H 92 V 92 H 8 Z',
    renderInnerContent: (_w, _h, _fill, stroke) => `
      <path d="M 38 38 Q 38 26 50 26 Q 62 26 62 38 Q 62 46 50 52 V 60" fill="none" stroke="${stroke}" stroke-width="5" stroke-linecap="round" />
      <circle cx="50" cy="72" r="4" fill="${stroke}" />
    `,
  },
  {
    id: 'btn_blank',
    name: 'Action Button: Custom / Blank',
    category: 'buttons',
    prst: 'actionButtonBlank',
    defaultWidth: 80,
    defaultHeight: 80,
    viewBox: '0 0 100 100',
    supportsText: true,
    generateSvgPath: () => 'M 8 8 H 92 V 92 H 8 Z',
  },

  // ==========================================
  // 8. RECTANGLES (Image 3 Parity - 8 Variations)
  // ==========================================
  {
    id: 'rect_standard',
    name: 'Rectangle',
    category: 'rectangles',
    prst: 'rect',
    defaultWidth: 140,
    defaultHeight: 90,
    viewBox: '0 0 100 70',
    supportsText: true,
    generateSvgPath: () => 'M 4 4 H 96 V 66 H 4 Z',
  },
  {
    id: 'rect_rounded',
    name: 'Rounded Rectangle',
    category: 'rectangles',
    prst: 'roundRect',
    defaultWidth: 140,
    defaultHeight: 90,
    viewBox: '0 0 100 70',
    supportsText: true,
    generateSvgPath: () => 'M 18 4 H 82 A 14 14 0 0 1 96 18 V 52 A 14 14 0 0 1 82 66 H 18 A 14 14 0 0 1 4 52 V 18 A 14 14 0 0 1 18 4 Z',
  },
  {
    id: 'rect_single_corner_snipped',
    name: 'Single Corner Snipped Rectangle',
    category: 'rectangles',
    prst: 'snip1Rect',
    defaultWidth: 140,
    defaultHeight: 90,
    viewBox: '0 0 100 70',
    supportsText: true,
    generateSvgPath: () => 'M 4 4 H 76 L 96 24 V 66 H 4 Z',
  },
  {
    id: 'rect_top_corners_snipped',
    name: 'Top Corners Snipped Rectangle',
    category: 'rectangles',
    prst: 'snip2SameRect',
    defaultWidth: 140,
    defaultHeight: 90,
    viewBox: '0 0 100 70',
    supportsText: true,
    generateSvgPath: () => 'M 24 4 H 76 L 96 24 V 66 H 4 V 24 Z',
  },
  {
    id: 'rect_diagonal_corners_snipped',
    name: 'Diagonal Corners Snipped Rectangle',
    category: 'rectangles',
    prst: 'snip2DiagRect',
    defaultWidth: 140,
    defaultHeight: 90,
    viewBox: '0 0 100 70',
    supportsText: true,
    generateSvgPath: () => 'M 4 4 H 76 L 96 24 V 66 H 24 L 4 46 Z',
  },
  {
    id: 'rect_single_corner_round_snipped',
    name: 'Single Corner Round Snipped Rectangle',
    category: 'rectangles',
    prst: 'snipRoundRect',
    defaultWidth: 140,
    defaultHeight: 90,
    viewBox: '0 0 100 70',
    supportsText: true,
    generateSvgPath: () => 'M 4 4 H 76 L 96 24 V 52 A 14 14 0 0 1 82 66 H 4 Z',
  },
  {
    id: 'rect_top_corners_round',
    name: 'Top Corners Rounded Rectangle',
    category: 'rectangles',
    prst: 'round2SameRect',
    defaultWidth: 140,
    defaultHeight: 90,
    viewBox: '0 0 100 70',
    supportsText: true,
    generateSvgPath: () => 'M 18 4 H 82 A 14 14 0 0 1 96 18 V 66 H 4 V 18 A 14 14 0 0 1 18 4 Z',
  },
  {
    id: 'rect_diagonal_corners_round',
    name: 'Diagonal Corners Rounded Rectangle',
    category: 'rectangles',
    prst: 'round2DiagRect',
    defaultWidth: 140,
    defaultHeight: 90,
    viewBox: '0 0 100 70',
    supportsText: true,
    generateSvgPath: () => 'M 18 4 H 96 V 52 A 14 14 0 0 1 82 66 H 4 V 18 A 14 14 0 0 1 18 4 Z',
  },

  // ==========================================
  // 9. LINES & CONNECTORS (Image 3 Parity - 12 Shapes)
  // ==========================================
  {
    id: 'line_straight',
    name: 'Line',
    category: 'lines',
    prst: 'line',
    defaultWidth: 120,
    defaultHeight: 20,
    viewBox: '0 0 100 20',
    isLineOnly: true,
    generateSvgPath: () => 'M 4 10 L 96 10',
  },
  {
    id: 'line_arrow',
    name: 'Arrow Line',
    category: 'lines',
    prst: 'straightConnector1',
    defaultWidth: 120,
    defaultHeight: 30,
    viewBox: '0 0 100 30',
    isLineOnly: true,
    generateSvgPath: () => 'M 4 15 H 86 M 74 6 L 96 15 L 74 24',
  },
  {
    id: 'line_double_arrow',
    name: 'Double Arrow Line',
    category: 'lines',
    prst: 'straightConnector1',
    defaultWidth: 120,
    defaultHeight: 30,
    viewBox: '0 0 100 30',
    isLineOnly: true,
    generateSvgPath: () => 'M 14 15 H 86 M 26 6 L 4 15 L 26 24 M 74 6 L 96 15 L 74 24',
  },
  {
    id: 'line_elbow_connector',
    name: 'Elbow Connector',
    category: 'lines',
    prst: 'bentConnector3',
    defaultWidth: 120,
    defaultHeight: 70,
    viewBox: '0 0 100 60',
    isLineOnly: true,
    generateSvgPath: () => 'M 4 10 H 50 V 50 H 96',
  },
  {
    id: 'line_elbow_arrow',
    name: 'Elbow Arrow Connector',
    category: 'lines',
    prst: 'bentConnector3',
    defaultWidth: 120,
    defaultHeight: 70,
    viewBox: '0 0 100 60',
    isLineOnly: true,
    generateSvgPath: () => 'M 4 10 H 50 V 50 H 86 M 74 41 L 96 50 L 74 59',
  },
  {
    id: 'line_elbow_double_arrow',
    name: 'Elbow Double Arrow Connector',
    category: 'lines',
    prst: 'bentConnector3',
    defaultWidth: 120,
    defaultHeight: 70,
    viewBox: '0 0 100 60',
    isLineOnly: true,
    generateSvgPath: () => 'M 14 10 H 50 V 50 H 86 M 26 2 L 4 10 L 26 18 M 74 41 L 96 50 L 74 59',
  },
  {
    id: 'line_curved_connector',
    name: 'Curved Connector',
    category: 'lines',
    prst: 'curvedConnector3',
    defaultWidth: 120,
    defaultHeight: 70,
    viewBox: '0 0 100 60',
    isLineOnly: true,
    generateSvgPath: () => 'M 4 10 C 50 10 50 50 96 50',
  },
  {
    id: 'line_curved_arrow',
    name: 'Curved Arrow Connector',
    category: 'lines',
    prst: 'curvedConnector3',
    defaultWidth: 120,
    defaultHeight: 70,
    viewBox: '0 0 100 60',
    isLineOnly: true,
    generateSvgPath: () => 'M 4 10 C 50 10 50 50 86 50 M 74 41 L 96 50 L 74 59',
  },
  {
    id: 'line_curved_double_arrow',
    name: 'Curved Double Arrow Connector',
    category: 'lines',
    prst: 'curvedConnector3',
    defaultWidth: 120,
    defaultHeight: 70,
    viewBox: '0 0 100 60',
    isLineOnly: true,
    generateSvgPath: () => 'M 14 10 C 50 10 50 50 86 50 M 26 2 L 4 10 L 26 18 M 74 41 L 96 50 L 74 59',
  },
  {
    id: 'line_curve',
    name: 'Curve',
    category: 'lines',
    prst: 'curvedConnector2',
    defaultWidth: 120,
    defaultHeight: 70,
    viewBox: '0 0 100 60',
    isLineOnly: true,
    generateSvgPath: () => 'M 4 50 Q 50 0 96 50',
  },
  {
    id: 'line_freeform',
    name: 'Freeform / Scribble',
    category: 'lines',
    prst: 'line',
    defaultWidth: 120,
    defaultHeight: 70,
    viewBox: '0 0 100 60',
    isLineOnly: true,
    generateSvgPath: () => 'M 4 30 Q 25 10 40 40 T 70 30 T 96 25',
  },
];

// Helper: Find shape by ID or preset name
export function findShapeDefinition(idOrPrst: string): ShapeDefinition | undefined {
  return (
    SHAPE_DEFINITIONS.find((s) => s.id === idOrPrst) ||
    SHAPE_DEFINITIONS.find((s) => s.prst === idOrPrst)
  );
}

// Category Titles matching Word 365
export const SHAPE_CATEGORY_TITLES: Record<ShapeCategory, string> = {
  basic: 'Basic shapes',
  arrows: 'Figured arrows',
  math: 'Math',
  flowchart: 'Charts',
  stars_ribbons: 'Stars & ribbons',
  callouts: 'Callouts',
  buttons: 'Buttons',
  rectangles: 'Rectangles',
  lines: 'Lines',
};

// Helper: Return regular polygon vertices normalized to 0..100
function regularPolygonVertices(n: number, rotOffset: number = -Math.PI / 2): { x: number; y: number }[] {
  const cx = 50;
  const cy = 50;
  const r = 46;
  const pts: { x: number; y: number }[] = [];
  for (let i = 0; i < n; i++) {
    const angle = rotOffset + (i * 2 * Math.PI) / n;
    pts.push({
      x: Math.round((cx + r * Math.cos(angle)) * 10) / 10,
      y: Math.round((cy + r * Math.sin(angle)) * 10) / 10,
    });
  }
  return pts;
}

// Helper: Return star vertices normalized to 0..100
function starVertices(points: number, outerR = 46, innerR = 20): { x: number; y: number }[] {
  const cx = 50;
  const cy = 50;
  const pts: { x: number; y: number }[] = [];
  const total = points * 2;
  for (let i = 0; i < total; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = -Math.PI / 2 + (i * Math.PI) / points;
    pts.push({
      x: Math.round((cx + r * Math.cos(angle)) * 10) / 10,
      y: Math.round((cy + r * Math.sin(angle)) * 10) / 10,
    });
  }
  return pts;
}

// Helper: Extract true coordinate vertices directly from any SVG path string
function extractPointsFromSvgPath(d: string): { x: number; y: number }[] {
  const pts: { x: number; y: number }[] = [];
  const cmdRegex = /([MLTCSQAZHV])([^MLTCSQAZHV]*)/gi;
  let match: RegExpExecArray | null;
  let curX = 0;
  let curY = 0;

  while ((match = cmdRegex.exec(d)) !== null) {
    const cmd = match[1];
    const upper = cmd.toUpperCase();
    const isRel = cmd !== upper;
    const nums = (match[2].match(/[-+]?\d*\.?\d+(?:e[-+]?\d+)?/gi) || []).map(Number);

    if (upper === 'M' || upper === 'L' || upper === 'T') {
      for (let i = 0; i < nums.length - 1; i += 2) {
        curX = isRel ? curX + nums[i] : nums[i];
        curY = isRel ? curY + nums[i + 1] : nums[i + 1];
        pts.push({ x: Math.round(curX * 10) / 10, y: Math.round(curY * 10) / 10 });
      }
    } else if (upper === 'H') {
      for (const n of nums) {
        curX = isRel ? curX + n : n;
        pts.push({ x: Math.round(curX * 10) / 10, y: Math.round(curY * 10) / 10 });
      }
    } else if (upper === 'V') {
      for (const n of nums) {
        curY = isRel ? curY + n : n;
        pts.push({ x: Math.round(curX * 10) / 10, y: Math.round(curY * 10) / 10 });
      }
    } else if (upper === 'C') {
      for (let i = 0; i < nums.length - 5; i += 6) {
        curX = isRel ? curX + nums[i + 4] : nums[i + 4];
        curY = isRel ? curY + nums[i + 5] : nums[i + 5];
        pts.push({ x: Math.round(curX * 10) / 10, y: Math.round(curY * 10) / 10 });
      }
    } else if (upper === 'Q' || upper === 'S') {
      for (let i = 0; i < nums.length - 3; i += 4) {
        curX = isRel ? curX + nums[i + 2] : nums[i + 2];
        curY = isRel ? curY + nums[i + 3] : nums[i + 3];
        pts.push({ x: Math.round(curX * 10) / 10, y: Math.round(curY * 10) / 10 });
      }
    } else if (upper === 'A') {
      for (let i = 0; i < nums.length - 6; i += 7) {
        curX = isRel ? curX + nums[i + 5] : nums[i + 5];
        curY = isRel ? curY + nums[i + 6] : nums[i + 6];
        pts.push({ x: Math.round(curX * 10) / 10, y: Math.round(curY * 10) / 10 });
      }
    }
  }

  return pts.filter((p, i) => i === 0 || Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y) > 2);
}

// Returns normalized 0..100 control vertices for Edit Points mode
export function getDefaultShapeEditPoints(shape: ShapeDefinition): { x: number; y: number }[] {
  const id = shape.id;
  const prst = shape.prst;

  // 1. Lines & Connectors
  if (shape.isLineOnly || shape.category === 'lines') {
    if (id === 'line_elbow_connector' || id === 'line_elbow_arrow' || id === 'line_elbow_double_arrow') {
      return [{ x: 4, y: 15 }, { x: 50, y: 15 }, { x: 50, y: 85 }, { x: 96, y: 85 }];
    }
    if (id === 'line_curved_connector' || id === 'line_curved_arrow' || id === 'line_curved_double_arrow') {
      return [{ x: 4, y: 15 }, { x: 35, y: 15 }, { x: 65, y: 85 }, { x: 96, y: 85 }];
    }
    return [{ x: 4, y: 50 }, { x: 96, y: 50 }];
  }

  // 2. Triangles & Polygons
  if (id === 'triangle' || prst === 'triangle') {
    return [{ x: 50, y: 4 }, { x: 96, y: 96 }, { x: 4, y: 96 }];
  }
  if (id === 'right_triangle' || prst === 'rtTriangle') {
    return [{ x: 4, y: 4 }, { x: 96, y: 96 }, { x: 4, y: 96 }];
  }
  if (id === 'diamond' || prst === 'diamond') {
    return [{ x: 50, y: 4 }, { x: 96, y: 50 }, { x: 50, y: 96 }, { x: 4, y: 50 }];
  }
  if (id === 'parallelogram' || prst === 'parallelogram') {
    return [{ x: 22, y: 4 }, { x: 96, y: 4 }, { x: 78, y: 96 }, { x: 4, y: 96 }];
  }
  if (id === 'trapezoid' || prst === 'trapezoid') {
    return [{ x: 24, y: 4 }, { x: 76, y: 4 }, { x: 96, y: 96 }, { x: 4, y: 96 }];
  }
  if (id === 'pentagon' || prst === 'pentagon') {
    return regularPolygonVertices(5);
  }
  if (id === 'hexagon' || prst === 'hexagon') {
    return regularPolygonVertices(6, 0);
  }
  if (id === 'heptagon' || prst === 'heptagon') {
    return regularPolygonVertices(7);
  }
  if (id === 'octagon' || prst === 'octagon') {
    return regularPolygonVertices(8, Math.PI / 8);
  }
  if (id === 'decagon' || prst === 'decagon') {
    return regularPolygonVertices(10);
  }
  if (id === 'dodecagon' || prst === 'dodecagon') {
    return regularPolygonVertices(12);
  }

  // 3. Arrows
  if (id === 'arrow_right' || prst === 'rightArrow') {
    return [{ x: 4, y: 32 }, { x: 60, y: 32 }, { x: 60, y: 10 }, { x: 96, y: 50 }, { x: 60, y: 90 }, { x: 60, y: 68 }, { x: 4, y: 68 }];
  }
  if (id === 'arrow_left' || prst === 'leftArrow') {
    return [{ x: 40, y: 10 }, { x: 4, y: 50 }, { x: 40, y: 90 }, { x: 40, y: 68 }, { x: 96, y: 68 }, { x: 96, y: 32 }, { x: 40, y: 32 }];
  }
  if (id === 'arrow_up' || prst === 'upArrow') {
    return [{ x: 50, y: 4 }, { x: 90, y: 40 }, { x: 68, y: 40 }, { x: 68, y: 96 }, { x: 32, y: 96 }, { x: 32, y: 40 }, { x: 10, y: 40 }];
  }
  if (id === 'arrow_down' || prst === 'downArrow') {
    return [{ x: 32, y: 4 }, { x: 68, y: 4 }, { x: 68, y: 60 }, { x: 90, y: 60 }, { x: 50, y: 96 }, { x: 10, y: 60 }, { x: 32, y: 60 }];
  }
  if (id === 'arrow_left_right' || prst === 'leftRightArrow') {
    return [
      { x: 30, y: 15 }, { x: 4, y: 50 }, { x: 30, y: 85 }, { x: 30, y: 65 },
      { x: 70, y: 65 }, { x: 70, y: 85 }, { x: 96, y: 50 }, { x: 70, y: 15 },
      { x: 70, y: 35 }, { x: 30, y: 35 },
    ];
  }
  if (id === 'arrow_up_down' || prst === 'upDownArrow') {
    return [
      { x: 50, y: 4 }, { x: 85, y: 30 }, { x: 65, y: 30 }, { x: 65, y: 70 },
      { x: 85, y: 70 }, { x: 50, y: 96 }, { x: 15, y: 70 }, { x: 35, y: 70 },
      { x: 35, y: 30 }, { x: 15, y: 30 },
    ];
  }
  if (id === 'chevron' || prst === 'chevron') {
    return [{ x: 4, y: 4 }, { x: 64, y: 4 }, { x: 96, y: 50 }, { x: 64, y: 96 }, { x: 4, y: 96 }, { x: 36, y: 50 }];
  }

  // 4. Stars
  if (id === 'star_4' || prst === 'star4') {
    return starVertices(4, 46, 20);
  }
  if (id === 'star_5' || prst === 'star5') {
    return starVertices(5, 46, 22);
  }
  if (id === 'star_6' || prst === 'star6') {
    return starVertices(6, 46, 26);
  }
  if (id === 'star_8' || prst === 'star8') {
    return starVertices(8, 46, 28);
  }
  if (id === 'star_12' || prst === 'star12') {
    return starVertices(12, 46, 32);
  }

  // 5. Symbols & Badges
  if (id === 'cross' || prst === 'plus') {
    return [
      { x: 35, y: 4 }, { x: 65, y: 4 }, { x: 65, y: 35 }, { x: 96, y: 35 },
      { x: 96, y: 65 }, { x: 65, y: 65 }, { x: 65, y: 96 }, { x: 35, y: 96 },
      { x: 35, y: 65 }, { x: 4, y: 65 }, { x: 4, y: 35 }, { x: 35, y: 35 },
    ];
  }
  if (id === 'heart' || prst === 'heart') {
    return [
      { x: 50, y: 25 }, { x: 75, y: 5 }, { x: 96, y: 25 }, { x: 90, y: 60 },
      { x: 50, y: 96 }, { x: 10, y: 60 }, { x: 4, y: 25 }, { x: 25, y: 5 },
    ];
  }
  if (id === 'oval' || id === 'circle' || prst === 'ellipse') {
    return [
      { x: 50, y: 4 }, { x: 82, y: 17 }, { x: 96, y: 50 }, { x: 82, y: 83 },
      { x: 50, y: 96 }, { x: 18, y: 83 }, { x: 4, y: 50 }, { x: 18, y: 17 },
    ];
  }
  if (id === 'round_rect' || prst === 'roundRect') {
    return [
      { x: 16, y: 4 }, { x: 84, y: 4 }, { x: 96, y: 16 }, { x: 96, y: 84 },
      { x: 84, y: 96 }, { x: 16, y: 96 }, { x: 4, y: 84 }, { x: 4, y: 16 },
    ];
  }

  // 6. Dynamic Path Extraction Fallback for ANY other shape in the library
  try {
    const rawPath = shape.generateSvgPath(100, 100);
    const parsedPts = extractPointsFromSvgPath(rawPath);
    if (parsedPts.length >= 3) {
      return parsedPts;
    }
  } catch {}

  // Standard rectangle 4 corners
  return [
    { x: 4, y: 4 },
    { x: 96, y: 4 },
    { x: 96, y: 96 },
    { x: 4, y: 96 },
  ];
}

// Generates complete, self-contained SVG for any shape
export function renderShapeSvg(
  shape: ShapeDefinition,
  options: {
    width?: number;
    height?: number;
    fill?: string;
    stroke?: string;
    strokeWidth?: number;
    text?: string;
    textColor?: string;
    fontSize?: number;
    fontFamily?: string;
    shadow?: boolean;
    customPoints?: { x: number; y: number }[];
    lineStart?: { x: number; y: number };
    lineEnd?: { x: number; y: number };
  } = {}
): string {
  const w = options.width || shape.defaultWidth;
  const h = options.height || shape.defaultHeight;
  const fill = shape.isLineOnly ? 'none' : options.fill || '#4472C4';
  const stroke = options.stroke || (shape.isLineOnly ? '#4472C4' : '#2F5597');
  const strokeWidth = options.strokeWidth !== undefined ? options.strokeWidth : (shape.isLineOnly ? 2 : 1.5);
  const text = options.text ?? shape.defaultText ?? '';
  const textColor = options.textColor || '#FFFFFF';
  const fontSize = options.fontSize || 14;
  const fontFamily = options.fontFamily || 'Segoe UI, Calibri, sans-serif';
  const shadow = options.shadow ?? true;

  const filterId = `shadow-${shape.id}-${Math.random().toString(36).slice(2, 6)}`;
  const filterDef = shadow && !shape.isLineOnly
    ? `<defs><filter id="${filterId}" x="-10%" y="-10%" width="130%" height="130%"><feDropShadow dx="1" dy="2" stdDeviation="2.5" flood-color="#000000" flood-opacity="0.18"/></filter></defs>`
    : '';

  // 1. Line Shapes (Straight line, Arrow, etc.)
  const isStraightLine =
    shape.id === 'line_straight' ||
    shape.id === 'line_arrow' ||
    shape.id === 'line_double_arrow' ||
    shape.prst === 'line' ||
    shape.prst === 'straightConnector1' ||
    Boolean(options.lineStart || options.lineEnd);

  if (shape.isLineOnly && isStraightLine) {
    const lx1 = options.lineStart?.x ?? 0;
    const ly1 = options.lineStart?.y ?? (h <= 4 ? h / 2 : 0);
    const lx2 = options.lineEnd?.x ?? w;
    const ly2 = options.lineEnd?.y ?? (h <= 4 ? h / 2 : h);
    const hasArrowEnd = shape.id.includes('arrow') || shape.prst?.includes('Connector');
    const hasArrowStart = shape.id.includes('double_arrow');
    const arrowMarkerId = `arrow-${shape.id}-${Math.random().toString(36).slice(2, 6)}`;
    const markerDef = hasArrowEnd || hasArrowStart
      ? `<defs><marker id="${arrowMarkerId}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="${stroke}" /></marker></defs>`
      : '';
    const startMarker = hasArrowStart ? `marker-start="url(#${arrowMarkerId})"` : '';
    const endMarker = hasArrowEnd ? `marker-end="url(#${arrowMarkerId})"` : '';

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" overflow="visible" style="overflow: visible;" class="word-shape-svg word-shape-line" data-shape-id="${shape.id}" data-shape-prst="${shape.prst}">${markerDef}<line x1="${lx1}" y1="${ly1}" x2="${lx2}" y2="${ly2}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linecap="round" ${startMarker} ${endMarker} /></svg>`;
  }

  // 2. Custom Points (Vertex Editing) or Preset Geometry
  const hasCustomPts = Array.isArray(options.customPoints) && options.customPoints.length >= 2;
  const path = hasCustomPts
    ? options.customPoints!
        .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
        .join(' ') + (shape.isLineOnly ? '' : ' Z')
    : shape.generateSvgPath(w, h);
  const effectiveViewBox = hasCustomPts ? '0 0 100 100' : shape.viewBox;
  const innerContent = !hasCustomPts && shape.renderInnerContent ? shape.renderInnerContent(w, h, fill, stroke, strokeWidth) : '';
  const filterAttr = shadow && !shape.isLineOnly ? `filter="url(#${filterId})"` : '';

  const textElement =
    shape.supportsText && text
      ? `<text x="50%" y="50%" text-anchor="middle" dominant-baseline="central" fill="${textColor}" font-family="${fontFamily}" font-size="${fontSize}px" font-weight="500">${escapeXml(
          text
        )}</text>`
      : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${effectiveViewBox}" width="${w}" height="${h}" preserveAspectRatio="none" class="word-shape-svg" data-shape-id="${shape.id}" data-shape-prst="${shape.prst}">${filterDef}<path d="${path}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round" stroke-linecap="round" ${filterAttr} />${innerContent}${textElement}</svg>`;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export interface DrawingShapeIllustrationOptions {
  id?: string;
  shapeId: string;
  shapeName?: string;
  width: number;
  height: number;
  x?: number;
  y?: number;
  wrapMode?: 'behind' | 'in_front' | 'square' | 'tight' | 'top_bottom' | 'inline';
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  text?: string;
  textColor?: string;
  fontSize?: number;
  fontFamily?: string;
  rotation?: number;
  flipH?: boolean;
  flipV?: boolean;
  opacity?: number;
  zIndex?: number;
  shadow?: boolean;
  customPoints?: { x: number; y: number }[];
  isCoverPageItem?: boolean;
}

export function createDrawingShapeIllustrationHtml(options: DrawingShapeIllustrationOptions): string {
  const shape = findShapeDefinition(options.shapeId) || SHAPE_DEFINITIONS[0];
  const id = options.id || `shape-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const w = options.width;
  const h = options.height;
  const fill = options.fill !== undefined ? options.fill : 'none';
  const stroke = options.stroke || 'none';
  const strokeWidth = options.strokeWidth !== undefined ? options.strokeWidth : 0;
  const wrapMode = options.wrapMode || 'behind';
  const x = options.x !== undefined ? options.x : 0;
  const y = options.y !== undefined ? options.y : 0;

  const svgHtml = renderShapeSvg(shape, {
    width: w,
    height: h,
    fill,
    stroke,
    strokeWidth,
    text: options.text,
    textColor: options.textColor,
    fontSize: options.fontSize,
    fontFamily: options.fontFamily,
    shadow: options.shadow ?? false,
    customPoints: options.customPoints,
  });

  const dataPayload = {
    shapeId: shape.id,
    shapeName: options.shapeName || shape.name,
    prst: shape.prst,
    category: shape.category,
    fill,
    stroke,
    strokeWidth,
    text: options.text,
    textColor: options.textColor,
    shadow: options.shadow ?? false,
    isCoverPageItem: options.isCoverPageItem ?? false,
    ...(options.customPoints ? { customPoints: options.customPoints } : {}),
  };

  const dataStr = encodeURIComponent(JSON.stringify(dataPayload));
  const vectorSvgStr = encodeURIComponent(svgHtml);
  const rotAttr = options.rotation ? ` data-rotation="${options.rotation}"` : '';
  const flipHAttr = options.flipH ? ' data-flip-h="true"' : '';
  const flipVAttr = options.flipV ? ' data-flip-v="true"' : '';
  const marginStyle = (wrapMode === 'behind' || wrapMode === 'in_front') ? 'margin: 0;' : 'margin: 16px auto;';

  return `<div class="doc-illustration doc-shape-wrapper" data-illustration-type="shape" data-illustration-id="${id}" data-illustration-data="${dataStr}" data-wrap="${wrapMode}" data-pos-x="${x}" data-pos-y="${y}"${rotAttr}${flipHAttr}${flipVAttr} data-vector-svg="${vectorSvgStr}" style="width: ${w}px; height: ${h}px; ${marginStyle}"><div class="doc-shape-wrapper" style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;">${svgHtml}</div></div>`;
}

export function renderGroupShapeHtml(blockOrIll: any, w: number, h: number): string {
  const children = blockOrIll.data?.children || [];
  const childrenSvg = children.map((c: any) => {
    const cx = (c.relX ?? 0) * w;
    const cy = (c.relY ?? 0) * h;
    const cw = Math.max(10, (c.relWidth ?? 1) * w);
    const ch = Math.max(10, (c.relHeight ?? 1) * h);
    const shapeDef = findShapeDefinition(c.data?.shapeId || c.data?.prst) || SHAPE_DEFINITIONS[0];
    const fill = c.data?.fill || '#4472C4';
    const stroke = c.data?.stroke || '#2F5597';
    const strokeWidth = c.data?.strokeWidth !== undefined ? c.data.strokeWidth : 1.5;
    const text = c.data?.text || '';
    const rot = c.rotation ? `transform="rotate(${c.rotation} ${cw / 2} ${ch / 2})"` : '';
    const childSvg = renderShapeSvg(shapeDef, {
      width: cw,
      height: ch,
      fill,
      stroke,
      strokeWidth,
      text,
      textColor: c.data?.textColor || '#FFFFFF',
      fontSize: c.data?.fontSize || 12,
      shadow: false,
      customPoints: c.data?.customPoints,
    });
    return `<g transform="translate(${cx.toFixed(1)}, ${cy.toFixed(1)})" ${rot}>${childSvg}</g>`;
  }).join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" class="word-shape-svg word-shape-group">${childrenSvg}</svg>`;
}

export function renderMergedShapeHtml(blockOrIll: any, w: number, h: number): string {
  const data = blockOrIll.data || {};
  const fill = data.fill || '#4472C4';
  const stroke = data.stroke || '#2F5597';
  const strokeWidth = data.strokeWidth !== undefined ? data.strokeWidth : 1.5;
  const fillRule = data.fillRule || (data.mergeMode === 'combine' ? 'evenodd' : 'nonzero');
  const origW = data.origWidth || w || 100;
  const origH = data.origHeight || h || 100;

  const children = data.sourceChildren || [];
  if (children.length > 0) {
    const childrenSvg = children.map((c: any) => {
      const cx = (c.relX ?? 0) * origW;
      const cy = (c.relY ?? 0) * origH;
      const cw = Math.max(10, (c.relWidth ?? 1) * origW);
      const ch = Math.max(10, (c.relHeight ?? 1) * origH);
      const shapeDef = findShapeDefinition(c.shapeId || c.prst || c.data?.shapeId) || SHAPE_DEFINITIONS[0];
      const rot = c.rotation ? `transform="rotate(${c.rotation} ${cw / 2} ${ch / 2})"` : '';
      const childSvg = renderShapeSvg(shapeDef, {
        width: cw,
        height: ch,
        fill,
        stroke,
        strokeWidth,
        text: '',
        shadow: false,
        customPoints: c.data?.customPoints,
      });
      return `<g transform="translate(${cx.toFixed(1)}, ${cy.toFixed(1)})" ${rot}>${childSvg}</g>`;
    }).join('');

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${origW} ${origH}" width="${w}" height="${h}" preserveAspectRatio="none" class="word-shape-svg word-shape-merged"><g fill-rule="${fillRule}">${childrenSvg}</g></svg>`;
  }

  const paths = data.paths || [];
  if (paths.length > 0) {
    const pathsSvg = paths.map((p: any) => {
      return `<path d="${p.d}" transform="translate(${p.offsetX || 0}, ${p.offsetY || 0}) scale(${p.scaleX || 1}, ${p.scaleY || 1})" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}" fill-rule="${fillRule}" stroke-linejoin="round" stroke-linecap="round" />`;
    }).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${origW} ${origH}" width="${w}" height="${h}" preserveAspectRatio="none" class="word-shape-svg word-shape-merged">${pathsSvg}</svg>`;
  }

  const unifiedD = data.unifiedD || '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${origW} ${origH}" width="${w}" height="${h}" preserveAspectRatio="none" class="word-shape-svg word-shape-merged"><path d="${unifiedD}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}" fill-rule="${fillRule}" stroke-linejoin="round" stroke-linecap="round" /></svg>`;
}
