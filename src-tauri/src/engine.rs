use crate::docx_io::converter::DocumentConverter;
use crate::docx_io::{DocxReader, DocxWriter};
use crate::layout::paginator::FlowPaginator;
use crate::model::*;
use crate::render_tree::*;

#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub struct UndoSnapshot {
    pub id: String,
    pub label: String,
    pub timestamp: u64,
    pub document: DocxDocument,
    pub caret: DocPosition,
}

#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub struct HistoryEntryDto {
    pub id: String,
    pub label: String,
    pub timestamp: u64,
}

pub struct DocxEngine {
    pub document: DocxDocument,
    pub caret: DocPosition,
    pub selection: Option<(DocPosition, DocPosition)>,
    pub pages: Vec<PageDisplayList>,
    pub is_dirty: bool,
    pub undo_stack: Vec<UndoSnapshot>,
    pub redo_stack: Vec<UndoSnapshot>,
    pub last_typing_time: u64,
}

impl Default for DocxEngine {
    fn default() -> Self {
        let doc = DocxDocument {
            id: uuid_simple(),
            title: "Document1".to_string(),
            author: "User".to_string(),
            created_at: String::new(),
            updated_at: String::new(),
            section: SectionProperties::default(),
            body: vec![BlockElement::Paragraph(Paragraph {
                id: uuid_simple(),
                runs: vec![Run {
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
                }],
                alignment: TextAlignment::Left,
                indent_left_twips: 0,
                indent_right_twips: 0,
                first_line_twips: 0,
                spacing_before_twips: 0,
                spacing_after_twips: 160,
                line_spacing_multiplier: 1.15,
                list_type: None,
                heading_level: None,
            })],
        };

        let pages = FlowPaginator::paginate(&doc);
        Self {
            document: doc,
            caret: DocPosition {
                block_idx: 0,
                run_idx: 0,
                char_offset: 0,
            },
            selection: None,
            pages,
            is_dirty: false,
            undo_stack: Vec::new(),
            redo_stack: Vec::new(),
            last_typing_time: 0,
        }
    }
}

impl DocxEngine {
    pub fn push_undo_snapshot(&mut self, label: &str, is_typing: bool) {
        let now = std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .unwrap_or_default()
            .as_millis() as u64;

        if is_typing && !self.undo_stack.is_empty() {
            if let Some(last) = self.undo_stack.last() {
                if last.label == "Typing" && now.saturating_sub(self.last_typing_time) < 1200 {
                    self.last_typing_time = now;
                    return;
                }
            }
        }
        if is_typing {
            self.last_typing_time = now;
        }

        self.undo_stack.push(UndoSnapshot {
            id: uuid_simple(),
            label: label.to_string(),
            timestamp: now,
            document: self.document.clone(),
            caret: self.caret,
        });

        if self.undo_stack.len() > 100 {
            self.undo_stack.remove(0);
        }
        self.redo_stack.clear();
    }

    pub fn undo(&mut self) -> bool {
        if let Some(snap) = self.undo_stack.pop() {
            let now = std::time::SystemTime::now()
                .duration_since(std::time::UNIX_EPOCH)
                .unwrap_or_default()
                .as_millis() as u64;

            self.redo_stack.push(UndoSnapshot {
                id: uuid_simple(),
                label: snap.label.clone(),
                timestamp: now,
                document: self.document.clone(),
                caret: self.caret,
            });

            self.document = snap.document;
            self.caret = snap.caret;
            self.selection = None;
            self.is_dirty = true;
            self.refresh_layout_if_dirty();
            true
        } else {
            false
        }
    }

    pub fn redo(&mut self) -> bool {
        if let Some(snap) = self.redo_stack.pop() {
            let now = std::time::SystemTime::now()
                .duration_since(std::time::UNIX_EPOCH)
                .unwrap_or_default()
                .as_millis() as u64;

            self.undo_stack.push(UndoSnapshot {
                id: uuid_simple(),
                label: snap.label.clone(),
                timestamp: now,
                document: self.document.clone(),
                caret: self.caret,
            });

            self.document = snap.document;
            self.caret = snap.caret;
            self.selection = None;
            self.is_dirty = true;
            self.refresh_layout_if_dirty();
            true
        } else {
            false
        }
    }

