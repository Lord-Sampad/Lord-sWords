mod docx_io;
mod engine;
mod layout;
mod model;
mod render_tree;

use std::fs;
use std::sync::Mutex;
#[cfg(desktop)]
use tauri::Emitter;
use tauri::{Manager, State};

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
fn write_file_bytes(path: String, bytes: Vec<u8>) -> Result<bool, String> {
    fs::write(&path, bytes).map_err(|e| e.to_string())?;
    Ok(true)
}

#[derive(serde::Serialize, serde::Deserialize)]
struct PluginFilePayload {
    path: String,
    content: String,
}

fn validate_plugin_id(plugin_id: &str) -> Result<String, String> {
    let trimmed = plugin_id.trim();
    if trimmed.is_empty()
        || !trimmed
            .chars()
            .all(|c| c.is_ascii_alphanumeric() || c == '-' || c == '_')
    {
        return Err("Invalid plugin identifier".to_string());
    }
    Ok(trimmed.to_string())
}

fn resolve_plugin_file_path(
    base_dir: &std::path::Path,
    rel_path: &str,
) -> Result<std::path::PathBuf, String> {
    let clean = rel_path.replace('\\', "/");
    if clean.is_empty() || clean.starts_with('/') || clean.contains("..") {
        return Err("Invalid relative plugin file path".to_string());
    }
    Ok(base_dir.join(clean))
}

#[tauri::command]
fn plugin_write_files(
    app: tauri::AppHandle,
    plugin_id: String,
    files: Vec<PluginFilePayload>,
) -> Result<String, String> {
    let valid_id = validate_plugin_id(&plugin_id)?;
    let root = app
        .path()
        .app_local_data_dir()
        .map_err(|e| e.to_string())?
        .join("plugins")
        .join(&valid_id);
    fs::create_dir_all(&root).map_err(|e| e.to_string())?;
    for file in files {
        let target = resolve_plugin_file_path(&root, &file.path)?;
        if let Some(parent) = target.parent() {
            fs::create_dir_all(parent).map_err(|e| e.to_string())?;
        }
        fs::write(&target, file.content.as_bytes()).map_err(|e| e.to_string())?;
    }
    Ok(root.to_string_lossy().to_string())
}

#[tauri::command]
fn plugin_read_files(
    app: tauri::AppHandle,
    plugin_id: String,
) -> Result<Vec<PluginFilePayload>, String> {
    let valid_id = validate_plugin_id(&plugin_id)?;
    let root = app
        .path()
        .app_local_data_dir()
        .map_err(|e| e.to_string())?
        .join("plugins")
        .join(&valid_id);
    if !root.exists() {
        return Ok(Vec::new());
    }
    let mut out = Vec::new();
    for name in ["manifest.json", "plugin.js"] {
        let target = root.join(name);
        if target.exists() {
            let content = fs::read_to_string(&target).map_err(|e| e.to_string())?;
            out.push(PluginFilePayload {
                path: name.to_string(),
                content,
            });
        }
    }
    Ok(out)
}

#[tauri::command]
fn plugin_delete_dir(app: tauri::AppHandle, plugin_id: String) -> Result<bool, String> {
    let valid_id = validate_plugin_id(&plugin_id)?;
    let root = app
        .path()
        .app_local_data_dir()
        .map_err(|e| e.to_string())?
        .join("plugins")
        .join(&valid_id);
    if root.exists() {
        fs::remove_dir_all(&root).map_err(|e| e.to_string())?;
    }
    Ok(true)
}

fn resolve_suite_settings_path(app: &tauri::AppHandle) -> Result<std::path::PathBuf, String> {
    let base = app
        .path()
        .config_dir()
        .map_err(|e| format!("Failed to resolve OS shared config_dir: {}", e))?;
    Ok(base.join("SignetSuite").join("suite-settings.json"))
}

fn merge_json_values(target: &mut serde_json::Value, patch: serde_json::Value) {
    match (target, patch) {
        (serde_json::Value::Object(t_map), serde_json::Value::Object(p_map)) => {
            for (k, v) in p_map {
                match t_map.get_mut(&k) {
                    Some(existing) if existing.is_object() && v.is_object() => {
                        merge_json_values(existing, v);
                    }
                    _ => {
                        t_map.insert(k, v);
                    }
                }
            }
        }
        (t, p) => {
            *t = p;
        }
    }
}

