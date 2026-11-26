import mammoth from 'mammoth';
import { parseOpenXmlDocx } from './docxOpenXmlImporter';

export interface ImportResult {
  title: string;
  htmlContent: string;
  rawText: string;
  metadata?: {
    margins?: { top: number; right: number; bottom: number; left: number };
    orientation?: 'portrait' | 'landscape';
    pageSize?: string;
    columns?: number;
    columnLineBetween?: boolean;
    headerText?: string;
    showHeader?: boolean;
    footerText?: string;
    showFooter?: boolean;
    pageNumberFormat?: 'none' | 'number_only' | 'page_x' | 'page_x_of_y' | 'dashes' | 'roman';
    pageNumberPosition?: 'left' | 'center' | 'right';
    isProtected?: boolean;
    pageBorder?: any;
  };
}

// 1. Import from .docx (Word OpenXML)
export async function importFromDocx(file: File): Promise<ImportResult> {
  // Primary: Native high-fidelity OpenXML parser implementing Microsoft Word techniques
  try {
    const openXmlResult = await parseOpenXmlDocx(file, file.name);
    if (openXmlResult.htmlContent && openXmlResult.htmlContent.trim().length > 0) {
      return openXmlResult;
    }
  } catch (err) {
    console.warn('Native OpenXML parsing encountered error, falling back to mammoth:', err);
  }

  // Graceful fallback to mammoth
  const arrayBuffer = await file.arrayBuffer();
  const options = {
    styleMap: [
      "p[style-name='Heading 1'] => h1:fresh",
      "p[style-name='Heading 2'] => h2:fresh",
      "p[style-name='Heading 3'] => h3:fresh",
    ],
  };

  const result = await mammoth.convertToHtml({ arrayBuffer }, options);
  let htmlContent = result.value || '<p></p>';

  // Rehydrate illustrations from mammoth images if alt metadata exists
  try {
    const tempDoc = new DOMParser().parseFromString(htmlContent, 'text/html');
    const imgs = Array.from(tempDoc.querySelectorAll('img'));
    for (const img of imgs) {
      const alt = img.getAttribute('alt') || '';
      if (alt.startsWith('__ILLUSTRATION__:')) {
        try {
          const metaStr = decodeURIComponent(alt.slice('__ILLUSTRATION__:'.length));
          const meta = JSON.parse(metaStr);
          const div = tempDoc.createElement('div');
          div.className = `doc-illustration ${meta.type === 'smartart' ? 'smartart-container' : meta.type === 'chart' ? 'chart-container' : 'doc-drawing-wrapper'}`;
          div.setAttribute('data-illustration-type', meta.type);
          div.setAttribute('data-illustration-id', meta.id || `ill-${Date.now()}`);
          div.setAttribute('data-illustration-data', encodeURIComponent(JSON.stringify(meta.data || {})));
          div.style.width = `${meta.width || 540}px`;
          div.style.height = `${meta.height || 240}px`;
          div.innerHTML = meta.html || `<img src="${img.src}" alt="${meta.type}" />`;
          img.parentNode?.replaceChild(div, img);
        } catch (e) {
          console.warn('Failed to rehydrate illustration from docx image alt:', e);
        }
      } else if (alt.includes('Drawing Canvas')) {
        const div = tempDoc.createElement('div');
        div.className = 'doc-illustration doc-drawing-wrapper';
        div.setAttribute('data-illustration-type', 'drawing');
        div.setAttribute('data-illustration-id', `drawing-${Date.now()}`);
        div.style.width = '500px';
        div.style.height = '300px';
        div.innerHTML = `<img src="${img.src}" alt="Drawing Canvas" style="max-width:100%;height:auto;border-radius:4px;" />`;
        img.parentNode?.replaceChild(div, img);
      }
    }
    htmlContent = tempDoc.body.innerHTML;
  } catch (err) {
    console.warn('Error during illustration rehydration:', err);
  }

  // Derive plain text
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = htmlContent;
  const rawText = tempDiv.innerText || tempDiv.textContent || '';

  const cleanTitle = file.name.replace(/\.[^/.]+$/, '');

  return {
    title: cleanTitle,
    htmlContent,
    rawText,
  };
}

// 2. Import from Plain Text (.txt) or Markdown
export async function importFromText(file: File): Promise<ImportResult> {
  const text = await file.text();
  // Convert lines into paragraphs
  const paragraphs = text
    .split(/\r?\n\r?\n/)
    .filter((para) => para.trim().length > 0)
    .map((para) => `<p>${para.replace(/\r?\n/g, '<br/>')}</p>`)
    .join('');

  const cleanTitle = file.name.replace(/\.[^/.]+$/, '');

  return {
    title: cleanTitle,
    htmlContent: paragraphs || `<p>${text}</p>`,
    rawText: text,
  };
}

// 3. Import from HTML (.html or .htm)
export async function importFromHtml(file: File): Promise<ImportResult> {
  const fullHtml = await file.text();
  const parser = new DOMParser();
  const doc = parser.parseFromString(fullHtml, 'text/html');

  const title = doc.querySelector('title')?.textContent || file.name.replace(/\.[^/.]+$/, '');
  const htmlContent = doc.body.innerHTML || '<p></p>';
  const rawText = doc.body.innerText || doc.body.textContent || '';

  return {
    title,
    htmlContent,
    rawText,
  };
}

// Universal Import Dispatcher
export async function importDocumentFile(file: File): Promise<ImportResult> {
  const lowerName = file.name.toLowerCase();

  if (lowerName.endsWith('.docx')) {
    return await importFromDocx(file);
  } else if (lowerName.endsWith('.html') || lowerName.endsWith('.htm')) {
    return await importFromHtml(file);
  } else {
    // Treat .txt, .odt, or generic as text
    return await importFromText(file);
  }
}