    pub fn undo_multiple(&mut self, count: usize) -> bool {
        if count == 0 || self.undo_stack.is_empty() {
            return false;
        }
        let steps = count.min(self.undo_stack.len());
        for _ in 0..steps {
            self.undo();
        }
        true
    }

    pub fn redo_multiple(&mut self, count: usize) -> bool {
        if count == 0 || self.redo_stack.is_empty() {
            return false;
        }
        let steps = count.min(self.redo_stack.len());
        for _ in 0..steps {
            self.redo();
        }
        true
    }

    pub fn get_undo_history(&self) -> Vec<HistoryEntryDto> {
        self.undo_stack
            .iter()
            .rev()
            .map(|s| HistoryEntryDto {
                id: s.id.clone(),
                label: s.label.clone(),
                timestamp: s.timestamp,
            })
            .collect()
    }

    pub fn get_redo_history(&self) -> Vec<HistoryEntryDto> {
        self.redo_stack
            .iter()
            .rev()
            .map(|s| HistoryEntryDto {
                id: s.id.clone(),
                label: s.label.clone(),
                timestamp: s.timestamp,
            })
            .collect()
    }

    pub fn can_undo(&self) -> bool {
        !self.undo_stack.is_empty()
    }

    pub fn can_redo(&self) -> bool {
        !self.redo_stack.is_empty()
    }

    pub fn refresh_layout_if_dirty(&mut self) {
        if self.is_dirty {
            self.pages = FlowPaginator::paginate(&self.document);
            self.is_dirty = false;
        }
    }

    pub fn insert_text(&mut self, text: &str) {
        self.push_undo_snapshot("Typing", true);
        if let Some(BlockElement::Paragraph(p)) = self.document.body.get_mut(self.caret.block_idx) {
            if p.runs.is_empty() {
                p.runs.push(Run::default());
            }

            if let Some(run) = p.runs.get_mut(self.caret.run_idx) {
                let mut chars: Vec<char> = run.text.chars().collect();
                let insert_idx = self.caret.char_offset.min(chars.len());
                for (offset, ch) in text.chars().enumerate() {
                    chars.insert(insert_idx + offset, ch);
                }
                run.text = chars.into_iter().collect();
                self.caret.char_offset += text.chars().count();
                self.is_dirty = true;
            }
        }
        self.refresh_layout_if_dirty();
    }

    pub fn delete_backspace(&mut self) {
        self.push_undo_snapshot("Backspace", false);
        if let Some(BlockElement::Paragraph(p)) = self.document.body.get_mut(self.caret.block_idx) {
            if let Some(run) = p.runs.get_mut(self.caret.run_idx) {
                if self.caret.char_offset > 0 {
                    let mut chars: Vec<char> = run.text.chars().collect();
                    if self.caret.char_offset <= chars.len() {
                        chars.remove(self.caret.char_offset - 1);
                        run.text = chars.into_iter().collect();
                        self.caret.char_offset -= 1;
                        self.is_dirty = true;
                    }
                } else if self.caret.run_idx > 0 {
                    // Move to previous run
                    self.caret.run_idx -= 1;
                    if let Some(prev_run) = p.runs.get(self.caret.run_idx) {
                        self.caret.char_offset = prev_run.text.chars().count();
                    }
                } else if self.caret.block_idx > 0 {
                    // Merge with previous paragraph
                    self.caret.block_idx -= 1;
                    if let Some(BlockElement::Paragraph(prev_p)) = self.document.body.get(self.caret.block_idx) {
                        self.caret.run_idx = prev_p.runs.len().saturating_sub(1);
                        self.caret.char_offset = prev_p.runs.last().map(|r| r.text.chars().count()).unwrap_or(0);
                    }
                    self.is_dirty = true;
                }
            }
        }
        self.refresh_layout_if_dirty();
    }

