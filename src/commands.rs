use crate::database::DatabasePool;
use crate::models::PasswordEntry;
use tauri::State;

// NOTE: diesel can be used as ORM in the future

#[tauri::command]
pub fn create_password_entry(
    db: State<'_, DatabasePool>,
    entry: PasswordEntry,
) -> std::result::Result<PasswordEntry, String> {
    db.insert_entry(entry).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn get_all_password_entries(
    db: State<'_, DatabasePool>,
) -> std::result::Result<Vec<PasswordEntry>, String> {
    db.get_all_entries().map_err(|e| e.to_string())
}

