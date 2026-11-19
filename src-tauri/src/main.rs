// Prevents additional console window on Windows in release
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod docx_io;
mod engine;
mod layout;
mod model;
mod render_tree;

use std::fs;
use std::sync::Mutex;
use tauri::{Emitter, Manager, State};

use docx_io::converter::DocumentConverter;
use engine::DocxEngine;
use model::*;
use render_tree::*;

// Managed state holding the startup file path on cold start
pub struct StartupFile(pub Mutex<Option<String>>);

// Helper to inspect process CLI arguments and extract any argument matching document extensions
fn extract_file_path(args: &[String]) -> Option<String> {
    for arg in args.iter().skip(1) {
        let trimmed = arg.trim_matches('"').trim();
        if trimmed.starts_with('-') || trimmed.starts_with('/') {
            continue;
        }
        let lower = trimmed.to_lowercase();
        if lower.ends_with(".docx")
            || lower.ends_with(".odt")
            || lower.ends_with(".dotx")
            || lower.ends_with(".doc")
            || lower.ends_with(".rtf")
            || lower.ends_with(".txt")
            || lower.ends_with(".html")
            || lower.ends_with(".htm")
        {
            let path = std::path::Path::new(trimmed);
            if path.exists() {
                if let Ok(canonical) = path.canonicalize() {
                    let mut path_str = canonical.to_string_lossy().to_string();
                    if path_str.starts_with(r"\\?\") {
                        path_str = path_str[4..].to_string();
                    }
                    return Some(path_str);
                }
            }
            return Some(trimmed.to_string());
        }
    }
    None
}

#[tauri::command]
fn get_startup_file(state: State<'_, StartupFile>) -> Option<String> {
    let mut lock = state.0.lock().ok()?;
    lock.take()
}

#[tauri::command]
fn read_file_bytes(path: String) -> Result<Vec<u8>, String> {
    fs::read(&path).map_err(|e| format!("Failed to read file '{}': {}", path, e))
}

pub struct AppState {
    pub engine: Mutex<DocxEngine>,
}

#[tauri::command]
fn docx_get_pages(state: State<'_, AppState>) -> Result<Vec<PageDisplayList>, String> {
    let mut engine = state.engine.lock().map_err(|e| e.to_string())?;
    engine.refresh_layout_if_dirty();
    Ok(engine.pages.clone())
}

#[tauri::command]
fn docx_get_caret(state: State<'_, AppState>) -> Result<CaretRect, String> {
    let engine = state.engine.lock().map_err(|e| e.to_string())?;
    let caret = SpatialIndex::get_caret_rect(&engine.pages, &engine.caret, &engine.document);
    Ok(caret)
}

#[tauri::command]
fn docx_get_formatting(state: State<'_, AppState>) -> Result<ActiveFormattingDto, String> {
    let engine = state.engine.lock().map_err(|e| e.to_string())?;
    Ok(engine.get_active_formatting())
}

#[tauri::command]
fn docx_insert_text(text: String, state: State<'_, AppState>) -> Result<CaretRect, String> {
    let mut engine = state.engine.lock().map_err(|e| e.to_string())?;
    engine.insert_text(&text);
    let caret = SpatialIndex::get_caret_rect(&engine.pages, &engine.caret, &engine.document);
    Ok(caret)
}

#[tauri::command]
fn docx_backspace(state: State<'_, AppState>) -> Result<CaretRect, String> {
    let mut engine = state.engine.lock().map_err(|e| e.to_string())?;
    engine.delete_backspace();
    let caret = SpatialIndex::get_caret_rect(&engine.pages, &engine.caret, &engine.document);
    Ok(caret)
}

#[tauri::command]
fn docx_enter(state: State<'_, AppState>) -> Result<CaretRect, String> {
    let mut engine = state.engine.lock().map_err(|e| e.to_string())?;
    engine.split_paragraph();
    let caret = SpatialIndex::get_caret_rect(&engine.pages, &engine.caret, &engine.document);
    Ok(caret)
}

#[tauri::command]
fn docx_apply_format(command: String, value: String, state: State<'_, AppState>) -> Result<ActiveFormattingDto, String> {
    let mut engine = state.engine.lock().map_err(|e| e.to_string())?;
    engine.apply_format(&command, &value);
    Ok(engine.get_active_formatting())
}

#[tauri::command]
fn docx_hit_test(page_idx: usize, x: f32, y: f32, state: State<'_, AppState>) -> Result<CaretRect, String> {
    let mut engine = state.engine.lock().map_err(|e| e.to_string())?;
    let pos = SpatialIndex::hit_test(&engine.pages, page_idx, x, y);
    engine.caret = pos;
    let caret = SpatialIndex::get_caret_rect(&engine.pages, &engine.caret, &engine.document);
    Ok(caret)
}

#[tauri::command]
fn docx_insert_html(html: String, state: State<'_, AppState>) -> Result<Vec<PageDisplayList>, String> {
    let mut engine = state.engine.lock().map_err(|e| e.to_string())?;
    engine.insert_html_snippet(&html);
    Ok(engine.pages.clone())
}

