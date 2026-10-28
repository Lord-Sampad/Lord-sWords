import { invoke } from '@tauri-apps/api/core';

export interface PageDisplayList {
  page_index: usize;
  width_px: number;
  height_px: number;
  bg_color: string;
  watermark?: WatermarkDisplay | null;
  page_border?: PageBorderDisplay | null;
  header_text: string;
  footer_text: string;
  page_number_text: string;
  page_number_x: number;
  page_number_y: number;
  items: DisplayItem[];
}

type usize = number;

export interface WatermarkDisplay {
  text: string;
  font: string;
  font_size_px: number;
  color: string;
  opacity: number;
  layout: string;
  x: number;
  y: number;
  angle_rad: number;
}

export interface PageBorderDisplay {
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  width_px: number;
  style: string;
}

export type DisplayItem =
  | { type: 'Text' } & TextItem
  | { type: 'Rect' } & RectItem
  | { type: 'Line' } & LineItem
  | { type: 'Bullet' } & BulletItem
  | { type: 'Image' } & ImageItem;

export interface TextItem {
  id: string;
  x: number;
  y: number;
  text: string;
  font_family: string;
  font_size_px: number;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strikethrough: boolean;
  color: string;
  highlight?: string | null;
  block_idx: number;
  run_idx: number;
  char_start: number;
  width_px: number;
  height_px: number;
}

export interface RectItem {
  x: number;
  y: number;
  width: number;
  height: number;
  fill_color?: string | null;
  stroke_color?: string | null;
  stroke_width: number;
}

export interface LineItem {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  stroke_color: string;
  stroke_width: number;
  dashed: boolean;
}

export interface BulletItem {
  x: number;
  y: number;
  text: string;
  font_size_px: number;
  color: string;
}

export interface ImageItem {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  src: string;
  alt: string;
}

export interface CaretRect {
  page_index: number;
  x: number;
  y: number;
  height: number;
  visible: boolean;
}

export interface ActiveFormattingDto {
  font_name: string;
  font_size: string;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strikethrough: boolean;
  subscript: boolean;
  superscript: boolean;
  color: string;
  highlight: string;
  align: string;
  is_bullet_list: boolean;
  is_ordered_list: boolean;
  line_spacing: string;
  heading: string;
}

export interface DocPosition {
  block_idx: number;
  run_idx: number;
  char_offset: number;
}

export const isTauriEnvironment = (): boolean => {
  return typeof window !== 'undefined' && ('__TAURI_INTERNALS__' in window || '__TAURI__' in window);
};

// In-browser mock state when running Vite standalone without Tauri runtime
let mockPages: PageDisplayList[] = [
  {
    page_index: 0,
    width_px: 793.7, // A4 at 96 DPI
    height_px: 1122.5,
    bg_color: '#FFFFFF',
    header_text: '',
    footer_text: '',
    page_number_text: '',
    page_number_x: 0,
    page_number_y: 0,
    items: [
      {
        type: 'Text',
        id: '0-0-0',
        x: 96,
        y: 120,
        text: "DocuWord Pro - Microsoft Word 365 Native Desktop Suite",
        font_family: 'Calibri',
        font_size_px: 24,
        bold: true,
        italic: false,
        underline: false,
        strikethrough: false,
        color: '#1E293B',
        block_idx: 0,
        run_idx: 0,
        char_start: 0,
        width_px: 550,
        height_px: 30,
      },
      {
        type: 'Text',
        id: '1-0-0',
        x: 96,
        y: 160,
        text: 'Native Windows DOCX OpenXML rendering engine with DirectWrite typography and hardware-accelerated canvas.',
        font_family: 'Calibri',
        font_size_px: 14.6,
        bold: false,
        italic: false,
        underline: false,
        strikethrough: false,
        color: '#334155',
        block_idx: 1,
        run_idx: 0,
        char_start: 0,
        width_px: 600,
        height_px: 20,
      },
    ],
  },
];

let mockCaret: CaretRect = {
  page_index: 0,
  x: 96,
  y: 144,
  height: 20,
  visible: true,
};

let mockFormatting: ActiveFormattingDto = {
  font_name: 'Calibri',
  font_size: '11',
  bold: false,
  italic: false,
  underline: false,
  strikethrough: false,
  subscript: false,
  superscript: false,
  color: '#000000',
  highlight: 'transparent',
  align: 'left',
  is_bullet_list: false,
  is_ordered_list: false,
  line_spacing: '1.15',
  heading: 'Normal',
};

