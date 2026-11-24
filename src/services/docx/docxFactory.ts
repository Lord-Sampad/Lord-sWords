import { Run, Paragraph, DocxDocument } from './docxTypes';

export function createDefaultRun(text: string = ''): Run {
  return {
    id: `run-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    text,
    font_family: 'Calibri',
    font_size_pt: 11,
    bold: false,
    italic: false,
    underline: false,
    strikethrough: false,
    subscript: false,
    superscript: false,
    color: '#000000',
    highlight: null,
    text_effect: null,
  };
}

export function createDefaultParagraph(text: string = ''): Paragraph {
  return {
    id: `p-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    runs: [createDefaultRun(text)],
    alignment: 'left',
    indent_left_twips: 0,
    indent_right_twips: 0,
    first_line_twips: 0,
    spacing_before_twips: 0,
    spacing_after_twips: 160,
    line_spacing_multiplier: 1.15,
    list_type: null,
    heading_level: null,
    style_name: 'Normal',
  };
}

export function createCleanDocument(): DocxDocument {
  return {
    id: `doc-${Date.now()}`,
    title: 'Untitled document',
    author: 'User',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    section: {
      page_size: 'a4',
      orientation: 'portrait',
      margins: {
        top_twips: 1440,
        bottom_twips: 1440,
        left_twips: 1440,
        right_twips: 1440,
      },
      columns: 1,
      column_gap_twips: 720,
      header_text: '',
      footer_text: '',
      show_header: false,
      show_footer: false,
      page_number_format: 'none',
      page_number_position: 'right',
      page_color: '#FFFFFF',
      watermark: null,
      page_border: null,
      theme: 'office',
    },
    body: [
      {
        type: 'paragraph',
        data: createDefaultParagraph(''),
      },
    ],
    comments: {},
  };
}
