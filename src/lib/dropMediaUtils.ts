export type DroppedFileKind = 'document' | 'image' | 'unsupported';

export const IMAGE_EXTENSIONS = new Set([
  '.png',
  '.jpg',
  '.jpeg',
  '.gif',
  '.webp',
  '.svg',
  '.bmp',
  '.ico',
  '.avif',
]);

export const DOCUMENT_EXTENSIONS = new Set([
  '.docx',
  '.md',
  '.markdown',
  '.txt',
  '.html',
  '.htm',
]);

export function getFileExtension(fileName: string): string {
  const lower = (fileName || '').toLowerCase().trim();
  const dotIdx = lower.lastIndexOf('.');
  return dotIdx >= 0 ? lower.slice(dotIdx) : '';
}

export function classifyDroppedFile(file: File): DroppedFileKind {
  const ext = getFileExtension(file.name);
  if (IMAGE_EXTENSIONS.has(ext) || (file.type && file.type.toLowerCase().startsWith('image/'))) {
    return 'image';
  }
  if (DOCUMENT_EXTENSIONS.has(ext)) {
    return 'document';
  }
  return 'unsupported';
}

export function isExternalFileDrag(dataTransfer: DataTransfer | null | undefined): boolean {
  if (!dataTransfer || !dataTransfer.types) return false;
  const types = Array.from(dataTransfer.types);
  if (types.includes('application/x-signet-curly-tag')) return false;
  return types.includes('Files');
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string' && reader.result) {
        resolve(reader.result);
      } else {
        reject(new Error(`Could not read image data for "${file.name}".`));
      }
    };
    reader.onerror = () => reject(new Error(`Failed to read "${file.name}".`));
    reader.readAsDataURL(file);
  });
}

export async function readImageFileWithFittedSize(
  file: File,
  maxWidth = 440,
  maxHeight = 520
): Promise<{ src: string; width: number; height: number }> {
  const src = await readFileAsDataUrl(file);

  const dims = await new Promise<{ w: number; h: number }>((resolve) => {
    if (typeof Image === 'undefined') {
      resolve({ w: 350, h: 220 });
      return;
    }
    const img = new Image();
    const timer = setTimeout(() => resolve({ w: 350, h: 220 }), 1200);
    img.onload = () => {
      clearTimeout(timer);
      const natW = img.naturalWidth || 350;
      const natH = img.naturalHeight || 220;
      resolve({ w: natW, h: natH });
    };
    img.onerror = () => {
      clearTimeout(timer);
      resolve({ w: 350, h: 220 });
    };
    img.src = src;
  });

  let width = dims.w;
  let height = dims.h;
  if (width > maxWidth) {
    const scale = maxWidth / width;
    width = Math.round(width * scale);
    height = Math.round(height * scale);
  }
  if (height > maxHeight) {
    const scale = maxHeight / height;
    width = Math.round(width * scale);
    height = Math.round(height * scale);
  }

  return {
    src,
    width: Math.max(40, width),
    height: Math.max(40, height),
  };
}
