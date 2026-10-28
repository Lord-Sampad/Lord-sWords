use crate::model::*;

pub struct DocumentConverter;

impl DocumentConverter {
    /// Converts legacy HTML document content and metadata into a native DocxDocument AST
    pub fn html_to_docx(html: &str, title: &str) -> DocxDocument {
        let mut doc = DocxDocument {
            id: uuid_simple(),
            title: if title.is_empty() { "Untitled Document".to_string() } else { title.to_string() },
            author: "User".to_string(),
            created_at: String::new(),
            updated_at: String::new(),
            section: SectionProperties::default(),
            body: Vec::new(),
        };

        // Simple tag tokenizer for paragraphs and headings
        let raw_paragraphs = html.split("</p>");
        for raw_p in raw_paragraphs {
            let clean_p = raw_p.trim();
            if clean_p.is_empty() {
                continue;
            }

            let mut p = Paragraph::default();
            p.runs.clear();

            let (text_content, heading) = if clean_p.contains("<h1") {
                (strip_tags(clean_p), Some(1))
            } else if clean_p.contains("<h2") {
                (strip_tags(clean_p), Some(2))
            } else if clean_p.contains("<h3") {
                (strip_tags(clean_p), Some(3))
            } else {
                (strip_tags(clean_p), None)
            };

            let is_bold = clean_p.contains("<b>") || clean_p.contains("<strong>") || heading.is_some();
            let is_italic = clean_p.contains("<i>") || clean_p.contains("<em>");
            let is_underline = clean_p.contains("<u>");

            let font_size = match heading {
                Some(1) => 24.0,
                Some(2) => 18.0,
                Some(3) => 14.0,
                _ => 11.0,
            };

            p.heading_level = heading;
            p.runs.push(Run {
                id: uuid_simple(),
                text: text_content,
                font_family: "Calibri".to_string(),
                font_size_pt: font_size,
                bold: is_bold,
                italic: is_italic,
                underline: is_underline,
                strikethrough: false,
                subscript: false,
                superscript: false,
                color: "#1E293B".to_string(),
                highlight: None,
            });

            doc.body.push(BlockElement::Paragraph(p));
        }

        if doc.body.is_empty() {
            doc.body.push(BlockElement::Paragraph(Paragraph::default()));
        }

        doc
    }
}

fn strip_tags(html: &str) -> String {
    let mut in_tag = false;
    let mut out = String::new();
    for ch in html.chars() {
        if ch == '<' {
            in_tag = true;
        } else if ch == '>' {
            in_tag = false;
        } else if !in_tag {
            out.push(ch);
        }
    }
    out.replace("&nbsp;", " ")
       .replace("&amp;", "&")
       .replace("&lt;", "<")
       .replace("&gt;", ">")
       .replace("&quot;", "\"")
}
