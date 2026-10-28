use crate::layout::metrics::FontMetrics;
use crate::model::*;
use crate::render_tree::*;

pub struct FlowPaginator;

impl FlowPaginator {
    pub fn paginate(doc: &DocxDocument) -> Vec<PageDisplayList> {
        let (w_twips, h_twips) = doc.section.page_size.dimensions_twips(doc.section.orientation);
        let page_w_px = FontMetrics::twips_to_px(w_twips);
        let page_h_px = FontMetrics::twips_to_px(h_twips);

        let margin_top = FontMetrics::twips_to_px(doc.section.margins.top_twips);
        let margin_bottom = FontMetrics::twips_to_px(doc.section.margins.bottom_twips);
        let margin_left = FontMetrics::twips_to_px(doc.section.margins.left_twips);
        let margin_right = FontMetrics::twips_to_px(doc.section.margins.right_twips);

        let content_w = (page_w_px - margin_left - margin_right).max(100.0);
        let max_content_y = page_h_px - margin_bottom;

        let mut pages: Vec<PageDisplayList> = Vec::new();
        let mut current_page_idx = 0;
        let mut current_items: Vec<DisplayItem> = Vec::new();
        let mut cursor_y = margin_top;

        let watermark_cfg = doc.section.watermark.as_ref().filter(|w| w.enabled);
        let page_border_cfg = doc.section.page_border.as_ref().filter(|b| b.enabled);

        let create_page = |idx: usize, items: Vec<DisplayItem>| -> PageDisplayList {
            let watermark_display = watermark_cfg.map(|w| {
                let angle = if w.layout == "horizontal" { 0.0 } else { -0.785398 }; // -45 deg
                WatermarkDisplay {
                    text: w.text.clone(),
                    font: w.font.clone(),
                    font_size_px: FontMetrics::pt_to_px(w.font_size as f32),
                    color: w.color.clone(),
                    opacity: w.opacity,
                    layout: w.layout.clone(),
                    x: page_w_px / 2.0,
                    y: page_h_px / 2.0,
                    angle_rad: angle,
                }
            });

            let border_display = page_border_cfg.map(|b| {
                let dist = FontMetrics::pt_to_px(b.distance_pt);
                PageBorderDisplay {
                    x: margin_left - dist,
                    y: margin_top - dist,
                    width: content_w + (dist * 2.0),
                    height: (page_h_px - margin_top - margin_bottom) + (dist * 2.0),
                    color: b.color.clone(),
                    width_px: FontMetrics::pt_to_px(b.width_pt),
                    style: b.line_style.clone(),
                }
            });

            let (page_num_text, pnum_x) = match doc.section.page_number_format.as_str() {
                "page_x_of_y" => (format!("Page {}", idx + 1), page_w_px - margin_right),
                "page_x" => (format!("Page {}", idx + 1), page_w_px - margin_right),
                "number_only" => (format!("{}", idx + 1), page_w_px - margin_right),
                "dashes" => (format!("- {} -", idx + 1), page_w_px / 2.0),
                _ => (String::new(), 0.0),
            };

            PageDisplayList {
                page_index: idx,
                width_px: page_w_px,
                height_px: page_h_px,
                bg_color: doc.section.page_color.clone(),
                watermark: watermark_display,
                page_border: border_display,
                header_text: if doc.section.show_header { doc.section.header_text.clone() } else { String::new() },
                footer_text: if doc.section.show_footer { doc.section.footer_text.clone() } else { String::new() },
                page_number_text: page_num_text,
                page_number_x: pnum_x,
                page_number_y: page_h_px - (margin_bottom / 2.0),
                items,
            }
        };

        // Layout block elements
        for (block_idx, block) in doc.body.iter().enumerate() {
            match block {
                BlockElement::PageBreak => {
                    pages.push(create_page(current_page_idx, std::mem::take(&mut current_items)));
                    current_page_idx += 1;
                    cursor_y = margin_top;
                }
                BlockElement::Paragraph(p) => {
                    cursor_y += FontMetrics::twips_to_px(p.spacing_before_twips);

                    let p_left = margin_left + FontMetrics::twips_to_px(p.indent_left_twips);
                    let p_right = margin_right + FontMetrics::twips_to_px(p.indent_right_twips);
                    let avail_w = (page_w_px - p_left - p_right).max(50.0);

                    // Render bullet if present
                    if let Some(list_type) = &p.list_type {
                        let (bullet_str, offset) = match list_type {
                            ListType::Bullet => ("•".to_string(), 14.0),
                            ListType::Numbered(n) => (format!("{}.", n), 18.0),
                        };
                        current_items.push(DisplayItem::Bullet(BulletItem {
                            x: p_left - offset,
                            y: cursor_y + 11.0,
                            text: bullet_str,
                            font_size_px: 12.0,
                            color: "#000000".to_string(),
                        }));
                    }

                    // Collect all text runs into words for line breaking
                    #[allow(dead_code)]
                    struct WordSpan {
                        text: String,
                        width: f32,
                        run_idx: usize,
                        char_start: usize,
                        font_family: String,
                        font_size_px: f32,
                        bold: bool,
                        italic: bool,
                        underline: bool,
                        strikethrough: bool,
                        color: String,
                        highlight: Option<String>,
                        is_whitespace: bool,
                    }

                    let mut spans: Vec<WordSpan> = Vec::new();

                    for (run_idx, run) in p.runs.iter().enumerate() {
                        let font_size_px = FontMetrics::pt_to_px(run.font_size_pt);
                        let mut char_offset = 0;

                        if run.text.is_empty() {
                            // Ensure empty runs have at least an empty anchor
                            spans.push(WordSpan {
                                text: String::new(),
                                width: 0.0,
                                run_idx,
                                char_start: 0,
                                font_family: run.font_family.clone(),
                                font_size_px,
                                bold: run.bold,
                                italic: run.italic,
                                underline: run.underline,
                                strikethrough: run.strikethrough,
                                color: run.color.clone(),
                                highlight: run.highlight.clone(),
                                is_whitespace: false,
                            });
                            continue;
                        }

                        // Split by whitespace boundaries while preserving space spans
                        let mut current_word = String::new();
                        let mut word_start = 0;
                        let mut in_space = false;

                        for ch in run.text.chars() {
                            let ch_is_space = ch.is_whitespace();
                            if current_word.is_empty() {
                                in_space = ch_is_space;
                                current_word.push(ch);
                            } else if ch_is_space == in_space {
                                current_word.push(ch);
                            } else {
                                let w = FontMetrics::measure_text_px(&current_word, &run.font_family, run.font_size_pt, run.bold);
                                spans.push(WordSpan {
                                    text: std::mem::take(&mut current_word),
                                    width: w,
                                    run_idx,
                                    char_start: word_start,
                                    font_family: run.font_family.clone(),
                                    font_size_px,
                                    bold: run.bold,
                                    italic: run.italic,
                                    underline: run.underline,
                                    strikethrough: run.strikethrough,
                                    color: run.color.clone(),
                                    highlight: run.highlight.clone(),
                                    is_whitespace: in_space,
                                });
                                word_start = char_offset;
                                in_space = ch_is_space;
                                current_word.push(ch);
                            }
                            char_offset += ch.len_utf8();
                        }

                        if !current_word.is_empty() {
                            let w = FontMetrics::measure_text_px(&current_word, &run.font_family, run.font_size_pt, run.bold);
                            spans.push(WordSpan {
                                text: current_word,
                                width: w,
                                run_idx,
                                char_start: word_start,
                                font_family: run.font_family.clone(),
                                font_size_px,
                                bold: run.bold,
                                italic: run.italic,
                                underline: run.underline,
                                strikethrough: run.strikethrough,
                                color: run.color.clone(),
                                highlight: run.highlight.clone(),
                                is_whitespace: in_space,
                            });
                        }
                    }

                    // Break spans into lines
                    let mut line_spans: Vec<WordSpan> = Vec::new();
                    let mut line_w = 0.0;
                    let line_h = FontMetrics::line_height_px(
                        p.runs.first().map(|r| r.font_size_pt).unwrap_or(11.0),
                        p.line_spacing_multiplier,
                    );

                    let flush_line = |line_spans: &mut Vec<WordSpan>,
                                      line_w: f32,
                                      cursor_y: &mut f32,
                                      current_items: &mut Vec<DisplayItem>,
                                      pages: &mut Vec<PageDisplayList>,
                                      current_page_idx: &mut usize| {
                        if *cursor_y + line_h > max_content_y {
                            pages.push(create_page(*current_page_idx, std::mem::take(current_items)));
                            *current_page_idx += 1;
                            *cursor_y = margin_top;
                        }

                        let start_x = match p.alignment {
                            TextAlignment::Left | TextAlignment::Justify => p_left,
                            TextAlignment::Center => p_left + ((avail_w - line_w) / 2.0).max(0.0),
                            TextAlignment::Right => p_left + (avail_w - line_w).max(0.0),
                        };

                        let baseline_y = *cursor_y + (line_h * 0.78);
                        let mut curr_x = start_x;

                        for span in line_spans.drain(..) {
                            if !span.text.is_empty() {
                                current_items.push(DisplayItem::Text(TextItem {
                                    id: format!("{}-{}-{}", block_idx, span.run_idx, span.char_start),
                                    x: curr_x,
                                    y: baseline_y,
                                    text: span.text,
                                    font_family: span.font_family,
                                    font_size_px: span.font_size_px,
                                    bold: span.bold,
                                    italic: span.italic,
                                    underline: span.underline,
                                    strikethrough: span.strikethrough,
                                    color: span.color,
                                    highlight: span.highlight,
                                    block_idx,
                                    run_idx: span.run_idx,
                                    char_start: span.char_start,
                                    width_px: span.width,
                                    height_px: line_h,
                                }));
                            }
                            curr_x += span.width;
                        }

                        *cursor_y += line_h;
                    };

                    if spans.is_empty() {
                        // Empty paragraph blank line
                        flush_line(&mut line_spans, 0.0, &mut cursor_y, &mut current_items, &mut pages, &mut current_page_idx);
                    } else {
                        for span in spans {
                            if line_w + span.width > avail_w && !line_spans.is_empty() {
                                flush_line(&mut line_spans, line_w, &mut cursor_y, &mut current_items, &mut pages, &mut current_page_idx);
                                line_w = 0.0;
                            }
                            line_w += span.width;
                            line_spans.push(span);
                        }
                        if !line_spans.is_empty() {
                            flush_line(&mut line_spans, line_w, &mut cursor_y, &mut current_items, &mut pages, &mut current_page_idx);
                        }
                    }

                    cursor_y += FontMetrics::twips_to_px(p.spacing_after_twips);
                }
                BlockElement::Table(tbl) => {
                    let tbl_w = avail_table_width(tbl, content_w);
                    let row_h = 28.0;

                    for row in &tbl.rows {
                        if cursor_y + row_h > max_content_y {
                            pages.push(create_page(current_page_idx, std::mem::take(&mut current_items)));
                            current_page_idx += 1;
                            cursor_y = margin_top;
                        }

                        let mut cell_x = margin_left;
                        for (c_idx, cell) in row.cells.iter().enumerate() {
                            let cell_w = tbl.col_widths_twips.get(c_idx)
                                .map(|&tw| FontMetrics::twips_to_px(tw))
                                .unwrap_or(tbl_w / row.cells.len().max(1) as f32);

                            // Cell background & border
                            current_items.push(DisplayItem::Rect(RectItem {
                                x: cell_x,
                                y: cursor_y,
                                width: cell_w,
                                height: row_h,
                                fill_color: cell.bg_color.clone(),
                                stroke_color: Some(cell.border_color.clone().unwrap_or_else(|| "#D1D5DB".to_string())),
                                stroke_width: 1.0,
                            }));

                            // Cell text
                            if let Some(first_p) = cell.paragraphs.first() {
                                let txt = first_p.runs.iter().map(|r| r.text.as_str()).collect::<Vec<_>>().join("");
                                if !txt.is_empty() {
                                    current_items.push(DisplayItem::Text(TextItem {
                                        id: format!("tbl-{}-{}-{}", block_idx, c_idx, 0),
                                        x: cell_x + 6.0,
                                        y: cursor_y + 19.0,
                                        text: txt,
                                        font_family: "Calibri".to_string(),
                                        font_size_px: 13.0,
                                        bold: false,
                                        italic: false,
                                        underline: false,
                                        strikethrough: false,
                                        color: "#1E293B".to_string(),
                                        highlight: None,
                                        block_idx,
                                        run_idx: 0,
                                        char_start: 0,
                                        width_px: cell_w - 12.0,
                                        height_px: row_h,
                                    }));
                                }
                            }

                            cell_x += cell_w;
                        }

                        cursor_y += row_h;
                    }
                    cursor_y += 12.0;
                }
            }
        }

        // Final page
        pages.push(create_page(current_page_idx, current_items));
        pages
    }
}

fn avail_table_width(tbl: &Table, content_w: f32) -> f32 {
    let sum_twips: u32 = tbl.col_widths_twips.iter().sum();
    if sum_twips > 0 {
        FontMetrics::twips_to_px(sum_twips)
    } else {
        content_w
    }
}
