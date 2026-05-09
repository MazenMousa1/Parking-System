-- ===============================================
-- PARKING SYSTEM DATABASE SCHEMA
-- SQLite — قابل يشتغل مع C++ بـ sqlite3.h
-- ===============================================

-- -----------------------------------------------
-- جدول الجراجات
-- -----------------------------------------------
CREATE TABLE IF NOT EXISTS garages (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT    NOT NULL,
    loc_x       INTEGER NOT NULL,  -- موقع الجراج على الخريطة
    loc_y       INTEGER NOT NULL,
    rows        INTEGER NOT NULL,
    cols        INTEGER NOT NULL,
    capacity    INTEGER NOT NULL,
    available   INTEGER NOT NULL
);

-- -----------------------------------------------
-- جدول الـ Spots
-- -----------------------------------------------
CREATE TABLE IF NOT EXISTS spots (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    garage_id   INTEGER NOT NULL,
    row_pos     INTEGER NOT NULL,   -- موقعه في الـ grid
    col_pos     INTEGER NOT NULL,
    occupied    INTEGER DEFAULT 0,  -- 0=free, 1=occupied
    car_num     INTEGER DEFAULT -1,
    priority    INTEGER DEFAULT 3,  -- 1=VIP, 2=disabled, 3=normal
    cost        INTEGER DEFAULT 10, -- تكلفة الـ spot بالساعة
    FOREIGN KEY (garage_id) REFERENCES garages(id)
);

-- -----------------------------------------------
-- جدول العربيات
-- -----------------------------------------------
CREATE TABLE IF NOT EXISTS cars (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    car_num      INTEGER NOT NULL UNIQUE,
    plate        TEXT    NOT NULL,
    garage_id    INTEGER NOT NULL,
    spot_id      INTEGER NOT NULL,
    entry_time   INTEGER NOT NULL,  -- unix timestamp
    duration_min INTEGER NOT NULL,  -- المدة المتوقعة بالدقايق
    exit_time    INTEGER,           -- NULL = لسه موجود
    total_cost   REAL DEFAULT 0,
    FOREIGN KEY (garage_id) REFERENCES garages(id),
    FOREIGN KEY (spot_id)   REFERENCES spots(id)
);

-- -----------------------------------------------
-- جدول سجل الدخول والخروج (Log)
-- -----------------------------------------------
CREATE TABLE IF NOT EXISTS parking_log (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    car_num     INTEGER NOT NULL,
    plate       TEXT,
    garage_id   INTEGER,
    spot_id     INTEGER,
    action      TEXT NOT NULL,      -- 'ENTERED' or 'EXITED'
    timestamp   INTEGER NOT NULL,   -- unix timestamp
    cost        REAL DEFAULT 0
);

-- -----------------------------------------------
-- Sample Data — بيانات تجريبية
-- -----------------------------------------------
INSERT OR IGNORE INTO garages (name, loc_x, loc_y, rows, cols, capacity, available)
VALUES
    ('Garage Al-Nasr',       10, 10, 4, 5, 20, 20),
    ('Garage Al-Gomhouria',  30, 25, 3, 4, 12, 12);

-- Spots for Garage 1
INSERT OR IGNORE INTO spots (garage_id, row_pos, col_pos, priority, cost)
VALUES
    (1, 0, 0, 2, 10), (1, 0, 1, 3, 10), (1, 0, 2, 3, 10), (1, 0, 3, 3, 10), (1, 0, 4, 3, 10),
    (1, 1, 0, 3, 12), (1, 1, 1, 3, 12), (1, 1, 2, 3, 12), (1, 1, 3, 3, 12), (1, 1, 4, 3, 12),
    (1, 2, 0, 3, 14), (1, 2, 1, 3, 14), (1, 2, 2, 3, 14), (1, 2, 3, 3, 14), (1, 2, 4, 3, 14),
    (1, 3, 0, 1, 20), (1, 3, 1, 1, 20), (1, 3, 2, 3, 16), (1, 3, 3, 3, 16), (1, 3, 4, 3, 16);

-- Spots for Garage 2
INSERT OR IGNORE INTO spots (garage_id, row_pos, col_pos, priority, cost)
VALUES
    (2, 0, 0, 3, 8), (2, 0, 1, 3, 9),  (2, 0, 2, 3, 10), (2, 0, 3, 3, 11),
    (2, 1, 0, 3, 8), (2, 1, 1, 3, 9),  (2, 1, 2, 3, 10), (2, 1, 3, 3, 11),
    (2, 2, 0, 2, 8), (2, 2, 1, 3, 9),  (2, 2, 2, 3, 10), (2, 2, 3, 1, 15);
