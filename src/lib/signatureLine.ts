/**
 * signatureLine.ts
 * Microsoft Word-compatible Signature Line data model, SVG vector renderer,
 * and helper utilities for OpenXML / DrawingML compatibility.
 */

export interface SignatureLineConfig {
  kind: 'signature_line';
  suggestedSigner: string;
  suggestedSignerTitle: string;
  suggestedSignerEmail?: string;
  instructions?: string;
  allowComments?: boolean;
  showSignDate?: boolean;
  isSigned?: boolean;
  signedBy?: string;
  signedAt?: string;
  signerComment?: string;
  /** Optional SVG path d string (or multiple space/semicolon separated d paths) from freehand ink pad */
  signaturePaths?: string[];
  signatureInkColor?: string;
}

function escapeXml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Generates an authentic Microsoft Word style Signature Line vector SVG.
 * Safe for inline HTML rendering and 2x retina PNG rasterization (<w:drawing>).
 */
export function renderSignatureLineSvg(
  config: Partial<SignatureLineConfig>,
  width: number = 340,
  height: number = 136
): string {
  const w = Math.max(220, Math.round(width));
  const h = Math.max(100, Math.round(height));

  const signer = (config.suggestedSigner || 'Signer Name').trim();
  const title = (config.suggestedSignerTitle || '').trim();
  const email = (config.suggestedSignerEmail || '').trim();
  const showDate = config.showSignDate ?? true;
  const isSigned = Boolean(config.isSigned && (config.signedBy?.trim() || (config.signaturePaths && config.signaturePaths.length > 0)));
  const signedBy = (config.signedBy || signer).trim();
  const signedAt = config.signedAt || new Date().toLocaleDateString();
  const inkColor = config.signatureInkColor || '#1E3A8A';
  const paths = Array.isArray(config.signaturePaths) ? config.signaturePaths : [];

  const baselineY = Math.round(h * 0.56);
  const leftPad = 18;
  const rightPad = w - 18;
  const lineStartX = leftPad + 22;

  const badgeXml = isSigned
    ? `<g>
        <rect x="${w - 86}" y="8" width="74" height="18" rx="4" fill="#ECFDF5" stroke="#10B981" stroke-width="0.9" />
        <text x="${w - 49}" y="20" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#047857">Signed &#x2713;</text>
      </g>`
    : `<g>
        <path d="M12 10 L18 10 L15 16 Z" fill="#185ABD" opacity="0.85" />
        <text x="24" y="16" font-family="Segoe UI, Arial, sans-serif" font-size="9" font-weight="600" fill="#64748B">Signature Line</text>
      </g>`;

  // Ink strokes drawn on a normalized 300x70 pad mapped cleanly above the baseline
  let signatureOverlay = '';
  if (isSigned) {
    if (paths.length > 0) {
      const scaleX = (rightPad - lineStartX) / 300;
      const scaleY = (baselineY - 24) / 70;
      const scale = Math.min(scaleX, scaleY);
      const offsetY = Math.max(18, baselineY - 70 * scale - 2);
      const pathEls = paths
        .map(
          (d) =>
            `<path d="${escapeXml(d)}" stroke="${escapeXml(inkColor)}" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round" />`
        )
        .join('');
      signatureOverlay = `<g transform="translate(${lineStartX}, ${offsetY}) scale(${scale.toFixed(3)})">${pathEls}</g>`;
    } else {
      signatureOverlay = `<text x="${lineStartX + 8}" y="${baselineY - 10}" font-family="Georgia, 'Brush Script MT', 'Segoe Script', cursive" font-style="italic" font-size="24" fill="${escapeXml(inkColor)}">${escapeXml(signedBy)}</text>`;
    }
  }

  const dateLineXml =
    isSigned && showDate
      ? `<text x="${rightPad}" y="${baselineY + 17}" text-anchor="end" font-family="Segoe UI, Arial, sans-serif" font-size="10" fill="#475569">${escapeXml(signedAt)}</text>`
      : '';

  const titleLineXml = title
    ? `<text x="${leftPad}" y="${baselineY + 32}" font-family="Segoe UI, Calibri, Arial, sans-serif" font-size="11" fill="#475569">${escapeXml(title)}</text>`
    : '';

  const emailOrComment = isSigned && config.signerComment
    ? config.signerComment
    : email;
  const subLineXml = emailOrComment
    ? `<text x="${leftPad}" y="${baselineY + (title ? 47 : 33)}" font-family="Segoe UI, Calibri, Arial, sans-serif" font-size="10" fill="#64748B">${escapeXml(emailOrComment)}</text>`
    : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <rect x="0.75" y="0.75" width="${w - 1.5}" height="${h - 1.5}" rx="4" fill="#FFFFFF" stroke="${isSigned ? '#94A3B8' : '#CBD5E1'}" stroke-width="1" />
  ${badgeXml}
  ${signatureOverlay}
  <text x="${leftPad}" y="${baselineY - 4}" font-family="Segoe UI, Arial, sans-serif" font-size="17" font-weight="700" fill="#334155">X</text>
  <line x1="${lineStartX}" y1="${baselineY}" x2="${rightPad}" y2="${baselineY}" stroke="#1E293B" stroke-width="1.35" />
  <text x="${leftPad}" y="${baselineY + 17}" font-family="Segoe UI, Calibri, Arial, sans-serif" font-size="12" font-weight="600" fill="#0F172A">${escapeXml(signer)}</text>
  ${dateLineXml}
  ${titleLineXml}
  ${subLineXml}
</svg>`;
}

export function buildSignatureLineHtml(config: SignatureLineConfig, width: number = 340, height: number = 136): string {
  const svg = renderSignatureLineSvg(config, width, height);
  return `<div class="doc-signature-line-wrapper" style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;">${svg}</div>`;
}
