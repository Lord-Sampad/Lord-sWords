use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DocxDocument {
    pub id: String,
    pub title: String,
    pub author: String,
    pub created_at: String,
    pub updated_at: String,
    pub section: SectionProperties,
    pub body: Vec<BlockElement>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SectionProperties {
    pub page_size: PageSize,
    pub orientation: PageOrientation,
    pub margins: PageMargins,
    pub columns: u32,
    pub column_gap_twips: u32,
    pub header_text: String,
    pub footer_text: String,
    pub show_header: bool,
    pub show_footer: bool,
    pub page_number_format: String,
    pub page_number_position: String,
    pub page_color: String,
    pub watermark: Option<WatermarkConfig>,
    pub page_border: Option<PageBorderConfig>,
    pub theme: String,
}

impl Default for SectionProperties {
    fn default() -> Self {
        Self {
            page_size: PageSize::A4,
            orientation: PageOrientation::Portrait,
            margins: PageMargins {
                top_twips: 1440,    // 1.0 inch = 1440 twips
                bottom_twips: 1440,
                left_twips: 1440,
                right_twips: 1440,
            },
            columns: 1,
            column_gap_twips: 720,  // 0.5 inch
            header_text: String::new(),
            footer_text: String::new(),
            show_header: false,
            show_footer: false,
            page_number_format: "none".to_string(),
            page_number_position: "right".to_string(),
            page_color: "#FFFFFF".to_string(),
            watermark: None,
            page_border: None,
            theme: "office".to_string(),
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum PageSize {
    A4,
    Letter,
    Legal,
    Executive,
    A5,
    A3,
    B5,
}

impl PageSize {
    /// Returns dimensions in twips (1 inch = 1440 twips, 1 pt = 20 twips)
    pub fn dimensions_twips(&self, orientation: PageOrientation) -> (u32, u32) {
        let (w, h) = match self {
            PageSize::A4 => (11906, 16838),          // 210mm x 297mm
            PageSize::Letter => (12240, 15840),      // 8.5in x 11in
            PageSize::Legal => (12240, 20160),       // 8.5in x 14in
            PageSize::Executive => (10440, 15120),   // 7.25in x 10.5in
            PageSize::A5 => (8390, 11906),          // 148mm x 210mm
            PageSize::A3 => (16838, 23812),         // 297mm x 420mm
            PageSize::B5 => (10006, 14173),         // 176mm x 250mm
        };
        match orientation {
            PageOrientation::Portrait => (w, h),
            PageOrientation::Landscape => (h, w),
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum PageOrientation {
    Portrait,
    Landscape,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PageMargins {
    pub top_twips: u32,
    pub bottom_twips: u32,
    pub left_twips: u32,
    pub right_twips: u32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct WatermarkConfig {
    pub enabled: bool,
    pub text: String,
    pub font: String,
    pub font_size: u32,
    pub color: String,
    pub layout: String, // "diagonal" or "horizontal"
    pub opacity: f32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PageBorderConfig {
    pub enabled: bool,
    pub style: String,
    pub line_style: String,
    pub color: String,
    pub width_pt: f32,
    pub top: bool,
    pub bottom: bool,
    pub left: bool,
    pub right: bool,
    pub distance_pt: f32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(tag = "type")]
pub enum BlockElement {
    Paragraph(Paragraph),
    Table(Table),
    PageBreak,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Paragraph {
    pub id: String,
    pub runs: Vec<Run>,
    pub alignment: TextAlignment,
    pub indent_left_twips: u32,
    pub indent_right_twips: u32,
    pub first_line_twips: i32,
    pub spacing_before_twips: u32,
    pub spacing_after_twips: u32,
    pub line_spacing_multiplier: f32,
    pub list_type: Option<ListType>,
    pub heading_level: Option<u8>, // 1, 2, 3
}

impl Default for Paragraph {
    fn default() -> Self {
        Self {
            id: uuid_simple(),
            runs: vec![Run::default()],
            alignment: TextAlignment::Left,
            indent_left_twips: 0,
            indent_right_twips: 0,
            first_line_twips: 0,
            spacing_before_twips: 0,
            spacing_after_twips: 160, // 8pt default
            line_spacing_multiplier: 1.15,
            list_type: None,
            heading_level: None,
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum TextAlignment {
    Left,
    Center,
    Right,
    Justify,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum ListType {
    Bullet,
    Numbered(u32),
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Run {
    pub id: String,
    pub text: String,
    pub font_family: String,
    pub font_size_pt: f32,
    pub bold: bool,
    pub italic: bool,
    pub underline: bool,
    pub strikethrough: bool,
    pub subscript: bool,
    pub superscript: bool,
    pub color: String,
    pub highlight: Option<String>,
}

impl Default for Run {
    fn default() -> Self {
        Self {
            id: uuid_simple(),
            text: String::new(),
            font_family: "Calibri".to_string(),
            font_size_pt: 11.0,
            bold: false,
            italic: false,
            underline: false,
            strikethrough: false,
            subscript: false,
            superscript: false,
            color: "#000000".to_string(),
            highlight: None,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Table {
    pub id: String,
    pub rows: Vec<TableRow>,
    pub col_widths_twips: Vec<u32>,
    pub style_preset: String,
    pub has_header_row: bool,
    pub banded_rows: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TableRow {
    pub cells: Vec<TableCell>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TableCell {
    pub paragraphs: Vec<Paragraph>,
    pub width_twips: u32,
    pub bg_color: Option<String>,
    pub border_color: Option<String>,
}

pub fn uuid_simple() -> String {
    use std::time::{SystemTime, UNIX_EPOCH};
    let now = SystemTime::now().duration_since(UNIX_EPOCH).unwrap_or_default();
    format!("{:x}-{:x}", now.as_secs(), now.subsec_nanos())
}
