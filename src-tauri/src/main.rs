// Prevents additional console window on Windows in release
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::fs;
use tauri::Manager;

// Command: Read a local file directly from disk (offline)
#[tauri::command]
fn read_local_file(path: String) -> Result<String, String> {
    fs::read_to_string(&path).map_err(|e| e.to_string())
}

// Command: Save a document to local disk (offline)
#[tauri::command]
fn save_local_file(path: String, contents: String) -> Result<bool, String> {
    fs::write(&path, contents).map_err(|e| e.to_string())?;
    Ok(true)
}

// Command: Get system environment information
#[tauri::command]
fn get_system_info() -> Result<String, String> {
    Ok(format!("DocuWord Pro Native Windows Core - v1.0.0 (Rust/Tauri)"))
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            read_local_file,
            save_local_file,
            get_system_info
        ])
        .run(tauri::generate_context!())
        .expect("error while running DocuWord Pro native application");
}
