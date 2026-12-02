use crate::database::DatabasePool;
use crate::models::PasswordEntry;
use rusqlite::params;
use tauri::State;


#[tauri::command]
pub fn create_password_entry(
    db: State<'_, DatabasePool>,
    entry: PasswordEntry,
) -> std::result::Result<PasswordEntry, String> {
    let conn = db
        .get_connection()
        .map_err(|e| format!("Database connection error: {}", e))?;

    conn.execute(
        "INSERT INTO password_entries (app_name, username, email, password) VALUES (?1, ?2, ?3, ?4)",
        params![entry.app_name, entry.username, entry.email, entry.password],
    )
    .map(|_| PasswordEntry {
        id: Some(conn.last_insert_rowid() as i32),
        ..entry
    })
    .map_err(|e| format!("Failed to insert entry: {}", e))
}
