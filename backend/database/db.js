
const Database = require("better-sqlite3");
const path = require("path");

// Create database file
const dbPath = path.join(__dirname, "olive-table.db");

const db = new Database(dbPath);

// Create reservations table
db.exec(`
    CREATE TABLE IF NOT EXISTS reservations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT NOT NULL,
        guests INTEGER NOT NULL,
        date TEXT NOT NULL,
        time TEXT NOT NULL,
        occasion TEXT,
        special_requests TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
`);


// Add reservation status column if it does not already exist
const reservationColumns = db.prepare(
    "PRAGMA table_info(reservations)"
).all();

const hasStatusColumn = reservationColumns.some(
    column => column.name === "status"
);

if (!hasStatusColumn) {
    db.exec(`
        ALTER TABLE reservations
        ADD COLUMN status TEXT NOT NULL DEFAULT 'Pending'
    `);
}

console.log("Reservation status column is ready!");

// Create contact messages table
db.exec(`
    CREATE TABLE IF NOT EXISTS contacts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        subject TEXT,
        message TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
`);

console.log("SQLite database connected successfully!");

db.exec(`
    CREATE TABLE IF NOT EXISTS admins (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
`);


console.log("Admin table is ready!");

db.exec(`
    CREATE TABLE IF NOT EXISTS sales (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        customer_name TEXT,
        description TEXT NOT NULL,
        amount REAL NOT NULL CHECK(amount > 0),
        payment_method TEXT NOT NULL,
        sale_date DATE NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
`);

console.log("Sales table is ready!");


module.exports = db;