#[tauri::command]
fn docx_insert_table(rows: usize, cols: usize, state: State<'_, AppState>) -> Result<Vec<PageDisplayList>, String> {
    let mut engine = state.engine.lock().map_err(|e| e.to_string())?;
    engine.insert_table(rows, cols);
    Ok(engine.pages.clone())
}

#[tauri::command]
fn docx_insert_page_break(state: State<'_, AppState>) -> Result<Vec<PageDisplayList>, String> {
    let mut engine = state.engine.lock().map_err(|e| e.to_string())?;
    engine.insert_page_break();
    Ok(engine.pages.clone())
}

#[tauri::command]
fn docx_set_page_setup(
    page_size: String,
    orientation: String,
    top_twips: u32,
    bottom_twips: u32,
    left_twips: u32,
    right_twips: u32,
    columns: u32,
    state: State<'_, AppState>,
) -> Result<Vec<PageDisplayList>, String> {
    let mut engine = state.engine.lock().map_err(|e| e.to_string())?;
    engine.document.section.page_size = match page_size.to_lowercase().as_str() {
        "letter" => PageSize::Letter,
        "legal" => PageSize::Legal,
        "executive" => PageSize::Executive,
        "a5" => PageSize::A5,
        "a3" => PageSize::A3,
        "b5" => PageSize::B5,
        _ => PageSize::A4,
    };
    engine.document.section.orientation = match orientation.to_lowercase().as_str() {
        "landscape" => PageOrientation::Landscape,
        _ => PageOrientation::Portrait,
    };
    engine.document.section.margins = PageMargins {
        top_twips,
        bottom_twips,
        left_twips,
        right_twips,
    };
    engine.document.section.columns = columns.max(1);
    engine.is_dirty = true;
    engine.refresh_layout_if_dirty();
    Ok(engine.pages.clone())
}

#[tauri::command]
fn docx_set_watermark(
    enabled: bool,
    text: String,
    font: String,
    font_size: u32,
    color: String,
    layout: String,
    opacity: f32,
    state: State<'_, AppState>,
) -> Result<Vec<PageDisplayList>, String> {
    let mut engine = state.engine.lock().map_err(|e| e.to_string())?;
    engine.document.section.watermark = Some(WatermarkConfig {
        enabled,
        text,
        font,
        font_size,
        color,
        layout,
        opacity,
    });
    engine.is_dirty = true;
    engine.refresh_layout_if_dirty();
    Ok(engine.pages.clone())
}

#[tauri::command]
fn docx_set_page_border(
    enabled: bool,
    style: String,
    line_style: String,
    color: String,
    width_pt: f32,
    distance_pt: f32,
    state: State<'_, AppState>,
) -> Result<Vec<PageDisplayList>, String> {
    let mut engine = state.engine.lock().map_err(|e| e.to_string())?;
    engine.document.section.page_border = Some(PageBorderConfig {
        enabled,
        style,
        line_style,
        color,
        width_pt,
        top: true,
        bottom: true,
        left: true,
        right: true,
        distance_pt,
    });
    engine.is_dirty = true;
    engine.refresh_layout_if_dirty();
    Ok(engine.pages.clone())
}

#[tauri::command]
fn docx_set_theme(theme: String, state: State<'_, AppState>) -> Result<Vec<PageDisplayList>, String> {
    let mut engine = state.engine.lock().map_err(|e| e.to_string())?;
    engine.document.section.theme = theme;
    engine.is_dirty = true;
    engine.refresh_layout_if_dirty();
    Ok(engine.pages.clone())
}

#[tauri::command]
fn docx_set_page_color(color: String, state: State<'_, AppState>) -> Result<Vec<PageDisplayList>, String> {
    let mut engine = state.engine.lock().map_err(|e| e.to_string())?;
    engine.document.section.page_color = color;
    engine.is_dirty = true;
    engine.refresh_layout_if_dirty();
    Ok(engine.pages.clone())
}

#[tauri::command]
fn docx_load_html(html: String, title: String, state: State<'_, AppState>) -> Result<Vec<PageDisplayList>, String> {
    let mut engine = state.engine.lock().map_err(|e| e.to_string())?;
    let doc = DocumentConverter::html_to_docx(&html, &title);
    engine.document = doc;
    engine.caret = DocPosition::default();
    engine.is_dirty = true;
    engine.refresh_layout_if_dirty();
    Ok(engine.pages.clone())
}

#[tauri::command]
fn docx_export_file(path: String, state: State<'_, AppState>) -> Result<bool, String> {
    let engine = state.engine.lock().map_err(|e| e.to_string())?;
    let bytes = engine.export_docx()?;
    fs::write(&path, bytes).map_err(|e| e.to_string())?;
    Ok(true)
}

#[tauri::command]
fn docx_open_file(path: String, state: State<'_, AppState>) -> Result<Vec<PageDisplayList>, String> {
    let bytes = fs::read(&path).map_err(|e| e.to_string())?;
    let mut engine = state.engine.lock().map_err(|e| e.to_string())?;
    engine.load_docx(&bytes)?;
    Ok(engine.pages.clone())
}

