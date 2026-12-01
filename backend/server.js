
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./database/db");
const reservationRoutes = require("./routes/reservationRoutes");
const contactRoutes = require("./routes/contactRoutes");
const authRoutes = require("./routes/authRoutes");
const salesRoutes = require("./routes/salesRoutes");
const app = express();

// Middleware
app.use(cors({
    origin: process.env.FRONTEND_URL || "http://127.0.0.1:5500"
}));
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/sales", salesRoutes);
app.use("/api/reservations", reservationRoutes);
app.use("/api/contact", contactRoutes);

// Home route
app.get("/", (req, res) => {
    res.send("Welcome to The Olive Table Backend!");
});

// Database test route
app.get("/api/test-db", (req, res) => {
    try {
        const result = db.prepare("SELECT sqlite_version() AS version").get();

        res.json({
            success: true,
            message: "Database connected successfully!",
            sqliteVersion: result.version
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Database connection failed."
        });
    }
});

// Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`The Olive Table server is running on port ${PORT}`);
});
