import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
} from 'docx';
import saveAs from 'file-saver';

// Helper: Parse HTML DOM into docx elements
function convertHtmlToDocxElements(html: string): (Paragraph | Table)[] {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const elements: (Paragraph | Table)[] = [];

  const bodyChildren = Array.from(doc.body.children);

  // If no block children, handle text
  if (bodyChildren.length === 0) {
    elements.push(
      new Paragraph({
        children: [new TextRun(doc.body.textContent || '')],
      })
    );
    return elements;
  }

  bodyChildren.forEach((child) => {
    const tagName = child.tagName.toLowerCase();

    // Headings
    if (tagName === 'h1') {
      elements.push(
        new Paragraph({
          text: child.textContent || '',
          heading: HeadingLevel.HEADING_1,
          spacing: { before: 240, after: 120 },
        })
      );
    } else if (tagName === 'h2') {
      elements.push(
        new Paragraph({
          text: child.textContent || '',
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 200, after: 100 },
        })
      );
    } else if (tagName === 'h3') {
      elements.push(
        new Paragraph({
          text: child.textContent || '',
          heading: HeadingLevel.HEADING_3,
          spacing: { before: 160, after: 80 },
        })
      );
    }
    // Lists
    else if (tagName === 'ul' || tagName === 'ol') {
      const isOrdered = tagName === 'ol';
      const items = Array.from(child.children);
      items.forEach((item, index) => {
        elements.push(
          new Paragraph({
            children: [
              new TextRun(
                isOrdered ? `${index + 1}. ${item.textContent || ''}` : `• ${item.textContent || ''}`
              ),
            ],
            indent: { left: 720 },
            spacing: { before: 60, after: 60 },
          })
        );
      });
    }
    // Blockquote
    else if (tagName === 'blockquote') {
      elements.push(
        new Paragraph({
          children: [
            new TextRun({
              text: child.textContent || '',
              italics: true,
              color: '555555',
            }),
          ],
          indent: { left: 720, right: 720 },
          spacing: { before: 120, after: 120 },
        })
      );
    }
    // Tables
    else if (tagName === 'table') {
      const rows: TableRow[] = [];
      const trElements = Array.from(child.querySelectorAll('tr'));

      trElements.forEach((tr) => {
        const cells: TableCell[] = [];
        const cellNodes = Array.from(tr.querySelectorAll('th, td'));

        cellNodes.forEach((cellNode) => {
          const isHeader = cellNode.tagName.toLowerCase() === 'th';
          cells.push(
            new TableCell({
              children: [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: cellNode.textContent?.trim() || '',
                      bold: isHeader,
                    }),
                  ],
                }),
              ],
              shading: isHeader ? { fill: 'F3F2F1' } : undefined,
              margins: { top: 120, bottom: 120, left: 160, right: 160 },
            })
          );
        });

        if (cells.length > 0) {
          rows.push(new TableRow({ children: cells }));
        }
      });

      if (rows.length > 0) {
        elements.push(
          new Table({
            rows,
            width: { size: 100, type: WidthType.PERCENTAGE },
          })
        );
      }
    }
    // Paragraphs and fallback
    else {
      const textRuns: TextRun[] = [];

      // Extract child nodes with bold, italic, underline awareness
      child.childNodes.forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE) {
          textRuns.push(new TextRun({ text: node.textContent || '' }));
        } else if (node.nodeType === Node.ELEMENT_NODE) {
          const el = node as HTMLElement;
          const tag = el.tagName.toLowerCase();
          const isBold = tag === 'strong' || tag === 'b' || el.style.fontWeight === 'bold';
          const isItalic = tag === 'em' || tag === 'i' || el.style.fontStyle === 'italic';
          const isUnderline = tag === 'u' || el.style.textDecoration.includes('underline');

          textRuns.push(
            new TextRun({
              text: el.textContent || '',
              bold: isBold,
              italics: isItalic,
              underline: isUnderline ? {} : undefined,
            })
          );
        }
      });

      // Check alignment from inline style
      let alignment: (typeof AlignmentType)[keyof typeof AlignmentType] = AlignmentType.LEFT;
      const htmlEl = child as HTMLElement;
      if (htmlEl.style?.textAlign === 'center') alignment = AlignmentType.CENTER;
      if (htmlEl.style?.textAlign === 'right') alignment = AlignmentType.RIGHT;
      if (htmlEl.style?.textAlign === 'justify') alignment = AlignmentType.JUSTIFIED;

      elements.push(
        new Paragraph({
          children: textRuns.length > 0 ? textRuns : [new TextRun(child.textContent || '')],
          alignment,
          spacing: { before: 80, after: 80, line: 360 },
        })
      );
    }
  });

  return elements;
}

