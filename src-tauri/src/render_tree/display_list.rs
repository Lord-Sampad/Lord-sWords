use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PageDisplayList {
    pub page_index: usize,
    pub width_px: f32,
    pub height_px: f32,
    pub bg_color: String,
    pub watermark: Option<WatermarkDisplay>,
    pub page_border: Option<PageBorderDisplay>,
    pub header_text: String,
    pub footer_text: String,
    pub page_number_text: String,
    pub page_number_x: f32,
    pub page_number_y: f32,
    pub items: Vec<DisplayItem>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct WatermarkDisplay {
    pub text: String,
    pub font: String,
    pub font_size_px: f32,
    pub color: String,
    pub opacity: f32,
    pub layout: String, // "diagonal" or "horizontal"
    pub x: f32,
    pub y: f32,
    pub angle_rad: f32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PageBorderDisplay {
    pub x: f32,
    pub y: f32,
    pub width: f32,
    pub height: f32,
    pub color: String,
    pub width_px: f32,
    pub style: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(tag = "type")]
pub enum DisplayItem {
    Text(TextItem),
    Rect(RectItem),
    Line(LineItem),
    Bullet(BulletItem),
    Image(ImageItem),
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TextItem {
    pub id: String,
    pub x: f32,
    pub y: f32, // baseline y
    pub text: String,
    pub font_family: String,
    pub font_size_px: f32,
    pub bold: bool,
    pub italic: bool,
    pub underline: bool,
    pub strikethrough: bool,
    pub color: String,
    pub highlight: Option<String>,
    pub block_idx: usize,
    pub run_idx: usize,
    pub char_start: usize,
    pub width_px: f32,
    pub height_px: f32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RectItem {
    pub x: f32,
    pub y: f32,
    pub width: f32,
    pub height: f32,
    pub fill_color: Option<String>,
    pub stroke_color: Option<String>,
    pub stroke_width: f32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LineItem {
    pub x1: f32,
    pub y1: f32,
    pub x2: f32,
    pub y2: f32,
    pub stroke_color: String,
    pub stroke_width: f32,
    pub dashed: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct BulletItem {
    pub x: f32,
    pub y: f32,
    pub text: String,
    pub font_size_px: f32,
    pub color: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ImageItem {
    pub id: String,
    pub x: f32,
    pub y: f32,
    pub width: f32,
    pub height: f32,
    pub src: String,
    pub alt: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CaretRect {
    pub page_index: usize,
    pub x: f32,
    pub y: f32,
    pub height: f32,
    pub visible: bool,
}

#[allow(dead_code)]
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SelectionRect {
    pub page_index: usize,
    pub x: f32,
    pub y: f32,
    pub width: f32,
    pub height: f32,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct DocPosition {
    pub block_idx: usize,
    pub run_idx: usize,
    pub char_offset: usize,
}

impl Default for DocPosition {
    fn default() -> Self {
        Self {
            block_idx: 0,
            run_idx: 0,
            char_offset: 0,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ActiveFormattingDto {
    pub font_name: String,
    pub font_size: String,
    pub bold: bool,
    pub italic: bool,
    pub underline: bool,
    pub strikethrough: bool,
    pub subscript: bool,
    pub superscript: bool,
    pub color: String,
    pub highlight: String,
    pub align: String,
    pub is_bullet_list: bool,
    pub is_ordered_list: bool,
    pub line_spacing: String,
    pub heading: String,
}

impl Default for ActiveFormattingDto {
    fn default() -> Self {
        Self {
            font_name: "Calibri".to_string(),
            font_size: "11".to_string(),
            bold: false,
            italic: false,
            underline: false,
            strikethrough: false,
            subscript: false,
            superscript: false,
            color: "#000000".to_string(),
            highlight: "transparent".to_string(),
            align: "left".to_string(),
            is_bullet_list: false,
            is_ordered_list: false,
            line_spacing: "1.15".to_string(),
            heading: "normal".to_string(),
        }
    }
}
