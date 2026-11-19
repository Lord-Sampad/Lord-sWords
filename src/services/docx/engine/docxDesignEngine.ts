import { PageDisplayList } from '../../tauriDocxService';
import {
  OFFICE_THEMES,
  DOCUMENT_STYLE_SETS,
  COLOR_PALETTES,
  FONT_PAIRINGS,
  PARAGRAPH_SPACING_PRESETS,
  EFFECTS_PRESETS,
} from '../../../lib/designThemes';
import { DocxMediaEngine } from './docxMediaEngine';

export class DocxDesignEngine extends DocxMediaEngine {
  public setPageSetup(
    pageSize: string,
    orientation: string,
    marginsOrTop: number | { top_twips: number; bottom_twips: number; left_twips: number; right_twips: number },
    bottomTwipsOrColumns?: number,
    leftTwips?: number,
    rightTwips?: number,
    columns: number = 1
  ): PageDisplayList[] {
    this.document.section.page_size = pageSize as any;
    this.document.section.orientation = orientation as any;
    if (typeof marginsOrTop === 'object') {
      this.document.section.margins = {
        top_twips: marginsOrTop.top_twips ?? 1440,
        bottom_twips: marginsOrTop.bottom_twips ?? 1440,
        left_twips: marginsOrTop.left_twips ?? 1440,
        right_twips: marginsOrTop.right_twips ?? 1440,
      };
      this.document.section.columns = typeof bottomTwipsOrColumns === 'number' ? bottomTwipsOrColumns : 1;
    } else {
      this.document.section.margins = {
        top_twips: marginsOrTop ?? 1440,
        bottom_twips: bottomTwipsOrColumns ?? 1440,
        left_twips: leftTwips ?? 1440,
        right_twips: rightTwips ?? 1440,
      };
      this.document.section.columns = columns ?? 1;
    }

    this.refreshLayout();
    return this.pages;
  }

  public setHeaderFooter(
    headerText?: string,
    footerText?: string,
    showHeader: boolean = true,
    showFooter: boolean = true
  ): PageDisplayList[] {
    this.pushUndoSnapshot('Header & Footer');
    if (headerText !== undefined) this.document.section.header_text = headerText;
    if (footerText !== undefined) this.document.section.footer_text = footerText;
    this.document.section.show_header = showHeader;
    this.document.section.show_footer = showFooter;
    this.refreshLayout();
    return this.pages;
  }

  public setPageNumber(format: string, position: string = 'right'): PageDisplayList[] {
    this.pushUndoSnapshot('Page Numbers');
    this.document.section.page_number_format = format;
    this.document.section.page_number_position = position;
    this.refreshLayout();
    return this.pages;
  }

  public setWatermark(watermark: any): PageDisplayList[] {
    this.pushUndoSnapshot('Watermark');
    this.document.section.watermark = watermark;
    this.refreshLayout();
    return this.pages;
  }

  public setPageBorder(pageBorder: any): PageDisplayList[] {
    this.pushUndoSnapshot('Page Border');
    this.document.section.page_border = pageBorder;
    this.refreshLayout();
    return this.pages;
  }

  public setTheme(themeId: string, pushUndo: boolean = true): PageDisplayList[] {
    const theme = OFFICE_THEMES.find((t) => t.id === themeId) || OFFICE_THEMES[0];
    if (pushUndo) this.pushUndoSnapshot(`Theme: ${theme.name}`);
    this.document.section.theme = theme.id;

    for (const block of this.document.body) {
      if (block.type === 'paragraph') {
        const p = block.data;
        const isHeading =
          (p.heading_level !== null && p.heading_level !== undefined) ||
          (p.style_name && /heading|title|subtitle/i.test(p.style_name));

        if (isHeading) {
          for (const run of p.runs) {
            run.font_family = theme.headingFont;
            if (p.heading_level === 1 || p.style_name === 'Title' || p.style_name === 'Heading 1') {
              run.color = theme.primaryColor;
            } else if (p.heading_level === 2 || p.style_name === 'Heading 2') {
              run.color = theme.colors[0] || theme.primaryColor;
            } else if (p.heading_level === 3 || p.style_name === 'Heading 3') {
              run.color = theme.colors[1] || theme.primaryColor;
            } else if (p.style_name === 'Subtitle') {
              run.color = theme.colors[2] || '#64748B';
            }
          }
          if (p.border && p.border !== 'none') {
            p.border_color = theme.primaryColor;
          }
        } else {
          for (const run of p.runs) {
            run.font_family = theme.bodyFont;
          }
        }
      } else if (block.type === 'table') {
        block.data.theme_color = theme.primaryColor;
        if (block.data.rows && block.data.rows.length > 0) {
          for (const cell of block.data.rows[0].cells) {
            cell.shading = null;
          }
        }
      }
    }

    this.refreshLayout();
    return this.pages;
  }