// 1. Export as Native Microsoft Word (.docx)
export async function exportToDocx(title: string, htmlContent: string) {
  try {
    const docxChildren = convertHtmlToDocxElements(htmlContent);

    const doc = new Document({
      sections: [
        {
          properties: {
            page: {
              margin: {
                top: 1440, // 1 inch = 1440 twips
                right: 1440,
                bottom: 1440,
                left: 1440,
              },
            },
          },
          children: docxChildren,
        },
      ],
    });

    const blob = await Packer.toBlob(doc);
    const sanitizedTitle = (title || 'Document').replace(/[^a-zA-Z0-9_-]/g, '_');
    saveAs(blob, `${sanitizedTitle}.docx`);
    return true;
  } catch (err) {
    console.error('Error exporting to .docx:', err);
    throw err;
  }
}

// 2. Export as PDF (.pdf) via High-Fidelity Print Engine
export function exportToPdf(title: string) {
  const originalTitle = document.title;
  document.title = title || 'Document';
  window.print();
  document.title = originalTitle;
}

// 3. Export as OpenDocument Text (.odt)
export function exportToOdt(title: string, htmlContent: string) {
  // Convert HTML content into clean OpenDocument XML document representation
  const odtXmlContent = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0"
  office:version="1.2">
  <office:body>
    <office:text>
      <text:h text:outline-level="1">${title}</text:h>
      <text:p>${htmlContent.replace(/<[^>]*>?/gm, ' ')}</text:p>
    </office:text>
  </office:body>
</office:document-content>`;

  const blob = new Blob([odtXmlContent], { type: 'application/vnd.oasis.opendocument.text;charset=utf-8' });
  const sanitizedTitle = (title || 'Document').replace(/[^a-zA-Z0-9_-]/g, '_');
  saveAs(blob, `${sanitizedTitle}.odt`);
}

// 4. Export as Plain Text (.txt)
export function exportToTxt(title: string, htmlContent: string) {
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = htmlContent;
  const plainText = tempDiv.innerText || tempDiv.textContent || '';
  const blob = new Blob([plainText], { type: 'text/plain;charset=utf-8' });
  const sanitizedTitle = (title || 'Document').replace(/[^a-zA-Z0-9_-]/g, '_');
  saveAs(blob, `${sanitizedTitle}.txt`);
}

// 5. Export as Web Page / HTML (.html)
export function exportToHtml(title: string, htmlContent: string) {
  const fullHtml = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${title}</title>
  <style>
    body {
      font-family: 'Segoe UI', Calibri, Arial, sans-serif;
      max-width: 800px;
      margin: 40px auto;
      padding: 20px;
      line-height: 1.6;
      color: #333;
    }
    h1 { color: #185ABD; font-size: 24pt; }
    h2 { color: #2B579A; font-size: 18pt; }
    table { width: 100%; border-collapse: collapse; margin: 1em 0; }
    th, td { border: 1px solid #ddd; padding: 8px 12px; }
    th { background: #f5f5f5; }
    blockquote { border-left: 3px solid #185ABD; margin: 0; padding-left: 16px; color: #666; font-style: italic; }
  </style>
</head>
<body>
  ${htmlContent}
</body>
</html>`;

  const blob = new Blob([fullHtml], { type: 'text/html;charset=utf-8' });
  const sanitizedTitle = (title || 'Document').replace(/[^a-zA-Z0-9_-]/g, '_');
  saveAs(blob, `${sanitizedTitle}.html`);
}