#[tauri::command]
fn docx_undo(state: State<'_, AppState>) -> Result<Vec<PageDisplayList>, String> {
    let mut engine = state.engine.lock().map_err(|e| e.to_string())?;
    engine.undo();
    Ok(engine.pages.clone())
}

#[tauri::command]
fn docx_redo(state: State<'_, AppState>) -> Result<Vec<PageDisplayList>, String> {
    let mut engine = state.engine.lock().map_err(|e| e.to_string())?;
    engine.redo();
    Ok(engine.pages.clone())
}

#[tauri::command]
fn docx_undo_multiple(count: usize, state: State<'_, AppState>) -> Result<Vec<PageDisplayList>, String> {
    let mut engine = state.engine.lock().map_err(|e| e.to_string())?;
    engine.undo_multiple(count);
    Ok(engine.pages.clone())
}

#[tauri::command]
fn docx_redo_multiple(count: usize, state: State<'_, AppState>) -> Result<Vec<PageDisplayList>, String> {
    let mut engine = state.engine.lock().map_err(|e| e.to_string())?;
    engine.redo_multiple(count);
    Ok(engine.pages.clone())
}

#[tauri::command]
fn docx_get_undo_history(state: State<'_, AppState>) -> Result<Vec<engine::HistoryEntryDto>, String> {
    let engine = state.engine.lock().map_err(|e| e.to_string())?;
    Ok(engine.get_undo_history())
}

#[tauri::command]
fn docx_get_redo_history(state: State<'_, AppState>) -> Result<Vec<engine::HistoryEntryDto>, String> {
    let engine = state.engine.lock().map_err(|e| e.to_string())?;
    Ok(engine.get_redo_history())
}

#[tauri::command]
fn docx_can_undo(state: State<'_, AppState>) -> Result<bool, String> {
    let engine = state.engine.lock().map_err(|e| e.to_string())?;
    Ok(engine.can_undo())
}

#[tauri::command]
fn docx_can_redo(state: State<'_, AppState>) -> Result<bool, String> {
    let engine = state.engine.lock().map_err(|e| e.to_string())?;
    Ok(engine.can_redo())
}

// Legacy File Commands
#[tauri::command]
fn read_local_file(path: String) -> Result<String, String> {
    fs::read_to_string(&path).map_err(|e| e.to_string())
}

#[tauri::command]
fn save_local_file(path: String, contents: String) -> Result<bool, String> {
    fs::write(&path, contents).map_err(|e| e.to_string())?;
    Ok(true)
}

#[tauri::command]
fn get_system_info() -> Result<String, String> {
    Ok("Lord's Word Native Windows Core v1.0.0 (Rust / DirectWrite / OpenXML)".to_string())
}

#[tauri::command]
fn show_main_window(window: tauri::WebviewWindow) {
    let _ = window.show();
    let _ = window.set_focus();
}

#[tauri::command]
fn close_splashscreen(window: tauri::WebviewWindow) {
    let _ = window.show();
    let _ = window.set_focus();
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let initial_file = extract_file_path(&args);

    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, args, _cwd| {
            if let Some(file_path) = extract_file_path(&args) {
                let _ = app.emit("open-file", file_path);
            }
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.unminimize();
                let _ = window.show();
                let _ = window.set_focus();
            }
        }))
        .setup(|app| {
            // Safety fallback: ensure window is shown after 2.5s even if frontend stalls
            if let Some(window) = app.get_webview_window("main") {
                let win_clone = window.clone();
                tauri::async_runtime::spawn(async move {
                    tokio::time::sleep(std::time::Duration::from_millis(2500)).await;
                    let _ = win_clone.show();
                    let _ = win_clone.set_focus();
                });
            }
            Ok(())
        })
        .manage(AppState {
            engine: Mutex::new(DocxEngine::default()),
        })
        .manage(StartupFile(Mutex::new(initial_file)))
        .invoke_handler(tauri::generate_handler![
            show_main_window,
            close_splashscreen,
            get_startup_file,
            read_file_bytes,
            read_local_file,
            save_local_file,
            get_system_info,
            docx_get_pages,
            docx_get_caret,
            docx_get_formatting,
            docx_insert_text,
            docx_backspace,
            docx_enter,
            docx_apply_format,
            docx_hit_test,
            docx_insert_html,
            docx_insert_table,
            docx_insert_page_break,
            docx_set_page_setup,
            docx_set_watermark,
            docx_set_page_border,
            docx_set_theme,
            docx_set_page_color,
            docx_load_html,
            docx_export_file,
            docx_open_file,
            docx_undo,
            docx_redo,
            docx_undo_multiple,
            docx_redo_multiple,
            docx_get_undo_history,
            docx_get_redo_history,
            docx_can_undo,
            docx_can_redo
        ])
        .run(tauri::generate_context!())
        .expect("error while running Lord's Word native application");
}
