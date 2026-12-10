/**
 * illustrationRasterizer.ts
 * High-fidelity rasterizer and OpenXML generator for Illustrations (SmartArt, Charts, Drawings, Icons).
 * Implements Microsoft Word techniques:
 * 1. High-DPI (2x retina) PNG rasterization for universal compatibility with MS Word, Google Docs, LibreOffice.
 * 2. Real OpenXML DrawingML and Chart/Diagram XML generation.
 */

import { SmartArtItem } from '../types/document';
import { generateSmartArtHtml, generateChartHtml } from './graphicsGenerators';
import { findShapeDefinition, renderShapeSvg, SHAPE_DEFINITIONS } from './shapeLibrary';
import { renderSignatureLineSvg } from './signatureLine';
import katex from 'katex';
import JSZip from 'jszip';

export interface IllustrationPayload {
  type: 'smartart' | 'chart' | 'drawing' | 'icon' | 'equation' | 'shape';
  id: string;
  width: number;
  height: number;
  html: string;
  data?: any;
}

const PNG_HEADER = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

/**
 * Checks if a Uint8Array starts with valid PNG magic bytes.
 */
export function isValidPng(bytes: Uint8Array): boolean {
  if (!bytes || bytes.length < 8) return false;
  for (let i = 0; i < 8; i++) {
    if (bytes[i] !== PNG_HEADER[i]) return false;
  }
  return true;
}

/**
 * Converts a base64 or URI-encoded data URL to a Uint8Array.
 */
export function dataUrlToUint8Array(dataUrl: string): Uint8Array {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) {
    throw new Error('Invalid data URL: missing comma');
  }
  const header = dataUrl.substring(0, commaIdx);
  const data = dataUrl.substring(commaIdx + 1);

  if (header.includes(';base64')) {
    const binary = atob(data);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } else {
    const decoded = decodeURIComponent(data);
    return new TextEncoder().encode(decoded);
  }
}

/**
 * Converts a Uint8Array to a base64 PNG data URL.
 */
export function uint8ArrayToPngDataUrl(bytes: Uint8Array): string {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return `data:image/png;base64,${btoa(binary)}`;
}

/**
 * Rasterizes an SVG string to PNG bytes at configurable DPI scale (default 2x) using HTML5 Canvas.
 */
export async function rasterizeSvgToPng(
  svgString: string,
  widthPx: number,
  heightPx: number,
  scale: number = 2
): Promise<{ bytes: Uint8Array; dataUrl: string }> {
  // Ensure SVG has proper attributes and namespaces
  let cleanSvg = svgString.trim();
  if (!cleanSvg.includes('xmlns="http://www.w3.org/2000/svg"')) {
    cleanSvg = cleanSvg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
  }
  if (!cleanSvg.includes('width=') || !cleanSvg.includes('height=')) {
    cleanSvg = cleanSvg.replace(
      '<svg',
      `<svg width="${widthPx}" height="${heightPx}" viewBox="0 0 ${widthPx} ${heightPx}"`
    );
  }

  // If in browser environment
  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    return new Promise((resolve) => {
      const img = new Image();
      const svgBlob = new Blob([cleanSvg], { type: 'image/svg+xml;charset=utf-8' });
      const blobUrl = URL.createObjectURL(svgBlob);

      img.onload = () => {
        try {
          const safeScale = Math.max(1, Math.min(4, Number(scale) || 2)); // 2x-4x high-DPI scale for crisp output in Word
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(widthPx * safeScale));
          canvas.height = Math.max(1, Math.round(heightPx * safeScale));
          const ctx = canvas.getContext('2d');

          if (ctx) {
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            // Clean white background for print compatibility in Word
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

            const dataUrl = canvas.toDataURL('image/png');
            URL.revokeObjectURL(blobUrl);
            const bytes = dataUrlToUint8Array(dataUrl);
            resolve({ bytes, dataUrl });
            return;
          }
        } catch (e) {
          console.warn('Canvas rasterize error, using fallback:', e);
        }
        URL.revokeObjectURL(blobUrl);
        // Fallback to minimal PNG
        const fallback = createFallbackPng(widthPx, heightPx);
        resolve(fallback);
      };

      img.onerror = () => {
        URL.revokeObjectURL(blobUrl);
        resolve(createFallbackPng(widthPx, heightPx));
      };

      img.src = blobUrl;
    });
  }

  return createFallbackPng(widthPx, heightPx);
}

/**
 * Rasterizes an arbitrary HTML/DOM illustration (e.g. SmartArt card grid) to PNG.
 */