    pub fn split_paragraph(&mut self) {
        self.push_undo_snapshot("New Paragraph", false);
        if self.caret.block_idx < self.document.body.len() {
            let mut new_p = Paragraph::default();
            new_p.runs.clear();

            if let Some(BlockElement::Paragraph(current_p)) = self.document.body.get_mut(self.caret.block_idx) {
                if let Some(current_run) = current_p.runs.get_mut(self.caret.run_idx) {
                    let chars: Vec<char> = current_run.text.chars().collect();
                    let split_idx = self.caret.char_offset.min(chars.len());

                    let left_text: String = chars[..split_idx].iter().collect();
                    let right_text: String = chars[split_idx..].iter().collect();

                    current_run.text = left_text;

                    let mut next_run = current_run.clone();
                    next_run.id = uuid_simple();
                    next_run.text = right_text;
                    new_p.runs.push(next_run);
                }
            }

            if new_p.runs.is_empty() {
                new_p.runs.push(Run::default());
            }

            self.document.body.insert(self.caret.block_idx + 1, BlockElement::Paragraph(new_p));
            self.caret.block_idx += 1;
            self.caret.run_idx = 0;
            self.caret.char_offset = 0;
            self.is_dirty = true;
        }
        self.refresh_layout_if_dirty();
    }