#[tauri::command]
fn suite_settings_get_path(app: tauri::AppHandle) -> Result<String, String> {
    let path = resolve_suite_settings_path(&app)?;
    Ok(path.to_string_lossy().to_string())
}

#[tauri::command]
fn suite_settings_read(app: tauri::AppHandle) -> Result<Option<serde_json::Value>, String> {
    let path = resolve_suite_settings_path(&app)?;
    if !path.exists() {
        return Ok(None);
    }
    let raw = fs::read_to_string(&path)
        .map_err(|e| format!("Failed to read suite settings '{}': {}", path.display(), e))?;
    if raw.trim().is_empty() {
        return Ok(None);
    }
    let parsed: serde_json::Value = serde_json::from_str(&raw)
        .map_err(|e| format!("Invalid suite settings JSON '{}': {}", path.display(), e))?;
    Ok(Some(parsed))
}

#[tauri::command]
fn suite_settings_patch(
    app: tauri::AppHandle,
    patch: serde_json::Value,
) -> Result<serde_json::Value, String> {
    let path = resolve_suite_settings_path(&app)?;
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent).map_err(|e| format!("Failed to create SignetSuite dir: {}", e))?;
    }

    let mut current = if path.exists() {
        match fs::read_to_string(&path) {
            Ok(raw) if !raw.trim().is_empty() => {
                serde_json::from_str::<serde_json::Value>(&raw).unwrap_or_else(|_| serde_json::json!({}))
            }
            _ => serde_json::json!({}),
        }
    } else {
        serde_json::json!({})
    };

    if !current.is_object() {
        current = serde_json::json!({});
    }
    merge_json_values(&mut current, patch);

    if let Some(obj) = current.as_object_mut() {
        obj.entry("schemaVersion").or_insert_with(|| serde_json::json!(1));
        if let Ok(dur) = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH) {
            obj.insert(
                "updatedAtEpochMs".to_string(),
                serde_json::json!(dur.as_millis() as u64),
            );
        }
    }

    let serialized = serde_json::to_string_pretty(&current)
        .map_err(|e| format!("Failed to serialize suite settings: {}", e))?;
    let tmp_path = path.with_extension("json.tmp");
    fs::write(&tmp_path, serialized.as_bytes())
        .map_err(|e| format!("Failed to write temp suite settings: {}", e))?;
    if let Err(rename_err) = fs::rename(&tmp_path, &path) {
        // Windows fallback if destination is briefly locked or cannot replace atomically
        fs::write(&path, serialized.as_bytes())
            .map_err(|e| format!("Failed to save suite settings ({}): {}", rename_err, e))?;
        let _ = fs::remove_file(&tmp_path);
    }

    Ok(current)
}

#[cfg(target_os = "windows")]
mod file_dialog {
    use std::ffi::OsStr;
    use std::os::windows::ffi::OsStrExt;

    #[repr(C)]
    #[allow(non_snake_case)]
    struct OPENFILENAMEW {
        lStructSize: u32,
        hwndOwner: *mut std::ffi::c_void,
        hInstance: *mut std::ffi::c_void,
        lpstrFilter: *const u16,
        lpstrCustomFilter: *mut u16,
        nMaxCustFilter: u32,
        nFilterIndex: u32,
        lpstrFile: *mut u16,
        nMaxFile: u32,
        lpstrFileTitle: *mut u16,
        nMaxFileTitle: u32,
        lpstrInitialDir: *const u16,
        lpstrTitle: *const u16,
        Flags: u32,
        nFileOffset: u16,
        nFileExtension: u16,
        lpstrDefExt: *const u16,
        lCustData: usize,
        lpfnHook: *mut std::ffi::c_void,
        lpTemplateName: *const u16,
        pvReserved: *mut std::ffi::c_void,
        dwReserved: u32,
        FlagsEx: u32,
    }

    #[link(name = "comdlg32")]
    extern "system" {
        fn GetSaveFileNameW(lpofn: *mut OPENFILENAMEW) -> i32;
    }