  public setStyleSet(styleSetId: string, pushUndo: boolean = true): PageDisplayList[] {
    const styleSet = DOCUMENT_STYLE_SETS.find((s) => s.id === styleSetId) || DOCUMENT_STYLE_SETS[0];
    if (pushUndo) this.pushUndoSnapshot(`Style Set: ${styleSet.name}`);
    const currentTheme = OFFICE_THEMES.find((t) => t.id === this.document.section.theme) || OFFICE_THEMES[0];

    for (const block of this.document.body) {
      if (block.type === 'paragraph') {
        const p = block.data;
        const sName = (p.style_name || '').toLowerCase();

        if (sName === 'title' || (p.heading_level === 1 && sName !== 'heading 1')) {
          p.alignment = styleSet.isCentered ? 'center' : 'left';
          for (const run of p.runs) {
            run.font_family = styleSet.titleFont || currentTheme.headingFont;
            run.bold = styleSet.titleWeight.includes('bold') || styleSet.titleWeight.includes('semibold');
            run.color =
              styleSet.titleColorType === 'primary'
                ? currentTheme.primaryColor
                : styleSet.titleColorType === 'white'
                ? '#FFFFFF'
                : '#1E293B';
            if (styleSet.titleCase === 'uppercase' && run.text) {
              run.text = run.text.toUpperCase();
            }
          }
          if (styleSet.hasTitleBanner) {
            p.border = 'box';
            p.border_color = currentTheme.primaryColor;
            p.background_color = styleSet.titleBannerBg || 'rgba(24, 90, 189, 0.1)';
          } else if (styleSet.hasHeadingUnderline || styleSet.hasRulesAboveBelow) {
            p.border = 'bottom';
            p.border_color = currentTheme.primaryColor;
            p.background_color = null;
          } else {
            p.border = null;
            p.background_color = null;
          }
        } else if (p.heading_level === 1 || sName === 'heading 1') {
          p.alignment = styleSet.isCentered ? 'center' : 'left';
          for (const run of p.runs) {
            run.font_family = styleSet.heading1Font || currentTheme.headingFont;
            run.bold = styleSet.heading1Weight.includes('bold') || styleSet.heading1Weight.includes('semibold');
            run.italic = Boolean(styleSet.isItalicHeading);
            run.color =
              styleSet.heading1ColorType === 'primary'
                ? currentTheme.primaryColor
                : styleSet.heading1ColorType === 'accent'
                ? currentTheme.colors[0]
                : '#1E293B';
          }
          if (styleSet.hasHeadingLeftBar) {
            p.border = 'left';
            p.border_color = currentTheme.primaryColor;
          } else if (styleSet.hasHeadingUnderline || styleSet.hasRulesAboveBelow) {
            p.border = 'bottom';
            p.border_color = currentTheme.primaryColor;
          } else {
            p.border = null;
          }
        } else if (p.heading_level === 2 || sName === 'heading 2') {
          p.alignment = styleSet.isCentered ? 'center' : 'left';
          for (const run of p.runs) {
            run.font_family = styleSet.heading1Font || currentTheme.headingFont;
            run.color = currentTheme.colors[0] || currentTheme.primaryColor;
          }
          p.border = null;
        } else if (p.heading_level === 3 || sName === 'heading 3') {
          p.alignment = styleSet.isCentered ? 'center' : 'left';
          for (const run of p.runs) {
            run.font_family = styleSet.heading1Font || currentTheme.headingFont;
            run.color = currentTheme.colors[1] || currentTheme.primaryColor;
          }
          p.border = null;
        } else {
          // Normal body paragraph
          if (styleSet.id === 'formal') {
            p.alignment = 'justify';
          } else if (styleSet.isCentered) {
            p.alignment = 'center';
          } else {
            p.alignment = 'left';
          }
        }
      }
    }

    this.refreshLayout();
    return this.pages;
  }

