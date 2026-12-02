use crate::Result;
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
