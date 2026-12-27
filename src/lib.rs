use tauri::Manager;

use crate::database::DatabasePool;

pub mod commands;
pub mod database;
pub mod models;
mod crypto;

pub type Result<T> = std::result::Result<T, Box<dyn std::error::Error>>;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(
            tauri_plugin_log::Builder::new()
                .level(log::LevelFilter::Info)
                .build(),
        )

        .setup(|app| {
            let app_dir = app.path().app_data_dir()?;
            std::fs::create_dir_all(&app_dir)?;


            let db_path = app_dir.join("passman.db");

            let db_pool = DatabasePool::new(db_path.to_str().unwrap())?;
            app.manage(db_pool);
            log::info!("Database pool connected at {:?}", db_path);

            // remove for production
            #[cfg(debug_assertions)]
            if let Some(window) = app.get_webview_window("main") {
                window.open_devtools();
            }

            Ok(())
        })

        .invoke_handler(tauri::generate_handler![
            commands::create_password_entry,
            commands::get_all_password_entries
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