export async function rasterizeHtmlIllustrationToPng(
  html: string,
  widthPx: number,
  heightPx: number
): Promise<{ bytes: Uint8Array; dataUrl: string }> {
  // If the HTML already contains an <img> with a data URL (like DrawingModal):
  const matchImg = html.match(/<img[^>]+src=["'](data:image\/png;base64,[^"']+)["']/i);
  if (matchImg && matchImg[1]) {
    const dataUrl = matchImg[1];
    const bytes = dataUrlToUint8Array(dataUrl);
    if (isValidPng(bytes)) {
      return { bytes, dataUrl };
    }
  }

  // If the HTML contains a pure SVG element:
  const matchSvg = html.match(/<svg[\s\S]*?<\/svg>/i);
  if (matchSvg) {
    return await rasterizeSvgToPng(matchSvg[0], widthPx, heightPx);
  }

  // Use SVG foreignObject wrapper to rasterize HTML to canvas
  const foreignSvg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${widthPx}" height="${heightPx}" viewBox="0 0 ${widthPx} ${heightPx}">
      <foreignObject width="100%" height="100%">
        <div xmlns="http://www.w3.org/1999/xhtml" style="width:${widthPx}px;height:${heightPx}px;background:#ffffff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;box-sizing:border-box;padding:8px;">
          ${html}
        </div>
      </foreignObject>
    </svg>
  `;

  return await rasterizeSvgToPng(foreignSvg, widthPx, heightPx);
}

/**
 * Universal rasterizer for any illustration block or DOM node.
 * Guaranteed to return a valid PNG starting with \x89PNG.
 */
export async function rasterizeIllustration(
  ill: IllustrationPayload
): Promise<{ bytes: Uint8Array; dataUrl: string }> {
  const w = Math.max(100, Math.round(ill.width || 540));
  const h = Math.max(60, Math.round(ill.height || 240));

  // 1. Drawing: Mermaid Diagram SVG, Signature Line vector SVG, or Freehand Canvas dataUrl
  if (ill.type === 'drawing') {
    if (ill.data?.kind === 'mermaid') {
      const rawSvg = ill.data?.svg || ill.html?.match(/<svg[\s\S]*?<\/svg>/i)?.[0] || '';
      if (rawSvg) {
        const dpiScale = Number(ill.data?.scale) || 3;
        return await rasterizeSvgToPng(rawSvg, w, h, dpiScale);
      }
    }
    if (ill.data?.kind === 'signature_line') {
      const svg = renderSignatureLineSvg(ill.data, w, h);
      return await rasterizeSvgToPng(svg, w, h);
    }
    if (ill.data?.dataUrl && ill.data.dataUrl.startsWith('data:image/png')) {
      const bytes = dataUrlToUint8Array(ill.data.dataUrl);
      if (isValidPng(bytes)) {
        return { bytes, dataUrl: ill.data.dataUrl };
      }
    }
  }

  // 2. Chart: Always generates razor-sharp SVG
  if (ill.type === 'chart') {
    const chartType = ill.data?.chartType || ill.data?.type || 'column';
    const chartTitle = ill.data?.title || 'Chart';
    const showLegend = ill.data?.showLegend ?? true;
    const legendPos = ill.data?.legendPosition || ill.data?.legendPos || 'right';
    const showDataLabels = ill.data?.showDataLabels ?? false;
    const chartData = ill.data?.chartData || (ill.data?.categories ? { categories: ill.data.categories, series: ill.data.series } : undefined);

    const svg = generateChartHtml(
      chartType,
      chartTitle,
      showLegend,
      legendPos,
      showDataLabels,
      Math.round(w * 0.75),
      Math.round(h * 0.75),
      chartData
    );
    return await rasterizeSvgToPng(svg, w, h);
  }

  // 3. SmartArt: Generate vector representation and rasterize
  if (ill.type === 'smartart') {
    const layout = ill.data?.layout || 'basic_list';
    const theme = ill.data?.theme || 'colorful';
    const items = ill.data?.items;

    // Check if HTML has svg or styled elements
    const htmlToUse = ill.html || generateSmartArtHtml(layout, theme, items, w, h);
    return await rasterizeHtmlIllustrationToPng(htmlToUse, w, h);
  }

  // 4. Equation: Render KaTeX if needed and rasterize
  if (ill.type === 'equation') {
    let htmlToUse = ill.html;
    if (!htmlToUse && ill.data?.latex) {
      try {
        const rendered = katex.renderToString(ill.data.latex, {
          displayMode: ill.data.displayMode ?? true,
          throwOnError: false,
        });
        htmlToUse = `<div style="text-align:center;font-size:18px;color:#000000;padding:12px 20px;">${rendered}</div>`;
      } catch (err) {
        console.warn('Failed to render KaTeX equation in rasterizer:', err);
      }
    }
    return await rasterizeHtmlIllustrationToPng(htmlToUse || '<div>Math Equation</div>', w, h);
  }

  // 5. Shape: Generate vector SVG and rasterize at 2x DPI
  if (ill.type === 'shape') {
    const shapeDef = findShapeDefinition(ill.data?.shapeId || ill.data?.prst) || SHAPE_DEFINITIONS[0];
    const svg = renderShapeSvg(shapeDef, {
      width: w,
      height: h,
      fill: ill.data?.fill || '#4472C4',
      stroke: ill.data?.stroke || '#2F5597',
      strokeWidth: ill.data?.strokeWidth ?? 1.5,
      text: ill.data?.text,
      shadow: ill.data?.shadow ?? true,
      customPoints: ill.data?.customPoints,
    });
    return await rasterizeSvgToPng(svg, w, h);
  }

  // 6. Icons or custom HTML
  return await rasterizeHtmlIllustrationToPng(ill.html, w, h);
}

/**
 * Creates a valid, lightweight 1x1 or sized PNG byte array as a fallback.
 */
export function createFallbackPng(width: number, height: number): { bytes: Uint8Array; dataUrl: string } {
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.min(width, 100));
    c.height = Math.max(1, Math.min(height, 50));
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#185ABD';
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '10px sans-serif';
      ctx.fillText('Illustration', 10, c.height / 2 + 3);
      const dataUrl = c.toDataURL('image/png');
      return { bytes: dataUrlToUint8Array(dataUrl), dataUrl };
    }
  }

  // Hardcoded minimal 1x1 transparent PNG bytes
  const minimalPng = new Uint8Array([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, // PNG Signature
    0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52, // IHDR chunk
    0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, // 1x1
    0x08, 0x06, 0x00, 0x00, 0x00, 0x1f, 0x15, 0xc4, 0x89,
    0x00, 0x00, 0x00, 0x0a, 0x49, 0x44, 0x41, 0x54, // IDAT chunk
    0x78, 0x9c, 0x63, 0x00, 0x01, 0x00, 0x00, 0x05, 0x00, 0x01, 0x0d, 0x0a, 0x2d, 0xb4,
    0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4e, 0x44, // IEND chunk
    0xae, 0x42, 0x60, 0x82,
  ]);

  return {
    bytes: minimalPng,
    dataUrl: uint8ArrayToPngDataUrl(minimalPng),
  };
}

/**
 * Generates an embedded Microsoft Excel Worksheet (.xlsx) binary package
 * backing the Chart data so it is 100% editable in MS Word, WordCraft, and Excel.
 */
export async function generateEmbeddedWorksheetXlsx(
  categories: string[],
  series: { name: string; values: number[] }[]
): Promise<Uint8Array> {
  const zip = new JSZip();

  // 1. [Content_Types].xml
  zip.file(
    '[Content_Types].xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>`
  );

  // 2. _rels/.rels
  zip.file(
    '_rels/.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`
  );

  // 3. xl/_rels/workbook.xml.rels
  zip.file(
    'xl/_rels/workbook.xml.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`
  );

  // 4. xl/workbook.xml
  zip.file(
    'xl/workbook.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="Sheet1" sheetId="1" r:id="rId1"/>
  </sheets>
</workbook>`
  );

  // 5. xl/styles.xml
  zip.file(
    'xl/styles.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="1"><font><name val="Calibri"/><sz val="11"/></font></fonts>
  <fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>
  <borders count="1"><border><left/><right/><top/><bottom/></border></borders>
  <cellStyleXfs count="1"><xf/></cellStyleXfs>
  <cellXfs count="1"><xf/></cellXfs>
</styleSheet>`
  );

  // 6. xl/worksheets/sheet1.xml
  const colLetter = (idx: number): string => String.fromCharCode(65 + idx); // 0 -> A, 1 -> B...
  let rowsXml = '';

  // Row 1: Header
  let r1Cells = `<c r="A1" t="inlineStr"><is><t>Category</t></is></c>`;
  series.forEach((s, sIdx) => {
    const ref = `${colLetter(sIdx + 1)}1`;
    r1Cells += `<c r="${ref}" t="inlineStr"><is><t>${s.name}</t></is></c>`;
  });
  rowsXml += `<row r="1">${r1Cells}</row>`;

  // Category Rows
  categories.forEach((cat, cIdx) => {
    const rowNum = cIdx + 2;
    let rowCells = `<c r="A${rowNum}" t="inlineStr"><is><t>${cat}</t></is></c>`;
    series.forEach((s, sIdx) => {
      const ref = `${colLetter(sIdx + 1)}${rowNum}`;
      const val = s.values[cIdx] !== undefined ? s.values[cIdx] : 0;
      rowCells += `<c r="${ref}"><v>${val}</v></c>`;
    });
    rowsXml += `<row r="${rowNum}">${rowCells}</row>`;
  });

  zip.file(
    'xl/worksheets/sheet1.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetData>
    ${rowsXml}
  </sheetData>
</worksheet>`
  );

  return await zip.generateAsync({ type: 'uint8array' });
}

/**
 * Generates real OpenXML `word/charts/chartX.xml` content for a Chart illustration.
 */
export function generateChartOpenXml(
  chartType: string,
  title: string,
  categories: string[],
  series: { name: string; values: number[]; color?: string }[],
  legendPosition: string = 'r'
): string {
  const openXmlTypeMap: Record<string, string> = {
    column: 'barChart',
    bar: 'barChart',
    line: 'lineChart',
    pie: 'pieChart',
    doughnut: 'doughnutChart',
    area: 'areaChart',
  };

  const DEFAULT_COLORS = ['4472C4', 'ED7D31', 'A5A5A5', 'FFC000', '5B9BD5', '70AD47'];
  const xmlChartTag = openXmlTypeMap[chartType] || 'barChart';
  const isHorizontalBar = chartType === 'bar';

  let seriesXml = '';
  series.forEach((s, idx) => {
    let catXml = '';
    categories.forEach((cat, cIdx) => {
      catXml += `<c:pt idx="${cIdx}"><c:v>${cat}</c:v></c:pt>`;
    });

    let valXml = '';
    s.values.forEach((val, vIdx) => {
      valXml += `<c:pt idx="${vIdx}"><c:v>${val}</c:v></c:pt>`;
    });

    const hex = (s.color || DEFAULT_COLORS[idx % DEFAULT_COLORS.length]).replace('#', '');
    const spPrXml = `
      <c:spPr>
        <a:solidFill>
          <a:srgbClr val="${hex}"/>
        </a:solidFill>
        <a:ln w="19050">
          <a:solidFill>
            <a:srgbClr val="${hex}"/>
          </a:solidFill>
        </a:ln>
      </c:spPr>
    `;

    seriesXml += `
      <c:ser>
        <c:idx val="${idx}"/>
        <c:order val="${idx}"/>
        <c:tx>
          <c:strRef>
            <c:strCache>
              <c:ptCount val="1"/>
              <c:pt idx="0"><c:v>${s.name}</c:v></c:pt>
            </c:strCache>
          </c:strRef>
        </c:tx>
        ${spPrXml}
        <c:cat>
          <c:strRef>
            <c:strCache>
              <c:ptCount val="${categories.length}"/>
              ${catXml}
            </c:strCache>
          </c:strRef>
        </c:cat>
        <c:val>
          <c:numRef>
            <c:numCache>
              <c:formatCode>General</c:formatCode>
              <c:ptCount val="${s.values.length}"/>
              ${valXml}
            </c:numCache>
          </c:numRef>
        </c:val>
      </c:ser>
    `;
  });

  const legPosMap: Record<string, string> = {
    top: 't',
    bottom: 'b',
    left: 'l',
    right: 'r',
    none: 'r',
  };
  const legPos = legPosMap[legendPosition] || 'r';

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <c:chart>
    <c:title>
      <c:tx>
        <c:rich>
          <a:bodyPr/>
          <a:lstStyle/>
          <a:p>
            <a:r>
              <a:t>${title || 'Chart'}</a:t>
            </a:r>
          </a:p>
        </c:rich>
      </c:tx>
      <c:layout/>
    </c:title>
    <c:plotArea>
      <c:layout/>
      <c:${xmlChartTag}>
        ${xmlChartTag === 'barChart' ? `<c:barDir val="${isHorizontalBar ? 'bar' : 'col'}"/>` : ''}
        <c:grouping val="clustered"/>
        ${seriesXml}
        ${xmlChartTag !== 'pieChart' && xmlChartTag !== 'doughnutChart' ? '<c:axId val="1"/><c:axId val="2"/>' : ''}
      </c:${xmlChartTag}>
      ${
        xmlChartTag !== 'pieChart' && xmlChartTag !== 'doughnutChart'
          ? `
        <c:catAx>
          <c:axId val="1"/>
          <c:scaling><c:orientation val="minMax"/></c:scaling>
          <c:axPos val="b"/>
          <c:crossAx val="2"/>
          <c:crosses val="autoZero"/>
        </c:catAx>
        <c:valAx>
          <c:axId val="2"/>
          <c:scaling><c:orientation val="minMax"/></c:scaling>
          <c:axPos val="l"/>
          <c:crossAx val="1"/>
          <c:crosses val="autoZero"/>
        </c:valAx>
      `
          : ''
      }
    </c:plotArea>
    ${
      legendPosition !== 'none'
        ? `
    <c:legend>
      <c:legendPos val="${legPos}"/>
      <c:layout/>
    </c:legend>
    `
        : ''
    }
    <c:plotVisOnly val="1"/>
  </c:chart>
  <c:externalData r:id="rId1">
    <c:autoUpdate val="0"/>
  </c:externalData>
</c:chartSpace>`;
}

