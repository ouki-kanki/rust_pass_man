use crate::{Result, models::PasswordEntry};
use r2d2::Pool;
use r2d2_sqlite::SqliteConnectionManager;

pub struct DatabasePool {
    pub pool: Pool<SqliteConnectionManager>,
}


impl DatabasePool {

    pub fn new(database_url: &str) -> Result<Self> {

        let manager = SqliteConnectionManager::file(database_url)
            .with_init(|conn| {
                conn.execute_batch(
                    "PRAGMA journal_mode = WAL;
                          PRAGMA busy_timeout = 5000;"
                )
            });

        let pool = Pool::builder()
            .max_size(10)
            .build(manager)?;

        let conn = pool.get()?;
        create_tables(&conn)?;

        Ok(DatabasePool { pool })
    }

    pub fn insert_entry(&self, entry: PasswordEntry) -> Result<PasswordEntry> {
        let conn = self.get_connection()?;
        println!("test insert");

        log::debug!(
            "Inserting entry for app={}, username={:?}, email={:?}",
            entry.app_name,
            entry.username,
            entry.email
        );

        conn.execute(
            "INSERT INTO password_entries (app_name, username, email, password) VALUES (?, ?, ?, ?)",
            rusqlite::params![entry.app_name, entry.username, entry.email, entry.password],
        )?;
        log::info!("Created password entry for app: {}", entry.app_name);

        Ok(PasswordEntry {
            id: Some(conn.last_insert_rowid() as i32),
            ..entry
        })
    }

    pub fn get_all_entries(&self) -> Result<Vec<PasswordEntry>> {
        let conn = self.get_connection()?;
        let mut stmt = conn.prepare(
            "SELECT id, app_name, username, email, password FROM password_entries"
        )?;

        let rows = stmt.query_map([], |row| {
            Ok(PasswordEntry {
                id: row.get(0)?,
                app_name: row.get(1)?,
                username: row.get(2)?,
                email: row.get(3)?,
                password: row.get(4)?,
            })
        })?;

        let mut entries = Vec::new();
        for entry in rows {
            entries.push(entry?);
        }
        Ok(entries)
    }


    pub fn get_connection(&self) -> Result<r2d2::PooledConnection<r2d2_sqlite::SqliteConnectionManager>> {
        Ok(self.pool.get()?)
    }
}


fn create_tables(conn: &rusqlite::Connection) -> rusqlite::Result<()> {
    conn.execute(
        "CREATE TABLE IF NOT EXISTS password_entries (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            app_name TEXT NOT NULL,
            username TEXT,
            email TEXT,
            password TEXT NOT NULL
        )",
        [],
    )?;
    Ok(())
}