export const TauriDocxService = {
  async getPages(): Promise<PageDisplayList[]> {
    if (isTauriEnvironment()) {
      return await invoke<PageDisplayList[]>('docx_get_pages');
    }
    return mockPages;
  },

  async getCaret(): Promise<CaretRect> {
    if (isTauriEnvironment()) {
      return await invoke<CaretRect>('docx_get_caret');
    }
    return mockCaret;
  },

  async getFormatting(): Promise<ActiveFormattingDto> {
    if (isTauriEnvironment()) {
      return await invoke<ActiveFormattingDto>('docx_get_formatting');
    }
    return mockFormatting;
  },

  async insertText(text: string): Promise<{ caret: CaretRect; pages: PageDisplayList[] }> {
    if (isTauriEnvironment()) {
      const caret = await invoke<CaretRect>('docx_insert_text', { text });
      const pages = await invoke<PageDisplayList[]>('docx_get_pages');
      return { caret, pages };
    }
    mockCaret.x += text.length * 8;
    return { caret: mockCaret, pages: mockPages };
  },

  async backspace(): Promise<{ caret: CaretRect; pages: PageDisplayList[] }> {
    if (isTauriEnvironment()) {
      const caret = await invoke<CaretRect>('docx_backspace');
      const pages = await invoke<PageDisplayList[]>('docx_get_pages');
      return { caret, pages };
    }
    mockCaret.x = Math.max(96, mockCaret.x - 8);
    return { caret: mockCaret, pages: mockPages };
  },

  async enter(): Promise<{ caret: CaretRect; pages: PageDisplayList[] }> {
    if (isTauriEnvironment()) {
      const caret = await invoke<CaretRect>('docx_enter');
      const pages = await invoke<PageDisplayList[]>('docx_get_pages');
      return { caret, pages };
    }
    mockCaret.x = 96;
    mockCaret.y += 24;
    return { caret: mockCaret, pages: mockPages };
  },

  async applyFormat(command: string, value: string = ''): Promise<{ formatting: ActiveFormattingDto; pages: PageDisplayList[] }> {
    if (isTauriEnvironment()) {
      const formatting = await invoke<ActiveFormattingDto>('docx_apply_format', { command, value });
      const pages = await invoke<PageDisplayList[]>('docx_get_pages');
      return { formatting, pages };
    }
    return { formatting: mockFormatting, pages: mockPages };
  },

  async hitTest(pageIdx: number, x: number, y: number): Promise<CaretRect> {
    if (isTauriEnvironment()) {
      return await invoke<CaretRect>('docx_hit_test', { pageIdx, x, y });
    }
    mockCaret = { page_index: pageIdx, x, y: y - 10, height: 18, visible: true };
    return mockCaret;
  },

  async insertTable(rows: number, cols: number): Promise<PageDisplayList[]> {
    if (isTauriEnvironment()) {
      return await invoke<PageDisplayList[]>('docx_insert_table', { rows, cols });
    }
    return mockPages;
  },

  async insertHtml(html: string): Promise<PageDisplayList[]> {
    if (isTauriEnvironment()) {
      return await invoke<PageDisplayList[]>('docx_insert_html', { html });
    }
    return mockPages;
  },

  async insertPageBreak(): Promise<PageDisplayList[]> {
    if (isTauriEnvironment()) {
      return await invoke<PageDisplayList[]>('docx_insert_page_break');
    }
    return mockPages;
  },

  async setPageSetup(
    pageSize: string,
    orientation: string,
    topTwips: number,
    bottomTwips: number,
    leftTwips: number,
    rightTwips: number,
    columns: number = 1
  ): Promise<PageDisplayList[]> {
    if (isTauriEnvironment()) {
      return await invoke<PageDisplayList[]>('docx_set_page_setup', {
        pageSize,
        orientation,
        topTwips,
        bottomTwips,
        leftTwips,
        rightTwips,
        columns,
      });
    }
    return mockPages;
  },

  async setWatermark(config: {
    enabled: boolean;
    text: string;
    font: string;
    fontSize: number;
    color: string;
    layout: string;
    opacity: number;
  }): Promise<PageDisplayList[]> {
    if (isTauriEnvironment()) {
      return await invoke<PageDisplayList[]>('docx_set_watermark', {
        enabled: config.enabled,
        text: config.text || '',
        font: config.font || 'Calibri',
        fontSize: config.fontSize || 72,
        color: config.color || '#CBD5E1',
        layout: config.layout || 'diagonal',
        opacity: config.opacity ?? 0.15,
      });
    }
    return mockPages;
  },

  async setPageBorder(config: {
    enabled: boolean;
    style: string;
    lineStyle: string;
    color: string;
    widthPt: number;
    distancePt: number;
  }): Promise<PageDisplayList[]> {
    if (isTauriEnvironment()) {
      return await invoke<PageDisplayList[]>('docx_set_page_border', {
        enabled: config.enabled,
        style: config.style,
        lineStyle: config.lineStyle,
        color: config.color,
        widthPt: config.widthPt,
        distancePt: config.distancePt,
      });
    }
    return mockPages;
  },

  async setTheme(theme: string): Promise<PageDisplayList[]> {
    if (isTauriEnvironment()) {
      return await invoke<PageDisplayList[]>('docx_set_theme', { theme });
    }
    return mockPages;
  },

  async setPageColor(color: string): Promise<PageDisplayList[]> {
    if (isTauriEnvironment()) {
      return await invoke<PageDisplayList[]>('docx_set_page_color', { color });
    }
    return mockPages;
  },

  async loadHtml(html: string, title: string = 'Document1'): Promise<PageDisplayList[]> {
    if (isTauriEnvironment()) {
      return await invoke<PageDisplayList[]>('docx_load_html', { html, title });
    }
    return mockPages;
  },

  async exportFile(path: string): Promise<boolean> {
    if (isTauriEnvironment()) {
      return await invoke<boolean>('docx_export_file', { path });
    }
    return true;
  },

  async openFile(path: string): Promise<PageDisplayList[]> {
    if (isTauriEnvironment()) {
      return await invoke<PageDisplayList[]>('docx_open_file', { path });
    }
    return mockPages;
  },
};
