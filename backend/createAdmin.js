
require("dotenv").config();

const bcrypt = require("bcryptjs");
const db = require("./database/db");

async function createAdmin() {
    try {
        const name = process.env.ADMIN_NAME;
        const email = process.env.ADMIN_EMAIL;
        const password = process.env.ADMIN_PASSWORD;

        if (!name || !email || !password) {
            throw new Error("Admin credentials missing in .env file.");
        }

        const existingAdmin = db.prepare(
            "SELECT id FROM admins WHERE email = ?"
        ).get(email);

        if (existingAdmin) {
            console.log("Admin account already exists!");
            return;
        }

        const passwordHash = await bcrypt.hash(password, 12);

        db.prepare(`
            INSERT INTO admins (name, email, password_hash)
            VALUES (?, ?, ?)
        `).run(name, email, passwordHash);

        console.log("Admin account created successfully!");

    } catch (error) {
        console.error("Admin creation failed:", error.message);
    } finally {
        db.close();
    }
}

createAdmin();
