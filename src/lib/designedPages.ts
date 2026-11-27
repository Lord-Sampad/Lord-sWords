/**
 * designedPages.ts
 * Microsoft Word-compatible Designed Pages, Cover Pages, and Side Designs.
 * Formatted with standard OpenXML-compatible HTML structures and genuine Drawing Objects (illustrations)
 * with functional bracketed placeholders ([Document Title], [Author], etc.) and no dummy prefilled text.
 */

import { createDrawingShapeIllustrationHtml } from './shapeLibrary';

export interface DesignedPageLayout {
  id: string;
  name: string;
  category: 'cover' | 'sidebar' | 'accent' | 'frame';
  description: string;
  accentColor: string;
  badge: string;
  htmlContent: string;
}

export const DESIGNED_PAGES: DesignedPageLayout[] = [
  {
    id: 'sideline',
    name: 'Sideline (Sidebar Accent)',
    category: 'cover',
    description: 'Full-height colored vertical left sidebar stripe with styled title card, abstract box, and metadata.',
    accentColor: '#185ABD',
    badge: 'Classic Word',
    htmlContent: `<div data-cover-page="true" class="docx-cover-page" style="margin-bottom: 24px; position: relative;">
${createDrawingShapeIllustrationHtml({
  shapeId: 'rect',
  shapeName: 'Sideline Vertical Stripe',
  width: 28,
  height: 980,
  x: 48,
  y: 36,
  wrapMode: 'behind',
  fill: '#185ABD',
  stroke: 'none',
  isCoverPageItem: true,
})}
${createDrawingShapeIllustrationHtml({
  shapeId: 'round_rect',
  shapeName: 'Organization Badge',
  width: 150,
  height: 32,
  x: 104,
  y: 64,
  wrapMode: 'behind',
  fill: '#EFF6FF',
  stroke: '#185ABD',
  strokeWidth: 1.2,
  isCoverPageItem: true,
})}
<table style="width: 100%; border-collapse: collapse; border: none;">
  <tr>
    <td style="width: 12%; vertical-align: top; border: none; padding: 20px 8px;">
      <p style="font-size: 8.5pt; color: #FFFFFF; font-weight: bold; text-align: center; writing-mode: vertical-rl; transform: rotate(180deg); letter-spacing: 2px; margin: 40px 0 0 0;">[ORGANIZATION]</p>
    </td>
    <td style="width: 88%; vertical-align: top; border: none; padding: 36px 30px;">
      <p style="font-size: 11pt; color: #185ABD; font-weight: bold; text-transform: uppercase; letter-spacing: 1.5px; margin: 0 0 16px 0;">[COMPANY OR INSTITUTION]</p>
      <h1 style="font-size: 32pt; font-weight: 800; color: #0F172A; line-height: 1.15; margin: 0 0 12px 0;">[DOCUMENT TITLE]</h1>
      <p style="font-size: 14pt; color: #64748B; font-weight: 500; margin: 0 0 32px 0;">[Document Subtitle or Project Category]</p>
      <table style="width: 100%; border-collapse: collapse; background-color: #F8FAFC; border-left: 4px solid #185ABD; margin: 24px 0;">
        <tr>
          <td style="padding: 16px 20px; border: none;">
            <p style="font-size: 10.5pt; color: #334155; line-height: 1.6; margin: 0;"><em>[Type a brief abstract or summary of the document here. An abstract is a concise overview that outlines the purpose, strategic objectives, and key takeaways of the document.]</em></p>
          </td>
        </tr>
      </table>
      <div style="margin-top: 48px; border-top: 1px solid #E2E8F0; padding-top: 20px;">
        <p style="font-size: 10pt; color: #475569; margin: 0 0 4px 0;"><strong>Author:</strong> [Your Name]</p>
        <p style="font-size: 10pt; color: #475569; margin: 0 0 4px 0;"><strong>Date:</strong> [Date]</p>
        <p style="font-size: 10pt; color: #475569; margin: 0;"><strong>Department:</strong> [Department / Division]</p>
      </div>
    </td>
  </tr>
</table>
</div>
<hr style="page-break-after: always; border: none; border-top: 1px dashed #CBD5E1; margin: 30px 0;" data-page-break="true" />
<p><br/></p>`,
  },
  {
    id: 'banded',
    name: 'Banded (Modern Ribbons)',
    category: 'cover',
    description: 'Bold horizontal header and footer color bands with contrasting accent stripes and clean canvas.',
    accentColor: '#0F766E',
    badge: 'Executive',
    htmlContent: `<div data-cover-page="true" class="docx-cover-page" style="margin-bottom: 24px; position: relative;">
${createDrawingShapeIllustrationHtml({
  shapeId: 'rect',
  shapeName: 'Header Banner',
  width: 816,
  height: 140,
  x: 0,
  y: 0,
  wrapMode: 'behind',
  fill: '#0F766E',
  stroke: 'none',
  isCoverPageItem: true,
})}
${createDrawingShapeIllustrationHtml({
  shapeId: 'rect',
  shapeName: 'Accent Gold Stripe',
  width: 816,
  height: 6,
  x: 0,
  y: 140,
  wrapMode: 'behind',
  fill: '#F59E0B',
  stroke: 'none',
  isCoverPageItem: true,
})}
${createDrawingShapeIllustrationHtml({
  shapeId: 'rect',
  shapeName: 'Footer Band',
  width: 816,
  height: 52,
  x: 0,
  y: 950,
  wrapMode: 'behind',
  fill: '#111827',
  stroke: 'none',
  isCoverPageItem: true,
})}
<table style="width: 100%; border-collapse: collapse; margin-bottom: 36px; border: none;">
  <tr>
    <td style="padding: 28px 32px; border: none;">
      <p style="font-size: 10pt; color: #99F6E4; font-weight: bold; text-transform: uppercase; letter-spacing: 1.5px; margin: 0 0 8px 0;">[COMPANY / ORGANIZATION NAME]</p>
      <h1 style="font-size: 32pt; font-weight: 800; color: #FFFFFF; line-height: 1.15; margin: 0;">[DOCUMENT TITLE]</h1>
    </td>
  </tr>
</table>
<div style="padding: 0 32px;">
  <p style="font-size: 14pt; color: #334155; font-weight: 600; margin: 0 0 24px 0;">[DOCUMENT SUBTITLE OR REPORT THEME]</p>
  <table style="width: 100%; border-collapse: collapse; background-color: #F0FDFA; border-left: 4px solid #0F766E; margin: 24px 0;">
    <tr>
      <td style="padding: 18px 22px; border: none;">
        <p style="font-size: 10.5pt; color: #134E4A; line-height: 1.6; margin: 0;">[Type the document abstract or executive summary here. Summarize the key findings, conclusions, and strategic actions contained in this document.]</p>
      </td>
    </tr>
  </table>
</div>
<table style="width: 100%; border-collapse: collapse; margin-top: 100px; border: none;">
  <tr>
    <td style="padding: 16px 32px; border: none;">
      <p style="font-size: 10pt; color: #E5E7EB; margin: 0;"><strong>Prepared by:</strong> [Author Name] &nbsp;·&nbsp; <strong>Date:</strong> [Date] &nbsp;·&nbsp; <strong>Classification:</strong> [Confidential / Internal]</p>
    </td>
  </tr>
</table>
</div>
<hr style="page-break-after: always; border: none; border-top: 1px dashed #CBD5E1; margin: 30px 0;" data-page-break="true" />
<p><br/></p>`,
  },
  {
    id: 'grid',
    name: 'Grid (Two-Tone Editorial)',
    category: 'cover',
    description: 'Two-tone split layout featuring a shaded 30% metadata sidebar and 70% primary title canvas.',
    accentColor: '#4338CA',
    badge: 'Editorial',
    htmlContent: `<div data-cover-page="true" class="docx-cover-page" style="margin-bottom: 24px; position: relative;">
${createDrawingShapeIllustrationHtml({
  shapeId: 'rect',
  shapeName: 'Grid Accent Pillar',
  width: 220,
  height: 980,
  x: 48,
  y: 36,
  wrapMode: 'behind',
  fill: '#EEF2FF',
  stroke: '#4338CA',
  strokeWidth: 2,
  isCoverPageItem: true,
})}
<table style="width: 100%; border-collapse: collapse; border: none;">
  <tr>
    <td style="width: 32%; vertical-align: top; padding: 32px 20px; border: none;">
      <p style="font-size: 10pt; font-weight: 800; color: #4338CA; text-transform: uppercase; letter-spacing: 1px; margin: 0 0 16px 0;">DOCUMENT METADATA</p>
      <p style="font-size: 8.5pt; color: #6366F1; font-weight: bold; text-transform: uppercase; margin: 0 0 2px 0;">DATE</p>
      <p style="font-size: 10pt; color: #1E1B4B; margin: 0 0 16px 0;">[Date]</p>
      <p style="font-size: 8.5pt; color: #6366F1; font-weight: bold; text-transform: uppercase; margin: 0 0 2px 0;">PREPARED BY</p>
      <p style="font-size: 10pt; color: #1E1B4B; margin: 0 0 16px 0;">[Your Name]<br><span style="font-size: 9pt; color: #4338CA;">[Your Title]</span></p>
      <p style="font-size: 8.5pt; color: #6366F1; font-weight: bold; text-transform: uppercase; margin: 0 0 2px 0;">ORGANIZATION</p>
      <p style="font-size: 10pt; color: #1E1B4B; margin: 0 0 16px 0;">[Company Name]</p>
      <p style="font-size: 8.5pt; color: #6366F1; font-weight: bold; text-transform: uppercase; margin: 0 0 2px 0;">DEPARTMENT</p>
      <p style="font-size: 10pt; color: #1E1B4B; margin: 0;">[Department / Unit]</p>
    </td>
    <td style="width: 68%; vertical-align: top; padding: 36px 32px; border: none;">
      <h1 style="font-size: 32pt; font-weight: 800; color: #1E1B4B; line-height: 1.15; margin: 0 0 16px 0;">[DOCUMENT TITLE]</h1>
      <p style="font-size: 14pt; color: #4338CA; font-weight: 600; margin: 0 0 32px 0;">[Document Subtitle]</p>
      <p style="font-size: 11pt; color: #334155; line-height: 1.7; margin: 0 0 24px 0;">[Type the executive summary or introductory overview of the report here. Describe the background context, objectives, methodology, and primary recommendations.]</p>
      <table style="width: 100%; border-collapse: collapse; background-color: #F8FAFC; border: 1px solid #E2E8F0; margin-top: 24px;">
        <tr>
          <td style="padding: 12px 16px; border: none;">
            <p style="font-size: 9.5pt; color: #64748B; margin: 0;"><strong>Notice:</strong> [Confidentiality or Distribution Notice]</p>
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</div>
<hr style="page-break-after: always; border: none; border-top: 1px dashed #CBD5E1; margin: 30px 0;" data-page-break="true" />
<p><br/></p>`,
  },
  {
    id: 'facet',
    name: 'Facet (Geometric Modern)',
    category: 'cover',
    description: 'Crisp geometric angles with dual-tone header, stylized date badge, and abstract callout.',
    accentColor: '#1E293B',
    badge: 'Modern',
    htmlContent: `<div data-cover-page="true" class="docx-cover-page" style="margin-bottom: 24px; position: relative;">
${createDrawingShapeIllustrationHtml({
  shapeId: 'rect',
  shapeName: 'Facet Top Banner',
  width: 816,
  height: 160,
  x: 0,
  y: 0,
  wrapMode: 'behind',
  fill: '#0F172A',
  stroke: 'none',
  isCoverPageItem: true,
})}
${createDrawingShapeIllustrationHtml({
  shapeId: 'rect',
  shapeName: 'Accent Blue Stripe',
  width: 816,
  height: 5,
  x: 0,
  y: 160,
  wrapMode: 'behind',
  fill: '#3B82F6',
  stroke: 'none',
  isCoverPageItem: true,
})}
${createDrawingShapeIllustrationHtml({
  shapeId: 'round_rect',
  shapeName: 'Specification Badge',
  width: 130,
  height: 26,
  x: 72,
  y: 28,
  wrapMode: 'behind',
  fill: '#3B82F6',
  stroke: 'none',
  isCoverPageItem: true,
})}
<table style="width: 100%; border-collapse: collapse; margin-bottom: 30px; border: none;">
  <tr>
    <td style="padding: 32px 36px; border: none;">
      <span style="display: inline-block; color: #FFFFFF; font-size: 8.5pt; font-weight: 800; padding: 2px 8px; letter-spacing: 1px; text-transform: uppercase; margin-bottom: 12px;">[CATEGORY / SPEC]</span>
      <h1 style="font-size: 32pt; font-weight: 800; color: #FFFFFF; margin: 0 0 8px 0; line-height: 1.15;">[DOCUMENT TITLE]</h1>
      <p style="font-size: 13pt; color: #94A3B8; margin: 0;">[Document Subtitle or Strategic Vision]</p>
    </td>
  </tr>
</table>
<div style="padding: 0 36px;">
  <table style="width: 100%; border-collapse: collapse; background-color: #F8FAFC; border-left: 4px solid #3B82F6; margin: 20px 0 32px 0;">
    <tr>
      <td style="padding: 18px 22px; border: none;">
        <p style="font-size: 10.5pt; color: #334155; line-height: 1.6; margin: 0;">[Type the document abstract, problem statement, or project scope here. An effective summary ensures stakeholders quickly grasp the core purpose.]</p>
      </td>
    </tr>
  </table>
  <div style="border-top: 1px solid #E2E8F0; padding-top: 24px; margin-top: 40px;">
    <table style="width: 100%; border-collapse: collapse; border: none;">
      <tr>
        <td style="width: 50%; border: none;">
          <p style="font-size: 10pt; color: #475569; margin: 0 0 4px 0;"><strong>Author:</strong> [Your Name]</p>
          <p style="font-size: 10pt; color: #475569; margin: 0;"><strong>Role:</strong> [Your Title / Position]</p>
        </td>
        <td style="width: 50%; text-align: right; border: none;">
          <p style="font-size: 10pt; color: #475569; margin: 0 0 4px 0;"><strong>Date:</strong> [Date]</p>
          <p style="font-size: 10pt; color: #475569; margin: 0;"><strong>Company:</strong> [Company Name]</p>
        </td>
      </tr>
    </table>
  </div>
</div>
</div>
<hr style="page-break-after: always; border: none; border-top: 1px dashed #CBD5E1; margin: 30px 0;" data-page-break="true" />
<p><br/></p>`,
  },
  {
    id: 'integral',
    name: 'Integral (Minimalist Monolith)',
    category: 'cover',
    description: 'Thick vertical accent rule beside oversized clean modernist typography and minimalist metadata.',
    accentColor: '#185ABD',
    badge: 'Minimal',
    htmlContent: `<div data-cover-page="true" class="docx-cover-page" style="margin-bottom: 24px; padding: 40px 32px; position: relative;">
${createDrawingShapeIllustrationHtml({
  shapeId: 'rect',
  shapeName: 'Monolith Accent Bar',
  width: 10,
  height: 480,
  x: 64,
  y: 60,
  wrapMode: 'behind',
  fill: '#185ABD',
  stroke: 'none',
  isCoverPageItem: true,
})}
${createDrawingShapeIllustrationHtml({
  shapeId: 'round_rect',
  shapeName: 'Abstract Container Card',
  width: 660,
  height: 110,
  x: 88,
  y: 380,
  wrapMode: 'behind',
  fill: '#F8FAFC',
  stroke: '#E2E8F0',
  strokeWidth: 1,
  isCoverPageItem: true,
})}
<div style="padding-left: 28px; margin-bottom: 40px;">
  <p style="font-size: 11pt; color: #185ABD; font-weight: bold; text-transform: uppercase; letter-spacing: 2px; margin: 0 0 12px 0;">[ORGANIZATION / COMPANY]</p>
  <h1 style="font-size: 34pt; font-weight: 800; color: #0F172A; line-height: 1.15; margin: 0 0 12px 0;">[DOCUMENT TITLE]</h1>
  <p style="font-size: 14pt; color: #64748B; margin: 0;">[Document Subtitle]</p>
</div>
<div style="margin: 40px 0 60px 28px;">
  <p style="font-size: 11pt; color: #334155; line-height: 1.7; max-width: 620px;">[Type the document abstract here. Outline the core proposal, methodology, or background information in a clear and compelling summary statement.]</p>
</div>
<div style="border-top: 2px solid #E2E8F0; padding-top: 24px; margin-left: 28px;">
  <p style="font-size: 10pt; color: #475569; margin: 0 0 4px 0;"><strong>Prepared by:</strong> [Author Name]</p>
  <p style="font-size: 10pt; color: #475569; margin: 0 0 4px 0;"><strong>Date:</strong> [Date]</p>
  <p style="font-size: 10pt; color: #475569; margin: 0;"><strong>Company:</strong> [Company Name]</p>
</div>
</div>
<hr style="page-break-after: always; border: none; border-top: 1px dashed #CBD5E1; margin: 30px 0;" data-page-break="true" />
<p><br/></p>`,
  },
  {
    id: 'ion',
    name: 'Ion (Dark Executive)',
    category: 'cover',
    description: 'Deep navy-slate full-width banner with cyan accent bar, white typography, and clean metadata.',
    accentColor: '#0EA5E9',
    badge: 'Tech',
    htmlContent: `<div data-cover-page="true" class="docx-cover-page" style="margin-bottom: 24px; position: relative;">
${createDrawingShapeIllustrationHtml({
  shapeId: 'rect',
  shapeName: 'Ion Header Card',
  width: 816,
  height: 170,
  x: 0,
  y: 0,
  wrapMode: 'behind',
  fill: '#1E293B',
  stroke: 'none',
  isCoverPageItem: true,
})}
${createDrawingShapeIllustrationHtml({
  shapeId: 'rect',
  shapeName: 'Vertical Cyan Accent',
  width: 6,
  height: 100,
  x: 64,
  y: 36,
  wrapMode: 'behind',
  fill: '#0EA5E9',
  stroke: 'none',
  isCoverPageItem: true,
})}
<table style="width: 100%; border-collapse: collapse; margin-bottom: 32px; border: none;">
  <tr>
    <td style="padding: 36px 36px 36px 48px; border: none;">
      <p style="font-size: 10pt; color: #38BDF8; font-weight: bold; text-transform: uppercase; letter-spacing: 1.5px; margin: 0 0 8px 0;">[ENTERPRISE TECHNICAL BRIEF]</p>
      <h1 style="font-size: 32pt; font-weight: 800; color: #FFFFFF; line-height: 1.15; margin: 0 0 10px 0;">[DOCUMENT TITLE]</h1>
      <p style="font-size: 13pt; color: #94A3B8; margin: 0;">[Document Subtitle or Architectural Focus]</p>
    </td>
  </tr>
</table>
<div style="padding: 0 36px;">
  <p style="font-size: 11pt; color: #334155; line-height: 1.7; margin: 0 0 24px 0;">[Type the executive abstract or technical scope here. Detail the background requirements, implementation strategies, or key analytical findings.]</p>
  <div style="background-color: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 6px; padding: 18px 24px; margin-top: 40px;">
    <table style="width: 100%; border-collapse: collapse; border: none;">
      <tr>
        <td style="border: none;">
          <p style="font-size: 10pt; color: #475569; margin: 0 0 4px 0;"><strong>Author:</strong> [Your Name]</p>
          <p style="font-size: 10pt; color: #475569; margin: 0;"><strong>Company:</strong> [Organization Name]</p>
        </td>
        <td style="text-align: right; border: none;">
          <p style="font-size: 10pt; color: #475569; margin: 0 0 4px 0;"><strong>Date:</strong> [Date]</p>
          <p style="font-size: 10pt; color: #475569; margin: 0;"><strong>Status:</strong> [Approved / Final]</p>
        </td>
      </tr>
    </table>
  </div>
</div>
</div>
<hr style="page-break-after: always; border: none; border-top: 1px dashed #CBD5E1; margin: 30px 0;" data-page-break="true" />
<p><br/></p>`,
  },
  {
    id: 'executive_frame',
    name: 'Executive Frame (Formal Border)',
    category: 'cover',
    description: 'Formal corporate double-line border frame with centered classical typography and sign-off lines.',
    accentColor: '#185ABD',
    badge: 'Formal',
    htmlContent: `<div data-cover-page="true" class="docx-cover-page" style="margin-bottom: 24px; padding: 24px; position: relative;">
${createDrawingShapeIllustrationHtml({
  shapeId: 'rect',
  shapeName: 'Executive Outer Border',
  width: 720,
  height: 960,
  x: 48,
  y: 36,
  wrapMode: 'behind',
  fill: 'none',
  stroke: '#185ABD',
  strokeWidth: 2.5,
  isCoverPageItem: true,
})}
${createDrawingShapeIllustrationHtml({
  shapeId: 'rect',
  shapeName: 'Center Accent Divider',
  width: 140,
  height: 3,
  x: 338,
  y: 280,
  wrapMode: 'behind',
  fill: '#185ABD',
  stroke: 'none',
  isCoverPageItem: true,
})}
<table style="width: 100%; border-collapse: collapse; background-color: transparent;">
  <tr>
    <td style="padding: 48px 40px; text-align: center; border: none;">
      <p style="font-size: 11pt; color: #185ABD; font-weight: bold; text-transform: uppercase; letter-spacing: 2px; margin: 0 0 24px 0;">[ORGANIZATION / INSTITUTION]</p>
      <h1 style="font-size: 30pt; font-weight: 800; color: #0F172A; line-height: 1.2; margin: 0 0 16px 0;">[DOCUMENT TITLE]</h1>
      <p style="font-size: 14pt; color: #64748B; font-style: italic; margin: 0 0 36px 0;">[Document Subtitle or Formal Notification]</p>
      <div style="height: 40px;"></div>
      <div style="max-width: 520px; margin: 0 auto 48px auto;">
        <p style="font-size: 10.5pt; color: #334155; line-height: 1.7; margin: 0;">[Type the executive summary, formal declaration, or statement of purpose here. This document serves as the official record for the stated subject.]</p>
      </div>
      <table style="width: 100%; max-width: 480px; margin: 40px auto 0 auto; border-collapse: collapse; border: none;">
        <tr>
          <td style="text-align: left; border: none;">
            <p style="font-size: 10pt; color: #475569; margin: 0;"><strong>Prepared by:</strong><br>[Author Name]</p>
          </td>
          <td style="text-align: right; border: none;">
            <p style="font-size: 10pt; color: #475569; margin: 0;"><strong>Date:</strong><br>[Date]</p>
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</div>
<hr style="page-break-after: always; border: none; border-top: 1px dashed #CBD5E1; margin: 30px 0;" data-page-break="true" />
<p><br/></p>`,
  },
  {
    id: 'sidebar_callout',
    name: 'Sidebar Callout Panel',
    category: 'sidebar',
    description: 'Floating side callout panel with colored left accent border for key highlights, definitions, or quotes.',
    accentColor: '#185ABD',
    badge: 'Side Element',
    htmlContent: `<table style="width: 100%; border-collapse: collapse; margin: 18px 0; background-color: #F8FAFC; border-left: 4px solid #185ABD;">
  <tr>
    <td style="padding: 14px 18px; border: none;">
      <p style="font-size: 10.5pt; font-weight: bold; color: #185ABD; margin: 0 0 6px 0;">★ [KEY TAKEAWAY / SIDEBAR TITLE]</p>
      <p style="font-size: 9.5pt; color: #475569; line-height: 1.5; margin: 0;">[Type important supplementary notes, data highlights, strategic takeaways, or explanatory quotes here.]</p>
    </td>
  </tr>
</table>
<p><br/></p>`,
  },
  {
    id: 'accent_section_header',
    name: 'Accent Section Banner',
    category: 'accent',
    description: 'Modern section header with bold vertical accent bar and category tag.',
    accentColor: '#2563EB',
    badge: 'Side Element',
    htmlContent: `<table style="width: 100%; border-collapse: collapse; margin: 24px 0 12px 0; border: none;">
  <tr>
    <td style="width: 6px; background-color: #2563EB; border: none;"></td>
    <td style="padding-left: 14px; border: none;">
      <h2 style="font-size: 16pt; font-weight: 700; color: #0F172A; margin: 0;">[Section Title]</h2>
      <p style="font-size: 9.5pt; color: #64748B; font-weight: 500; margin: 2px 0 0 0;">[Section Subtitle / Strategic Pillar]</p>
    </td>
  </tr>
</table>
<p>[Type section content here...]</p>`,
  },
];

