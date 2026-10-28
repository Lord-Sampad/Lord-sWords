use crate::layout::metrics::FontMetrics;
use crate::model::*;
use crate::render_tree::display_list::*;

pub struct SpatialIndex;

impl SpatialIndex {
    pub fn get_caret_rect(
        pages: &[PageDisplayList],
        pos: &DocPosition,
        doc: &DocxDocument,
    ) -> CaretRect {
        for page in pages {
            for item in &page.items {
                if let DisplayItem::Text(txt) = item {
                    if txt.block_idx == pos.block_idx && txt.run_idx == pos.run_idx {
                        let sub_offset = pos.char_offset.saturating_sub(txt.char_start);
                        let sub_str: String = txt.text.chars().take(sub_offset).collect();
                        let advance = FontMetrics::measure_text_px(
                            &sub_str,
                            &txt.font_family,
                            txt.font_size_px * 72.0 / 96.0,
                            txt.bold,
                        );

                        return CaretRect {
                            page_index: page.page_index,
                            x: txt.x + advance,
                            y: txt.y - txt.font_size_px,
                            height: txt.font_size_px * 1.25,
                            visible: true,
                        };
                    }
                }
            }
        }

        // Fallback for empty document or paragraph
        let margin_top = FontMetrics::twips_to_px(doc.section.margins.top_twips);
        let margin_left = FontMetrics::twips_to_px(doc.section.margins.left_twips);

        CaretRect {
            page_index: 0,
            x: margin_left,
            y: margin_top,
            height: 16.0,
            visible: true,
        }
    }

    pub fn hit_test(
        pages: &[PageDisplayList],
        page_idx: usize,
        click_x: f32,
        click_y: f32,
    ) -> DocPosition {
        if let Some(page) = pages.get(page_idx) {
            let mut closest_dist = f32::MAX;
            let mut best_pos = DocPosition::default();

            for item in &page.items {
                if let DisplayItem::Text(txt) = item {
                    let box_top = txt.y - txt.font_size_px;
                    let box_bottom = txt.y + 4.0;
                    let box_left = txt.x;
                    let box_right = txt.x + txt.width_px;

                    // Vertical distance dominates line selection
                    let dy = if click_y < box_top {
                        box_top - click_y
                    } else if click_y > box_bottom {
                        click_y - box_bottom
                    } else {
                        0.0
                    };

                    let dx = if click_x < box_left {
                        box_left - click_x
                    } else if click_x > box_right {
                        click_x - box_right
                    } else {
                        0.0
                    };

                    let dist = (dy * 10.0) + dx;

                    if dist < closest_dist {
                        closest_dist = dist;

                        // Find closest character inside this text item
                        let rel_x = (click_x - txt.x).max(0.0);
                        let mut curr_x = 0.0;
                        let mut char_count = 0;

                        for ch in txt.text.chars() {
                            let ch_w = FontMetrics::char_advance_px(
                                ch,
                                &txt.font_family,
                                txt.font_size_px * 72.0 / 96.0,
                                txt.bold,
                            );
                            if curr_x + (ch_w / 2.0) >= rel_x {
                                break;
                            }
                            curr_x += ch_w;
                            char_count += ch.len_utf8();
                        }

                        best_pos = DocPosition {
                            block_idx: txt.block_idx,
                            run_idx: txt.run_idx,
                            char_offset: txt.char_start + char_count,
                        };
                    }
                }
            }

            return best_pos;
        }

        DocPosition::default()
    }
}