    pub fn save_file_dialog(default_name: &str, ext: &str, filter_desc: &str) -> Option<String> {
        let clean_ext = ext.trim_start_matches('.');
        let filter_str = format!("{} (*.{})\0*.{}\0All Files (*.*)\0*.*\0\0", filter_desc, clean_ext, clean_ext);
        let filter: Vec<u16> = OsStr::new(&filter_str).encode_wide().collect();

        let mut file_buf = vec![0u16; 1024];
        let def_encoded: Vec<u16> = OsStr::new(default_name).encode_wide().collect();
        for (i, &ch) in def_encoded.iter().enumerate().take(1023) {
            file_buf[i] = ch;
        }

        let def_ext: Vec<u16> = OsStr::new(clean_ext).encode_wide().chain(std::iter::once(0)).collect();

        let mut ofn: OPENFILENAMEW = unsafe { std::mem::zeroed() };
        ofn.lStructSize = std::mem::size_of::<OPENFILENAMEW>() as u32;
        ofn.lpstrFilter = filter.as_ptr();
        ofn.nFilterIndex = 1;
        ofn.lpstrFile = file_buf.as_mut_ptr();
        ofn.nMaxFile = file_buf.len() as u32;
        ofn.lpstrDefExt = def_ext.as_ptr();
        ofn.Flags = 0x00000002 | 0x00000800 | 0x00000008;

        let res = unsafe { GetSaveFileNameW(&mut ofn) };
        if res != 0 {
            let len = file_buf.iter().position(|&x| x == 0).unwrap_or(file_buf.len());
            let path = String::from_utf16_lossy(&file_buf[..len]);
            if !path.is_empty() {
                return Some(path);
            }
        }
        None
    }
}

#[cfg(not(target_os = "windows"))]
mod file_dialog {
    pub fn save_file_dialog(_default_name: &str, _ext: &str, _filter_desc: &str) -> Option<String> {
        None
    }
}

#[tauri::command]
fn show_save_file_dialog(
    default_name: String,
    extension: String,
    filter_name: String,
) -> Result<Option<String>, String> {
    Ok(file_dialog::save_file_dialog(&default_name, &extension, &filter_name))
}

#[tauri::command]
fn get_system_info() -> Result<String, String> {
    Ok("Signet Word Native Windows Core v1.0.0 (Rust / DirectWrite / OpenXML)".to_string())
}

#[tauri::command]
async fn show_main_window(app: tauri::AppHandle) {
    if let Some(splashscreen) = app.get_webview_window("splashscreen") {
        let _ = splashscreen.close();
    }
    if let Some(main_window) = app.get_webview_window("main") {
        let _ = main_window.show();
        let _ = main_window.set_focus();
    }
}

#[tauri::command]
async fn close_splashscreen(app: tauri::AppHandle) {
    if let Some(splashscreen) = app.get_webview_window("splashscreen") {
        let _ = splashscreen.close();
    }
    if let Some(main_window) = app.get_webview_window("main") {
        let _ = main_window.show();
        let _ = main_window.set_focus();
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let args: Vec<String> = std::env::args().collect();
    let initial_file = extract_file_path(&args);

    let builder = tauri::Builder::default();

    #[cfg(desktop)]
    let builder = builder.plugin(tauri_plugin_single_instance::init(|app, args, _cwd| {
        if let Some(file_path) = extract_file_path(&args) {
            let _ = app.emit("open-file", file_path);
        }
        if let Some(splashscreen) = app.get_webview_window("splashscreen") {
            let _ = splashscreen.close();
        }
        if let Some(window) = app.get_webview_window("main") {
            let _ = window.unminimize();
            let _ = window.show();
            let _ = window.set_focus();
        }
    }));

    builder
        .setup(|app| {
            // Safety fallback: ensure splash is closed and main window is shown after 4.0s even if frontend stalls
            let handle = app.handle().clone();
            tauri::async_runtime::spawn(async move {
                tokio::time::sleep(std::time::Duration::from_millis(4000)).await;
                if let Some(splashscreen) = handle.get_webview_window("splashscreen") {
                    let _ = splashscreen.close();
                }
                if let Some(main_window) = handle.get_webview_window("main") {
                    let _ = main_window.show();
                    let _ = main_window.set_focus();
                }
            });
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
            write_file_bytes,
            plugin_write_files,
            plugin_read_files,
            plugin_delete_dir,
            suite_settings_get_path,
            suite_settings_read,
            suite_settings_patch,
            show_save_file_dialog,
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
        .expect("error while running Signet Word native application");
}