/**
 * Finds the exact character range [start, end] of the cover page block,
 * properly respecting nested tags by counting <div> depth.
 */
export function findCoverPageRange(html: string): { start: number; end: number } | null {
  const match = /<div\s+[^>]*data-cover-page="true"[^>]*>/i.exec(html);
  if (!match) return null;
  const start = match.index;
  let depth = 0;
  const tagRegex = /<\/?div\b[^>]*>/gi;
  tagRegex.lastIndex = start;

  let m: RegExpExecArray | null;
  while ((m = tagRegex.exec(html)) !== null) {
    if (m[0].startsWith('</')) {
      depth--;
      if (depth === 0) {
        let end = tagRegex.lastIndex;
        // Also swallow trailing page-break if immediately following
        const trailing = html.slice(end);
        const pbMatch = /^\s*(?:<hr[^>]*data-page-break="true"[^>]*>|<div[^>]*class="[^"]*page-break[^"]*"[^>]*><\/div>)?\s*(?:<p><br\/?><\/p>)?/i.exec(trailing);
        if (pbMatch && pbMatch[0]) {
          end += pbMatch[0].length;
        }
        return { start, end };
      }
    } else if (!m[0].endsWith('/>')) {
      depth++;
    }
  }
  return null;
}

/**
 * Inserts a cover page at the beginning of the document.
 * If the document already contains a cover page, it cleanly replaces it.
 */
export function insertCoverPageAtBeginning(currentContent: string, coverHtml: string): string {
  const range = findCoverPageRange(currentContent);
  if (range) {
    return currentContent.slice(0, range.start) + coverHtml + currentContent.slice(range.end);
  }
  return coverHtml + currentContent;
}

/**
 * Removes the cover page if one exists.
 */
export function removeCoverPage(currentContent: string): string {
  const range = findCoverPageRange(currentContent);
  if (range) {
    return currentContent.slice(0, range.start) + currentContent.slice(range.end);
  }
  return currentContent;
}

/**
 * Checks whether the document currently has an inserted cover page.
 */
export function hasCoverPage(content: string): boolean {
  return /<div\s+[^>]*data-cover-page="true"/i.test(content);
}
