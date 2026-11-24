/**
 * odtExport.ts
 * OASIS OpenDocument Text (.odt) generator for Lord's Words.
 * Compliant with OASIS OpenDocument v1.2 specification.
 * Directly opens without errors in Apache OpenOffice Writer, LibreOffice Writer,
 * Microsoft Word, and AbiWord.
 */

import JSZip from 'jszip';
import saveAs from 'file-saver';
import { promptSaveFileDialog } from '../services/fileDialogService';

export interface OdtExportOptions {
  margins?: { top: number; right: number; bottom: number; left: number };
  orientation?: 'portrait' | 'landscape';
  author?: string;
  download?: boolean;
}

/**
 * Escapes special XML characters.
 */
function escapeXml(str: string): string {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Extracts and maps CSS color to valid Hex or standard color string.
 */
function normalizeColor(colorStr: string): string | null {
  if (!colorStr || colorStr === 'inherit' || colorStr === 'transparent') return null;
  const c = colorStr.trim().toLowerCase();
  if (c.startsWith('#')) return c;
  const m = c.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (m) {
    const r = parseInt(m[1], 10).toString(16).padStart(2, '0');
    const g = parseInt(m[2], 10).toString(16).padStart(2, '0');
    const b = parseInt(m[3], 10).toString(16).padStart(2, '0');
    return `#${r}${g}${b}`;
  }
  return null;
}

/**
 * Converts HTML content into standard OASIS OpenDocument Text (.odt).
 */
export async function exportToOdt(
  title: string,
  htmlContent: string,
  options: OdtExportOptions = {}
): Promise<Blob> {
  const zip = new JSZip();

  // 1. mimetype: MUST be stored uncompressed as the first entry
  zip.file('mimetype', 'application/vnd.oasis.opendocument.text', { compression: 'STORE' });

  // 2. META-INF/manifest.xml
  const manifestXml = `<?xml version="1.0" encoding="UTF-8"?>
<manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.2">
  <manifest:file-entry manifest:full-path="/" manifest:version="1.2" manifest:media-type="application/vnd.oasis.opendocument.text"/>
  <manifest:file-entry manifest:full-path="content.xml" manifest:media-type="text/xml"/>
  <manifest:file-entry manifest:full-path="styles.xml" manifest:media-type="text/xml"/>
  <manifest:file-entry manifest:full-path="meta.xml" manifest:media-type="text/xml"/>
</manifest:manifest>`;
  zip.folder('META-INF')!.file('manifest.xml', manifestXml);

  // 3. meta.xml
  const safeTitle = escapeXml(title || 'Document');
  const now = new Date().toISOString();
  const metaXml = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-meta xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:meta="urn:oasis:names:tc:opendocument:xmlns:meta:1.0"
  xmlns:dc="http://purl.org/dc/elements/1.1/"
  office:version="1.2">
  <office:meta>
    <dc:title>${safeTitle}</dc:title>
    <dc:creator>${escapeXml(options.author || "Lord's Words User")}</dc:creator>
    <meta:generator>Lord's Words Word Processor 2.0</meta:generator>
    <meta:creation-date>${now}</meta:creation-date>
    <dc:date>${now}</dc:date>
  </office:meta>
</office:document-meta>`;
  zip.file('meta.xml', metaXml);

  // 4. styles.xml
  const isLandscape = options.orientation === 'landscape';
  const pageWidth = isLandscape ? '29.7cm' : '21.0cm';
  const pageHeight = isLandscape ? '21.0cm' : '29.7cm';
  const topMargin = options.margins?.top ? `${(options.margins.top / 96 * 2.54).toFixed(2)}cm` : '2.54cm';
  const rightMargin = options.margins?.right ? `${(options.margins.right / 96 * 2.54).toFixed(2)}cm` : '2.54cm';
  const bottomMargin = options.margins?.bottom ? `${(options.margins.bottom / 96 * 2.54).toFixed(2)}cm` : '2.54cm';
  const leftMargin = options.margins?.left ? `${(options.margins.left / 96 * 2.54).toFixed(2)}cm` : '2.54cm';

  const stylesXml = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-styles xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0"
  xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"
  xmlns:svg="urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0"
  office:version="1.2">
  <office:styles>
    <style:default-style style:family="paragraph">
      <style:paragraph-properties fo:margin-top="0cm" fo:margin-bottom="0.25cm" fo:line-height="115%"/>
      <style:text-properties fo:font-size="11pt" fo:font-family="Calibri" fo:color="#1E293B"/>
    </style:default-style>
    <style:style style:name="Standard" style:family="paragraph" style:class="text"/>
    <style:style style:name="Heading" style:family="paragraph" style:class="chapter">
      <style:paragraph-properties fo:margin-top="0.4cm" fo:margin-bottom="0.2cm" fo:keep-with-next="always"/>
      <style:text-properties fo:font-family="Calibri" fo:font-weight="bold"/>
    </style:style>
    <style:style style:name="Heading_1" style:family="paragraph" style:parent-style-name="Heading">
      <style:text-properties fo:font-size="20pt" fo:color="#185ABD" fo:font-weight="bold"/>
    </style:style>
    <style:style style:name="Heading_2" style:family="paragraph" style:parent-style-name="Heading">
      <style:text-properties fo:font-size="15pt" fo:color="#2E75B5" fo:font-weight="bold"/>
    </style:style>
    <style:style style:name="Heading_3" style:family="paragraph" style:parent-style-name="Heading">
      <style:text-properties fo:font-size="13pt" fo:color="#1F4E79" fo:font-weight="bold"/>
    </style:style>
    <style:style style:name="Heading_4" style:family="paragraph" style:parent-style-name="Heading">
      <style:text-properties fo:font-size="11pt" fo:color="#2E75B5" fo:font-weight="bold" fo:font-style="italic"/>
    </style:style>
    <style:style style:name="Heading_5" style:family="paragraph" style:parent-style-name="Heading">
      <style:text-properties fo:font-size="10pt" fo:color="#1F4E79" fo:font-weight="bold"/>
    </style:style>
    <style:style style:name="Heading_6" style:family="paragraph" style:parent-style-name="Heading">
      <style:text-properties fo:font-size="10pt" fo:color="#595959" fo:font-style="italic"/>
    </style:style>
  </office:styles>
  <office:automatic-styles>
    <style:page-layout style:name="pm1">
      <style:page-layout-properties
        fo:page-width="${pageWidth}"
        fo:page-height="${pageHeight}"
        style:print-orientation="${isLandscape ? 'landscape' : 'portrait'}"
        fo:margin-top="${topMargin}"
        fo:margin-bottom="${bottomMargin}"
        fo:margin-left="${leftMargin}"
        fo:margin-right="${rightMargin}"
      />
    </style:page-layout>
  </office:automatic-styles>
  <office:master-styles>
    <style:master-page style:name="Standard" style:page-layout-name="pm1"/>
  </office:master-styles>
</office:document-styles>`;
  zip.file('styles.xml', stylesXml);

  // 5. Build content.xml by parsing HTML DOM
  const parser = new DOMParser();
  const doc = parser.parseFromString(
    `<div id="__doc_root">${htmlContent || `<p>${title || 'Document'}</p>`}</div>`,
    'text/html'
  );
  const root = doc.getElementById('__doc_root') || doc.body;

  let styleCounter = 1;
  const autoStyles: string[] = [
    // Pre-registered basic inline styles
    `<style:style style:name="T_Bold" style:family="text"><style:text-properties fo:font-weight="bold"/></style:style>`,
    `<style:style style:name="T_Italic" style:family="text"><style:text-properties fo:font-style="italic"/></style:style>`,
    `<style:style style:name="T_Underline" style:family="text"><style:text-properties style:text-underline-style="solid" style:text-underline-width="auto" style:text-underline-color="font-color"/></style:style>`,
    `<style:style style:name="T_Strike" style:family="text"><style:text-properties style:text-line-through-style="solid"/></style:style>`,
    `<style:style style:name="T_Code" style:family="text"><style:text-properties fo:font-family="Consolas, monospace" fo:background-color="#F1F5F9"/></style:style>`,
    `<style:style style:name="P_Center" style:family="paragraph" style:parent-style-name="Standard"><style:paragraph-properties fo:text-align="center"/></style:style>`,
    `<style:style style:name="P_Right" style:family="paragraph" style:parent-style-name="Standard"><style:paragraph-properties fo:text-align="end"/></style:style>`,
    `<style:style style:name="P_Justify" style:family="paragraph" style:parent-style-name="Standard"><style:paragraph-properties fo:text-align="justify"/></style:style>`,
    `<style:style style:name="P_Blockquote" style:family="paragraph" style:parent-style-name="Standard"><style:paragraph-properties fo:margin-left="1cm" fo:margin-right="1cm" fo:border-left="0.06cm solid #185ABD" fo:padding-left="0.3cm"/><style:text-properties fo:font-style="italic" fo:color="#475569"/></style:style>`,
    `<style:style style:name="Table_Custom" style:family="table"><style:table-properties table:border-model="collapsing" fo:margin-top="0.3cm" fo:margin-bottom="0.3cm"/></style:style>`,
    `<style:style style:name="TableCell_Std" style:family="table-cell"><style:table-cell-properties fo:padding="0.2cm" fo:border="0.03cm solid #CBD5E1"/></style:style>`,
    `<style:style style:name="TableCell_Hdr" style:family="table-cell"><style:table-cell-properties fo:background-color="#F1F5F9" fo:padding="0.2cm" fo:border="0.03cm solid #CBD5E1"/></style:style>`,
  ];

  function createTextStyle(fontWeight?: string, fontStyle?: string, color?: string, fontSize?: string, bgColor?: string): string {
    const name = `T_${styleCounter++}`;
    let props = '';
    if (fontWeight) props += ` fo:font-weight="${fontWeight}"`;
    if (fontStyle) props += ` fo:font-style="${fontStyle}"`;
    if (color) props += ` fo:color="${color}"`;
    if (fontSize) props += ` fo:font-size="${fontSize}"`;
    if (bgColor) props += ` fo:background-color="${bgColor}"`;
    autoStyles.push(`<style:style style:name="${name}" style:family="text"><style:text-properties${props}/></style:style>`);
    return name;
  }

  function renderInline(node: Node): string {
    if (node.nodeType === Node.TEXT_NODE) {
      return escapeXml(node.textContent || '');
    }
    if (node.nodeType !== Node.ELEMENT_NODE) {
      return '';
    }

    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();

    if (tag === 'br') {
      return '<text:line-break/>';
    }

    if (tag === 'a') {
      const href = escapeXml(el.getAttribute('href') || '#');
      const inner = Array.from(el.childNodes).map(renderInline).join('');
      return `<text:a xlink:type="simple" xlink:href="${href}">${inner}</text:a>`;
    }

    let textStyleName: string | null = null;
    const isBold = tag === 'b' || tag === 'strong' || el.style.fontWeight === 'bold' || parseInt(el.style.fontWeight || '0', 10) >= 600;
    const isItalic = tag === 'i' || tag === 'em' || el.style.fontStyle === 'italic';
    const isUnderline = tag === 'u' || el.style.textDecoration?.includes('underline');
    const isStrike = tag === 's' || tag === 'strike' || tag === 'del' || el.style.textDecoration?.includes('line-through');
    const isCode = tag === 'code';

    const color = normalizeColor(el.style.color);
    const bgColor = normalizeColor(el.style.backgroundColor);
    const fontSize = el.style.fontSize;

    if (color || bgColor || fontSize) {
      textStyleName = createTextStyle(
        isBold ? 'bold' : undefined,
        isItalic ? 'italic' : undefined,
        color || undefined,
        fontSize || undefined,
        bgColor || undefined
      );
    } else if (isBold && !isItalic && !isUnderline && !isStrike) {
      textStyleName = 'T_Bold';
    } else if (isItalic && !isBold && !isUnderline && !isStrike) {
      textStyleName = 'T_Italic';
    } else if (isUnderline && !isBold && !isItalic) {
      textStyleName = 'T_Underline';
    } else if (isStrike) {
      textStyleName = 'T_Strike';
    } else if (isCode) {
      textStyleName = 'T_Code';
    } else if (isBold || isItalic || isUnderline) {
      textStyleName = createTextStyle(
        isBold ? 'bold' : undefined,
        isItalic ? 'italic' : undefined
      );
    }

    const inner = Array.from(el.childNodes).map(renderInline).join('');
    if (textStyleName) {
      return `<text:span text:style-name="${textStyleName}">${inner}</text:span>`;
    }
    return inner;
  }

  function renderBlock(node: Node): string {
    if (node.nodeType === Node.TEXT_NODE) {
      const t = (node.textContent || '').trim();
      return t ? `<text:p text:style-name="Standard">${escapeXml(t)}</text:p>` : '';
    }
    if (node.nodeType !== Node.ELEMENT_NODE) {
      return '';
    }

    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();

    // Headings
    if (/^h[1-6]$/.test(tag)) {
      const level = tag.substring(1);
      const inner = Array.from(el.childNodes).map(renderInline).join('');
      return `<text:h text:outline-level="${level}" text:style-name="Heading_${level}">${inner}</text:h>`;
    }

    // Blockquote
    if (tag === 'blockquote') {
      const inner = Array.from(el.childNodes).map(renderInline).join('');
      return `<text:p text:style-name="P_Blockquote">${inner}</text:p>`;
    }

    // Lists
    if (tag === 'ul' || tag === 'ol') {
      const items = Array.from(el.querySelectorAll(':scope > li'));
      let listXml = '<text:list>';
      for (const li of items) {
        const liInner = Array.from(li.childNodes).map(renderInline).join('');
        listXml += `<text:list-item><text:p text:style-name="Standard">${liInner}</text:p></text:list-item>`;
      }
      listXml += '</text:list>';
      return listXml;
    }

    // Tables
    if (tag === 'table') {
      const rows = Array.from(el.querySelectorAll('tr'));
      if (rows.length === 0) return '';
      let tableXml = `<table:table table:name="Table_${styleCounter++}" table:style-name="Table_Custom">`;
      const firstRowCells = Array.from(rows[0].querySelectorAll('td, th'));
      const colCount = Math.max(1, firstRowCells.length);
      tableXml += `<table:table-column table:number-columns-repeated="${colCount}"/>`;

      for (let r = 0; r < rows.length; r++) {
        const row = rows[r];
        tableXml += '<table:table-row>';
        const cells = Array.from(row.querySelectorAll(':scope > td, :scope > th'));
        for (let c = 0; c < cells.length; c++) {
          const cell = cells[c] as HTMLElement;
          const isHdr = cell.tagName.toLowerCase() === 'th' || r === 0;
          const cellStyle = isHdr ? 'TableCell_Hdr' : 'TableCell_Std';
          const inner = Array.from(cell.childNodes).map(renderInline).join('');
          tableXml += `<table:table-cell table:style-name="${cellStyle}" office:value-type="string">`;
          tableXml += `<text:p text:style-name="Standard">${inner || ' '}</text:p>`;
          tableXml += '</table:table-cell>';
        }
        tableXml += '</table:table-row>';
      }
      tableXml += '</table:table>';
      return tableXml;
    }

    // Paragraphs and containers
    if (tag === 'p' || tag === 'div' || tag === 'section') {
      // Check for nested block elements
      const hasBlockChildren = Array.from(el.children).some((c) =>
        ['p', 'div', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'table', 'ul', 'ol', 'blockquote'].includes(
          c.tagName.toLowerCase()
        )
      );
      if (hasBlockChildren) {
        return Array.from(el.childNodes).map(renderBlock).join('');
      }

      let pStyle = 'Standard';
      const textAlign = el.style.textAlign;
      if (textAlign === 'center') pStyle = 'P_Center';
      else if (textAlign === 'right' || textAlign === 'end') pStyle = 'P_Right';
      else if (textAlign === 'justify') pStyle = 'P_Justify';

      const inner = Array.from(el.childNodes).map(renderInline).join('');
      return `<text:p text:style-name="${pStyle}">${inner || ' '}</text:p>`;
    }

    // Fallback inline container
    const inner = Array.from(el.childNodes).map(renderInline).join('');
    return inner ? `<text:p text:style-name="Standard">${inner}</text:p>` : '';
  }

  const bodyContent = Array.from(root.childNodes).map(renderBlock).join('\n');

  const contentXml = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0"
  xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"
  xmlns:xlink="http://www.w3.org/1999/xlink"
  office:version="1.2">
  <office:automatic-styles>
    ${autoStyles.join('\n    ')}
  </office:automatic-styles>
  <office:body>
    <office:text>
      ${bodyContent || `<text:p text:style-name="Standard">${safeTitle}</text:p>`}
    </office:text>
  </office:body>
</office:document-content>`;

  zip.file('content.xml', contentXml);

  const finalBlob = await zip.generateAsync({
    type: 'blob',
    mimeType: 'application/vnd.oasis.opendocument.text',
    compression: 'DEFLATE',
  });

  const sanitizedTitle = (title || 'Untitled document').trim();
  if (options.download !== false) {
    await promptSaveFileDialog({
      defaultName: `${sanitizedTitle}.odt`,
      extension: 'odt',
      filterDescription: 'OpenDocument Text',
      mimeType: 'application/vnd.oasis.opendocument.text',
      data: finalBlob,
    });
  }

  return finalBlob;
}
