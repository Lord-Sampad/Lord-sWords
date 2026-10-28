use std::io::{Cursor, Read};
use quick_xml::events::Event;
use quick_xml::reader::Reader;
use zip::ZipArchive;

use crate::model::*;

pub struct DocxReader;

impl DocxReader {
    pub fn read_from_bytes(bytes: &[u8]) -> Result<DocxDocument, String> {
        let cursor = Cursor::new(bytes);
        let mut archive = ZipArchive::new(cursor).map_err(|e| format!("Invalid DOCX zip archive: {}", e))?;

        let mut doc_xml_content = String::new();
        {
            let mut doc_file = archive
                .by_name("word/document.xml")
                .map_err(|e| format!("Missing word/document.xml in DOCX: {}", e))?;
            doc_file
                .read_to_string(&mut doc_xml_content)
                .map_err(|e| format!("Failed to read word/document.xml: {}", e))?;
        }

        Self::parse_document_xml(&doc_xml_content)
    }

    pub fn parse_document_xml(xml: &str) -> Result<DocxDocument, String> {
        let mut reader = Reader::from_str(xml);
        reader.config_mut().trim_text(false);

        let mut doc = DocxDocument {
            id: uuid_simple(),
            title: "Document".to_string(),
            author: "User".to_string(),
            created_at: String::new(),
            updated_at: String::new(),
            section: SectionProperties::default(),
            body: Vec::new(),
        };

        let mut buf = Vec::new();
        let mut in_t = false;
        let mut in_r_pr = false;
        let mut in_p_pr = false;

        let mut current_p = Paragraph::default();
        current_p.runs.clear();

        let mut current_r = Run::default();
        let mut current_text = String::new();

        loop {
            match reader.read_event_into(&mut buf) {
                Ok(Event::Start(ref e)) => {
                    let local_name = e.local_name();
                    let tag_name = String::from_utf8_lossy(local_name.as_ref()).to_string();

                    match tag_name.as_str() {
                        "p" => {
                            current_p = Paragraph::default();
                            current_p.runs.clear();
                        }
                        "pPr" => in_p_pr = true,
                        "r" => {
                            current_r = Run::default();
                            current_text.clear();
                        }
                        "rPr" => in_r_pr = true,
                        "t" => in_t = true,
                        _ => {}
                    }
                }
                Ok(Event::Empty(ref e)) => {
                    let local_name = e.local_name();
                    let tag_name = String::from_utf8_lossy(local_name.as_ref()).to_string();

                    if in_r_pr {
                        match tag_name.as_str() {
                            "b" => current_r.bold = true,
                            "i" => current_r.italic = true,
                            "u" => current_r.underline = true,
                            "strike" => current_r.strikethrough = true,
                            _ => {}
                        }
                    } else if in_p_pr {
                        match tag_name.as_str() {
                            "jc" => {
                                for attr in e.attributes().flatten() {
                                    if attr.key.local_name().as_ref() == b"val" {
                                        let v = String::from_utf8_lossy(&attr.value);
                                        current_p.alignment = match v.as_ref() {
                                            "center" => TextAlignment::Center,
                                            "right" => TextAlignment::Right,
                                            "both" => TextAlignment::Justify,
                                            _ => TextAlignment::Left,
                                        };
                                    }
                                }
                            }
                            _ => {}
                        }
                    }
                }
                Ok(Event::Text(ref e)) => {
                    if in_t {
                        let text = e.unescape().map_err(|err| err.to_string())?;
                        current_text.push_str(&text);
                    }
                }
                Ok(Event::End(ref e)) => {
                    let local_name = e.local_name();
                    let tag_name = String::from_utf8_lossy(local_name.as_ref()).to_string();

                    match tag_name.as_str() {
                        "t" => in_t = false,
                        "rPr" => in_r_pr = false,
                        "pPr" => in_p_pr = false,
                        "r" => {
                            current_r.text = std::mem::take(&mut current_text);
                            current_p.runs.push(std::mem::take(&mut current_r));
                        }
                        "p" => {
                            if current_p.runs.is_empty() {
                                current_p.runs.push(Run::default());
                            }
                            doc.body.push(BlockElement::Paragraph(std::mem::take(&mut current_p)));
                        }
                        _ => {}
                    }
                }
                Ok(Event::Eof) => break,
                Err(e) => return Err(format!("XML parse error at position {}: {:?}", reader.buffer_position(), e)),
                _ => {}
            }
            buf.clear();
        }

        if doc.body.is_empty() {
            doc.body.push(BlockElement::Paragraph(Paragraph::default()));
        }

        Ok(doc)
    }
}