  public setColorPalette(paletteId: string, pushUndo: boolean = true): PageDisplayList[] {
    const pal = COLOR_PALETTES.find((p) => p.id === paletteId) || COLOR_PALETTES[0];
    if (pushUndo) this.pushUndoSnapshot(`Color Palette: ${pal.name}`);
    const primary = pal.colors[0];

    for (const block of this.document.body) {
      if (block.type === 'paragraph') {
        const p = block.data;
        const sName = (p.style_name || '').toLowerCase();
        if (p.heading_level === 1 || sName === 'title' || sName === 'heading 1') {
          for (const run of p.runs) {
            run.color = primary;
          }
          if (p.border && p.border !== 'none') {
            p.border_color = primary;
          }
        } else if (p.heading_level === 2 || sName === 'heading 2') {
          for (const run of p.runs) {
            run.color = pal.colors[1] || primary;
          }
        } else if (p.heading_level === 3 || sName === 'heading 3') {
          for (const run of p.runs) {
            run.color = pal.colors[2] || primary;
          }
        } else if (sName === 'subtitle') {
          for (const run of p.runs) {
            run.color = pal.colors[2] || '#64748B';
          }
        }
      } else if (block.type === 'table') {
        block.data.theme_color = primary;
        if (block.data.rows && block.data.rows.length > 0) {
          for (const cell of block.data.rows[0].cells) {
            cell.shading = null;
          }
        }
      }
    }

    this.refreshLayout();
    return this.pages;
  }

  public setFontPairing(fontPairingId: string, pushUndo: boolean = true): PageDisplayList[] {
    const fp = FONT_PAIRINGS.find((p) => p.id === fontPairingId) || FONT_PAIRINGS[0];
    if (pushUndo) this.pushUndoSnapshot(`Font Pairing: ${fp.name}`);

    for (const block of this.document.body) {
      if (block.type === 'paragraph') {
        const p = block.data;
        const isHeading =
          (p.heading_level !== null && p.heading_level !== undefined) ||
          (p.style_name && /heading|title|subtitle/i.test(p.style_name));
        const targetFont = isHeading ? fp.headingFont : fp.bodyFont;
        for (const run of p.runs) {
          run.font_family = targetFont;
        }
      } else if (block.type === 'table') {
        for (const row of block.data.rows) {
          for (const cell of row.cells) {
            for (const p of cell.paragraphs) {
              for (const run of p.runs) {
                run.font_family = fp.bodyFont;
              }
            }
          }
        }
      }
    }

    this.refreshLayout();
    return this.pages;
  }

  public setDocParagraphSpacing(spacingId: string, pushUndo: boolean = true): PageDisplayList[] {
    const sp = PARAGRAPH_SPACING_PRESETS.find((p) => p.id === spacingId) || PARAGRAPH_SPACING_PRESETS[3];
    if (pushUndo) this.pushUndoSnapshot(`Paragraph Spacing: ${sp.name}`);
    const beforeTwips = Math.round(sp.beforePt * 20);
    const afterTwips = Math.round(sp.afterPt * 20);
    const lineMult = sp.lineHeight;

    for (const block of this.document.body) {
      if (block.type === 'paragraph') {
        const p = block.data;
        const isHeading =
          (p.heading_level !== null && p.heading_level !== undefined) ||
          (p.style_name && /heading|title/i.test(p.style_name));
        if (!isHeading) {
          p.spacing_before_twips = beforeTwips;
          p.spacing_after_twips = afterTwips;
          p.line_spacing_multiplier = lineMult;
        }
      }
    }

    this.refreshLayout();
    return this.pages;
  }

  public setEffectsTheme(effectsId: string, pushUndo: boolean = true): PageDisplayList[] {
    if (pushUndo) this.pushUndoSnapshot(`Effects: ${effectsId}`);
    this.refreshLayout();
    return this.pages;
  }

