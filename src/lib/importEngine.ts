import mammoth from 'mammoth';

export interface ImportResult {
  title: string;
  htmlContent: string;
  rawText: string;
}

// 1. Import from .docx (Word OpenXML)
export async function importFromDocx(file: File): Promise<ImportResult> {
  const arrayBuffer = await file.arrayBuffer();
  const options = {
    styleMap: [
      "p[style-name='Heading 1'] => h1:fresh",
      "p[style-name='Heading 2'] => h2:fresh",
      "p[style-name='Heading 3'] => h3:fresh",
    ],
  };

  const result = await mammoth.convertToHtml({ arrayBuffer }, options);
  const htmlContent = result.value || '<p></p>';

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
