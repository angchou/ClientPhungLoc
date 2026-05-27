const Database = require("better-sqlite3");
const path = require("path");
const { app } = require("electron");

const dbPath = path.join(app.getPath("userData"), "pos_database.db");
const db = new Database(dbPath);

const initDb = () => {
  db.exec(`
    CREATE TABLE IF NOT EXISTS HOA_DON (
      uuid TEXT PRIMARY KEY, -- UUID
      maChiNhanh TEXT,
      triGia REAL,
      ngayTao DATETIME DEFAULT (datetime('now', 'localtime')),
      phuongThuc TEXT,
      sync_status TEXT DEFAULT 'pending' -- pending, synching, succeed, failed
    );

    CREATE TABLE IF NOT EXISTS CTHD (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      uuid TEXT,
      maSanPham TEXT,
      maKichCo TEXT,
      soLuong INTEGER,
      giaBan REAL,
      giaUpsize REAL,
      FOREIGN KEY (uuid) REFERENCES HOA_DON (uuid)
    );
  `);
};

module.exports = { db, initDb };