    pub fn apply_format(&mut self, command: &str, value: &str) {
        self.push_undo_snapshot(&format!("Format: {}", command), false);
        if let Some(BlockElement::Paragraph(p)) = self.document.body.get_mut(self.caret.block_idx) {
            match command {
                "bold" => {
                    if let Some(run) = p.runs.get_mut(self.caret.run_idx) {
                        run.bold = !run.bold;
                    }
                }
                "italic" => {
                    if let Some(run) = p.runs.get_mut(self.caret.run_idx) {
                        run.italic = !run.italic;
                    }
                }
                "underline" => {
                    if let Some(run) = p.runs.get_mut(self.caret.run_idx) {
                        run.underline = !run.underline;
                    }
                }
                "strikethrough" => {
                    if let Some(run) = p.runs.get_mut(self.caret.run_idx) {
                        run.strikethrough = !run.strikethrough;
                    }
                }
                "fontName" => {
                    if let Some(run) = p.runs.get_mut(self.caret.run_idx) {
                        run.font_family = value.to_string();
                    }
                }
                "fontSize" => {
                    if let Ok(size) = value.parse::<f32>() {
                        if let Some(run) = p.runs.get_mut(self.caret.run_idx) {
                            run.font_size_pt = size;
                        }
                    }
                }
                "foreColor" => {
                    if let Some(run) = p.runs.get_mut(self.caret.run_idx) {
                        run.color = value.to_string();
                    }
                }
                "hiliteColor" => {
                    if let Some(run) = p.runs.get_mut(self.caret.run_idx) {
                        run.highlight = if value == "transparent" { None } else { Some(value.to_string()) };
                    }
                }
                "justifyLeft" => p.alignment = TextAlignment::Left,
                "justifyCenter" => p.alignment = TextAlignment::Center,
                "justifyRight" => p.alignment = TextAlignment::Right,
                "justifyFull" => p.alignment = TextAlignment::Justify,
                "insertUnorderedList" => {
                    p.list_type = match p.list_type {
                        Some(ListType::Bullet) => None,
                        _ => Some(ListType::Bullet),
                    };
                }
                "insertOrderedList" => {
                    p.list_type = match p.list_type {
                        Some(ListType::Numbered(_)) => None,
                        _ => Some(ListType::Numbered(1)),
                    };
                }
                "subscript" => {
                    if let Some(run) = p.runs.get_mut(self.caret.run_idx) {
                        run.subscript = !run.subscript;
                        if run.subscript {
                            run.superscript = false;
                        }
                    }
                }
                "superscript" => {
                    if let Some(run) = p.runs.get_mut(self.caret.run_idx) {
                        run.superscript = !run.superscript;
                        if run.superscript {
                            run.subscript = false;
                        }
                    }
                }
                "indent" => {
                    p.indent_left_twips += 720; // 0.5 inch
                }
                "outdent" => {
                    p.indent_left_twips = p.indent_left_twips.saturating_sub(720);
                }
                "lineSpacing" => {
                    if let Ok(multiplier) = value.parse::<f32>() {
                        p.line_spacing_multiplier = multiplier;
                    }
                }
                "clearFormatting" => {
                    if let Some(run) = p.runs.get_mut(self.caret.run_idx) {
                        run.font_family = "Calibri".to_string();
                        run.font_size_pt = 11.0;
                        run.bold = false;
                        run.italic = false;
                        run.underline = false;
                        run.strikethrough = false;
                        run.subscript = false;
                        run.superscript = false;
                        run.color = "#000000".to_string();
                        run.highlight = None;
                    }
                    p.alignment = TextAlignment::Left;
                    p.indent_left_twips = 0;
                    p.indent_right_twips = 0;
                    p.heading_level = None;
                    p.list_type = None;
                }
                "heading" => {
                    match value.to_lowercase().as_str() {
                        "heading 1" | "h1" => {
                            p.heading_level = Some(1);
                            if let Some(run) = p.runs.get_mut(self.caret.run_idx) {
                                run.font_size_pt = 24.0;
                                run.bold = true;
                                run.color = "#1F4E79".to_string();
                            }
                        }
                        "heading 2" | "h2" => {
                            p.heading_level = Some(2);
                            if let Some(run) = p.runs.get_mut(self.caret.run_idx) {
                                run.font_size_pt = 18.0;
                                run.bold = true;
                                run.color = "#2E75B5".to_string();
                            }
                        }
                        "heading 3" | "h3" => {
                            p.heading_level = Some(3);
                            if let Some(run) = p.runs.get_mut(self.caret.run_idx) {
                                run.font_size_pt = 14.0;
                                run.bold = true;
                                run.color = "#1F4E79".to_string();
                            }
                        }
                        "title" => {
                            p.heading_level = Some(1);
                            if let Some(run) = p.runs.get_mut(self.caret.run_idx) {
                                run.font_size_pt = 28.0;
                                run.bold = false;
                                run.color = "#1E293B".to_string();
                            }
                        }
                        "subtitle" => {
                            p.heading_level = Some(2);
                            if let Some(run) = p.runs.get_mut(self.caret.run_idx) {
                                run.font_size_pt = 12.0;
                                run.italic = true;
                                run.color = "#595959".to_string();
                            }
                        }
                        _ => {
                            p.heading_level = None;
                            if let Some(run) = p.runs.get_mut(self.caret.run_idx) {
                                run.font_size_pt = 11.0;
                                run.bold = false;
                                run.italic = false;
                                run.color = "#000000".to_string();
                            }
                        }
                    }
                }
                "changeCase" => {
                    if let Some(run) = p.runs.get_mut(self.caret.run_idx) {
                        run.text = match value {
                            "uppercase" => run.text.to_uppercase(),
                            "lowercase" => run.text.to_lowercase(),
                            "capitalize" => run.text.split_whitespace()
                                .map(|w| {
                                    let mut chars = w.chars();
                                    match chars.next() {
                                        None => String::new(),
                                        Some(f) => f.to_uppercase().collect::<String>() + chars.as_str().to_lowercase().as_str(),
                                    }
                                })
                                .collect::<Vec<_>>()
                                .join(" "),
                            "sentence" => {
                                let mut chars = run.text.chars();
                                match chars.next() {
                                    None => String::new(),
                                    Some(f) => f.to_uppercase().collect::<String>() + chars.as_str().to_lowercase().as_str(),
                                }
                            }
                            _ => run.text.clone(),
                        };
                    }
                }
                _ => {}
            }
            self.is_dirty = true;
        }
        self.refresh_layout_if_dirty();
    }

