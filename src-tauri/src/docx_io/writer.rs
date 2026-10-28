use std::io::{Cursor, Write};
use zip::write::SimpleFileOptions;
use zip::ZipWriter;

use crate::model::*;

pub struct DocxWriter;

impl DocxWriter {
    pub fn write_to_bytes(doc: &DocxDocument) -> Result<Vec<u8>, String> {
        let mut buffer = Cursor::new(Vec::new());
        let mut zip = ZipWriter::new(&mut buffer);

        let options = SimpleFileOptions::default()
            .compression_method(zip::CompressionMethod::Deflated);

        // 1. [Content_Types].xml
        zip.start_file("[Content_Types].xml", options)
            .map_err(|e| e.to_string())?;
        zip.write_all(CONTENT_TYPES_XML.as_bytes())
            .map_err(|e| e.to_string())?;

        // 2. _rels/.rels
        zip.start_file("_rels/.rels", options)
            .map_err(|e| e.to_string())?;
        zip.write_all(RELS_XML.as_bytes())
            .map_err(|e| e.to_string())?;

        // 3. word/document.xml
        zip.start_file("word/document.xml", options)
            .map_err(|e| e.to_string())?;
        let doc_xml = Self::generate_document_xml(doc);
        zip.write_all(doc_xml.as_bytes())
            .map_err(|e| e.to_string())?;

        zip.finish().map_err(|e| e.to_string())?;
        Ok(buffer.into_inner())
    }

    fn generate_document_xml(doc: &DocxDocument) -> String {
        let mut xml = String::from(
            r#"<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
            xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>
"#,
        );

        for block in &doc.body {
            match block {
                BlockElement::PageBreak => {
                    xml.push_str("    <w:p><w:r><w:br w:type=\"page\"/></w:r></w:p>\n");
                }
                BlockElement::Paragraph(p) => {
                    xml.push_str("    <w:p>\n");
                    xml.push_str("      <w:pPr>\n");

                    // Alignment
                    let jc_val = match p.alignment {
                        TextAlignment::Left => "left",
                        TextAlignment::Center => "center",
                        TextAlignment::Right => "right",
                        TextAlignment::Justify => "both",
                    };
                    xml.push_str(&format!("        <w:jc w:val=\"{}\"/>\n", jc_val));

                    // Spacing
                    xml.push_str(&format!(
                        "        <w:spacing w:before=\"{}\" w:after=\"{}\"/>\n",
                        p.spacing_before_twips, p.spacing_after_twips
                    ));

                    // Indents
                    if p.indent_left_twips > 0 || p.indent_right_twips > 0 {
                        xml.push_str(&format!(
                            "        <w:ind w:left=\"{}\" w:right=\"{}\"/>\n",
                            p.indent_left_twips, p.indent_right_twips
                        ));
                    }

                    xml.push_str("      </w:pPr>\n");

                    for run in &p.runs {
                        xml.push_str("      <w:r>\n");
                        xml.push_str("        <w:rPr>\n");
                        xml.push_str(&format!("          <w:rFonts w:ascii=\"{}\" w:hAnsi=\"{}\"/>\n", run.font_family, run.font_family));
                        xml.push_str(&format!("          <w:sz w:val=\"{}\"/>\n", (run.font_size_pt * 2.0).round() as u32));
                        if run.bold {
                            xml.push_str("          <w:b/>\n");
                        }
                        if run.italic {
                            xml.push_str("          <w:i/>\n");
                        }
                        if run.underline {
                            xml.push_str("          <w:u w:val=\"single\"/>\n");
                        }
                        if run.strikethrough {
                            xml.push_str("          <w:strike/>\n");
                        }
                        let clean_color = run.color.trim_start_matches('#');
                        xml.push_str(&format!("          <w:color w:val=\"{}\"/>\n", clean_color));
                        xml.push_str("        </w:rPr>\n");

                        let escaped_text = run
                            .text
                            .replace('&', "&amp;")
                            .replace('<', "&lt;")
                            .replace('>', "&gt;");
                        xml.push_str(&format!("        <w:t xml:space=\"preserve\">{}</w:t>\n", escaped_text));
                        xml.push_str("      </w:r>\n");
                    }

                    xml.push_str("    </w:p>\n");
                }
                BlockElement::Table(tbl) => {
                    xml.push_str("    <w:tbl>\n");
                    for row in &tbl.rows {
                        xml.push_str("      <w:tr>\n");
                        for cell in &row.cells {
                            xml.push_str("        <w:tc>\n");
                            for p in &cell.paragraphs {
                                xml.push_str("          <w:p>\n");
                                for run in &p.runs {
                                    xml.push_str(&format!(
                                        "            <w:r><w:t>{}</w:t></w:r>\n",
                                        run.text.replace('&', "&amp;").replace('<', "&lt;").replace('>', "&gt;")
                                    ));
                                }
                                xml.push_str("          </w:p>\n");
                            }
                            xml.push_str("        </w:tc>\n");
                        }
                        xml.push_str("      </w:tr>\n");
                    }
                    xml.push_str("    </w:tbl>\n");
                }
            }
        }

        // Section Properties
        let (w_twips, h_twips) = doc.section.page_size.dimensions_twips(doc.section.orientation);
        let orient_str = match doc.section.orientation {
            PageOrientation::Portrait => "portrait",
            PageOrientation::Landscape => "landscape",
        };

        xml.push_str(&format!(
            r#"    <w:sectPr>
      <w:pgSz w:w="{}" w:h="{}" w:orient="{}"/>
      <w:pgMar w:top="{}" w:bottom="{}" w:left="{}" w:right="{}"/>
    </w:sectPr>
  </w:body>
</w:document>"#,
            w_twips,
            h_twips,
            orient_str,
            doc.section.margins.top_twips,
            doc.section.margins.bottom_twips,
            doc.section.margins.left_twips,
            doc.section.margins.right_twips
        ));

        xml
    }
}

const CONTENT_TYPES_XML: &str = r#"<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>"#;

const RELS_XML: &str = r#"<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>"#;
