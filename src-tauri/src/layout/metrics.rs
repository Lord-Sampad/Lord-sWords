pub struct FontMetrics;

impl FontMetrics {
    /// Converts twips (1/20 pt) to screen pixels at standard 96 DPI
    pub fn twips_to_px(twips: u32) -> f32 {
        twips as f32 / 15.0
    }

    /// Converts screen pixels at 96 DPI to twips
    #[allow(dead_code)]
    pub fn px_to_twips(px: f32) -> u32 {
        (px * 15.0).round() as u32
    }

    /// Converts point size (e.g. 11pt) to pixels at 96 DPI
    pub fn pt_to_px(pt: f32) -> f32 {
        pt * 96.0 / 72.0
    }

    /// Estimates accurate proportional glyph advance width for a character
    pub fn char_advance_px(ch: char, font_family: &str, font_size_pt: f32, bold: bool) -> f32 {
        let size_px = Self::pt_to_px(font_size_pt);
        let bold_factor = if bold { 1.05 } else { 1.0 };

        let family_factor = match font_family.to_lowercase().as_str() {
            "times new roman" | "georgia" | "garamond" => 0.48,
            "consolas" | "courier new" | "courier" | "monospace" => 0.60,
            "aptos" | "aptos display" => 0.51,
            "arial" | "helvetica" => 0.54,
            "segoe ui" => 0.53,
            _ => 0.52, // Calibri default
        };

        // Proportional character width scale
        let width_scale = match ch {
            ' ' => 0.28,
            'i' | 'l' | 'I' | '!' | '|' | '.' | ',' | ':' | ';' | '\'' | '`' => 0.26,
            'j' | 'r' | 't' | 'f' | '(' | ')' | '[' | ']' | '{' | '}' | '-' => 0.36,
            's' | 'c' | 'z' | 'v' | 'k' | 'x' => 0.47,
            'a' | 'b' | 'd' | 'e' | 'g' | 'h' | 'n' | 'o' | 'p' | 'q' | 'u' | 'y' => 0.53,
            '0'..='9' => 0.55,
            'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'K' | 'N' | 'O' | 'P' | 'R' | 'S' | 'T' | 'U' | 'V' | 'X' | 'Y' | 'Z' => 0.66,
            'm' | 'w' => 0.80,
            'M' | 'W' | '@' | '%' | '&' | '—' => 0.88,
            _ => 0.55,
        };

        (size_px * family_factor * (width_scale / 0.52) * bold_factor).max(1.0)
    }

    /// Calculates total advance width for a text string
    pub fn measure_text_px(text: &str, font_family: &str, font_size_pt: f32, bold: bool) -> f32 {
        text.chars()
            .map(|c| Self::char_advance_px(c, font_family, font_size_pt, bold))
            .sum()
    }

    /// Calculates font line height in pixels
    pub fn line_height_px(font_size_pt: f32, line_spacing_multiplier: f32) -> f32 {
        let base_px = Self::pt_to_px(font_size_pt);
        (base_px * 1.25 * line_spacing_multiplier).round()
    }
}