  public insertSampleDesignDocument(): PageDisplayList[] {
    this.pushUndoSnapshot('Sample Design Document');
    const currentTheme = OFFICE_THEMES.find((t) => t.id === this.document.section.theme) || OFFICE_THEMES[0];

    this.document.body = [
      {
        type: 'paragraph',
        data: {
          id: `p-${Date.now()}-1`,
          runs: [{
            id: `r-${Date.now()}-1`,
            text: 'The Art of Document Design',
            font_family: currentTheme.headingFont,
            font_size_pt: 26,
            bold: true,
            italic: false,
            underline: false,
            strikethrough: false,
            subscript: false,
            superscript: false,
            color: currentTheme.primaryColor,
          }],
          alignment: 'left',
          indent_left_twips: 0,
          indent_right_twips: 0,
          first_line_twips: 0,
          spacing_before_twips: 0,
          spacing_after_twips: 120,
          line_spacing_multiplier: 1.15,
          heading_level: 1,
          style_name: 'Title',
        },
      },
      {
        type: 'paragraph',
        data: {
          id: `p-${Date.now()}-2`,
          runs: [{
            id: `r-${Date.now()}-2`,
            text: 'A Comprehensive Demonstration of Coordinated Office Themes and Style Sets',
            font_family: currentTheme.headingFont,
            font_size_pt: 12,
            bold: false,
            italic: true,
            underline: false,
            strikethrough: false,
            subscript: false,
            superscript: false,
            color: '#64748B',
          }],
          alignment: 'left',
          indent_left_twips: 0,
          indent_right_twips: 0,
          first_line_twips: 0,
          spacing_before_twips: 0,
          spacing_after_twips: 240,
          line_spacing_multiplier: 1.15,
          heading_level: null,
          style_name: 'Subtitle',
        },
      },
      {
        type: 'paragraph',
        data: {
          id: `p-${Date.now()}-3`,
          runs: [{
            id: `r-${Date.now()}-3`,
            text: '1. Overview of Document Formatting',
            font_family: currentTheme.headingFont,
            font_size_pt: 16,
            bold: true,
            italic: false,
            underline: false,
            strikethrough: false,
            subscript: false,
            superscript: false,
            color: currentTheme.primaryColor,
          }],
          alignment: 'left',
          indent_left_twips: 0,
          indent_right_twips: 0,
          first_line_twips: 0,
          spacing_before_twips: 240,
          spacing_after_twips: 100,
          line_spacing_multiplier: 1.15,
          heading_level: 1,
          style_name: 'Heading 1',
        },
      },
      {
        type: 'paragraph',
        data: {
          id: `p-${Date.now()}-4`,
          runs: [{
            id: `r-${Date.now()}-4`,
            text: 'Themes in Word combine coordinated color palettes, heading and body font pairings, and graphical effects to give your document an immediate, polished personality. When you apply a theme, every heading, table, and body paragraph transforms harmoniously to present a cohesive brand aesthetic.',
            font_family: currentTheme.bodyFont,
            font_size_pt: 11,
            bold: false,
            italic: false,
            underline: false,
            strikethrough: false,
            subscript: false,
            superscript: false,
            color: '#1E293B',
          }],
          alignment: 'left',
          indent_left_twips: 0,
          indent_right_twips: 0,
          first_line_twips: 0,
          spacing_before_twips: 0,
          spacing_after_twips: 160,
          line_spacing_multiplier: 1.15,
          heading_level: null,
          style_name: 'Normal',
        },
      },
      {
        type: 'paragraph',
        data: {
          id: `p-${Date.now()}-5`,
          runs: [{
            id: `r-${Date.now()}-5`,
            text: '“Good design is obvious. Great design is transparent.” — Joe Sparano',
            font_family: currentTheme.bodyFont,
            font_size_pt: 11,
            bold: false,
            italic: true,
            underline: false,
            strikethrough: false,
            subscript: false,
            superscript: false,
            color: '#475569',
          }],
          alignment: 'left',
          indent_left_twips: 720,
          indent_right_twips: 720,
          first_line_twips: 0,
          spacing_before_twips: 140,
          spacing_after_twips: 140,
          line_spacing_multiplier: 1.2,
          border: 'left',
          border_color: currentTheme.primaryColor,
          heading_level: null,
          style_name: 'Quote',
        },
      },
      {
        type: 'paragraph',
        data: {
          id: `p-${Date.now()}-6`,
          runs: [{
            id: `r-${Date.now()}-6`,
            text: 'Key Elements of a Cohesive Style Set',
            font_family: currentTheme.headingFont,
            font_size_pt: 13,
            bold: true,
            italic: false,
            underline: false,
            strikethrough: false,
            subscript: false,
            superscript: false,
            color: currentTheme.colors[0] || currentTheme.primaryColor,
          }],
          alignment: 'left',
          indent_left_twips: 0,
          indent_right_twips: 0,
          first_line_twips: 0,
          spacing_before_twips: 200,
          spacing_after_twips: 80,
          line_spacing_multiplier: 1.15,
          heading_level: 2,
          style_name: 'Heading 2',
        },
      },
      {
        type: 'table',
        data: {
          id: `tbl-${Date.now()}-1`,
          alignment: 'left',
          theme_color: currentTheme.primaryColor,
          style_preset: 'Table Grid',
          style_options: { headerRow: true, bandedRows: true },
          rows: [
            {
              id: `row-${Date.now()}-1`,
              cells: [
                {
                  id: `c-1`,
                  width_twips: 2800,
                  shading: currentTheme.primaryColor,
                  paragraphs: [{
                    id: `tp-1`,
                    runs: [{ id: `tr-1`, text: 'Feature', font_family: currentTheme.headingFont, font_size_pt: 10, bold: true, italic: false, underline: false, strikethrough: false, subscript: false, superscript: false, color: '#FFFFFF' }],
                    alignment: 'left', indent_left_twips: 0, indent_right_twips: 0, first_line_twips: 0, spacing_before_twips: 40, spacing_after_twips: 40, line_spacing_multiplier: 1.0,
                  }],
                },
                {
                  id: `c-2`,
                  width_twips: 3200,
                  shading: currentTheme.primaryColor,
                  paragraphs: [{
                    id: `tp-2`,
                    runs: [{ id: `tr-2`, text: 'Theme Scope', font_family: currentTheme.headingFont, font_size_pt: 10, bold: true, italic: false, underline: false, strikethrough: false, subscript: false, superscript: false, color: '#FFFFFF' }],
                    alignment: 'left', indent_left_twips: 0, indent_right_twips: 0, first_line_twips: 0, spacing_before_twips: 40, spacing_after_twips: 40, line_spacing_multiplier: 1.0,
                  }],
                },
                {
                  id: `c-3`,
                  width_twips: 3200,
                  shading: currentTheme.primaryColor,
                  paragraphs: [{
                    id: `tp-3`,
                    runs: [{ id: `tr-3`, text: 'Style Set Effect', font_family: currentTheme.headingFont, font_size_pt: 10, bold: true, italic: false, underline: false, strikethrough: false, subscript: false, superscript: false, color: '#FFFFFF' }],
                    alignment: 'left', indent_left_twips: 0, indent_right_twips: 0, first_line_twips: 0, spacing_before_twips: 40, spacing_after_twips: 40, line_spacing_multiplier: 1.0,
                  }],
                },
              ],
            },
            {
              id: `row-${Date.now()}-2`,
              cells: [
                {
                  id: `c-4`,
                  width_twips: 2800,
                  paragraphs: [{
                    id: `tp-4`,
                    runs: [{ id: `tr-4`, text: 'Typography', font_family: currentTheme.bodyFont, font_size_pt: 9.5, bold: true, italic: false, underline: false, strikethrough: false, subscript: false, superscript: false, color: '#1E293B' }],
                    alignment: 'left', indent_left_twips: 0, indent_right_twips: 0, first_line_twips: 0, spacing_before_twips: 40, spacing_after_twips: 40, line_spacing_multiplier: 1.0,
                  }],
                },
                {
                  id: `c-5`,
                  width_twips: 3200,
                  paragraphs: [{
                    id: `tp-5`,
                    runs: [{ id: `tr-5`, text: 'Heading & Body font pairs', font_family: currentTheme.bodyFont, font_size_pt: 9.5, bold: false, italic: false, underline: false, strikethrough: false, subscript: false, superscript: false, color: '#475569' }],
                    alignment: 'left', indent_left_twips: 0, indent_right_twips: 0, first_line_twips: 0, spacing_before_twips: 40, spacing_after_twips: 40, line_spacing_multiplier: 1.0,
                  }],
                },
                {
                  id: `c-6`,
                  width_twips: 3200,
                  paragraphs: [{
                    id: `tp-6`,
                    runs: [{ id: `tr-6`, text: 'Weight, case, and size scale', font_family: currentTheme.bodyFont, font_size_pt: 9.5, bold: false, italic: false, underline: false, strikethrough: false, subscript: false, superscript: false, color: '#475569' }],
                    alignment: 'left', indent_left_twips: 0, indent_right_twips: 0, first_line_twips: 0, spacing_before_twips: 40, spacing_after_twips: 40, line_spacing_multiplier: 1.0,
                  }],
                },
              ],
            },
            {
              id: `row-${Date.now()}-3`,
              cells: [
                {
                  id: `c-7`,
                  width_twips: 2800,
                  paragraphs: [{
                    id: `tp-7`,
                    runs: [{ id: `tr-7`, text: 'Color Accents', font_family: currentTheme.bodyFont, font_size_pt: 9.5, bold: true, italic: false, underline: false, strikethrough: false, subscript: false, superscript: false, color: '#1E293B' }],
                    alignment: 'left', indent_left_twips: 0, indent_right_twips: 0, first_line_twips: 0, spacing_before_twips: 40, spacing_after_twips: 40, line_spacing_multiplier: 1.0,
                  }],
                },
                {
                  id: `c-8`,
                  width_twips: 3200,
                  paragraphs: [{
                    id: `tp-8`,
                    runs: [{ id: `tr-8`, text: '6-color palette + primary', font_family: currentTheme.bodyFont, font_size_pt: 9.5, bold: false, italic: false, underline: false, strikethrough: false, subscript: false, superscript: false, color: '#475569' }],
                    alignment: 'left', indent_left_twips: 0, indent_right_twips: 0, first_line_twips: 0, spacing_before_twips: 40, spacing_after_twips: 40, line_spacing_multiplier: 1.0,
                  }],
                },
                {
                  id: `c-9`,
                  width_twips: 3200,
                  paragraphs: [{
                    id: `tp-9`,
                    runs: [{ id: `tr-9`, text: 'Borders, banners & rules', font_family: currentTheme.bodyFont, font_size_pt: 9.5, bold: false, italic: false, underline: false, strikethrough: false, subscript: false, superscript: false, color: '#475569' }],
                    alignment: 'left', indent_left_twips: 0, indent_right_twips: 0, first_line_twips: 0, spacing_before_twips: 40, spacing_after_twips: 40, line_spacing_multiplier: 1.0,
                  }],
                },
              ],
            },
          ],
        },
      },
      {
        type: 'paragraph',
        data: {
          id: `p-${Date.now()}-7`,
          runs: [{
            id: `r-${Date.now()}-7`,
            text: 'Try selecting different themes, style sets, color palettes, and font pairings in the ribbon above to see how this document dynamically transforms.',
            font_family: currentTheme.bodyFont,
            font_size_pt: 11,
            bold: false,
            italic: false,
            underline: false,
            strikethrough: false,
            subscript: false,
            superscript: false,
            color: '#475569',
          }],
          alignment: 'left',
          indent_left_twips: 0,
          indent_right_twips: 0,
          first_line_twips: 0,
          spacing_before_twips: 160,
          spacing_after_twips: 160,
          line_spacing_multiplier: 1.15,
          heading_level: null,
          style_name: 'Normal',
        },
      },
    ];

    this.caret = { block_idx: 0, run_idx: 0, char_offset: 0 };
    this.refreshLayout();
    return this.pages;
  }

  public setPageColor(color: string): PageDisplayList[] {
    this.document.section.page_color = color;
    this.refreshLayout();
    return this.pages;
  }
}