    pub fn insert_html_snippet(&mut self, html: &str) {
        self.push_undo_snapshot("Insert HTML", false);
        let snippet_doc = DocumentConverter::html_to_docx(html, "");
        let mut insert_idx = (self.caret.block_idx + 1).min(self.document.body.len());
        for block in snippet_doc.body {
            self.document.body.insert(insert_idx, block);
            insert_idx += 1;
        }
        self.caret.block_idx = insert_idx.saturating_sub(1);
        self.caret.run_idx = 0;
        self.caret.char_offset = 0;
        self.is_dirty = true;
        self.refresh_layout_if_dirty();
    }

    pub fn insert_table(&mut self, rows: usize, cols: usize) {
        self.push_undo_snapshot("Insert Table", false);
        let mut tbl_rows = Vec::new();
        for _ in 0..rows {
            let mut cells = Vec::new();
            for _ in 0..cols {
                cells.push(TableCell {
                    paragraphs: vec![Paragraph::default()],
                    width_twips: 1800,
                    bg_color: None,
                    border_color: Some("#D1D5DB".to_string()),
                });
            }
            tbl_rows.push(TableRow { cells });
        }

        let tbl = Table {
            id: uuid_simple(),
            rows: tbl_rows,
            col_widths_twips: vec![1800; cols],
            style_preset: "Grid Table 1 Light".to_string(),
            has_header_row: true,
            banded_rows: true,
        };

        self.document.body.insert(self.caret.block_idx + 1, BlockElement::Table(tbl));
        self.caret.block_idx += 1;
        self.is_dirty = true;
        self.refresh_layout_if_dirty();
    }

    pub fn insert_page_break(&mut self) {
        self.push_undo_snapshot("Page Break", false);
        self.document.body.insert(self.caret.block_idx + 1, BlockElement::PageBreak);
        self.document.body.insert(self.caret.block_idx + 2, BlockElement::Paragraph(Paragraph::default()));
        self.caret.block_idx += 2;
        self.caret.run_idx = 0;
        self.caret.char_offset = 0;
        self.is_dirty = true;
        self.refresh_layout_if_dirty();
    }

    pub fn get_active_formatting(&self) -> ActiveFormattingDto {
        if let Some(BlockElement::Paragraph(p)) = self.document.body.get(self.caret.block_idx) {
            let run = p.runs.get(self.caret.run_idx).cloned().unwrap_or_default();
            let align_str = match p.alignment {
                TextAlignment::Left => "left",
                TextAlignment::Center => "center",
                TextAlignment::Right => "right",
                TextAlignment::Justify => "justify",
            };
            return ActiveFormattingDto {
                font_name: run.font_family,
                font_size: format!("{:.0}", run.font_size_pt),
                bold: run.bold,
                italic: run.italic,
                underline: run.underline,
                strikethrough: run.strikethrough,
                subscript: run.subscript,
                superscript: run.superscript,
                color: run.color,
                highlight: run.highlight.unwrap_or_else(|| "transparent".to_string()),
                align: align_str.to_string(),
                is_bullet_list: matches!(p.list_type, Some(ListType::Bullet)),
                is_ordered_list: matches!(p.list_type, Some(ListType::Numbered(_))),
                line_spacing: format!("{:.2}", p.line_spacing_multiplier),
                heading: p.heading_level.map(|l| format!("Heading {}", l)).unwrap_or_else(|| "Normal".to_string()),
            };
        }
        ActiveFormattingDto::default()
    }

    pub fn export_docx(&self) -> Result<Vec<u8>, String> {
        DocxWriter::write_to_bytes(&self.document)
    }

    pub fn load_docx(&mut self, bytes: &[u8]) -> Result<(), String> {
        let doc = DocxReader::read_from_bytes(bytes)?;
        self.document = doc;
        self.caret = DocPosition::default();
        self.selection = None;
        self.is_dirty = true;
        self.refresh_layout_if_dirty();
        Ok(())
    }
}