/**
 * Generates real OpenXML `word/diagrams/dataX.xml` content for a SmartArt illustration.
 */
export function generateSmartArtOpenXml(layout: string, theme: string, items: SmartArtItem[]): string {
  let ptListXml = `<dgm:pt modelId="0" type="doc"><dgm:prSet phldr="0"/></dgm:pt>`;
  let cxnListXml = '';

  items.forEach((item, idx) => {
    const id = idx + 1;
    ptListXml += `
      <dgm:pt modelId="${id}" type="node">
        <dgm:prSet phldr="0"/>
        <dgm:t>
          <a:bodyPr/>
          <a:lstStyle/>
          <a:p>
            <a:r>
              <a:t>${item.text}</a:t>
            </a:r>
          </a:p>
        </dgm:t>
      </dgm:pt>
    `;

    // Parent connection from root
    cxnListXml += `
      <dgm:cxn modelId="${100 + id}" type="parOf" srcId="0" destId="${id}" srcOrd="0" destOrd="${idx}"/>
    `;

    // Sequential connection between nodes
    if (idx < items.length - 1) {
      cxnListXml += `
        <dgm:cxn modelId="${200 + id}" type="presOf" srcId="${id}" destId="${id + 1}" srcOrd="0" destOrd="0"/>
      `;
    }
  });

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<dgm:dataModel xmlns:dgm="http://schemas.openxmlformats.org/drawingml/2006/diagram" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">
  <dgm:ptLst>
    ${ptListXml}
  </dgm:ptLst>
  <dgm:cxnLst>
    ${cxnListXml}
  </dgm:cxnLst>
</dgm:dataModel>`;
}

/**
 * Generates companion `word/diagrams/layoutX.xml` for SmartArt layout definitions.
 */
export function generateSmartArtLayoutXml(layout: string): string {
  const normLayout = (layout || 'basic_list').replace(/_/g, '-');
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<dgm:layoutDef xmlns:dgm="http://schemas.openxmlformats.org/drawingml/2006/diagram" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" uniqueId="urn:microsoft.com/office/officeart/2005/8/layout/${normLayout}" title="${layout}">
  <dgm:title val="${layout}"/>
  <dgm:desc val="WordCraft / MS Word Layout"/>
</dgm:layoutDef>`;
}

/**
 * Generates companion `word/diagrams/colorsX.xml` for SmartArt color definitions.
 */
export function generateSmartArtColorsXml(theme: string): string {
  const normTheme = (theme || 'colorful').replace(/_/g, '-');
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<dgm:colorDef xmlns:dgm="http://schemas.openxmlformats.org/drawingml/2006/diagram" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" uniqueId="urn:microsoft.com/office/officeart/2005/8/colors/${normTheme}" title="${theme}">
  <dgm:title val="${theme}"/>
  <dgm:desc val="WordCraft / MS Word Color Theme"/>
</dgm:colorDef>`;
}

/**
 * Generates companion `word/diagrams/quickStyleX.xml` for SmartArt quick style definitions.
 */
export function generateSmartArtQuickStyleXml(): string {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<dgm:styleDef xmlns:dgm="http://schemas.openxmlformats.org/drawingml/2006/diagram" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" uniqueId="urn:microsoft.com/office/officeart/2005/8/quickstyle/simple1" title="Simple">
  <dgm:title val="Simple"/>
  <dgm:desc val="WordCraft / MS Word Style"/>
</dgm:styleDef>`;
}
